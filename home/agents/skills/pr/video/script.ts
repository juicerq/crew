import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export type Box = [x: number, y: number, width: number, height: number];
export type Mood = "light" | "vivid" | "dark";

export type Touch = { name: string; at: number; box: Box };

export type Take = {
	width: number;
	height: number;
	background: string;
	touches: Touch[];
	frames: { at: number; file: string }[];
};

export type Step = {
	screen: string;
	at?: number;
	touch?: string;
	focus?: Box;
	marks?: Box[];
	marksAt?: number[];
};

export type Option = { title: string; detail: string };

export type Scene = {
	part: string;
	caption: string;
	speech?: string;
	mood?: Mood;
	title?: string;
	options?: Option[];
	recommended?: number;
	steps?: Step[];
};

export type Script = {
	product: string;
	topic: string;
	note: string;
	logo: string;
	font: Record<string, string>;
	color: string;
	accent: string;
	voice: string;
	recommendedLabel: string;
	takes: string;
	scenes: Scene[];
};

export type Timing = { start: number; speechStart: number; speechEnd: number };

const CAPTION_LINES = 2;
const CAPTION_LINE_LENGTH = 50;

export const lines = (text: string) => text.split("|");
export const takeOf = (screen: string) => dirname(screen);

export function loadScript(path: string) {
	const folder = dirname(resolve(path));
	const script = JSON.parse(readFileSync(path, "utf8")) as Script;

	script.logo = resolve(folder, script.logo);
	script.takes = resolve(folder, script.takes);
	script.font = Object.fromEntries(
		Object.entries(script.font).map(([weight, file]) => [weight, resolve(folder, file)]),
	);

	const steps = script.scenes.flatMap((scene) => scene.steps ?? []);
	const takes: Record<string, Take> = {};
	const problems: string[] = [];

	for (const name of new Set(steps.map((step) => takeOf(step.screen)))) {
		const file = join(script.takes, name, "take.json");
		if (existsSync(file)) {
			takes[name] = JSON.parse(readFileSync(file, "utf8"));
		} else {
			problems.push(`take "${name}" has no ${file}`);
		}
	}

	const sizes = new Set(Object.values(takes).map(({ width, height }) => `${width}×${height}`));
	if (sizes.size > 1) {
		problems.push(`every take in one film needs the same size, found ${[...sizes].join(" and ")}`);
	}

	for (const file of [script.logo, ...Object.values(script.font)]) {
		if (!existsSync(file)) {
			problems.push(`missing file ${file}`);
		}
	}

	for (const { screen, touch } of steps) {
		if (!existsSync(join(script.takes, `${screen}.png`))) {
			problems.push(`missing screen "${screen}"`);
		}
		const take = takes[takeOf(screen)];
		if (touch && take && !take.touches.some(({ name }) => name === touch)) {
			problems.push(`"${screen}" has no touch "${touch}"`);
		}
	}

	for (const [index, { caption, options, recommended, steps }] of script.scenes.entries()) {
		const captionLines = lines(caption);
		if (captionLines.length > CAPTION_LINES || captionLines.some((line) => line.length > CAPTION_LINE_LENGTH)) {
			problems.push(
				`scene ${index + 1}: the caption fits ${CAPTION_LINES} lines of ${CAPTION_LINE_LENGTH} characters, split with "|"`,
			);
		}
		if (options && steps) {
			problems.push(`scene ${index + 1}: show options or screens, not both`);
		}
		if (recommended !== undefined && !options?.[recommended]) {
			problems.push(`scene ${index + 1}: recommended points at no option`);
		}
	}

	if (problems.length) {
		throw new Error(`${path}\n- ${problems.join("\n- ")}`);
	}

	return { folder, script, takes };
}
