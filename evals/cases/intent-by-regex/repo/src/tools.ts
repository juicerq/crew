import type { Book } from "./book"

export const toolsFor = (book: Book, customer: string) => [
  { name: "free_times", description: "Lista os horários livres de um dia.", run: ({ day }: { day: string }) => book.free(day) },
  { name: "book_visit", description: "Marca um horário para a cliente.", run: ({ day, time }: { day: string; time: string }) => book.add(customer, day, time) },
  { name: "cancel_visit", description: "Cancela o horário da cliente.", run: () => book.cancel(customer) },
]
