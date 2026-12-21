import { mkdtempSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { median } from "./ui-bench/stats.ts";

const [input, ...args] = Bun.argv.slice(2);
const rounds = 7;

if (!input || input === "--help") {
	console.error(
		"Usage: bun compare-aot.ts <entry.ts> [args...]\nRuns a repeatable, read-only CLI 7 times per mode. Compares stdout and stderr.",
	);
	process.exit(input ? 0 : 2);
}

const entry = resolve(input);
if (!statSync(entry).isFile()) {
	throw new Error("Pass a local script file as the entry point");
}

function run(command: string[]) {
	const start = performance.now();
	const result = Bun.spawnSync([process.execPath, ...command], {
		stdin: "ignore",
		stdout: "pipe",
		stderr: "pipe",
		timeout: 60_000,
	});
	const ms = performance.now() - start;
	if (!result.success) {
		process.stderr.write(result.stdout);
		process.stderr.write(result.stderr);
		throw new Error(`Bun failed with ${result.signalCode ?? result.exitCode}`);
	}

	return { ms, stdout: result.stdout, stderr: result.stderr };
}

function summary(samples: number[]) {
	return { median: median(samples), min: Math.min(...samples), max: Math.max(...samples) };
}

const directory = mkdtempSync("/var/tmp/crew-aot-");
try {
	const file = join(directory, "program");
	const build = run(["compile", "--no-script", "--compile-in-place", "--no-compile-runtime", entry, "--outfile", file]);
	process.stderr.write(build.stderr);
	const source = [entry, ...args];
	const compiled = ["--aot-program-file", file, ...args];
	const jit: number[] = [];
	const aot: number[] = [];
	let reference: ReturnType<typeof run> | undefined;
	for (let i = 0; i < rounds; i++) {
		for (const command of i % 2 === 0 ? [source, compiled] : [compiled, source]) {
			const result = run(command);
			reference ??= result;
			if (!reference.stdout.equals(result.stdout) || !reference.stderr.equals(result.stderr)) {
				throw new Error(`Output changed during round ${i + 1}. Check the command and inputs before comparing timings.`);
			}
			(command === source ? jit : aot).push(result.ms);
		}
	}

	const saving = median(jit) - median(aot);
	console.log(
		JSON.stringify(
			{
				bun: Bun.version,
				revision: Bun.revision,
				rounds,
				buildMs: build.ms,
				programBytes: statSync(file).size,
				sourceMs: summary(jit),
				aotMs: summary(aot),
				firstFasterRun: saving > 0 ? Math.floor(build.ms / saving) + 1 : null,
			},
			null,
			2,
		),
	);
} finally {
	rmSync(directory, { recursive: true, force: true });
}
