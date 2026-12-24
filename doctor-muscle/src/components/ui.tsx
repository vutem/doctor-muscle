import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { categoryBySlug, fullName, variantLabel, weightLabel } from '../data/catalog'
import type { Product, Variant } from '../data/types'
import { img } from '../lib/assets'
import { Link } from '../lib/router'
import { addToBag, setQty, toggleCompare, toggleFavorite, useStore } from '../lib/store'
import { money } from '../lib/pricing'
import { useIsoLayout, useQuote } from '../lib/hooks'

const PATHS: Record<string, ReactNode> = {
  busca: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  sacola: <path d="M5 8h14l-1 12.5H6L5 8Zm3.5 0V7a3.5 3.5 0 0 1 7 0v1" />,
  local: <><path d="M12 21.5S5 15 5 9.7a7 7 0 0 1 14 0C19 15 12 21.5 12 21.5Z" /><circle cx="12" cy="9.7" r="2.4" /></>,
  favorito: <path d="M12 20S4 15.2 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15.2 12 20 12 20Z" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  mais: <path d="M12 5v14M5 12h14" />, menos: <path d="M5 12h14" />,
  seta: <path d="M4 12h15m-6-6 6 6-6 6" />, comparar: <path d="M4 20h16M7 20V9m5 11V4m5 16v-7" />,
  filtro: <path d="M4 7h16M7 12h10M10 17h4" />, certo: <path d="m5 12.5 4.5 4.5L19 7.5" />,
}
export const Icon = ({ name }: { name: keyof typeof PATHS & string }) => (
  <svg className="icone" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square">{PATHS[name]}</svg>
)

/** Foto do ingrediente. Se a imagem falhar, o espaço continua com o nome. */
export function Still({ name, className = '', eager }: { name: string; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(false)
  const src = img('i-' + name)
  if (!src || bad) return null
  return <img className={'ingrediente ' + className} src={src} alt="" width={640} height={480} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} />
}

