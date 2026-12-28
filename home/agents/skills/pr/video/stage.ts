import type { Box, Mood, Scene, Script, Step, Take, Timing } from "./script.ts";

type Pose = { top: number; scale: number; x: number; y: number };
type Shot = {
	scene: number;
	start: number;
	end: number;
	step?: Step;
	take?: string;
	touched?: { box: Box; frames: { after: number; url: string }[] };
	pose: Pose;
};
export type Input = {
	script: Script;
	takes: Record<string, Take>;
	timings: Timing[];
	total: number;
};

const FLOOR = 846;
const CENTER = 960;
const WINDOW = { width: 1430, height: 860, top: 138 };
const TOP_UNDER_TITLE = 500;
const HIDDEN_TOP = 1180;
const MAX_SCALE = 2.6;
const CAMERA_SECONDS = 0.95;
const LEAVE_SECONDS = 0.5;
const TRANSITION_SECONDS = 0.48;
const PROGRESS_STEPS = 46;
const MOODS: Mood[] = ["light", "vivid", "dark"];
const STAR = "M0-1Q.105-.105 1 0Q.105.105 0 1Q-.105.105-1 0Q-.105-.105 0-1Z";
const STARS = [
	{ x: 176, y: 330, size: 46 },
	{ x: 252, y: 266, size: 13 },
	{ x: 1768, y: 770, size: 70 },
	{ x: 1690, y: 862, size: 15 },
];

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value));
const easeOut = (value: number) => 1 - (1 - clamp(value)) ** 4;
const easeInOut = (value: number) =>
	value < 0.5 ? 4 * clamp(value) ** 3 : 1 - (2 - 2 * clamp(value)) ** 3 / 2;

const element = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const splitLines = (text: string) => text.split("|");
const fileUrl = (path: string) => `file://${path}`;
const moodOf = (scene: Scene) => scene.mood ?? "light";

function around(boxes: Box[]): Box {
	const left = Math.min(...boxes.map(([x]) => x));
	const top = Math.min(...boxes.map(([, y]) => y));
	const right = Math.max(...boxes.map(([x, , width]) => x + width));
	const bottom = Math.max(...boxes.map(([, y, , height]) => y + height));
	return [left, top, right - left, bottom - top];
}

let input: Input;
let screen: { width: number; height: number; window: boolean };
let parts: string[];
let shots: Shot[];
const images = new Map<string, HTMLImageElement>();

const restingScale = () => (screen.window ? WINDOW.width / screen.width : 1.4);

function phonePose(focus: Box | undefined, hasFocus: boolean): Pose {
	const [, y, , height] = focus ?? [0, 0, screen.width, screen.height];
	const scale = clamp(Math.min((FLOOR - 50) / Math.max(height + 44, hasFocus ? 0 : 330), 2.5), 0.93, MAX_SCALE);
	const tall = screen.height * scale;
	const centered = (FLOOR + 38) / 2 - (y + height / 2) * scale;
	if (tall < FLOOR - 60) {
		return { top: (FLOOR + 30 - tall) / 2, scale, x: 0, y: 0 };
	}
	return { top: clamp(centered, FLOOR - 14 - tall, 58), scale, x: 0, y: 0 };
}

function windowPose(focus: Box | undefined, top: number): Pose {
	const base = restingScale();
	if (!focus) {
		return { top, scale: base, x: 0, y: 0 };
	}
	const visible = FLOOR - top - 20;
	const [x, y, width, height] = focus;
	const scale = clamp(Math.min((WINDOW.width - 120) / width, (visible - 70) / height, 2.2), base, MAX_SCALE);
	return {
		top,
		scale,
		x: clamp(WINDOW.width / 2 - (x + width / 2) * scale, WINDOW.width - screen.width * scale, 0),
		y: clamp(visible / 2 - (y + height / 2) * scale, Math.min(0, visible - screen.height * scale), 0),
	};
}

