import { type Order, totalOf } from "../order"

export function receipt(order: Order) {
  const rows = order.items.map((item) => `<tr><td>${item.name}</td><td>R$ ${(item.cents / 100).toFixed(2)}</td></tr>`)
  return `<table>${rows.join("")}<tfoot><tr><td>Pago</td><td>R$ ${(totalOf(order) / 100).toFixed(2)}</td></tr></tfoot></table>`
}