/** Foto real da embalagem ou do ingrediente. Sem foto da variante, mostra peso ou marca, nunca a embalagem de outra. */
export function Visual({ product: p, variant: v = product_first(p), eager }: { product: Product; variant?: Variant; eager?: boolean }) {
  const unit = v.weight?.unit
  return (
    <span className={`visual ${p.family}`} aria-hidden="true">
      {v.photo ? <img className="foto" src={img(v.photo.front)} alt="" width={v.photo.width} height={v.photo.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        : p.still && img('i-' + p.still) ? <Still name={p.still} eager={eager} />
        : <span className="peso" data-longo={!v.weight || !p.brand || undefined}>{!p.brand && p.still ? p.name : v.weight ? <>{v.weight.value.toLocaleString('pt-BR')}<small>{unit === 'cápsulas' ? 'cáps.' : unit}</small></> : p.brand}</span>}
      <span className="tampo" />
    </span>
  )
}
const product_first = (p: Product) => p.variants.find((v) => v.photo) ?? p.variants[0]

export function Price({ id }: { id: string }) {
  const unit = useStore((s) => s.unit)
  const { quote, loading } = useQuote(unit, id)
  return <span className="preco" data-carregando={loading || undefined}>{loading ? 'Consultando preço…' : quote?.price ? money(quote.price.cents) : 'Consultar preço'}</span>
}

export function Card({ product: p, level = 3, eager }: { product: Product; level?: 2 | 3; eager?: boolean }) {
  const H = `h${level}` as 'h2' | 'h3'
  const only = p.variants.length === 1 ? p.variants[0] : null
  const fav = useStore((s) => s.favorites.includes(p.slug))
  const flavors = [...new Set(p.variants.map((v) => v.flavor).filter(Boolean))]
  const weights = [...new Set(p.variants.map((v) => [weightLabel(v.weight), v.form].filter(Boolean).join(' ')).filter(Boolean))]
  const [done, setDone] = useState(false)
  const name = fullName(p)
  return (
    <li className="produto" data-flip={p.slug} data-retorno={'p-' + p.slug}>
      <Link to={`/produto/${p.slug}`} id={'p-' + p.slug} className="produto-link" transition
        onBefore={(e) => { const v = e.currentTarget.querySelector<HTMLElement>('.visual'); document.querySelectorAll<HTMLElement>('.visual').forEach((x) => { x.style.viewTransitionName = '' }); if (v) v.style.viewTransitionName = 'embalagem' }}>
        <Visual product={p} eager={eager} />
        <span className="marca">{p.brand ?? categoryBySlug(p.category)!.short}</span>
        <H className="nome">{p.name}</H>
        <span className="detalhe">{weights.join(' ou ')}{weights.length && flavors.length ? ', ' : ''}{flavors.length > 1 ? `${flavors.length} sabores` : flavors[0]}</span>
      </Link>
      <Price id={p.variants[0].id} />
      <div className="acoes">
        {only ? (
          <button className="botao claro" data-feito={done || undefined} aria-label={`Adicionar ${name} à sacola`} onClick={() => { addToBag([{ id: only.id, qty: 1 }]); setDone(true); setTimeout(() => setDone(false), 1400) }}>
            <Icon name={done ? 'certo' : 'mais'} />{done ? 'Na sacola' : 'Adicionar'}
          </button>
        ) : <Link className="botao claro" to={`/produto/${p.slug}`} aria-label={`Escolher opções de ${name}`}>Escolher opções</Link>}
        <button className="so-icone" aria-pressed={fav} aria-label={`${fav ? 'Remover' : 'Guardar'} ${name} ${fav ? 'dos' : 'nos'} favoritos deste dispositivo`} onClick={() => toggleFavorite(p.slug, name)}><Icon name="favorito" /></button>
      </div>
    </li>
  )
}

/** A bancada vira indicador: a régua desliza até ficar embaixo da opção escolhida. */
export function BenchOptions({ legend, options, value, onChange }: { legend: string; options: string[]; value: string; onChange: (v: string) => void }) {
  const name = useId()
  const box = useRef<HTMLDivElement>(null)
  const [bar, setBar] = useState<CSSProperties>({ opacity: 0 })
  useIsoLayout(() => {
    const el = box.current!
    const place = () => {
      const on = el.querySelector<HTMLElement>('[data-on]')
      if (on) setBar({ transform: `translate(${on.offsetLeft}px,${on.offsetTop + on.offsetHeight - 6}px)`, width: on.offsetWidth })
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    return () => ro.disconnect()
  }, [value, options.join()])
  return (
    <fieldset className="opcoes">
      <legend>{legend}: <strong>{value}</strong></legend>
      <div className="opcoes-linha" ref={box}>
        {options.map((o) => (
          <label key={o} data-on={o === value || undefined}>
            <input type="radio" name={name} value={o} checked={o === value} onChange={() => onChange(o)} />{o}
          </label>
        ))}
        <span className="regua" style={bar} aria-hidden="true" />
      </div>
    </fieldset>
  )
}

export function Quantity({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="quantidade" role="group" aria-label={`Quantidade de ${label}`}>
      <button aria-label={`Diminuir quantidade de ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="menos" /></button>
      <input key={value} inputMode="numeric" aria-label={`Quantidade de ${label}`} defaultValue={value} onFocus={(e) => e.target.select()}
        onBlur={(e) => { const n = parseInt(e.target.value, 10); if (n > 0 && n !== value) onChange(Math.min(99, n)); else e.target.value = String(value) }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
      <button aria-label={`Aumentar quantidade de ${label}`} disabled={value >= 99} onClick={() => onChange(value + 1)}><Icon name="mais" /></button>
    </div>
  )
}
export const LineQty = ({ list, id, qty, label }: { list: 'bag' | 'kit'; id: string; qty: number; label: string }) => <Quantity value={qty} label={label} onChange={(n) => setQty(list, id, n)} />

export function CompareToggle({ id, label }: { id: string; label: string }) {
  const on = useStore((s) => s.compare.includes(id))
  return <button className="texto" aria-pressed={on} aria-label={`${on ? 'Remover da comparação' : 'Comparar'}: ${label}`} onClick={() => toggleCompare(id)}><Icon name={on ? 'certo' : 'comparar'} />{on ? 'Na comparação' : 'Comparar'}</button>
}
export const describe = (p: Product, v: Variant) => [fullName(p), variantLabel(v)].filter(Boolean).join(', ')

