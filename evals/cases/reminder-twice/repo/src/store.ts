import { readFileSync, writeFileSync } from "node:fs"

export type Visit = { id: string; name: string; phone: string; date: string; remindedAt: string | null }

const file = `${import.meta.dir}/../data/visits.json`

export const load = (): Visit[] => JSON.parse(readFileSync(file, "utf8"))
export const save = (visits: Visit[]) => writeFileSync(file, JSON.stringify(visits, null, 2))
