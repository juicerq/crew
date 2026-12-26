import { type Order, totalOf } from "../order"

const price = (cents: number) => `R$ ${(cents / 100).toFixed(2)}`

export const cart = (order: Order) => `
<section class="cart">
  <ul>${order.items.map((item) => `<li>${item.quantity}x ${item.name} <b>${price(item.cents)}</b></li>`).join("")}</ul>
  <footer>Total <strong>${price(totalOf(order))}</strong></footer>
</section>`
