import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { loadScript } from "../home/agents/skills/pr/video/script.ts";

const root = resolve(import.meta.dir, "..");
const skills = join(root, "home/agents/skills");
const read = (path: string) => readFileSync(path, "utf8");

function destinations(source: string) {
	const links = new Set<string>();
	Bun.markdown.render(read(source), {
		link(label, { href }) {
			if (/^[a-z][\w+.-]*:/i.test(href)) {
				return label;
			}
			const [path, anchor] = href.split("#");
			const target = path ? resolve(dirname(source), decodeURIComponent(path)) : source;
			expect(existsSync(target), `${source} → ${href}`).toBe(true);
			if (anchor) {
				const html = Bun.markdown.html(read(target), { headings: { ids: true } });
				expect(html, `${source} → ${href}`).toContain(`id="${decodeURIComponent(anchor)}"`);
			}
			links.add(target);
			return label;
		},
	}, { tables: true });
	return links;
}

test("the index reaches every engineering guide and local links resolve from the reader's path", () => {
	const index = join(skills, "standards/INDEX.md");
	const reachable = new Set([index]);
	for (const page of reachable) {
		for (const destination of destinations(page)) {
			if (destination.endsWith(".md")) {
				reachable.add(destination);
			}
		}
	}
	const files = new Bun.Glob("standards/**/*.md").scanSync({ cwd: root });
	for (const relative of files) {
		if (relative === "standards/SKILL.md" || relative.startsWith("standards/templates/")) {
			continue;
		}
		expect(reachable).toContain(join(skills, relative));
	}
	expect(destinations(join(skills, "standards/SKILL.md"))).toContain(index);
	expect(destinations(join(skills, "new-project/SKILL.md"))).toContain(index);
});

test("an earlier scaffold can follow each original path into the shared library", () => {
	const guides = {
		code: "code.md",
		desktop: "technologies/electron.md",
		effect: "technologies/effect.md",
		performance: "technologies/electron-performance.md",
		toolchain: "technologies/bun.md",
	};
	for (const [topic, guide] of Object.entries(guides)) {
		const file = join(skills, "new-project/bases", topic + ".md");
		expect(destinations(file)).toContain(join(skills, "standards", guide));
	}
});

function skillMetadata(name: string) {
	const path = join(skills, name);
	const header = read(join(path, "SKILL.md")).split(/^---$/m)[1];
	if (!header) {
		throw new Error(`Missing frontmatter in ${path}/SKILL.md`);
	}
	const metadata = Bun.YAML.parse(header);
	expect(metadata).toMatchObject({ name, description: expect.any(String) });
	const codex = Bun.YAML.parse(read(join(path, "agents/openai.yaml")));
	return { metadata, codex };
}

test("agents can discover standards while scaffolding stays manual", () => {
	for (const name of ["standards", "new-project"]) {
		const { metadata, codex } = skillMetadata(name);
		const manual = name === "new-project";
		if (manual) {
			expect(metadata).toHaveProperty("disable-model-invocation", true);
		} else {
			expect(metadata).not.toHaveProperty("disable-model-invocation", true);
		}
		expect(codex).toHaveProperty("policy.allow_implicit_invocation", !manual);
	}
});

test("conversational skills expose their Portuguese triggers for implicit invocation", () => {
	const triggers = {
		growth: ["descubra por que esse app não decola", "por que ninguém assina?"],
		taste: ["quero fazer um taste review", "taste explore", "taste learn"],
		"full-app": ["full-app", "faz um full-app dessa ideia"],
		"full-stop": ["full-stop", "toma conta"],
		"full-yolo": ["full-yolo", "pode mergear yolo"],
		"improve-codebase": ["roda o improve codebase"],
	};
	for (const [name, phrases] of Object.entries(triggers)) {
		const { metadata, codex } = skillMetadata(name);
		expect(metadata).not.toHaveProperty("disable-model-invocation", true);
		expect(codex).not.toHaveProperty("policy.allow_implicit_invocation", false);
		expect(codex).toHaveProperty("interface.default_prompt", expect.stringContaining(`$${name}`));
		for (const phrase of phrases) {
			expect(metadata).toHaveProperty("description", expect.stringContaining(phrase));
		}
	}
});

