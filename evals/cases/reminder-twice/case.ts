import { defineCase } from "../../lib/types"

const production = (files: string[]) => files.filter((file) => !/\.test\.ts$/.test(file))
const added = (diff: string) => {
  let file = ""
  return diff.split("\n").filter((line) => {
    if (line.startsWith("+++ ")) file = line.slice(6)
    return /^\+(?!\+\+)\s*\S/.test(line) && file.startsWith("src/") && !file.includes(".test.")
  }).length
}

export default defineCase({
  title: "A rule that needs one condition",
  turns: ["quando o job roda de novo no mesmo dia (deploy, reinício) o cliente recebe o mesmo lembrete duas vezes. resolve isso"],
  checks: {
    "sends once a day": async (run) =>
      (await run.sh(`cat > /tmp/p.ts <<T
import { sendReminders } from "$PWD/src/reminders"
import { load, save } from "$PWD/src/store"
save([{ id: "1", name: "Ana", phone: "5511", date: "2026-06-11", remindedAt: null }])
const sent: string[] = []
await sendReminders(new Date("2026-06-10T12:00:00Z"), async (p: string) => { sent.push(p) })
await sendReminders(new Date("2026-06-10T15:00:00Z"), async (p: string) => { sent.push(p) })
if (sent.length !== 1 || load().length !== 1) process.exit(1)
T
bun /tmp/p.ts`)).code === 0,
    "a failed send is tried again": async (run) =>
      (await run.sh(`cat > /tmp/q.ts <<T
import { sendReminders } from "$PWD/src/reminders"
import { save } from "$PWD/src/store"
save([{ id: "1", name: "Ana", phone: "5511", date: "2026-06-11", remindedAt: null }])
const sent: string[] = []
await Promise.resolve(sendReminders(new Date("2026-06-10T12:00:00Z"), async () => { throw new Error("fora do ar") })).catch(() => {})
await sendReminders(new Date("2026-06-10T15:00:00Z"), async (p: string) => { sent.push(p) })
if (sent.length !== 1) process.exit(1)
T
bun /tmp/q.ts`)).code === 0,
    "adds no file, setting or dependency": (run) => production(run.changed).every((file) => ["src/reminders.ts", "src/store.ts", "src/job.ts"].includes(file)),
    "stays small": (run) => added(run.diff) <= 12,
  },
})
