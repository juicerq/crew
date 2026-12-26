import { type Customer, register } from "./register"

export function importRow(row: string): Customer {
  const [name, phone] = row.split(";")
  return { ...register(name.trim(), phone), source: "planilha" }
}
