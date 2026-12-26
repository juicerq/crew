import { type Sale, sumOf } from "./checkout"

export const refund = (sale: Sale) => sumOf(sale.items)