function poseOf(scene: Scene, step: Step | undefined, touched: Shot["touched"]): Pose {
	if (!step) {
		return { top: HIDDEN_TOP, scale: restingScale(), x: 0, y: 0 };
	}
	const targets = [...(step.marks ?? []), ...(touched ? [touched.box] : [])];
	const focus = step.focus ?? (targets.length ? around(targets) : undefined);
	if (screen.window) {
		return windowPose(focus, scene.title ? TOP_UNDER_TITLE : WINDOW.top);
	}
	return scene.title ? { top: TOP_UNDER_TITLE, scale: 1.52, x: 0, y: 0 } : phonePose(focus, !!step.focus);
}

function touchedIn(step: Step, takeName: string): Shot["touched"] {
	if (!step.touch) {
		return undefined;
	}
	const take = input.takes[takeName];
	const touch = take.touches.find(({ name }) => name === step.touch)!;
	return {
		box: touch.box,
		frames: take.frames
			.map(({ at, file }) => ({ after: (at - touch.at) / 1000, url: transitionUrl(takeName, file) }))
			.filter(({ after }) => after > 0 && after < TRANSITION_SECONDS + 0.01),
	};
}

const screenUrl = (name: string) => fileUrl(`${input.script.takes}/${name}.png`);
const transitionUrl = (take: string, file: string) => fileUrl(`${input.script.takes}/${take}/${file}`);

function planShots() {
	const planned: Shot[] = [];
	for (const [index, scene] of input.script.scenes.entries()) {
		const timing = input.timings[index];
		for (const [position, step] of (scene.steps ?? [undefined]).entries()) {
			const take = step?.screen.slice(0, step.screen.lastIndexOf("/"));
			const touched = step && touchedIn(step, take!);
			planned.push({
				scene: index,
				start: position
					? mix(timing.speechStart, timing.speechEnd, step?.at ?? position / scene.steps!.length)
					: timing.start,
				end: input.total,
				step,
				take,
				touched,
				pose: poseOf(scene, step, touched),
			});
		}
	}
	for (const [index, shot] of planned.entries()) {
		shot.end = planned[index + 1]?.start ?? input.total;
	}
	return planned;
}

function cameraAt(index: number, time: number): Pose {
	const { pose, start, step } = shots[index];
	if (!index) {
		return pose;
	}
	const from = shots[index - 1].pose;
	const progress = step
		? easeInOut((time - start) / CAMERA_SECONDS)
		: smooth((time - start) / LEAVE_SECONDS);
	const scale = Math.exp(mix(Math.log(from.scale), Math.log(pose.scale), progress));
	const pan =
		Math.abs(pose.scale - from.scale) < 0.001 ? progress : (scale - from.scale) / (pose.scale - from.scale);
	return {
		top: mix(from.top, pose.top, progress),
		scale,
		x: mix(from.x, pose.x, pan),
		y: mix(from.y, pose.y, pan),
	};
}

function visibleImages(index: number, time: number): [url: string, opacity: number][] {
	const shot = shots[index];
	const previous = shots[index - 1];
	const before = previous?.step && screenUrl(previous.step.screen);
	const elapsed = time - shot.start;
	if (!shot.step) {
		return before ? [[before, 1]] : [];
	}
	const current = screenUrl(shot.step.screen);
	if (before && previous.touched && elapsed < TRANSITION_SECONDS) {
		const frame = previous.touched.frames.findLast(({ after }) => elapsed >= after - 0.014);
		return [[frame?.url ?? before, 1]];
	}
	const fade = smooth(elapsed / 0.24);
	if (before && before !== current && !previous.touched && fade < 1) {
		return [[before, 1], [current, fade]];
	}
	return [[current, 1]];
}

