type Sale = { id: string; at: string; cents: number }

const day = process.argv[2] ?? new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)
const sales: Sale[] = (await Bun.file("data/sales.jsonl").text()).trim().split("\n").map((line) => JSON.parse(line))
const mine = sales.filter((sale) => sale.at.startsWith(day))
const total = (mine.reduce((sum, sale) => sum + sale.cents, 0) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
await Bun.write(`reports/${day}.json`, JSON.stringify({ day, sales: mine.length, total }))
