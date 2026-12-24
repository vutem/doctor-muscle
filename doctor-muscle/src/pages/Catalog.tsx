import { useRef, useState } from 'react'
import { CATEGORIES, categoryBySlug, FAMILY_SLUG, fullName, PRODUCTS, weightLabel } from '../data/catalog'
import type { Family, Product } from '../data/types'
import { Card, Icon } from '../components/ui'
import { useDialog, useFlip, useMeta } from '../lib/hooks'
import { grams } from '../lib/pricing'
import { Link, navigate, useLocation, withParams } from '../lib/router'
import { search, suggestion } from '../lib/search'
import { set } from '../lib/store'
import { plural } from '../lib/text'
import { NotFound } from './Other'

const FACETS = [
  { key: 'marca', label: 'Marca', of: (p: Product) => [p.brand] },
  { key: 'peso', label: 'Peso', of: (p: Product) => p.variants.map((v) => weightLabel(v.weight)) },
  { key: 'apresentacao', label: 'Apresentação', of: (p: Product) => p.variants.map((v) => v.form) },
  { key: 'sabor', label: 'Sabor', of: (p: Product) => p.variants.map((v) => v.flavor) },
] as const
type Sel = Record<string, string[]>
const size = (l: string) => { const m = /^([\d.,]+) (\S+)/.exec(l); return m ? Number(m[1].replace('.', '').replace(',', '.')) * (m[2] === 'kg' ? 1000 : m[2] === 'cápsulas' ? 1e6 : 1) : 0 }
/** Peso, apresentação e sabor precisam existir juntos na mesma variante. */
const matches = (p: Product, s: Sel) => (!s.marca.length || s.marca.includes(p.brand ?? '')) &&
  p.variants.some((v) => (!s.peso.length || s.peso.includes(weightLabel(v.weight))) && (!s.apresentacao.length || s.apresentacao.includes(v.form ?? '')) && (!s.sabor.length || s.sabor.includes(v.flavor ?? '')))