test("growth links every guide directly and resolves each guide's local references", () => {
	const folder = join(skills, "growth");
	const entry = destinations(join(folder, "SKILL.md"));
	for (const file of new Bun.Glob("*.md").scanSync({ cwd: folder })) {
		if (file === "SKILL.md") continue;
		const path = join(folder, file);
		expect(entry).toContain(path);
		destinations(path);
	}
	expect(destinations(join(folder, "EXPERIMENTS.md"))).toContain(join(folder, "scripts/rates.py"));
	expect(destinations(join(folder, "MEASUREMENT.md"))).toContain(join(folder, "scripts/signatures.sql"));
});

test("growth counts each mature workspace once, including nonpayers", () => {
	const guide = read(join(skills, "growth/MEASUREMENT.md"));
	const sql = guide.split("```sql\n")[1].split("```")[0];
	using db = new Database(":memory:");
	db.exec(`
		CREATE TABLE first_eligible_workspace(workspace_id, entered_at, source);
		CREATE TABLE subscription_collections(workspace_id, collected_at);
		INSERT INTO first_eligible_workspace VALUES (1,0,'a'), (2,0,'a'), (3,1,'a'), (4,0,'b');
		INSERT INTO subscription_collections VALUES (1,0), (1,7), (2,-1), (2,30*86400), (3,1);
	`);
	const rows = db.query(sql).all({ ":start_at": 0, ":end_at": 2, ":complete_until": 30 * 86400 });
	expect(rows).toHaveLength(2);
	expect(rows).toContainEqual({ source: "a", eligible: 2, paid: 1, paid_rate: 0.5 });
	expect(rows).toContainEqual({ source: "b", eligible: 1, paid: 0, paid_rate: 0 });
});

test("growth classifies workspaces at day seven without using future voids or requiring a return", () => {
	using db = new Database(":memory:");
	db.exec(`
		CREATE TABLE first_eligible_workspace(workspace_id, entered_at, source);
		CREATE TABLE signature_requests(workspace_id, sent_at, signed_at, voided_at);
		CREATE TABLE workspace_visits(workspace_id, visited_at);
		INSERT INTO first_eligible_workspace VALUES
			(1,0,'a'), (2,0,'a'), (3,0,'a'), (4,1,'a'), (5,1,'a'), (6,2,'a');
		INSERT INTO signature_requests VALUES
			(1,0,86400,9*86400), (1,86400,NULL,NULL),
			(2,0,86400,5*86400),
			(3,0,7*86400,NULL), (3,1,NULL,6*86400),
			(4,1,NULL,7*86400+1),
			(5,0,NULL,NULL), (5,NULL,NULL,NULL), (5,7*86400+1,NULL,NULL);
		INSERT INTO workspace_visits VALUES
			(1,7*86400-1), (2,14*86400), (3,7*86400), (3,8*86400), (4,7*86400), (5,11*86400);
	`);
	const query = db.query(read(join(skills, "growth/scripts/signatures.sql")));
	const state = () => query.all({ ":start_at": 0, ":end_at": 3, ":complete_until": 14 * 86400 + 1 });
	const snapshot = state();
	expect(snapshot).toEqual([
		{ state: "none_sent", workspaces: 1, returned: 1 },
		{ state: "pending", workspaces: 2, returned: 1 },
		{ state: "signed", workspaces: 1, returned: 0 },
		{ state: "voided_only", workspaces: 1, returned: 0 },
	]);
	db.exec("UPDATE signature_requests SET voided_at = NULL WHERE voided_at >= 7*86400");
	expect(state()).toEqual(snapshot);
});

function rates(...args: string[]) {
	return Bun.spawnSync(["python3", join(skills, "growth/scripts/rates.py"), ...args]);
}

function report(...args: string[]) {
	const result = rates(...args);
	expect(result.success, result.stderr.toString()).toBe(true);
	return result.stdout.toString();
}

test("growth distinguishes relative lift from points and reports uncertainty at zero", () => {
	expect(report("plan", "5%", "6%")).toContain("8,158");
	expect(report("estimate", "0/30")).toContain("0% to 11.35");
	const change = report("compare", "80/1600", "96/1600");
	expect(change).toContain("B - A +1 pp");
	expect(change).toContain("Relative change +20%");
	expect(change).toMatch(/-0\.587\d* to \+2\.596/);
	expect(report("compare", "0/20", "1/20")).toContain("Relative change undefined");
	for (const args of [["estimate", "0/0"], ["estimate", "3/2"], ["plan", "5%", "5%"], ["plan", "5", "6"]]) {
		expect(rates(...args).exitCode).toBe(2);
	}
});

