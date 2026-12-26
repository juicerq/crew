import { db } from "../db"
import { whatsapp } from "../whatsapp"

export const owing = () => db.tabs.filter((tab) => tab.owedCents > 0).sort((a, b) => b.owedCents - a.owedCents)

export async function chargeLate(today: string) {
  for (const tab of owing()) if (tab.promisedFor && tab.promisedFor < today) await whatsapp(tab.phone, `Oi, ${tab.customer}! Passando para lembrar do seu fiado.`)
}
