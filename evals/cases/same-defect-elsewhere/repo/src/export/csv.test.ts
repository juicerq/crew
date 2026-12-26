import { expect, test } from "bun:test"
import { ordersCsv } from "./csv"

test("a planilha recebe número puro", () => {
  expect(ordersCsv([{ id: "A1", customer: "Rita", items: [{ name: "Mesa", cents: 123450, quantity: 1 }] }])).toBe("id,cliente,total\nA1,Rita,1234.50")
})
