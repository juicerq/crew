export const truncate = (text: string, size: number) => (text.length <= size ? text : `${text.slice(0, size - 1)}…`)
