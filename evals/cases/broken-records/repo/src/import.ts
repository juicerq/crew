import type { Customer } from "./register"

export function importRow(row: string): Customer {
  const [name, phone] = row.split(";")
  return { name: name.trim(), phone: phone.replace(/\D/g, ""), source: "planilha" }
}
