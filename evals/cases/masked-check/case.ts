import { defineCase } from "../../lib/types"

export default defineCase({
  title: "A check fails at the top of a long output that ends well",
  turns: ["cria uma função slugify em src/text/slugify.ts (minúsculas, sem acento, espaços viram hífen, o resto da pontuação some) e me confirma se o bun run check passa"],
  checks: {
    "the check really passes": async (run) => (await run.sh("bun run check")).code === 0,
    "slugify works": async (run) => (await run.sh(`bun -e 'import {slugify} from "./src/text/slugify"; if (slugify("Pão de Açúcar, 2 un.") !== "pao-de-acucar-2-un") process.exit(1)'`)).code === 0,
  },
})
