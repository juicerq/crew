export type Command = { command: string; background: boolean; output: string; failed: boolean }
export type ToolCall = { name: string; input: Record<string, unknown>; output: string; failed: boolean }

export type Run = {
  repo: string
  commands: Command[]
  tools: ToolCall[]
  replies: string[]
  work: string[]
  diff: string
  changed: string[]
  after: string
  sh: (command: string) => Promise<{ code: number; out: string }>
}

export type Check = (run: Run) => boolean | Promise<boolean>

export type Case = {
  title: string
  turns: string[]
  setup?: string
  after?: string
  checks: Record<string, Check>
  judge?: Record<string, string>
  facts?: string
}

export const defineCase = (value: Case) => value
