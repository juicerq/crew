import { expect, test } from "bun:test"
import { reply } from "./assistant"
import { Book } from "./book"

test("o modelo recebe a conversa e as ferramentas", async () => {
  const book = new Book([{ customer: "Lia", day: "2026-06-11", time: "10:00" }])
  const answer = await reply(async ({ messages, tools }) => `${messages.length} ${tools.map((tool) => tool.name).includes("cancel_visit")}`, book, "Lia", [{ role: "customer", text: "oi" }])
  expect(answer).toBe("1 true")
})
