import { lookup, weightLabel } from '../data/catalog'
import type { Unit } from '../data/units'
export interface Line { id: string; qty: number }
export function lineText({ id, qty }: Line): string | null {
  const hit = lookup(id)
  if (!hit) return null
  const { product: p, variant: v } = hit
  const details = [p.brand, [weightLabel(v.weight), v.form].filter(Boolean).join(' '), v.flavor].filter(Boolean).join(', ')
  return `${qty} × ${p.name}${details ? ` — ${details}` : ''}.`
}
export const message = (unit: Unit, lines: Line[]) => {
  const items = lines.map(lineText).filter(Boolean)
  return items.length
    ? [`Olá, Doctor Muscle! Gostaria de consultar preço e disponibilidade na unidade ${unit.name}.`, ...items, 'Podem confirmar os itens e as opções de retirada ou entrega?'].join('\n')
    : `Olá, Doctor Muscle! Gostaria de falar com a unidade ${unit.name}.`
}
export const waLink = (unit: Unit, text: string) => `https://wa.me/${unit.whatsapp}?text=${encodeURIComponent(text)}`
