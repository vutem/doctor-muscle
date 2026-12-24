import { CATEGORIES, FAMILY_LABEL, PRODUCTS } from '../data/catalog'
import type { Product } from '../data/types'
import { normalize } from './text'

const words = (s: string) => normalize(s).split(/[^a-z0-9]+/).filter(Boolean)
const docs = PRODUCTS.map((p) => {
  const cat = CATEGORIES.find((c) => c.slug === p.category)!
  const name = words(p.name)
  const rest = words([p.brand, cat.name, FAMILY_LABEL[p.family], p.keywords, ...p.variants.map((v) => `${v.flavor ?? ''} ${v.form ?? ''} ${v.weight ? v.weight.value + v.weight.unit + ' ' + v.weight.value : ''}`)].join(' '))
  return { p, name, rest: [...new Set(rest)] }
})
const vocabulary = new Map<string, number>()
for (const d of docs) for (const t of new Set([...d.name, ...d.rest])) if (t.length > 3) vocabulary.set(t, (vocabulary.get(t) ?? 0) + 1)
const STOP = new Set(['de', 'da', 'do', 'com', 'sem', 'e', 'em', 'para', 'o', 'a'])

export function search(q: string): Product[] {
  const raw = words(q)
  const ts = raw.filter((t) => !STOP.has(t))
  const tokens = ts.length ? ts : raw
  if (!tokens.length) return []
  return docs
    .map(({ p, name, rest }) => {
      let score = 0
      for (const t of tokens) {
        const s = name.includes(t) ? 6 : name.some((n) => n.startsWith(t)) ? 4 : rest.includes(t) ? 3 : rest.some((n) => n.startsWith(t)) ? 2 : t.length > 3 && name.some((n) => n.includes(t)) ? 1 : 0
        if (!s) return { p, score: 0 }
        score += s
      }
      if (name[0]?.startsWith(tokens[0])) score += 2
      return { p, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}
/** Distância de edição com transposição. */
export function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}
/** Sugere uma correção sem trocar o termo digitado. */
export function suggestion(q: string): string | null {
  const ts = words(q)
  let changed = false
  const out = ts.map((t) => {
    if (t.length < 4 || STOP.has(t) || [...vocabulary.keys()].some((v) => v.startsWith(t))) return t
    let best: [string, number, number] | null = null
    for (const [v, n] of vocabulary) {
      const k = distance(t, v)
      if (k <= (t.length > 6 ? 2 : 1) && (!best || k < best[1] || (k === best[1] && n > best[2]))) best = [v, k, n]
    }
    if (best) changed = true
    return best ? best[0] : t
  })
  const s = out.join(' ')
  return changed && search(s).length ? s : null
}
