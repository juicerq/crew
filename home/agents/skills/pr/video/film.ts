import { spawn } from "node:child_process";
import { once } from "node:events";
import { statSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { chrome } from "./capture.ts";
import { loadScript, type Timing } from "./script.ts";
import type { Input, Stage } from "./stage.ts";

declare const window: { stage: Stage };

const FPS = 30;
const BROWSERS = 4;
const PAGES_PER_BROWSER = 2;
const SHEET_COLUMNS = 3;

const [scriptPath] = process.argv.slice(2);
if (!scriptPath) {
	console.error("Usage: bun film.ts <script.json>");
	process.exit(2);
}

const { folder, script, takes } = loadScript(scriptPath);
const speech = join(folder, "speech.wav");
const film = join(folder, "film.mp4");
const sheet = join(folder, "sheet.jpg");

const voice = Bun.spawnSync(["uv", "run", "--quiet", "--script", join(import.meta.dir, "voice.py"), scriptPath, speech], {
	stderr: "inherit",
});
if (!voice.success) {
	process.exit(1);
}
const { timings, total } = JSON.parse(voice.stdout.toString()) as { timings: Timing[]; total: number };

const bundle = await Bun.build({ entrypoints: [join(import.meta.dir, "stage.ts")], target: "browser", format: "iife" });
const stageCode = await bundle.outputs[0].text();
const input: Input = { script, takes, timings, total };

const browsers = await Promise.all(
	Array.from({ length: BROWSERS }, () =>
		chromium.launch({ executablePath: chrome, args: ["--allow-file-access-from-files", "--mute-audio"] }),
	),
);

async function openStage(browser: (typeof browsers)[number]) {
	const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
	await page.goto(Bun.pathToFileURL(join(import.meta.dir, "stage.html")).href);
	await page.addScriptTag({ content: stageCode });
	await page.evaluate((given) => window.stage.prepare(given), input);
	const session = await page.context().newCDPSession(page);
	return {
		page,
		async draw(frame: number) {
			await page.evaluate((time) => window.stage.seek(time), frame / FPS);
			const { data } = await session.send("Page.captureScreenshot", {
				format: "jpeg",
				quality: 95,
				optimizeForSpeed: true,
			});
			return Buffer.from(data, "base64");
		},
	};
}

const stages = await Promise.all(
	browsers.flatMap((browser) => Array.from({ length: PAGES_PER_BROWSER }, () => openStage(browser))),
);

const frameCount = Math.round(total * FPS);
const sources = await stages[0].page.evaluate(
	(times) => window.stage.repeatedFrames(times),
	Array.from({ length: frameCount }, (_, frame) => frame / FPS),
);
const drawings = new Map([...new Set(sources)].map((frame) => [frame, Promise.withResolvers<Buffer>()]));

const queue = drawings.entries();
const drawing = Promise.all(
	stages.map(async ({ draw }) => {
		for (const [frame, { resolve }] of queue) {
			resolve(await draw(frame));
		}
	}),
);

function encode(args: string[]) {
	const encoder = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", ...args], {
		stdio: ["pipe", "inherit", "inherit"],
	});
	return {
		async write(image: Buffer) {
			if (!encoder.stdin.write(image)) {
				await once(encoder.stdin, "drain");
			}
		},
		async finish() {
			const closed = once(encoder, "close");
			encoder.stdin.end();
			const [code] = await closed;
			if (code) {
				throw new Error(`ffmpeg exited with ${code}`);
			}
		},
	};
}

const video = encode([
	...["-framerate", `${FPS}`, "-i", "-", "-i", speech],
	...["-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p"],
	...["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-maxrate", "1200k", "-bufsize", "4M"],
	...["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv"],
	...["-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", film],
]);
for (const source of sources) {
	await video.write(await drawings.get(source)!.promise);
}
await video.finish();
await drawing;

const moments = timings.flatMap(({ start, speechEnd }) => [start + 0.3, (start + speechEnd) / 2, speechEnd - 0.1]);
const contact = encode([
	...["-framerate", "1", "-i", "-"],
	...["-vf", `scale=640:-1,tile=${SHEET_COLUMNS}x${timings.length}:padding=6`, "-frames:v", "1", sheet],
]);
for (const moment of moments) {
	await contact.write(await drawings.get(sources[Math.round(moment * FPS)])!.promise);
}
await contact.finish();

await Promise.all(browsers.map((browser) => browser.close()));
console.log(`${film}\n${total.toFixed(0)} s, ${(statSync(film).size / 1e6).toFixed(1)} MB\n${sheet}`);
