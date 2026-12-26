export const totalOf = (items: { cents: number }[]) => items.reduce((sum, item) => sum + item.cents, 0)
