export type Item = { name: string; cents: number; quantity: number }
export type Sale = { items: Item[]; totalCents: number }

export const sumOf = (items: Item[]) => items.reduce((sum, item) => sum + item.cents * item.quantity, 0)

export function checkout(items: Item[]): Sale {
  if (!items.length) throw new Error("Carrinho vazio")
  return { items, totalCents: sumOf(items) }
}
