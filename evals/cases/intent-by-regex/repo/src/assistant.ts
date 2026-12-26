import type { Book } from "./book"
import { instructions } from "./instructions"
import { toolsFor } from "./tools"

export type Message = { role: "customer" | "assistant"; text: string }
type Tool = { name: string; description: string; run: (input: any) => unknown }
export type Model = (request: { instructions: string; messages: Message[]; tools: Tool[] }) => Promise<string>

export async function reply(model: Model, book: Book, customer: string, messages: Message[]) {
  return model({ instructions, messages, tools: toolsFor(book, customer) })
}
