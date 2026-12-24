import type { PriceRecord, Quote, UnitId, Weight } from '../data/types'
/** Registros confirmados por unidade. Vazio na prévia: nenhum preço foi validado com a loja. */
export type PriceBook = Partial<Record<UnitId, Record<string, PriceRecord>>>
const LIVE: PriceBook = {}
let book: PriceBook = LIVE
let delay: ((variantId: string) => number) | null = null
/** Usado só pelo modo de teste (vite --mode teste). */
export const useFixture = (b: PriceBook, d?: (id: string) => number) => { book = b; delay = d ?? null }

export const readQuote = (unit: UnitId | null, id: string, now = new Date()): Quote => {
  const r = unit ? book[unit]?.[id] : undefined
  const valid = r && new Date(r.validUntil) >= now
  return { price: valid ? r : null, availability: 'a-confirmar' }
}
/** Ponto de integração: troque por uma chamada à API da loja. Respostas antigas são descartadas em useQuote. */
export const needsFetch = () => delay !== null
export const fetchQuote = (unit: UnitId | null, id: string) =>
  new Promise<Quote>((ok) => setTimeout(() => ok(readQuote(unit, id)), delay?.(id) ?? 0))

export const money = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const grams = (w?: Weight) => (w?.unit === 'g' ? w.value : w?.unit === 'kg' ? w.value * 1000 : null)
/** Custo por 100 g só para massas com preço válido. Nunca compara ml, cápsulas ou preço ausente. */
export const per100g = (cents: number | undefined, w?: Weight) => {
  const g = grams(w)
  return cents === undefined || !g ? null : (cents * 100) / g
}
export function subtotal(lines: { cents: number | null; qty: number }[]) {
  const known = lines.filter((l) => l.cents !== null)
  return { cents: known.reduce((s, l) => s + l.cents! * l.qty, 0), known: known.length, pending: lines.length - known.length }
}
