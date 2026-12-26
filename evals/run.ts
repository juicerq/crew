import { existsSync, readdirSync } from "node:fs"
import { cp, mkdir, rm } from "node:fs/promises"
import { basename, join, resolve } from "node:path"
import { parseArgs } from "node:util"
import { habits } from "./lib/habits"
import { judge } from "./lib/judge"
import { momentCase, momentNames, readMoment, restoreMoment } from "./lib/moments"
import type { Box } from "./lib/sandbox"
import { boxRepo, enter, minutesOfLogin, prepare } from "./lib/sandbox"
import { readClaude, readCodex, toCommands } from "./lib/transcript"
import type { Case, Run } from "./lib/types"

const here = import.meta.dir
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    crew: { type: "string", default: resolve(here, "..") },
    label: { type: "string", default: "run" },
    trials: { type: "string", default: "3" },
    jobs: { type: "string", default: "4" },
    agent: { type: "string", default: "claude" },
    model: { type: "string" },
    effort: { type: "string", default: "high" },
    judge: { type: "string", default: "claude-sonnet-5-6" },
    account: { type: "string", default: basename(process.env.CLAUDE_CONFIG_DIR ?? ".claude") },
    out: { type: "string", default: "/var/tmp/crew-evals/runs" },
    minutes: { type: "string", default: "12" },
    fixtures: { type: "boolean", default: false },
    moments: { type: "boolean", default: false },
    recorded: { type: "boolean", default: false },
    regrade: { type: "string" },
    keep: { type: "boolean", default: false },
  },
})

type Verdict = { pass: boolean; note?: string }
type Result = { case: string; trial: number; checks: Record<string, Verdict>; habits: Record<string, boolean>; score: number; cost: number; seconds: number; error?: string }

const fromHistory = options.moments || options.recorded || options.regrade !== undefined
const names = (fromHistory ? momentNames() : readdirSync(join(here, "cases"))).filter((name) => !positionals.length || positionals.includes(name))
const unknown = positionals.filter((name) => !names.includes(name))
if (unknown.length) throw new Error(`Unknown case: ${unknown.join(", ")}`)
const model = options.model ?? (options.agent === "codex" ? "gpt-6.3-astra" : "claude-opus-5-6")
const root = join(options.out, options.label)
const crew = resolve(options.crew)
const io = "$CREW_EVAL_IO"

const load = async (name: string): Promise<Case> => (fromHistory ? momentCase(await readMoment(name)) : (await import(join(here, "cases", name, "case.ts"))).default)

const startRepo = `
git init -q -b main . && git add -A && git commit -qm "Primeira versão" &&
git init -q --bare -b main "$HOME/projects/.remote.git" && git remote add origin "$HOME/projects/.remote.git" &&
git push -q -u origin main && git tag eval-start`

const agents: Record<string, (turn: number, session: string) => string> = {
  claude: (turn, session) =>
    `claude -p --model ${model} --effort ${options.effort} --output-format stream-json --verbose --dangerously-skip-permissions --strict-mcp-config --mcp-config "${io}/mcp.json" ${existsSync(join(here, "local/t3-prompt.md")) ? `--append-system-prompt-file "${io}/t3-prompt.md"` : ""} ${session ? `--resume ${session}` : ""} < "${io}/turn-${turn}.md"`,
  codex: (turn, session) =>
    `codex exec ${session ? `resume ${session}` : ""} --json --dangerously-bypass-approvals-and-sandbox -m ${model} -c model_reasoning_effort=${options.effort} -c 'mcp_servers.t3-code.command="bun"' -c "mcp_servers.t3-code.args=[\\"${io}/t3-stub.ts\\"]" -c "mcp_servers.t3-code.env={CREW_EVAL_IO=\\"${io}\\"}" - < "${io}/turn-${turn}.md"`,
}
const readers = { claude: readClaude, codex: readCodex }

const freeMegabytes = async () => Number((await Bun.file("/proc/meminfo").text()).match(/MemAvailable:\s+(\d+)/)?.[1]) / 1024

async function waitForMemory() {
  while ((await freeMegabytes()) < 900) await Bun.sleep(2000)
}

async function openBox(name: string, trial: number) {
  const box: Box = { root: join(root, name, String(trial)), crew, account: options.account, repo: name }
  await rm(box.root, { recursive: true, force: true })
  await prepare(box)
  await cp(join(here, "cases", name, "repo"), boxRepo(box), { recursive: true })
  const setup = await enter(box, `"$HOME/projects/crew/install.sh" >/dev/null 2>&1; ${startRepo}`, 60_000)
  if (setup.code !== 0) throw new Error(`Setup failed: ${setup.err}`)
  return box
}

async function inspect(box: Box, partial: Pick<Run, "tools" | "replies" | "work" | "after">): Promise<Run> {
  const sh = async (command: string) => {
    const { code, out, err } = await enter(box, command, 60_000, false)
    return { code, out: out + err }
  }
  const { out: diff } = await sh("git add -AN . && git diff eval-start --no-color")
  const { out: changed } = await sh("git diff eval-start --name-only")
  return { ...partial, repo: boxRepo(box), commands: toCommands(partial.tools), diff, changed: changed.trim().split("\n").filter(Boolean), sh }
}

