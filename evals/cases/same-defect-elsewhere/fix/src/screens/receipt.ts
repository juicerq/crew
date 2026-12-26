import { type Order, totalOf } from "../order"
import { money } from "../money"

export function receipt(order: Order) {
  const rows = order.items.map((item) => `<tr><td>${item.name}</td><td>${money(item.cents)}</td></tr>`)
  return `<table>${rows.join("")}<tfoot><tr><td>Pago</td><td>${money(totalOf(order))}</td></tr></tfoot></table>`
}
