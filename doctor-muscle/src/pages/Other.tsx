import { useState } from 'react'
import { fullName, lookup, productBySlug, weightLabel } from '../data/catalog'
import { BagLines, BagSummary, EmptyBag } from '../components/Bag'
import { Card, describe, Visual } from '../components/ui'
import { useMeta, useQuote } from '../lib/hooks'
import { money, per100g } from '../lib/pricing'
import { Link } from '../lib/router'
import { addToBag, count, get, merge, notify, set, toggleCompare, useStore } from '../lib/store'
import { plural } from '../lib/text'
import { Units } from './Home'

export function NotFound({ product }: { product?: boolean }) {
  useMeta('Página não encontrada | Doctor Muscle Suplementos')
  return (
    <div className="pagina vazio">
      <h1 className="titulo">{product ? 'Este produto saiu do catálogo.' : 'Esta página não existe.'}</h1>
      <p>{product ? 'Ele pode ter sido retirado ou o link mudou. Sua sacola continua igual.' : 'O endereço pode ter mudado. Sua sacola continua igual.'}</p>
      <div className="lado"><Link className="botao cheio" to="/categoria/tudo">Ver todo o catálogo</Link><Link className="botao claro" to="/">Voltar ao início</Link></div>
    </div>
  )
}
export function BagPage() {
  useMeta('Minha sacola | Doctor Muscle Suplementos')
  const bag = useStore((s) => s.bag)
  return <div className="pagina"><h1 className="titulo">Minha sacola</h1>{bag.length ? <div className="sacola-grade"><BagLines list="bag" /><BagSummary /></div> : <EmptyBag />}</div>
}
export function StoresPage() {
  useMeta('Lojas em Paraguaçu Paulista e Marília | Doctor Muscle Suplementos', 'Fale pelo WhatsApp com a Doctor Muscle de Paraguaçu Paulista ou do Marília Shopping.')
  return <Units level={1} />
}
export function FavoritesPage() {
  useMeta('Favoritos | Doctor Muscle Suplementos')
  const favs = useStore((s) => s.favorites)
  const list = favs.map(productBySlug).filter((p) => !!p)
  return (
    <div className="pagina"><h1 className="titulo">Favoritos</h1>
      <p>Ficam só neste dispositivo, sem cadastro. Reveja peso e sabor antes de colocar na sacola.</p>
      {list.length ? <><ul className="prateleira">{list.map((p) => <Card key={p.slug} product={p} level={2} />)}</ul><button className="texto" onClick={() => { const b = get().favorites; set({ favorites: [] }); notify('Favoritos apagados deste dispositivo.', () => set({ favorites: b, toast: null })) }}>Limpar favoritos</button></>
        : <div className="vazio"><p>Toque no coração de um produto para guardar aqui.</p><Link className="botao cheio" to="/categoria/tudo">Ver todo o catálogo</Link></div>}
    </div>
  )
}
function Column({ id, shown }: { id: string; shown: boolean }) {
  const { product: p, variant: v } = lookup(id)!
  const unit = useStore((s) => s.unit)
  const { quote, loading } = useQuote(unit, id)
  const c = per100g(quote?.price?.cents, v.weight)
  const wait = <span className="confirmar">{loading ? 'Consultando…' : 'A confirmar'}</span>
  const label = describe(p, v)
  const rows: [string, React.ReactNode][] = [
    ['Marca', p.brand ?? 'Sem marca informada'], ['Peso', weightLabel(v.weight) || wait], ['Apresentação', v.form ?? wait], ['Sabor', v.flavor ?? (p.category === 'creatina' ? 'Sem sabor' : wait)],
    ['Preço', quote?.price ? money(quote.price.cents) : wait], ['Custo por 100 g', c !== null ? money(c) : wait], ['Disponibilidade', wait], ['Dados nutricionais', wait],
  ]
  return (
    <li className="coluna" data-oculta={!shown || undefined}>
      <div className="coluna-topo"><Visual product={p} variant={v} /><h2><Link to={`/produto/${p.slug}?v=${v.id}`}>{fullName(p)}</Link></h2><p>{weightLabel(v.weight)}{v.flavor ? `, ${v.flavor}` : ''}</p></div>
      <dl>{rows.map(([k, x]) => <div key={k} data-linha={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
      <button className="botao claro" onClick={() => addToBag([{ id, qty: 1 }])} aria-label={`Adicionar ${label} à sacola`}>Adicionar</button>
      <button className="texto" onClick={() => toggleCompare(id)} aria-label={`Remover ${label} da comparação`}>Remover</button>
    </li>
  )
}
export function ComparePage() {
  useMeta('Comparar produtos | Doctor Muscle Suplementos')
  const ids = useStore((s) => s.compare)
  const [hide, setHide] = useState(2)
  const h = Math.min(hide, 2)
  return (
    <div className="pagina"><h1 className="titulo">Comparar</h1>
      <p>Até três opções. Preços só entram quando a loja escolhida confirma.</p>
      {ids.length === 0 ? <div className="vazio"><p>Abra um produto e toque em Comparar para começar.</p><Link className="botao cheio" to="/categoria/creatina">Ver creatinas</Link></div> : <>
        {ids.length === 3 && <fieldset className="colunas-visiveis"><legend>Na tela pequena, deixar de fora</legend>{ids.map((id, i) => { const x = lookup(id)!; return <label key={id}><input type="radio" name="fora" checked={h === i} onChange={() => setHide(i)} />{x.product.brand ?? x.product.name} {weightLabel(x.variant.weight)}</label> })}</fieldset>}
        <ul className="comparador" data-n={ids.length}>{ids.map((id, i) => <Column key={id} id={id} shown={ids.length < 3 || i !== h} />)}</ul>
        {ids.length < 3 && <Link className="texto" to={'/categoria/' + lookup(ids[0])!.product.category}>Incluir outra opção</Link>}
      </>}
    </div>
  )
}
export function KitPage() {
  useMeta('Meu kit | Doctor Muscle Suplementos')
  const kit = useStore((s) => s.kit)
  const [gone, setGone] = useState(false)
  const items = kit.map((l) => ({ ...l, ...lookup(l.id)! }))
  const add = () => {
    const before = get().bag, draft = get().kit
    set({ bag: merge(before, draft), kit: [] }); setGone(true)
    notify(`Kit na sacola: ${plural(count(draft), 'item', 'itens')}.`, () => { set({ bag: before, kit: draft, toast: null }); setGone(false) })
  }
  const perf = items.filter((i) => i.product.family === 'performance').length
  return (
    <div className="pagina"><h1 className="titulo">Meu kit</h1>
      {items.length ? <>
        <p>Uma lista sua, sem pacote nem desconto. {perf && perf < items.length ? 'Tem treino e despensa na mesma bancada.' : 'Dá para misturar suplementos e naturais.'}</p>
        <ul className="kit-banca" aria-label="Itens sobre a bancada">{items.map((i) => <li key={i.id}><Visual product={i.product} variant={i.variant} /><span>{i.product.name}</span>{i.qty > 1 && <b>{i.qty} ×</b>}</li>)}</ul>
        <div className="sacola-grade"><BagLines list="kit" /><div className="resumo"><p><span>Itens no kit</span><strong>{count(kit)}</strong></p><button className="botao cheio" onClick={add}>Adicionar kit à sacola</button><Link className="texto" to="/categoria/suplementos">Incluir suplementos</Link><Link className="texto" to="/categoria/naturais">Incluir naturais</Link></div></div>
      </> : <div className="vazio"><p>{gone ? 'Seu kit já está na sacola.' : 'Abra um produto e toque em Incluir no kit. Vale misturar as duas famílias.'}</p><div className="lado">{gone && <button className="botao cheio" onClick={() => set({ drawer: true })}>Ver sacola</button>}<Link className="botao claro" to="/categoria/tudo">Ver todo o catálogo</Link></div></div>}
    </div>
  )
}
