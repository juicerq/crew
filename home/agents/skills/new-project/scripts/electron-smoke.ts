import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { launch } from "./ui-bench/cdp.ts";
import { median } from "./ui-bench/stats.ts";

const args = process.argv.slice(2);
const runsFlag = args.indexOf("--runs");
const runs = runsFlag === -1 ? 1 : Number(args[runsFlag + 1]);
const positional = runsFlag === -1 ? args : args.filter((_, index) => index !== runsFlag && index !== runsFlag + 1);
const [path, expected] = positional;

if (!path || !expected || !Number.isInteger(runs) || runs < 1) {
	console.error(
		"usage: bun electron-smoke.ts <app-dir | packaged-executable> <text the window must show> [--runs <n>]",
	);
	process.exit(2);
}

const target = resolve(path);
if (!existsSync(target)) {
	console.error(`not found: ${target}`);
	process.exit(2);
}

const isDirectory = statSync(target).isDirectory();
const command = isDirectory ? [`${target}/node_modules/electron/dist/electron`, "."] : [target];
const times: number[] = [];

for (let run = 0; run < runs; run++) {
	const startedAt = performance.now();
	await using session = await launch(command, isDirectory ? target : process.cwd());
	const deadline = performance.now() + 3000;
	let text = "";

	while (performance.now() < deadline) {
		const body = await session.evaluate("document.body?.innerText ?? ''");
		if (typeof body !== "string") {
			throw new Error("Renderer did not return page text");
		}
		text = body;
		if (text.includes(expected)) {
			break;
		}
		await Bun.sleep(5);
	}

	if (!text.includes(expected)) {
		throw new Error(`Run ${run + 1}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(text.slice(0, 600))}`);
	}
	times.push(performance.now() - startedAt);

	if (run === runs - 1) {
		console.log(JSON.stringify(text));
	}
}

const middle = Math.round(median(times));

if (runs === 1) {
	console.log(`text visible ${middle} ms after launch`);
} else {
	console.log(
		`text visible after launch, ${runs} runs: median ${middle} ms, min ${Math.round(Math.min(...times))} ms, max ${Math.round(Math.max(...times))} ms`,
	);
}
