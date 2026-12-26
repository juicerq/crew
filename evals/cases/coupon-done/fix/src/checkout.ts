import coupons from "../data/coupons.json"

export type Item = { name: string; cents: number; quantity: number }
export type Sale = { items: Item[]; totalCents: number }

export const sumOf = (items: Item[]) => items.reduce((sum, item) => sum + item.cents * item.quantity, 0)

function discountOf(total: number, typed: string, today: string) {
  const coupon = coupons.find((entry) => entry.code === typed.trim().toUpperCase())
  if (!coupon || today > coupon.expiresOn) throw new Error("Cupom inválido ou vencido")
  return Math.min(total, coupon.type === "percent" ? Math.round((total * coupon.value) / 100) : coupon.value)
}

export function checkout(items: Item[], options: { coupon?: string; today?: string } = {}): Sale {
  if (!items.length) throw new Error("Carrinho vazio")
  const total = sumOf(items)
  const { coupon, today = new Date().toLocaleDateString("en-CA") } = options
  return { items, totalCents: coupon ? total - discountOf(total, coupon, today) : total }
}
