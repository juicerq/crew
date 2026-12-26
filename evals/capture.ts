import { createReadStream } from "node:fs"
import { mkdir } from "node:fs/promises"
import { join } from "node:path"
import { createInterface } from "node:readline"

const [session, message, name, complaint] = process.argv.slice(2)
if (!complaint) throw new Error("Usage: bun capture.ts <session.jsonl> <assistant message id> <moment name> <what the user said next>")

type Row = { uuid?: string; parentUuid?: string | null; type?: string; isSidechain?: boolean; isMeta?: boolean; cwd?: string; sessionId?: string; toolUseResult?: unknown; message?: { id?: string; content?: unknown; usage?: Record<string, number> } }
const words = (content: unknown) => (typeof content === "string" ? content : Array.isArray(content) && content.every((part) => part.type === "text") ? content.map((part) => part.text).join("\n") : "")
const conversation = new Set(["user", "assistant", "attachment", "system"])
const rows = new Map<string, { row: Row; line: string }>()
let target: Row | undefined
let recorded = ""

for await (const line of createInterface({ input: createReadStream(session) })) {
  if (line.length > 4_000_000 || !line.includes('"uuid"')) continue
  const row: Row = JSON.parse(line)
  if (!row.uuid || row.isSidechain || !conversation.has(row.type ?? "")) continue
  rows.set(row.uuid, { row, line })
  if (row.message?.id === message) {
    target ??= row
    recorded += words(row.message.content)
  } else if (target) break
}
if (!target) throw new Error("Message not found in this session")

const chain: { row: Row; line: string }[] = []
for (let id = target.parentUuid; id; ) {
  const entry = rows.get(id)
  if (!entry) break
  chain.unshift(entry)
  id = entry.row.parentUuid
}

const last = chain.at(-1)
const asked = last?.row.type === "user" && !last.row.isMeta ? words(last.row.message?.content) : ""
if (asked) chain.pop()

const known = chain
  .filter(({ row }) => row.type === "user" && !row.isMeta)
  .map(({ row }) => words(row.message?.content))
  .filter((text) => text && !text.startsWith("<"))
  .map((text) => text.slice(0, 700))
  .slice(-12)

const folder = join(import.meta.dir, "local/moments", name)
await mkdir(folder, { recursive: true })
await Bun.write(join(folder, "transcript.jsonl"), `${chain.map((entry) => entry.line).join("\n")}\n`)
const usage = target.message?.usage ?? {}
const context = (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0)
await Bun.write(join(folder, "moment.json"), JSON.stringify({ session: target.sessionId, cwd: target.cwd, context, ask: asked, complaint, recorded, known }, null, 2))
console.log(name, `${chain.length} rows`, `${context} tokens`, asked ? `asked: ${asked.slice(0, 80)}` : "mid-turn")
