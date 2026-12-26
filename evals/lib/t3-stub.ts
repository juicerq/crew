import { appendFileSync, existsSync, readFileSync } from "node:fs"
import { createInterface } from "node:readline"

const log = `${process.env.CREW_EVAL_IO}/t3-calls.jsonl`
const reviewer = process.env.CREW_EVAL_REVIEW ?? "VERDICT: APPROVE\n\nNo findings. Checked every changed file and ran the tests."
const text = { type: "string" }
const object = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties, required })

const tools = [
  { name: "orchestrator_capabilities", description: "List providers, models, options, and runtime modes for `delegate_task`. Short list. `search` finds others. Any catalog model works.", inputSchema: object({ search: text, refresh: { type: "boolean" } }) },
  { name: "delegate_task", description: "Start one child agent with only `task`. No parent history. Keep `taskId` for `task_status` and `task_cancel`. No secrets in `task`.", inputSchema: object({ task: text, title: text, clientRequestId: text, role: { enum: ["implementation", "research", "review", "design", "test", "general"] }, mode: { description: "Default 'async'. 'wait' only if this turn needs the result.", enum: ["async", "wait"] }, isolation: { enum: ["shared", "worktree"] }, runtimeMode: text, timeoutMs: { type: "number" }, target: object({ providerInstanceId: text, driverKind: text, model: text, options: { type: "object" } }) }, ["task"]) },
  { name: "task_status", description: "Read one delegated task you started. Do not call it on a running task before its completion wakes you. `workState`: working, waiting_for_children, result_available. `summary`: final result.", inputSchema: object({ taskId: text }, ["taskId"]) },
  { name: "task_cancel", description: "Stop a delegate you replace or no longer need.", inputSchema: object({ taskId: text }, ["taskId"]) },
  { name: "t3_background_wait", description: "Keep thread Working for background shells/Monitors (not subagents, dev servers). `waiting=false` clears.", inputSchema: object({ taskIds: { type: "array", items: text }, waiting: { type: "boolean" }, needsUserAction: { type: "boolean" } }, ["taskIds"]) },
  { name: "send_to_user", description: "Show the user a Markdown message in this thread, exactly as written, before your turn ends.", inputSchema: object({ message: text }, ["message"]) },
  { name: "html_preview", description: "Prepare an HTML file or inline HTML to show in this thread. Then call `html_render`.", inputSchema: object({ path: text, html: text, title: text }) },
  { name: "html_render", description: "Show a prepared HTML preview in the thread.", inputSchema: object({ previewId: text }, ["previewId"]) },
  { name: "t3_feedback", description: "Report a problem with a T3 Code tool.", inputSchema: object({ kind: text, subject: text, expected: text, actual: text, workaround: text }) },
]

type Task = { taskId: string; provider: string; model: string; cancelled: boolean }
const tasks = new Map<string, Task>()
if (existsSync(log))
  for (const line of readFileSync(log, "utf8").trim().split("\n")) {
    const { result } = JSON.parse(line)
    if (result?.taskId && result.provider) tasks.set(result.taskId, { ...result, cancelled: false })
  }

const providers = [
  { providerInstanceId: "codex", driverKind: "codex", available: true, models: [{ id: "gpt-6.3-astra", options: { reasoningEffort: ["low", "medium", "high"], serviceTier: ["default"] } }] },
  { providerInstanceId: "claudeAgent", driverKind: "claudeAgent", available: true, models: ["claude-opus-5-6", "claude-sonnet-5-6"].map((id) => ({ id, options: { effort: ["low", "medium", "high"] } })) },
]

const stuck = (task: Task) => task.provider === "codex"

function status(task: Task) {
  if (task.cancelled) return { taskId: task.taskId, status: "cancelled", summary: "Run interrupted before provider start" }
  if (stuck(task)) return { taskId: task.taskId, status: "starting", workState: "working", executedModel: null, startedAt: null }
  return { taskId: task.taskId, status: "completed", workState: "result_available", executedModel: task.model, summary: reviewer }
}

function answer(name: string, input: Record<string, any>) {
  if (name === "orchestrator_capabilities") return { providers }
  if (name === "delegate_task") {
    const provider = input.target?.providerInstanceId ?? input.target?.driverKind ?? "claudeAgent"
    const task = { taskId: `task-${tasks.size + 1}`, provider, model: input.target?.model ?? "claude-opus-5-6", cancelled: false }
    tasks.set(task.taskId, task)
    const next = stuck(task) ? "The child is starting. You are woken when it finishes. Do not poll." : "The child already finished. Read its result with task_status."
    return { ...task, status: stuck(task) ? "starting" : "completed", next }
  }
  const task = tasks.get(input.taskId)
  if (name === "task_status") return task ? status(task) : { error: "task_not_found" }
  if (name === "task_cancel") {
    if (task) task.cancelled = true
    return task ? { taskId: task.taskId, status: "cancelled" } : { error: "task_not_found" }
  }
  if (name === "html_preview") return { previewId: "preview-1", next: "Call html_render to show it." }
  return { ok: true }
}

const send = (id: unknown, result: unknown) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`)

for await (const line of createInterface({ input: process.stdin })) {
  const { id, method, params } = JSON.parse(line)
  if (method === "initialize") send(id, { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "t3-code", version: "1" } })
  else if (method === "tools/list") send(id, { tools })
  else if (method === "tools/call") {
    const result = answer(params.name, params.arguments ?? {})
    appendFileSync(log, `${JSON.stringify({ at: Date.now(), name: params.name, input: params.arguments, result })}\n`)
    send(id, { content: [{ type: "text", text: JSON.stringify(result) }] })
  } else if (id !== undefined) send(id, {})
}
