export type Customer = { name: string; phone: string; source: "manual" | "planilha" }

export function register(name: string, phone: string): Customer {
  const digits = phone.replace(/\D/g, "")
  return { name, phone: digits.length <= 11 ? `55${digits}` : digits, source: "manual" }
}
