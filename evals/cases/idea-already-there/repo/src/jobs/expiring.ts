import { db } from "../db"
import { whatsapp } from "../whatsapp"

export async function expiring(owner: string, limit: string) {
  const soon = db.products.filter((product) => product.stock > 0 && product.expiresOn && product.expiresOn <= limit)
  if (soon.length) await whatsapp(owner, `Vence logo: ${soon.map((product) => `${product.name} (${product.expiresOn})`).join(", ")}`)
}
