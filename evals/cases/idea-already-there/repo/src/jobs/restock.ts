import { db } from "../db"
import { whatsapp } from "../whatsapp"

export async function restock(owner: string) {
  const low = db.products.filter((product) => product.stock <= product.minimum)
  if (low.length) await whatsapp(owner, `Está acabando: ${low.map((product) => product.name).join(", ")}`)
}
