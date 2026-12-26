import { type Order, totalOf } from "../order"
import { money } from "../money"

export const orderWhatsapp = (order: Order) => `Oi, ${order.customer}! Seu pedido ${order.id} deu ${money(totalOf(order))}. Obrigado pela compra 💛`