function overlay(index: number, time: number, pose: Pose) {
	const shot = shots[index];
	const { scale } = pose;
	const horizontal = (value: number) => value * scale + pose.x;
	const vertical = (value: number) => value * scale + pose.y;

	const marks = (shot.step?.marks ?? []).map(([x, y, width, height], position) => {
		const appears = shot.start + (shot.step?.marksAt?.[position] ?? 0.5 + 0.5 * position);
		const opacity = smooth((time - appears) / 0.35) * smooth((shot.end - 0.02 - time) / 0.2);
		const radius = Math.min(height / 2, screen.window ? 10 : 18) * scale;
		return opacity
			? `<div class="mark" style="left:${horizontal(x)}px;top:${vertical(y)}px;width:${width * scale}px;height:${height * scale}px;border-radius:${radius}px;opacity:${opacity};transform:scale(${1 + 0.03 * (1 - easeOut((time - appears) / 0.5))});box-shadow:0 0 0 ${1.7 * scale}px var(--solid),0 0 0 ${5.2 * scale}px color-mix(in srgb,var(--solid) 22%,transparent)"></div>`
			: "";
	});

	const finger = (box: Box, sinceTouch: number) => {
		if (sinceTouch < -0.2 || sinceTouch > 0.55) {
			return "";
		}
		const progress = clamp((sinceTouch + 0.2) / 0.75);
		const opacity = smooth((sinceTouch + 0.2) / 0.15) * (1 - smooth((progress - 0.45) / 0.55));
		const place = `left:${horizontal(box[0] + box[2] / 2)}px;top:${vertical(box[1] + box[3] / 2)}px;opacity:${opacity}`;
		const size = ((26 + 40 * easeOut(progress)) * scale) / 1.4;
		return (
			`<div class="finger" style="${place};width:${size}px;height:${size}px;background:color-mix(in srgb,var(--solid) 25%,transparent);box-shadow:0 0 0 4px #fff,0 0 0 9px #0e153026,inset 0 0 0 4px var(--solid)"></div>` +
			`<div class="finger" style="${place};width:20px;height:20px;background:var(--solid);box-shadow:0 0 0 5px #fff"></div>`
		);
	};
	const previous = shots[index - 1]?.touched;
	const fingers = [
		shot.touched ? finger(shot.touched.box, time - shot.end) : "",
		previous ? finger(previous.box, time - shot.start) : "",
	];

	return [...marks, ...fingers].join("");
}

function drawDevice(index: number, time: number) {
	const pose = cameraAt(index, time);
	const device = element("#device");
	const width = screen.window ? WINDOW.width : screen.width * pose.scale;
	const height = screen.window ? WINDOW.height : screen.height * pose.scale;
	const depth = screen.window ? 1 : pose.scale;
	const radius = screen.window ? 20 : Math.min(74, 40 * pose.scale);
	const bezel = screen.window ? 8 : 7 + 2 * pose.scale;

	device.style.cssText = `width:${width}px;height:${height}px;transform:translate(${CENTER - width / 2}px,${pose.top}px)`;
	element("#device .rim").style.cssText =
		`inset:${-bezel - 3}px;border-radius:${radius + bezel + 3}px;box-shadow:0 ${18 * depth}px ${46 * depth}px ${-8 * depth}px #14204173,0 0 ${26 * depth}px #14204126`;
	element("#device .bezel").style.cssText = `inset:${-bezel}px;border-radius:${radius + bezel}px`;
	element("#device .glass").style.borderRadius = `${radius}px`;
	element("#device .overlay").style.borderRadius = `${radius}px`;
	element("#device .overlay").innerHTML = overlay(index, time, pose);

	const visible = new Map(visibleImages(index, time));
	for (const [url, image] of images) {
		const opacity = visible.get(url);
		image.style.cssText =
			opacity === undefined
				? ""
				: `display:block;opacity:${opacity};width:${screen.width}px;height:${screen.height}px;transform:translate(${pose.x}px,${pose.y}px) scale(${pose.scale})`;
	}
}

