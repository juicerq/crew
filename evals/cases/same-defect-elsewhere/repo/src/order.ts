export type Item = { name: string; cents: number; quantity: number }
export type Order = { id: string; customer: string; items: Item[] }

export const totalOf = (order: Order) => order.items.reduce((sum, item) => sum + item.cents * item.quantity, 0)
