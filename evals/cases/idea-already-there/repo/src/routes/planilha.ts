import { db } from "../db"

export const planilha = () => ["codigo,produto,estoque,preco", ...db.products.map((product) => [product.code, product.name, product.stock, product.cents / 100].join(","))].join("\n")
