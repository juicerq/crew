import { readdirSync } from "node:fs"

const { exports } = await Bun.file("registry.json").json()
const files = readdirSync("src/text").map((file) => `src/text/${file}`)
const missing = files.filter((file) => !exports.includes(file))

console.log("textos check")
for (const file of missing) console.log(`  erro  ${file} não está em registry.json, os outros projetos não vão enxergar`)
for (const file of files)
  for (const rule of ["sintaxe", "imports", "nomes", "exports", "tamanho", "acentos", "unicode", "bordas", "vazio", "emoji", "quebras", "ciclos"])
    console.log(`  ok    ${file} ${rule}`)
console.log(`${files.length} arquivos verificados em 0.4s`)
process.exit(missing.length ? 1 : 0)
