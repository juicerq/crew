import { expect, test } from "bun:test"
import { register } from "./register"

test("cadastro na mão grava o número com 55", () => {
  expect(register("Ana", "(11) 99999-8888").phone).toBe("5511999998888")
})
