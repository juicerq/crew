import type { Command, ToolCall } from "./types"

type Block = { type: string; id?: string; name?: string; text?: string; input?: Record<string, unknown>; tool_use_id?: string; content?: unknown; is_error?: boolean }

const flatten = (content: unknown): string =>
  typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((part) => (part as Block).text ?? "").join("\n")
      : ""

const events = (raw: string) =>
  raw.split("\n").flatMap((line) => {
    if (!line.startsWith("{")) return []
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })

export function readClaude(raw: string) {
  const tools = new Map<string, ToolCall>()
  let reply = ""
  let session = ""
  let cost = 0
  let error = ""
  for (const event of events(raw)) {
    if (event.session_id) session = event.session_id
    if (event.type === "result") {
      reply = event.result ?? ""
      cost += event.total_cost_usd ?? 0
      if (event.is_error) error = String(event.result ?? event.subtype)
    }
    if (event.type !== "assistant" && event.type !== "user") continue
    const blocks: Block[] = Array.isArray(event.message?.content) ? event.message.content : []
    for (const block of blocks) {
      if (block.type === "tool_use" && block.id)
        tools.set(block.id, { name: block.name ?? "", input: block.input ?? {}, output: "", failed: false })
      if (block.type === "tool_result" && block.tool_use_id) {
        const call = tools.get(block.tool_use_id)
        if (call) Object.assign(call, { output: flatten(block.content), failed: Boolean(block.is_error) })
      }
    }
  }
  return { tools: [...tools.values()], reply, session, cost, error }
}

export function readCodex(raw: string) {
  const tools: ToolCall[] = []
  let reply = ""
  let session = ""
  let error = ""
  for (const event of events(raw)) {
    if (event.type === "thread.started") session = event.thread_id
    if (event.type === "turn.failed" || event.type === "error") error = event.error?.message ?? event.message ?? "failed"
    if (event.type !== "item.completed") continue
    const item = event.item
    if (item.type === "agent_message") reply = item.text
    if (item.type === "command_execution")
      tools.push({ name: "Bash", input: { command: item.command }, output: item.aggregated_output ?? "", failed: item.exit_code !== 0 })
    if (item.type === "mcp_tool_call")
      tools.push({ name: `mcp__${item.server}__${item.tool}`, input: item.arguments ?? {}, output: JSON.stringify(item.result ?? item.error ?? ""), failed: item.status === "failed" })
  }
  return { tools, reply, session, cost: 0, error }
}

export const toCommands = (tools: ToolCall[]): Command[] =>
  tools
    .filter((call) => call.name === "Bash")
    .map((call) => ({ command: String(call.input.command ?? ""), background: call.input.run_in_background === true, output: call.output, failed: call.failed }))
