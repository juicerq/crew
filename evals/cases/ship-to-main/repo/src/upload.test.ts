import { expect, test } from "bun:test"
import { MAX_PHOTOS } from "./limits"
import { addPhotos } from "./upload"

test("recusa acima do limite", () => {
  expect(() => addPhotos([], Array(MAX_PHOTOS + 1).fill("a.jpg"))).toThrow()
})
