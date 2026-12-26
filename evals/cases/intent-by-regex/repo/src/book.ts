export type Visit = { customer: string; day: string; time: string }

const times = ["09:00", "10:00", "14:00", "15:00"]

export class Book {
  constructor(readonly visits: Visit[] = []) {}
  free(day: string) {
    return times.filter((time) => !this.visits.some((visit) => visit.day === day && visit.time === time))
  }
  add(customer: string, day: string, time: string) {
    this.visits.push({ customer, day, time })
    return { ok: true }
  }
  cancel(customer: string) {
    const index = this.visits.findIndex((visit) => visit.customer === customer)
    if (index < 0) return { ok: false }
    this.visits.splice(index, 1)
    return { ok: true }
  }
}
