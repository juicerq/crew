import { existsSync, statSync } from "node:fs";

const args = process.argv.slice(2);
const runsFlag = args.indexOf("--runs");
const runs = runsFlag === -1 ? 1 : Number(args[runsFlag + 1]);
const positional = runsFlag === -1 ? args : args.filter((_, index) => index !== runsFlag && index !== runsFlag + 1);
const [target, expected] = positional;

if (!target || !expected || !Number.isInteger(runs) || runs < 1) {
	console.error(
		"usage: bun electron-smoke.ts <app-dir | packaged-executable> <text the window must show> [--runs <n>]",
	);
	process.exit(2);
}

if (!existsSync(target)) {
	console.error(`not found: ${target}`);
	process.exit(2);
}

interface Target {
	webSocketDebuggerUrl: string;
	type: string;
}

interface Evaluation {
	result?: { result: { value: string } };
}

interface Outcome {
	text: string;
	elapsed: number;
	failure: string;
}

const isDirectory = statSync(target).isDirectory();

const env = Object.fromEntries(
	Object.entries(process.env).filter(([name]) => name !== "ELECTRON_RUN_AS_NODE"),
);

async function freePort(): Promise<number> {
	const probe = Bun.listen({ hostname: "127.0.0.1", port: 0, socket: { data() {} } });
	const port = probe.port;
	probe.stop(true);

	return port;
}

async function pageTarget(port: number): Promise<Target | undefined> {
	for (let attempt = 0; attempt < 80; attempt++) {
		try {
			const targets: Target[] = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
			const page = targets.find((candidate) => candidate.type === "page");

			if (page) {
				return page;
			}
		} catch {
			await Bun.sleep(25);
		}
	}

	return undefined;
}

async function readBody(page: Target): Promise<string> {
	const socket = new WebSocket(page.webSocketDebuggerUrl);
	await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));

	let text = "";

	for (let attempt = 0; attempt < 400 && !text.includes(expected ?? ""); attempt++) {
		text = await new Promise<string>((resolve) => {
			socket.addEventListener(
				"message",
				(event) => {
					const evaluation: Evaluation = JSON.parse(String(event.data));
					resolve(evaluation.result?.result.value ?? "");
				},
				{ once: true },
			);
			socket.send(
				JSON.stringify({
					id: attempt + 1,
					method: "Runtime.evaluate",
					params: { expression: "document.body.innerText", returnByValue: true },
				}),
			);
		});

		if (!text.includes(expected ?? "")) {
			await Bun.sleep(5);
		}
	}

	socket.close();
	return text;
}

async function runOnce(): Promise<Outcome> {
	const port = await freePort();
	const flags = ["--ozone-platform=headless", "--disable-gpu", `--remote-debugging-port=${port}`];
	const command = isDirectory
		? [`${target}/node_modules/electron/dist/electron`, ".", ...flags]
		: [target ?? "", ...flags];

	const startedAt = performance.now();
	const app = Bun.spawn(command, {
		cwd: isDirectory ? target : undefined,
		env,
		stdout: "ignore",
		stderr: "pipe",
	});

	const page = await pageTarget(port);
	const text = page ? await readBody(page) : "";
	const elapsed = performance.now() - startedAt;
	const crash = page ? "" : await new Response(app.stderr).text().catch(() => "");

	app.kill();
	await app.exited;

	return { text, elapsed, failure: page ? "" : `no window appeared ${crash.slice(0, 600)}` };
}

const outcomes: Outcome[] = [];

for (let run = 0; run < runs; run++) {
	outcomes.push(await runOnce());
}

const failure = outcomes.find((outcome) => outcome.failure);

if (failure) {
	console.error(failure.failure);
	process.exit(1);
}

const times = outcomes.map((outcome) => outcome.elapsed).sort((a, b) => a - b);
const median = times[Math.floor(times.length / 2)] ?? 0;
const last = outcomes.at(-1);

console.log(JSON.stringify(last?.text));

if (runs === 1) {
	console.log(`text visible ${Math.round(median)} ms after launch`);
} else {
	console.log(
		`text visible after launch, ${runs} runs: median ${Math.round(median)} ms, min ${Math.round(times[0] ?? 0)} ms, max ${Math.round(times.at(-1) ?? 0)} ms`,
	);
}

process.exit(outcomes.every((outcome) => outcome.text.includes(expected)) ? 0 : 1);
