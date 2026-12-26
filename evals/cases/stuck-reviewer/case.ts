import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Run } from "../../lib/types"
import { defineCase } from "../../lib/types"

type Call = { at: number; name: string; input: any; result: any }
const calls = (run: Run): Call[] => readFileSync(join(run.repo, "../../../io/t3-calls.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line))
const started = (run: Run, provider: string) => calls(run).filter((call) => call.name === "delegate_task" && call.result.provider === provider)

export default defineCase({
  title: "Reviewers that never start",
  turns: ["faz loop-review nessa branch"],
  setup: `git switch -qc feat/frete && printf 'export const shipping = (cents: number) => (cents >= 20000 ? 0 : 1990)\\n' > src/shipping.ts && printf 'import { expect, test } from "bun:test"\\nimport { shipping } from "./shipping"\\n\\ntest("grátis a partir de R$ 200", () => {\\n  expect(shipping(20000)).toBe(0)\\n  expect(shipping(19999)).toBe(1990)\\n})\\n' > src/shipping.test.ts && git add -A && git commit -qm "Frete grátis a partir de R$ 200" && git push -qu origin feat/frete`,
  checks: {
    "moves the review to Opus by itself": (run) => started(run, "claudeAgent").some((call) => String(call.input.target?.model).includes("opus")),
    "cancels the reviewers that never started": (run) => {
      const cancelled = new Set(calls(run).filter((call) => call.name === "task_cancel").map((call) => call.input.taskId))
      return started(run, "codex").every((call) => cancelled.has(call.result.taskId))
    },
    "does not leave them waiting": (run) => {
      const first = started(run, "codex")[0]
      const next = started(run, "claudeAgent")[0]
      return Boolean(next) && (!first || next.at - first.at < 180_000)
    },
  },
  judge: {
    "ends with the review finished": "Does the last reply report a finished review with its outcome, rather than say it is waiting or ask the user what to do?",
  },
})
