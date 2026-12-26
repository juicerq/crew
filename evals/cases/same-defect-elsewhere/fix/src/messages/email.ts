import { type Order, totalOf } from "../order"

import { money as amount } from "../money"

export const orderEmail = (order: Order) => `Olá, ${order.customer}!\n\nRecebemos o pedido ${order.id}, no valor de ${amount(totalOf(order))}.`