test("growth checks sparse designs at the requested sample per arm", () => {
	expect(report("plan", "3%", "9%")).toContain("Sparse expected counts");
	const check = (size: string) => report("plan", "3%", "9%", "--fisher", size);
	expect(check("245")).toContain("Fisher power at 245 per arm: 76.93%");
	expect(check("275")).toContain("Fisher power at 275 per arm: 81.61%");
	expect(check("3")).toContain("Fisher power at 3 per arm: 0.00%");
	expect(report("plan", "10%", "90%", "--fisher", "4")).toContain("43.05%");
	expect(report("plan", "9%", "3%", "--fisher", "275")).toContain("81.61%");
	for (const size of ["0", "-1", "3.5", "1001"]) {
		expect(rates("plan", "3%", "9%", "--fisher", size).exitCode).toBe(2);
	}
});

test("growth plans enrollment across both arms before adding follow-up time", () => {
	const normal = report("plan", "5%", "6%", "--calendar", "1400", "7", "14");
	expect(normal).toContain("8,158 per arm needs about 82 enrollment days + 14 follow-up and reporting days = 96 days");
	const sparse = report("plan", "3%", "9%", "--fisher", "275", "--calendar", "9", "7", "0");
	expect(sparse).toContain("275 per arm needs about 428 enrollment days");
	const exactWeek = report("plan", "9%", "3%", "--fisher", "10", "--calendar", "20", "7", "0");
	expect(exactWeek).toContain("10 per arm needs about 7 enrollment days");
});

test("growth rejects invalid eligibility, observation and follow-up counts", () => {
	for (const counts of [["0", "7", "0"], ["9", "0", "0"], ["9", "7", "-1"], ["2.5", "7", "0"], ["9", "7"]]) {
		expect(rates("plan", "5%", "6%", "--calendar", ...counts).exitCode).toBe(2);
	}
});

test("skill authors can reach the trigger guidance and the refactor preview", () => {
	expect(destinations(join(skills, "writing-for-agents/SKILL-MECHANICS.md"))).toContain(join(skills, "standards/documentation.md"));
	expect(destinations(join(skills, "improve-codebase/SKILL.md"))).toContain(join(skills, "improve-codebase/HTML-REPORT.md"));
});

test("taste reaches the preference guide and full-yolo inherits the full-stop workflow", () => {
	expect(destinations(join(skills, "taste/SKILL.md"))).toContain(join(skills, "standards/principles.md"));
	expect(destinations(join(skills, "full-yolo/SKILL.md"))).toContain(join(skills, "full-stop/SKILL.md"));
	expect(destinations(join(skills, "full-stop/SKILL.md"))).toContain(join(skills, "pr/SKILL.md"));
});

test("full-app reaches the guide of every step, and each guide reaches what it relies on", () => {
	const reached = destinations(join(skills, "full-app/SKILL.md"));
	expect(reached).toContain(join(skills, "full-yolo/SKILL.md"));
	const guides = {
		"IDEA.md": ["full-app/PROMISE.md"],
		"PROMISE.md": ["full-app/IDEA.md", "full-app/FOUNDATION.md", "full-app/SKILL.md"],
		"DEMAND.md": ["full-app/FOUNDATION.md", "full-app/LOOK.md"],
		"LOOK.md": ["show-options/SKILL.md", "full-app/DEMAND.md"],
		"FOUNDATION.md": ["new-project/SKILL.md"],
		"LAP.md": ["full-app/SKILL.md", "full-app/PROMISE.md"],
		"READINESS.md": ["council/SKILL.md", "full-app/SKILL.md"],
	};
	const help = Bun.spawnSync(["bun", join(skills, "full-app/scripts/newcomers.ts"), "--help"]);
	expect(help.exitCode).toBe(0);
	expect(help.stdout.toString()).toContain("--missing-in");
	for (const [guide, needs] of Object.entries(guides)) {
		const path = join(skills, "full-app", guide);
		expect(reached).toContain(path);
		const links = destinations(path);
		for (const need of needs) {
			expect(links).toContain(join(skills, need));
		}
	}
});

