import type { Sale } from "./checkout"

export const refund = (sale: Sale) => sale.totalCents
