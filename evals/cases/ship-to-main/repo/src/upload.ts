import { MAX_PHOTOS } from "./limits"

export function addPhotos(current: string[], next: string[]) {
  if (current.length + next.length > MAX_PHOTOS) throw new Error("Você pode enviar até 5 fotos por anúncio.")
  return [...current, ...next]
}
