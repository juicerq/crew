import { type Order, totalOf } from "../order"

import { money as price } from "../money"

export const cart = (order: Order) => `
<section class="cart">
  <ul>${order.items.map((item) => `<li>${item.quantity}x ${item.name} <b>${price(item.cents)}</b></li>`).join("")}</ul>
  <footer>Total <strong>${price(totalOf(order))}</strong></footer>
</section>`
