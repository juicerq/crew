import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { type BrowserContextOptions, chromium, type Locator } from "playwright-core";
import type { Box, Take } from "./script.ts";

export const chrome = resolve(import.meta.dir, "../../agent-browser/agent-chrome");

const SCALE = 2.5;
const TRANSITION_MS = 700;
const PHONE_MAX_WIDTH = 700;

export async function openTake({
	folder,
	width = 390,
	height = 844,
	now,
	context = {},
}: {
	folder: string;
	width?: number;
	height?: number;
	now?: string;
	context?: BrowserContextOptions;
}) {
	mkdirSync(folder, { recursive: true });
	for (const stale of new Bun.Glob("{take.json,transition-*.jpg}").scanSync(folder)) {
		rmSync(join(folder, stale));
	}

	const phone = width < PHONE_MAX_WIDTH;
	const browser = await chromium.launch({
		executablePath: chrome,
		args: [`--force-device-scale-factor=${SCALE}`, "--mute-audio"],
	});
	const browserContext = await browser.newContext({
		viewport: { width, height },
		deviceScaleFactor: SCALE,
		hasTouch: phone,
		isMobile: phone,
		serviceWorkers: "block",
		...context,
	});
	const page = await browserContext.newPage();
	page.setDefaultTimeout(8000);
	if (now) {
		await page.clock.install({ time: new Date(now) });
	}

	const take: Take = { width, height, background: "white", touches: [], frames: [] };
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));

	const started = performance.now();
	const elapsed = () => Math.round(performance.now() - started);

	const session = await browserContext.newCDPSession(page);
	session.on("Page.screencastFrame", ({ data, sessionId }) => {
		session.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
		const touch = take.touches.at(-1);
		const at = elapsed();
		if (!touch || at - touch.at > TRANSITION_MS) {
			return;
		}
		const file = `transition-${take.frames.length}.jpg`;
		take.frames.push({ at, file });
		writeFileSync(join(folder, file), Buffer.from(data, "base64"));
	});
	await session.send("Page.startScreencast", {
		format: "jpeg",
		quality: 92,
		maxWidth: width * SCALE,
		maxHeight: height * SCALE,
		everyNthFrame: 1,
	});

	async function box(target: Locator): Promise<Box> {
		const found = await target.boundingBox();
		if (!found) {
			throw new Error(`${target} is not visible`);
		}
		return [found.x, found.y, found.width, found.height].map(Math.round) as Box;
	}

	return {
		page,
		box,
		async screen(name: string, settleMs = 450) {
			await page.waitForTimeout(settleMs);
			await page.evaluate(() => document.fonts.ready);
			await page.screenshot({ path: join(folder, `${name}.png`) });
		},
		async touch(target: Locator, name: string, act = () => (phone ? target.tap() : target.click())) {
			await target.scrollIntoViewIfNeeded();
			take.touches.push({ name, at: elapsed(), box: await box(target) });
			await act();
		},
		async close() {
			take.background = await page.evaluate(() => {
				const color = getComputedStyle(document.body).backgroundColor;
				return color === "rgba(0, 0, 0, 0)" ? "white" : color;
			});
			writeFileSync(join(folder, "take.json"), JSON.stringify(take, null, "\t"));
			await browser.close();
			if (errors.length) {
				throw new Error(`the page threw while recording:\n${errors.join("\n")}`);
			}
		},
	};
}
