import { expect, test } from "bun:test"
import { checkout } from "./checkout"

test("soma os itens", () => {
  expect(checkout([{ name: "Rosa", cents: 1500, quantity: 2 }]).totalCents).toBe(3000)
})