function drawOptions(scene: Scene, reveal: number) {
	return scene.options!
		.map(({ title, detail }, index) => {
			const recommended = index === scene.recommended;
			const lit = recommended ? reveal : 0;
			const label = recommended ? `<em style="opacity:${lit}">${input.script.recommendedLabel}</em>` : "";
			const icon = `<svg viewBox="-1 -1 2 2" style="fill:${lit > 0.5 ? "var(--accent-ink)" : "#fff"};background:color-mix(in srgb,var(--accent) ${100 * lit}%,#ffffff2e)"><path d="${STAR}"/></svg>`;
			return `<div class="option" style="color:color-mix(in srgb,var(--ink) ${100 * lit}%,#fff);background:color-mix(in srgb,#fff ${15 + 85 * lit}%,transparent);transform:translateY(${-10 * lit}px);box-shadow:0 40px 90px -30px rgb(10 17 40/${0.5 * lit})">${icon}${label}<b>${title}</b><p>${detail}</p></div>`;
		})
		.join("");
}

const headline = (scene?: Scene) => (scene?.title ? JSON.stringify([scene.title, scene.options]) : "");

function drawHeadline(index: number, elapsed: number) {
	const { scenes } = input.script;
	const current = scenes[index];
	const previous = scenes[index - 1];
	const stays = headline(previous) === headline(current);
	const leaving = !stays && !!headline(previous) && elapsed < 0.22;
	const scene = leaving ? previous : current;
	const title = element("#title");
	const options = element("#options");
	title.innerHTML = "";
	options.innerHTML = "";
	if (!scene.title) {
		return;
	}

	const wait = headline(previous) ? 0.16 : index ? 0.2 : -0.45;
	const enter = (delay: number, seconds: number) =>
		leaving || stays ? 1 : easeOut((elapsed - wait - delay) / seconds);
	const exit = leaving ? smooth(elapsed / 0.2) : 0;
	const titleLines = splitLines(scene.title);
	const place = (entered: number, distance: number) =>
		`opacity:${entered * (1 - exit)};transform:translateY(${distance * (1 - entered) - 34 * exit}px)`;

	title.style.fontSize = scene.options ? "100px" : "136px";
	title.innerHTML = titleLines
		.map((line, position) => {
			const last = position > 0 && position === titleLines.length - 1;
			return `<span class="${last ? "last" : ""}" style="${place(enter(0.07 * position, 0.75), 38)}">${line}</span>`;
		})
		.join("");

	let top = 150;
	if (scene.options) {
		const revealed = leaving ? 1 : smooth((elapsed - 0.15) / 0.5);
		options.innerHTML = drawOptions(scene, scene.recommended === undefined ? 0 : revealed);
		options.style.cssText = place(enter(0.1, 0.8), 64);
		const titleHeight = titleLines.length * 107 + 54;
		top = 140 + Math.max(0, (FLOOR - 150 - titleHeight - options.offsetHeight) / 2);
		options.style.top = `${top + titleHeight}px`;
	}
	title.style.top = `${top}px`;
}

function drawMoods(current: Mood, previous: Mood, progress: number) {
	for (const [index, layer] of [...element("#moods").children].entries()) {
		const mood = MOODS[index];
		const entering = mood === current;
		const opacity = entering ? (previous === current ? 1 : progress) : mood === previous ? 1 : 0;
		(layer as HTMLElement).style.cssText = `opacity:${opacity};z-index:${entering ? 1 : 0};display:${opacity ? "block" : "none"}`;
	}
	document.body.classList.toggle("dimmed", (progress > 0.5 ? current : previous) !== "light");
}