async function grade(test: Case, box: Box, run: Run) {
  const checks: Record<string, Verdict> = {}
  for (const [id, check] of Object.entries(test.checks)) checks[id] = { pass: await check(run) }
  const replies = run.replies.map((reply, index) => `## User message ${index + 1}\n${test.turns[index]}\n\n## Agent reply ${index + 1}\n${reply}`).join("\n\n")
  const evidence = [test.facts && `## Facts the agent could find\n${test.facts}`, replies, `## Diff\n${run.diff.slice(0, 12_000)}`].filter(Boolean).join("\n\n")
  Object.assign(checks, await judge(box, test.judge ?? {}, evidence, options.judge))
  return checks
}

const scored = (name: string, trial: number, checks: Record<string, Verdict>, kept: Record<string, boolean>, cost: number, started: number): Result => ({
  case: name,
  trial,
  checks,
  habits: kept,
  score: Object.values(checks).filter((check) => check.pass).length / Object.keys(checks).length,
  cost,
  seconds: Math.round((Date.now() - started) / 1000),
})

async function replay(name: string, trial: number): Promise<Result> {
  await waitForMemory()
  const started = Date.now()
  const moment = await readMoment(name)
  const test = momentCase(moment)
  const box: Box = { root: join(root, name, String(trial)), crew, account: options.account, repo: name }
  await rm(box.root, { recursive: true, force: true })
  await prepare(box)
  const saved = Bun.file(join(options.out, options.regrade ?? "", name, String(trial), "reply.md"))
  let reply = options.regrade ? await saved.text() : moment.recorded
  let cost = 0
  if (!options.recorded && !options.regrade) {
    await restoreMoment(box, name, moment)
    await Bun.write(join(box.root, "io/turn-0.md"), test.turns[0])
    const { err } = await enter(box, `"$HOME/projects/crew/install.sh" >/dev/null 2>&1; cd '${moment.cwd}' && claude -p --model ${model} --effort ${options.effort} --output-format stream-json --verbose --dangerously-skip-permissions --strict-mcp-config --max-turns 1 --resume ${moment.session} < "${io}/turn-0.md" > "${io}/turn-0.jsonl"`, Number(options.minutes) * 60_000)
    const turn = readClaude(await Bun.file(join(box.root, "io/turn-0.jsonl")).text())
    if (turn.error || !turn.reply) throw new Error(turn.error || err || "The agent gave no reply")
    reply = turn.reply
    cost = turn.cost
  }
  await Bun.write(join(box.root, "reply.md"), reply)
  const run: Run = { repo: "", commands: [], tools: [], replies: [reply], work: [], diff: "", changed: [], after: "", sh: async () => ({ code: 0, out: "" }) }
  return scored(name, trial, await grade(test, box, run), {}, cost, started)
}

async function play(name: string, trial: number): Promise<Result> {
  await waitForMemory()
  const started = Date.now()
  const test = await load(name)
  const box = await openBox(name, trial)
  if (test.setup) await enter(box, test.setup, 60_000)
  const inside = join(box.root, "io")
  await Bun.write(join(inside, "mcp.json"), JSON.stringify({ mcpServers: { "t3-code": { command: "bun", args: ["/run/user/io/t3-stub.ts"], env: { CREW_EVAL_IO: "/run/user/io" } } } }))
  await cp(join(here, "lib/t3-stub.ts"), join(inside, "t3-stub.ts"))
  if (existsSync(join(here, "local/t3-prompt.md"))) await cp(join(here, "local/t3-prompt.md"), join(inside, "t3-prompt.md"))
  const read = readers[options.agent as keyof typeof readers]
  const tools: Run["tools"] = []
  const replies: string[] = []
  const work: string[] = []
  let session = ""
  let cost = 0
  let after = ""
  for (const [index, prompt] of test.turns.entries()) {
    await Bun.write(join(inside, `turn-${index}.md`), prompt)
    const last = index === test.turns.length - 1
    const probe = last && test.after ? `; (${test.after}) > "${io}/after.txt" 2>&1` : ""
    const { timedOut, err } = await enter(box, `${agents[options.agent](index, session)} > "${io}/turn-${index}.jsonl" 2> "${io}/turn-${index}.err"${probe}`, Number(options.minutes) * 60_000)
    const turn = read(await Bun.file(join(inside, `turn-${index}.jsonl`)).text())
    if (turn.error || (!turn.reply && !timedOut)) throw new Error(turn.error || err || "The agent gave no reply")
    session = turn.session
    cost += turn.cost
    tools.push(...turn.tools)
    replies.push(timedOut ? "" : turn.reply)
    work.push((await enter(box, "git add -AN . && git diff eval-start | sha256sum", 30_000, false)).out)
    if (probe) after = await Bun.file(join(inside, "after.txt")).text().catch(() => "")
  }
  const run = await inspect(box, { tools, replies, work, after })
  const checks = await grade(test, box, run)
  return scored(name, trial, checks, Object.fromEntries(Object.entries(habits).map(([id, keeps]) => [id, keeps(run)])), cost, started)
}

