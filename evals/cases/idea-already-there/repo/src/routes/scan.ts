import { db } from "../db"

export const scan = (barcode: string) => db.products.find((product) => product.code === barcode) ?? null
