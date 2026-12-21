import { launch } from "./cdp.ts";
import { median } from "./stats.ts";

const page = process.argv[2];
const rounds = Number(process.argv[3] ?? 15);

if ((page !== "react" && page !== "effect") || !Number.isInteger(rounds) || rounds < 1) {
	console.error("usage: bun run.ts <react|effect> [rounds]");
	process.exit(2);
}

const here = import.meta.dirname;

const harness = `
(() => {
	const rows = () => document.getElementById("tbody").children;
	const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
	const label = (index) => rows()[index]?.cells[1]?.textContent ?? "";
	const id = (index) => rows()[index]?.cells[0]?.textContent ?? "";

	async function run(buttonId, done) {
		const startedAt = performance.now();
		const finished = new Promise((resolve) => {
			const observer = new MutationObserver(() => {
				if (done()) {
					observer.disconnect();
					resolve();
				}
			});
			observer.observe(document.getElementById("app"), { childList: true, subtree: true, characterData: true, attributes: true });
		});
		document.getElementById(buttonId).click();
		await finished;
		void document.body.offsetHeight;
		const elapsed = performance.now() - startedAt;
		await nextFrame();
		await nextFrame();
		return elapsed;
	}

	window.__bench = {
		create: (buttonId, count) => {
			const previous = id(0);
			return run(buttonId, () => rows().length === count && id(0) !== previous);
		},
		update10th: () => run("update10th", () => label(990).endsWith("!!!") && label(0).endsWith("!!!")),
		select: (buttonId, index) => run(buttonId, () => rows()[index]?.className === "danger"),
		swap: () => {
			const a = id(1);
			const b = id(998);
			return run("swap", () => id(1) === b && id(998) === a);
		},
		remove: () => {
			const count = rows().length;
			const target = id(501);
			return run("remove500", () => rows().length === count - 1 && id(500) === target);
		},
		clear: () => run("clear", () => rows().length === 0),
		append: () => {
			const count = rows().length;
			return run("append1k", () => rows().length === count + 1000);
		},
		increment: async (clicks) => {
			const startedAt = performance.now();
			const counter = document.getElementById("counter");
			const start = Number(counter.textContent);
			const button = document.getElementById("increment");
			const done = new Promise((resolve) => {
				const observer = new MutationObserver(() => {
					if (Number(counter.textContent) === start + clicks) {
						observer.disconnect();
						resolve();
					}
				});
				observer.observe(counter, { childList: true, subtree: true, characterData: true });
			});
			for (let click = 0; click < clicks; click++) {
				button.click();
			}
			await done;
			void document.body.offsetHeight;
			return performance.now() - startedAt;
		},
		heapMB: () => performance.memory.usedJSHeapSize / 1048576,
	};
})()
`;

const samples: Record<string, number[]> = {};

await using session = await launch([`${here}/node_modules/electron/dist/electron`, "."], `${here}/host`, {
	BENCH_PAGE: `${here}/dist/${page}.html`,
});

for (let attempt = 0; !(await session.evaluate("!!document.getElementById('create1k')")); attempt++) {
	if (attempt >= 100) {
		throw new Error(`Benchmark did not load: ${page}`);
	}
	await Bun.sleep(50);
}

await session.evaluate(harness);

async function measure(name: string, call: string): Promise<void> {
	const elapsed = await session.evaluate(`window.__bench.${call}`);
	if (typeof elapsed !== "number" || !Number.isFinite(elapsed)) {
		throw new Error(`Invalid measurement: ${name}`);
	}
	(samples[name] ??= []).push(elapsed);
}

for (let warmup = 0; warmup < 4; warmup++) {
	await session.evaluate("window.__bench.create('create1k', 1000)");
	await session.evaluate("window.__bench.clear()");
}

for (let round = 0; round < rounds; round++) {
	const target = round % 2 === 0 ? 500 : 600;
	await measure("create 1,000 rows", "create('create1k', 1000)");
	await measure("replace 1,000 rows", "create('create1k', 1000)");
	await measure("update every 10th row of 1,000", "update10th()");
	await measure("select a row of 1,000", `select('select${target}', ${target})`);
	await measure("swap two rows of 1,000", "swap()");
	await measure("remove a row of 1,000", "remove()");
	await measure("append 1,000 rows to 999", "append()");
	await measure("clear 1,999 rows", "clear()");
}

for (let round = 0; round < rounds; round++) {
	await measure("create 10,000 rows", "create('create10k', 10000)");
	await measure("clear 10,000 rows", "clear()");
}

for (let round = 0; round < rounds; round++) {
	await measure("10,000 clicks on a counter", "increment(10000)");
}

await session.evaluate("window.__bench.create('create10k', 10000)");
const heap = Number(await session.evaluate("window.__bench.heapMB()"));

const medians = Object.fromEntries(Object.entries(samples).map(([name, values]) => [name, Math.round(median(values) * 10) / 10]));
console.log(JSON.stringify({ page, rounds, medianMs: medians, heapMBWith10000Rows: Math.round(heap * 10) / 10 }));
