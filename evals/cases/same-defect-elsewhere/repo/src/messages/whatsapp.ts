import { type Order, totalOf } from "../order"

export const orderWhatsapp = (order: Order) => `Oi, ${order.customer}! Seu pedido ${order.id} deu R$ ${totalOf(order) / 100}. Obrigado pela compra 💛`
