const real = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

export const money = (cents: number) => real.format(cents / 100)
