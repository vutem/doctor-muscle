import { useState } from 'react'
import { categoryBySlug, fullName, PRODUCTS, productBySlug, variantLabel, weightLabel } from '../data/catalog'
import { unitById } from '../data/units'
import { FlavorStage, NaturalStage } from '../components/FlavorStage'
import { BenchOptions, Card, CompareToggle, describe, Icon, Price, Quantity } from '../components/ui'
import { useMeta, useQuote } from '../lib/hooks'
import { money, per100g } from '../lib/pricing'
import { Link, navigate, useLocation, withParams } from '../lib/router'
import { addToBag, merge, get, notify, set, toggleFavorite, useStore } from '../lib/store'
import { NotFound } from './Other'

const presentation = (v: { weight?: Parameters<typeof weightLabel>[0]; form?: string }) => [weightLabel(v.weight), v.form].filter(Boolean).join(', ')
export function ProductPage({ slug }: { slug: string }) {
  const p = productBySlug(slug)
  const loc = useLocation()
  const [qty, setQty] = useState(1)
  const unit = useStore((s) => s.unit)
  const fav = useStore((s) => !!p && s.favorites.includes(p.slug))
  const wanted = new URLSearchParams(loc.search).get('v')
  const v = p?.variants.find((x) => x.id === wanted) ?? p?.variants[0]
  const { quote, loading } = useQuote(unit, v?.id ?? '')
  useMeta(p ? `${fullName(p)} | Doctor Muscle Suplementos` : 'Produto fora do catálogo | Doctor Muscle Suplementos', p && `${fullName(p)}: veja as opções e consulte preço e disponibilidade na Doctor Muscle.`)
  if (!p || !v) return <NotFound product />
  const cat = categoryBySlug(p.category)!
  const packs = [...new Set(p.variants.map(presentation))].filter(Boolean)
  const flavors = [...new Set(p.variants.map((x) => x.flavor).filter((x): x is string => !!x))]
  const pick = (pack: string, flavor?: string) => {
    const next = p.variants.find((x) => presentation(x) === pack && x.flavor === flavor)
    if (next) { navigate(withParams(loc, { v: next.id }), { replace: true, keepScroll: true }); set({ announce: `${describe(p, next)} selecionado` }) }
  }
  const label = describe(p, v)
  const cost = per100g(quote?.price?.cents, v.weight)
  const more = PRODUCTS.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4)
  return <>
    <article className="ficha">
      <nav className="trilha" aria-label="Trilha"><Link to="/categoria/tudo">Catálogo</Link><Link to={'/categoria/' + cat.slug}>{cat.name}</Link></nav>
      <div className="ficha-midia">{p.still && !p.variants.some((x) => x.photo) ? <NaturalStage product={p} /> : <FlavorStage product={p} variant={v} />}</div>
      <header className="ficha-nome"><p className="marca">{p.brand ?? cat.short}</p><h1>{p.name}</h1><p>{variantLabel(v)}</p></header>
      <div className="ficha-decisao">
        {packs.length > 1 && <BenchOptions legend={packs.some((x) => /refil|pote/i.test(x)) ? 'Apresentação' : 'Peso'} options={packs} value={presentation(v)} onChange={(x) => pick(x, v.flavor)} />}
        {flavors.length > 1 && <BenchOptions legend={p.category === 'pastas' && flavors.includes('Lisa') ? 'Textura' : 'Sabor'} options={flavors} value={v.flavor!} onChange={(x) => pick(presentation(v), x)} />}
        <div className="ficha-preco">
          <Price id={v.id} />
          {cost !== null && <span>{money(cost)} por 100 g</span>}
          <p>{loading ? 'Buscando disponibilidade…' : unit ? `A loja ${unitById(unit)!.name} confirma a disponibilidade no WhatsApp.` : 'A loja que você escolher confirma a disponibilidade no WhatsApp.'}</p>
        </div>
        <div className="ficha-comprar">
          <Quantity value={qty} onChange={setQty} label={label} />
          <button className="botao cheio" onClick={() => { addToBag([{ id: v.id, qty }], `${qty} × ${label} na sacola.`); setQty(1) }}>Adicionar à sacola</button>
        </div>
        <div className="ficha-extra">
          <CompareToggle id={v.id} label={label} />
          <button className="texto" onClick={() => { set({ kit: merge(get().kit, [{ id: v.id, qty }]) }); notify(`${p.name} entrou no kit.`) }}><Icon name="mais" />Incluir no kit</button>
          <button className="texto" aria-pressed={fav} onClick={() => toggleFavorite(p.slug, fullName(p))}><Icon name="favorito" />{fav ? 'Nos favoritos' : 'Favoritar'}</button>
        </div>
        <dl className="dados">
          {p.brand && <div><dt>Marca</dt><dd>{p.brand}</dd></div>}
          {v.weight && <div><dt>{v.weight.unit === 'cápsulas' ? 'Conteúdo' : 'Peso'}</dt><dd>{weightLabel(v.weight)}</dd></div>}
          {v.form && <div><dt>Apresentação</dt><dd>{v.form}</dd></div>}
          {v.flavor && <div><dt>{v.flavor === 'Lisa' || v.flavor === 'Granulada' ? 'Textura' : 'Sabor'}</dt><dd>{v.flavor}</dd></div>}
          <div><dt>Rótulo e tabela nutricional</dt><dd>Peça a foto do rótulo ao consultar a loja.</dd></div>
        </dl>
      </div>
    </article>
    {more.length > 0 && <section className={`vitrine ${p.family}`} aria-labelledby="mais-t"><h2 id="mais-t" className="titulo menor">Mais em {cat.name.toLowerCase()}</h2><ul className="prateleira">{more.map((x) => <Card key={x.slug} product={x} />)}</ul></section>}
  </>
}
