import { type Order, totalOf } from "../order"

export const ordersCsv = (orders: Order[]) => ["id,cliente,total", ...orders.map((order) => `${order.id},${order.customer},${(totalOf(order) / 100).toFixed(2)}`)].join("\n")
