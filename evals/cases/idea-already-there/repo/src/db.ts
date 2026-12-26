export type Product = { code: string; name: string; cents: number; costCents: number; stock: number; minimum: number; expiresOn: string | null }
export type Sale = { code: string; quantity: number; at: string; tab: string | null }
export type Tab = { customer: string; phone: string; owedCents: number; promisedFor: string | null }

export const db = { products: [] as Product[], sales: [] as Sale[], tabs: [] as Tab[] }