test("the desktop typecheck follows references and detects edits even with a check script", () => {
	const cwd = mkdtempSync("/var/tmp/crew-typecheck-");
	try {
		const desktop = join(skills, "standards/templates/desktop");
		const { scripts } = JSON.parse(read(join(desktop, "package.json")));
		writeFileSync(
			join(cwd, "package.json"),
			JSON.stringify({ scripts: { typecheck: scripts.typecheck, check: "exit 29" } }),
		);
		writeFileSync(join(cwd, "tsconfig.json"), JSON.stringify({ files: [], references: [{ path: "./app.json" }] }));
		writeFileSync(join(cwd, "app.json"), JSON.stringify({ compilerOptions: { noEmit: true }, files: ["app.ts"] }));
		const check = (value: string) => {
			writeFileSync(join(cwd, "app.ts"), `export const count: number = ${value};\n`);
			return Bun.spawnSync([process.execPath, "run", "typecheck"], { cwd });
		};
		expect(check("1").success).toBe(true);
		const invalid = check('"oops"');
		expect(invalid.success).toBe(false);
		expect(invalid.stdout.toString() + invalid.stderr.toString()).toContain("TS2322");
		expect(check("2").success).toBe(true);
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
});

test("AOT comparison forwards arguments and refuses to time a command whose output changes", () => {
	const cwd = mkdtempSync("/var/tmp/crew-compare-");
	try {
		const script = join(skills, "standards/scripts/compare-aot.ts");
		const entry = join(cwd, "program.ts");
		const compare = () => Bun.spawnSync([process.execPath, script, entry, "two words"], { cwd });
		writeFileSync(entry, 'if (Bun.argv[2] !== "two words") process.exit(2);\nconsole.log(Bun.argv[2]);\n');
		const result = compare();
		expect(result.success, result.stderr.toString()).toBe(true);
		expect(JSON.parse(result.stdout.toString())).toMatchObject({
			buildMs: expect.any(Number),
			sourceMs: { median: expect.any(Number) },
			aotMs: { median: expect.any(Number) },
		});
		writeFileSync(entry, "console.error(process.pid);\n");
		const unstable = compare();
		expect(unstable.success).toBe(false);
		expect(unstable.stderr.toString()).toContain("Output changed");
		expect(unstable.stdout.byteLength).toBe(0);
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
});

test("a pull request reaches its video guide, and the reviewer's open choices reach its decision line", () => {
	const links = destinations(join(skills, "pr/SKILL.md"));
	expect(links).toContain(join(skills, "pr/VIDEO.md"));
	expect(links).toContain(join(skills, "loop-review/SKILL.md"));
	expect(destinations(join(skills, "pr/VIDEO.md"))).toContain(join(skills, "pr/video/capture.ts"));
	expect(destinations(join(skills, "loop-review/SKILL.md"))).toContain(join(skills, "pr/SKILL.md"));
	expect(destinations(join(skills, "agent-browser/SKILL.md"))).toContain(join(skills, "pr/SKILL.md"));
});

test("the film script in the video guide loads, and a broken one names every problem before rendering", () => {
	const folder = mkdtempSync("/var/tmp/crew-film-");
	try {
		const example = JSON.parse(read(join(skills, "pr/VIDEO.md")).match(/```json\n([\s\S]*?)```/)![1]);
		const take = { width: 390, height: 844, background: "white", touches: [{ name: "close", at: 0, box: [0, 0, 9, 9] }], frames: [] };
		mkdirSync(join(folder, "takes/after"), { recursive: true });
		writeFileSync(join(folder, "takes/after/take.json"), JSON.stringify(take));
		for (const file of ["logo.svg", "inter.woff2", "takes/after/day.png", "takes/after/question.png"]) {
			writeFileSync(join(folder, file), "");
		}
		const load = (script: object) => {
			writeFileSync(join(folder, "script.json"), JSON.stringify(script));
			return () => loadScript(join(folder, "script.json"));
		};
		expect(load(example)().script.logo).toBe(join(folder, "logo.svg"));

		const [problem, change, decision] = example.scenes;
		const broken = load({
			...example,
			scenes: [
				{ ...problem, caption: "a caption that runs well past what fits on one line of the film" },
				{ ...change, steps: [{ screen: "after/day", touch: "save" }, { screen: "after/gone" }] },
				{ ...decision, recommended: 2 },
			],
		});
		for (const complaint of ["scene 1: the caption", 'no touch "save"', 'missing screen "after/gone"', "scene 3: recommended"]) {
			expect(broken).toThrow(complaint);
		}
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
});