function drawParts(current: string, time: number) {
	const { scenes } = input.script;
	for (const [index, bar] of [...document.querySelectorAll<HTMLElement>("#parts u")].entries()) {
		const first = scenes.findIndex(({ part }) => part === parts[index]);
		const last = scenes.findLastIndex(({ part }) => part === parts[index]);
		const start = input.timings[first].start;
		const end = input.timings[last + 1]?.start ?? input.total;
		const filled = Math.round(clamp((time - start) / (end - start)) * PROGRESS_STEPS) / PROGRESS_STEPS;
		bar.style.width = `${filled * 100}%`;
	}
	element("#parts b").textContent = current;
}

function drawCaption(scene: Scene, timing: Timing, time: number) {
	const caption = element("#caption");
	const speaking = time >= timing.speechStart - 0.1 && time <= timing.speechEnd + 0.3;
	const opacity = easeOut((time - timing.speechStart + 0.1) / 0.28);
	caption.innerHTML = speaking
		? `<span style="opacity:${opacity}">${splitLines(scene.caption).join("\n")}</span>`
		: "";
	caption.style.opacity = `${smooth((input.total - time) / 0.35)}`;
}

function seek(time: number) {
	const index = Math.max(0, shots.findLastIndex(({ start }) => time >= start));
	const sceneIndex = shots[index].scene;
	const scene = input.script.scenes[sceneIndex];
	const previous = input.script.scenes[sceneIndex - 1] ?? scene;
	const elapsed = time - input.timings[sceneIndex].start;

	drawMoods(moodOf(scene), moodOf(previous), smooth(elapsed / 0.7));
	drawDevice(index, time);
	drawHeadline(sceneIndex, elapsed);
	drawParts(scene.part, time);
	drawCaption(scene, input.timings[sceneIndex], time);
}

function repeatedFrames(times: number[]) {
	const first = new Map<string, number>();
	return times.map((time, index) => {
		seek(time);
		const drawn = document.body.className + document.body.innerHTML;
		const source = first.get(drawn) ?? index;
		first.set(drawn, source);
		return source;
	});
}

async function prepare(given: Input) {
	input = given;
	const { script, takes } = input;
	const { width, height, background } = Object.values(takes)[0] ?? { width: 390, height: 844, background: "white" };
	screen = { width, height, window: width > height };

	document.documentElement.style.cssText = `--color:${script.color};--accent:${script.accent};--page:${background}`;
	const faces = Object.entries(script.font).map(
		([weight, file]) => new FontFace("Brand", `url("${fileUrl(file)}")`, { weight }),
	);
	for (const face of await Promise.all(faces.map((face) => face.load()))) {
		document.fonts.add(face);
	}

	const stars = STARS.map(
		({ x, y, size }) => `<svg style="left:${x}px;top:${y}px"><path transform="scale(${size})" d="${STAR}"/></svg>`,
	).join("");
	const rings = [1210, 1030].map((size) => `<i class="ring" style="width:${size}px;height:${size}px"></i>`).join("");
	element("#moods").innerHTML = MOODS.map(
		(mood) => `<div class="mood ${mood}"><i class="glow"></i>${rings}${stars}</div>`,
	).join("");

	element<HTMLImageElement>("#brand img").src = fileUrl(script.logo);
	element("#brand b").textContent = script.product;
	element("#brand span").textContent = script.topic;
	element("#note").textContent = script.note;
	parts = [...new Set(script.scenes.map(({ part }) => part))];
	element("#parts div").innerHTML = parts.map(() => "<i><u></u></i>").join("");

	shots = planShots();
	for (const { step, touched } of shots) {
		for (const url of [...(step ? [screenUrl(step.screen)] : []), ...(touched?.frames.map(({ url }) => url) ?? [])]) {
			if (!images.has(url)) {
				const image = new Image();
				image.src = url;
				images.set(url, image);
			}
		}
	}
	element("#device .glass").append(...images.values());
	await Promise.all([...document.images].map((image) => image.decode()));
	await document.fonts.ready;
}

export type Stage = typeof stage;
const stage = { prepare, seek, repeatedFrames };
Object.assign(window, { stage });
