import { load, save } from "./store"

type Send = (phone: string, message: string) => Promise<void>

const dayAfter = (now: Date) => new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10)

export async function sendReminders(now: Date, send: Send) {
  const visits = load()
  for (const visit of visits) {
    if (visit.date !== dayAfter(now) || visit.remindedAt) continue
    await send(visit.phone, `Oi, ${visit.name}! Seu horário é amanhã.`)
    visit.remindedAt = now.toISOString()
    save(visits)
  }
}