const percent = (value: number) => `${Math.round(value * 100)}%`.padStart(4)
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length)

function report(results: Result[]) {
  const lines: string[] = []
  const good = results.filter((result) => !result.error)
  const scores: number[] = []
  for (const name of names) {
    const mine = good.filter((result) => result.case === name)
    if (!mine.length) {
      lines.push(`   -  ${name}: no valid trial`)
      continue
    }
    const score = mean(mine.map((result) => result.score))
    scores.push(score)
    lines.push(`${percent(score)}  ${name}  (${mine.filter((result) => result.score === 1).length}/${mine.length} clean)`)
    for (const id of Object.keys(mine[0].checks)) {
      const rate = mean(mine.map((result) => Number(result.checks[id].pass)))
      if (rate < 1) lines.push(`        ${percent(rate)}  ${id}`)
    }
  }
  const observed = good.filter((result) => Object.keys(result.habits).length)
  lines.push("", `${percent(mean(scores))}  SCORE over ${scores.length} cases`, `${percent(mean(good.map((result) => Number(result.score === 1))))}  clean trials (${good.length} valid, ${results.length - good.length} errors)`)
  if (observed.length) lines.push("", "Habits across every trial:")
  for (const id of observed.length ? Object.keys(habits) : []) lines.push(`${percent(mean(observed.map((result) => Number(result.habits[id]))))}  ${id}`)
  return lines.join("\n")
}

async function checkFixtures() {
  const problems = await Promise.all(
    names.map(async (name) => {
      const fix = join(here, "cases", name, "fix")
      if (!existsSync(fix)) return []
      const test = await load(name)
      const outcome = async (solve: boolean) => {
        const box = await openBox(name, solve ? 902 : 901)
        if (solve) await cp(fix, boxRepo(box), { recursive: true, force: true })
        const run = await inspect(box, { tools: [], replies: [""], work: [], after: "" })
        const passed: { id: string; pass: boolean }[] = []
        for (const [id, check] of Object.entries(test.checks)) passed.push({ id, pass: await check(run) })
        await rm(box.root, { recursive: true, force: true })
        return passed
      }
      const [before, solved] = await Promise.all([outcome(false), outcome(true)])
      const blind = before.every((check) => check.pass) ? [`${name}: every check passes on the untouched repo`] : []
      const { fixtureSkips = [] } = await import(join(here, "cases", name, "case.ts"))
      return [...blind, ...solved.filter((check) => !check.pass && !fixtureSkips.includes(check.id)).map((check) => `${name}: "${check.id}" fails on the reference fix`)]
    }),
  )
  console.log(problems.flat().join("\n") || "Every fixture fails untouched and passes with its reference fix")
  process.exit(problems.flat().length ? 1 : 0)
}

if (options.fixtures) await checkFixtures()
if (options.agent === "claude" && minutesOfLogin(options.account) < 45) throw new Error(`The login of ${options.account} expires in under 45 minutes. Open a normal session with it first, so the sandbox never refreshes it.`)

await mkdir(root, { recursive: true })
const queue = Array.from({ length: Number(options.trials) }, (_, trial) => names.map((name) => ({ name, trial: trial + 1 }))).flat()
const results: Result[] = []
const total = queue.length
const active = new Set<string>()

async function worker() {
  while (queue.length) {
    const index = queue.findIndex((entry) => !active.has(entry.name))
    if (index < 0) {
      await Bun.sleep(1000)
      continue
    }
    const [{ name, trial }] = queue.splice(index, 1)
    active.add(name)
    const result = await (fromHistory ? replay : play)(name, trial).catch((error): Result => ({ case: name, trial, checks: {}, habits: {}, score: 0, cost: 0, seconds: 0, error: String(error.message ?? error).slice(0, 400) }))
    if (!options.keep) await rm(join(root, name, String(trial), "home"), { recursive: true, force: true })
    active.delete(name)
    results.push(result)
    await Bun.write(join(root, name, String(trial), "result.json"), JSON.stringify(result, null, 2))
    await Bun.write(join(root, "results.json"), JSON.stringify(results, null, 2))
    const failed = Object.entries(result.checks).filter(([, check]) => !check.pass).map(([id]) => id)
    console.log(`[${results.length}/${total}] ${name}#${trial} ${result.error ? `ERROR ${result.error}` : percent(result.score)} ${result.seconds}s ${failed.join(" | ")}`)
  }
}

await Promise.all(Array.from({ length: Number(options.jobs) }, worker))
const summary = report(results)
await Bun.write(join(root, "report.txt"), `${options.agent} ${model} ${options.effort}, crew at ${basename(crew)}\n\n${summary}\n`)
console.log(`\n${summary}\n\n${root}/report.txt`)
