import { type Order, totalOf } from "../order"

const amount = (value: number) => "R$ " + String(Math.floor(value / 100)) + "." + String(value % 100).padStart(2, "0")

export const orderEmail = (order: Order) => `Olá, ${order.customer}!\n\nRecebemos o pedido ${order.id}, no valor de ${amount(totalOf(order))}.`
