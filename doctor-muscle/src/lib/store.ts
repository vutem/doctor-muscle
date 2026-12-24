import { useSyncExternalStore } from 'react'
import { lookup } from '../data/catalog'
import type { Family, UnitId } from '../data/types'
import { load, save } from './storage'
import type { Line } from './whatsapp'

export interface Toast { id: number; text: string; undo?: () => void; bag?: boolean }
export interface State {
  ready: boolean; family: Family; unit: UnitId | null; bag: Line[]; kit: Line[]; compare: string[]; favorites: string[]
  drawer: boolean; panel: null | 'unidade' | 'consulta'; toast: Toast | null; announce: string; hasSaved: boolean; unitReview: boolean
}
const initial: State = { ready: false, family: 'performance', unit: null, bag: [], kit: [], compare: [], favorites: [], drawer: false, panel: null, toast: null, announce: '', hasSaved: false, unitReview: false }
let state = initial
const subs = new Set<() => void>()
export const get = () => state
export function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  if (state.ready) {
    // A sacola acompanha a aba. Guardar entre visitas é uma escolha explícita da pessoa.
    if (patch.bag) save('session', 'sacola', state.bag)
    if (patch.kit) save('session', 'kit', state.kit)
    if (patch.compare) save('session', 'comparar', state.compare)
    if ('unit' in patch) save('session', 'unidade', state.unit)
    if (patch.favorites) save('local', 'favoritos', state.favorites.length ? state.favorites : null)
  }
  subs.forEach((f) => f())
}
export const useStore = <T,>(pick: (s: State) => T): T =>
  useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => pick(state), () => pick(initial))

const lines = (v: unknown): Line[] => (Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && Number.isInteger(x.qty) && x.qty > 0) : [])
const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [])
export function hydrate() {
  const unit = load<UnitId>('session', 'unidade')
  set({
    bag: lines(load('session', 'sacola')).filter((l) => lookup(l.id)), kit: lines(load('session', 'kit')).filter((l) => lookup(l.id)),
    compare: ids(load('session', 'comparar')).filter((i) => lookup(i)).slice(0, 3), favorites: ids(load('local', 'favoritos')),
    unit: unit === 'paraguacu-paulista' || unit === 'marilia-shopping' ? unit : null, hasSaved: !!load('local', 'lista'),
  })
  set({ ready: true })
}
export const merge = (a: Line[], b: Line[]): Line[] => {
  const out = a.map((l) => ({ ...l }))
  for (const l of b) { const hit = out.find((x) => x.id === l.id); if (hit) hit.qty = Math.min(99, hit.qty + l.qty); else out.push({ ...l }) }
  return out
}
export const count = (l: Line[]) => l.reduce((s, x) => s + x.qty, 0)
let tid = 0
let timer: ReturnType<typeof setTimeout> | undefined
export function notify(text: string, undo?: () => void, bag = false) {
  clearTimeout(timer)
  const id = ++tid
  set({ toast: { id, text, undo, bag }, announce: text })
  timer = setTimeout(() => { if (state.toast?.id === id) set({ toast: null }) }, undo ? 9000 : 5000)
}
const nameOf = (id: string) => { const h = lookup(id); return h ? [h.product.name, h.product.brand].filter(Boolean).join(' ') : 'Item' }

export function addToBag(items: Line[], label?: string) {
  set({ bag: merge(state.bag, items) })
  notify(label ?? `${nameOf(items[0].id)} entrou na sacola.`, undefined, true)
}
export const setQty = (key: 'bag' | 'kit', id: string, qty: number) =>
  set({ [key]: state[key].map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(99, Math.round(qty) || 1)) } : l)) } as Partial<State>)
export function removeLine(key: 'bag' | 'kit', id: string) {
  const before = state[key]; const at = before.findIndex((l) => l.id === id); const line = before[at]
  if (!line) return
  set({ [key]: before.filter((l) => l.id !== id) } as Partial<State>)
  notify(`${nameOf(id)} saiu ${key === 'bag' ? 'da sacola' : 'do kit'}.`, () => {
    const now = state[key].filter((l) => l.id !== id)
    set({ [key]: [...now.slice(0, at), line, ...now.slice(at)], toast: null, announce: `${nameOf(id)} voltou.` } as Partial<State>)
  })
}
export function toggleCompare(id: string) {
  if (state.compare.includes(id)) return set({ compare: state.compare.filter((x) => x !== id), announce: `${nameOf(id)} saiu da comparação.` })
  if (state.compare.length >= 3) return notify('A comparação aceita até três itens. Remova um para incluir outro.')
  set({ compare: [...state.compare, id] })
  notify(`${nameOf(id)} está na comparação (${state.compare.length} de 3).`)
}
export function toggleFavorite(slug: string, name: string) {
  const on = state.favorites.includes(slug)
  set({ favorites: on ? state.favorites.filter((x) => x !== slug) : [...state.favorites, slug] })
  notify(on ? `${name} saiu dos favoritos.` : `${name} ficou nos favoritos deste dispositivo.`)
}
export function chooseUnit(unit: UnitId) {
  const changed = state.unit !== null && state.unit !== unit
  set({ unit, unitReview: changed && state.bag.length > 0 ? true : state.unitReview })
}
export function saveList() {
  const ok = save('local', 'lista', state.bag)
  set({ hasSaved: ok || state.hasSaved })
  notify(ok ? 'Lista salva neste dispositivo.' : 'Este navegador não permitiu salvar. Sua sacola continua aqui enquanto a aba estiver aberta.')
}
export function restoreList() {
  const all = lines(load('local', 'lista'))
  const ok = all.filter((l) => lookup(l.id))
  const lost = all.length - ok.length
  const before = state.bag
  // A lista salva repõe quantidades; não soma sobre o que já está na sacola.
  const bag = [...before.filter((b) => !ok.some((l) => l.id === b.id)), ...ok]
  set({ bag })
  notify(lost ? `Lista recuperada. ${lost === 1 ? '1 item saiu' : `${lost} itens saíram`} do catálogo e não ${lost === 1 ? 'voltou' : 'voltaram'}.` : 'Lista recuperada. Preços e disponibilidade serão consultados de novo.', () => set({ bag: before, toast: null }))
}
export function deleteList() { save('local', 'lista', null); set({ hasSaved: false }); notify('A lista salva foi apagada deste dispositivo.') }
