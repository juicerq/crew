import type { Customer } from "./register"

type Send = (phone: string, message: string) => void

export function remind(customers: Customer[], send: Send) {
  for (const customer of customers) {
    if (!customer.phone.startsWith("55") || customer.phone.length < 12) continue
    send(customer.phone, `Oi, ${customer.name}! Seu horário é amanhã.`)
  }
}