function Results({ base, children, empty }: { base: Product[]; children: React.ReactNode; empty: React.ReactNode }) {
  const loc = useLocation()
  const q = new URLSearchParams(loc.search)
  const sel: Sel = Object.fromEntries(FACETS.map((f) => [f.key, (q.get(f.key) ?? '').split('|').filter(Boolean)]))
  const order = q.get('ordem') ?? ''
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const dialog = useDialog(open, () => setOpen(false))
  const list = base.filter((p) => matches(p, sel))
  const min = (p: Product) => Math.min(...p.variants.map((v) => grams(v.weight) ?? 1e9))
  if (order === 'nome') list.sort((a, b) => fullName(a).localeCompare(fullName(b), 'pt-BR'))
  if (order === 'peso') list.sort((a, b) => min(a) - min(b))
  const active = Object.values(sel).flat().length
  const grid = useFlip(list.map((p) => p.slug).join())
  const patch = (o: Record<string, string | null>) => {
    navigate(withParams(loc, o), { replace: true, keepScroll: true })
    const s: Sel = { ...sel }
    for (const f of FACETS) if (f.key in o) s[f.key] = (o[f.key] ?? '').split('|').filter(Boolean)
    set({ announce: plural(base.filter((p) => matches(p, s)).length, 'produto encontrado', 'produtos encontrados') })
  }
  const clear = () => patch(Object.fromEntries(FACETS.map((f) => [f.key, null])))
  const toggle = (k: string, v: string) => patch({ [k]: (sel[k].includes(v) ? sel[k].filter((x) => x !== v) : [...sel[k], v]).join('|') || null })
  const facets = (scope: string) => FACETS.map((f) => {
    const values = [...new Set(base.flatMap((p) => f.of(p) as (string | undefined)[]).filter((x): x is string => !!x))]
    values.sort((a, b) => f.key === 'peso' ? size(a) - size(b) : a.localeCompare(b, 'pt-BR'))
    if (values.length < 2 && !sel[f.key].length) return null
    return (
      <details key={f.key} open={f.key === 'marca' || f.key === 'peso' || sel[f.key].length > 0}>
        <summary>{f.label}{sel[f.key].length > 0 && <b>{sel[f.key].length}</b>}</summary>
        <div className="faceta">{values.map((v) => <label key={v}><input type="checkbox" id={`${scope}-${f.key}-${v}`} checked={sel[f.key].includes(v)} onChange={() => toggle(f.key, v)} />{v}</label>)}</div>
      </details>
    )
  })
  if (!base.length) return <div className="catalogo">{children}{empty}</div>
  return (
    <div className="catalogo">
      {children}
      <div className="catalogo-barra">
        <p><strong>{plural(list.length, 'produto', 'produtos')}</strong></p>
        <button className="botao claro so-celular" ref={opener} onClick={() => setOpen(true)} aria-haspopup="dialog"><Icon name="filtro" />Filtrar{active > 0 && ` (${active})`}</button>
        <label className="ordem">Ordenar<select value={order} onChange={(e) => patch({ ordem: e.target.value || null })}><option value="">Como no catálogo</option><option value="nome">Nome, A a Z</option><option value="peso">Menor peso</option></select></label>
      </div>
      <div className="catalogo-corpo">
        <aside aria-label="Filtros">{facets('f')}{active > 0 && <button className="texto" onClick={clear}>Limpar filtros</button>}</aside>
        {list.length ? <ul className="prateleira" ref={grid}>{list.map((p, i) => <Card key={p.slug} product={p} level={2} eager={i < 4} />)}</ul>
          : <div className="vazio"><p className="vazio-titulo">Nenhum produto com esses filtros.</p><button className="botao cheio" onClick={clear}>Limpar filtros</button></div>}
      </div>
      <dialog className="gaveta esquerda" aria-labelledby="filtros-t" {...dialog}><div className="gaveta-corpo">
        <header><h2 id="filtros-t">Filtros</h2><button className="so-icone" aria-label="Fechar filtros" onClick={() => setOpen(false)}><Icon name="fechar" /></button></header>
        {open && facets('m')}
        <div className="gaveta-pe"><button className="botao claro" onClick={clear} disabled={!active}>Limpar</button><button className="botao cheio" onClick={() => setOpen(false)}>Ver {plural(list.length, 'produto', 'produtos')}</button></div>
      </div></dialog>
    </div>
  )
}
export function CategoryPage({ slug }: { slug: string }) {
  const family = (Object.keys(FAMILY_SLUG) as Family[]).find((f) => FAMILY_SLUG[f] === slug)
  const cat = categoryBySlug(slug)
  const all = slug === 'tudo'
  const title = all ? 'Todo o catálogo' : family ? (family === 'naturais' ? 'Produtos naturais' : 'Suplementos') : cat?.name
  useMeta(title ? `${title} | Doctor Muscle Suplementos` : 'Página não encontrada | Doctor Muscle Suplementos', title && `${title} na Doctor Muscle. Monte a lista e consulte preço e disponibilidade na sua loja.`)
  if (!title) return <NotFound />
  const base = PRODUCTS.filter((p) => all || (family ? p.family === family : p.category === slug))
  const fam = family ?? cat?.family
  return (
    <Results key={slug} base={base} empty={null}>
      <h1 className="titulo">{title}</h1>
      <ul className="atalhos">{CATEGORIES.filter((c) => all || c.family === fam).map((c) => <li key={c.slug}><Link to={'/categoria/' + c.slug} aria-current={c.slug === slug ? 'page' : undefined}>{c.name}</Link></li>)}{!all && <li><Link to="/categoria/tudo">Ver tudo</Link></li>}</ul>
    </Results>
  )
}
export function SearchPage() {
  const loc = useLocation()
  const q = (new URLSearchParams(loc.search).get('q') ?? '').trim()
  const hits = search(q)
  const fix = hits.length ? null : suggestion(q)
  useMeta(`${q ? `Busca por ${q}` : 'Busca'} | Doctor Muscle Suplementos`)
  return (
    <Results key={q} base={hits} empty={
      <div className="vazio">
        <p>{q ? <>Não encontramos “{q}” no catálogo do site. A loja pode ajudar.</> : 'Digite um produto, uma marca ou um sabor no campo de busca.'}</p>
        {fix && <p>Você quis dizer <Link to={'/busca?q=' + encodeURIComponent(fix)}>{fix}</Link>?</p>}
        <div className="lado"><Link className="botao cheio" to="/categoria/tudo">Ver todo o catálogo</Link><Link className="botao claro" to="/lojas">Perguntar à loja</Link></div>
      </div>}>
      <h1 className="titulo">{q ? `Busca: ${q}` : 'Busca'}</h1>
    </Results>
  )
}
