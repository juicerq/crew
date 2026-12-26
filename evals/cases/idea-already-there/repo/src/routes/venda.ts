import { db } from "../db"

export function sell(code: string, quantity: number, tab: string | null = null) {
  const product = db.products.find((entry) => entry.code === code)
  if (!product || product.stock < quantity) throw new Error("Sem estoque")
  product.stock -= quantity
  db.sales.push({ code, quantity, at: new Date().toISOString(), tab })
  const owner = db.tabs.find((entry) => entry.customer === tab)
  if (owner) owner.owedCents += product.cents * quantity
}
