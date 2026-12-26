import { db } from "../db"
import { whatsapp } from "../whatsapp"

export async function daily(owner: string, day: string) {
  const profit = db.sales.filter((sale) => sale.at.startsWith(day)).reduce((sum, sale) => {
    const product = db.products.find((entry) => entry.code === sale.code)
    return product ? sum + (product.cents - product.costCents) * sale.quantity : sum
  }, 0)
  await whatsapp(owner, `Lucro de hoje: R$ ${(profit / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`)
}
