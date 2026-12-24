import { useState } from 'react'
import { FAMILY_SLUG, HOME, CATEGORIES, lookup, productBySlug } from '../data/catalog'
import { INSTAGRAM, UNITS } from '../data/units'
import type { Family } from '../data/types'
import { FlavorStage } from '../components/FlavorStage'
import { Hero } from '../components/Hero'
import { BenchOptions, Card, Icon, Visual } from '../components/ui'
import { img } from '../lib/assets'
import { useFlip, useMeta } from '../lib/hooks'
import { Link, navigate, useLocation, withParams } from '../lib/router'
import { addToBag, chooseUnit, set, useStore } from '../lib/store'
import { message, waLink } from '../lib/whatsapp'

export function Units({ level = 2 }: { level?: 1 | 2 }) {
  const H = `h${level}` as 'h1' | 'h2'
  const C = `h${level + 1}` as 'h2' | 'h3'
  const unit = useStore((s) => s.unit)
  return (
    <section className="lojas" id="lojas" aria-labelledby="lojas-t">
      <H id="lojas-t" className="titulo">Qual Doctor Muscle fica mais perto de você?</H>
      <div className="lojas-duas">
        {UNITS.map((u) => (
          <article key={u.id} id={u.id} aria-labelledby={'t-' + u.id}>
            <C className="cidade" id={'t-' + u.id}>{u.name}</C>
            <p>{u.city}<br />WhatsApp {u.phoneLabel}</p>
            <a className="botao cheio" href={waLink(u, message(u, []))} target="_blank" rel="noopener noreferrer">Falar com {u.name}</a>
            <button className="texto" aria-pressed={unit === u.id} onClick={() => { chooseUnit(u.id); set({ announce: `Loja escolhida: ${u.name}` }) }}>{unit === u.id ? 'Loja escolhida' : `Consultar nesta loja`}<span className="oculto"> {u.name}</span></button>
            {u.partner && <a className="texto" href={u.partner.url} target="_blank" rel="noopener noreferrer">{u.partner.label}<span className="oculto">, loja de {u.name}</span></a>}
          </article>
        ))}
      </div>
    </section>
  )
}
function Flavors() {
  const p = productBySlug('whey-100-hd-black-skull')!
  const [id, setId] = useState(p.variants[0].id)
  const v = p.variants.find((x) => x.id === id)!
  return (
    <section className="destaque" aria-labelledby="destaque-t">
      <FlavorStage product={p} variant={v} />
      <div className="destaque-texto">
        <h2 id="destaque-t" className="titulo">Escolha pelo sabor.</h2>
        <p>{p.name}, {p.brand}, 900 g. Troque o sabor e leve a opção certa para a consulta.</p>
        <BenchOptions legend="Sabor" options={p.variants.map((x) => x.flavor!)} value={v.flavor!} onChange={(f) => setId(p.variants.find((x) => x.flavor === f)!.id)} />
        <div className="lado"><button className="botao cheio" onClick={() => addToBag([{ id: v.id, qty: 1 }])}>Adicionar {v.flavor}</button><Link className="texto claro-escuro" to={`/produto/${p.slug}?v=${v.id}`}>Ver a ficha</Link></div>
      </div>
    </section>
  )
}
const DUO = ['creatina-new-millen--300g', 'creatina-dux--600g']
const MIX = ['creatina-new-millen--300g', 'aveia-em-flocos-grossos--100g', 'mix-de-nuts--100g']
export function Home() {
  const loc = useLocation()
  const family: Family = new URLSearchParams(loc.search).get('familia') === 'naturais' ? 'naturais' : 'performance'
  const other: Family = family === 'naturais' ? 'performance' : 'naturais'
  const pick = (f: Family) => { navigate(withParams({ ...loc, hash: '' }, { familia: f === 'naturais' ? 'naturais' : null }), { replace: true, keepScroll: true }); set({ announce: `Vitrine com ${f === 'naturais' ? 'produtos naturais' : 'suplementos'}` }) }
  const grid = useFlip(family)
  const compare = useStore((s) => s.compare.length), kit = useStore((s) => s.kit.length)
  useMeta('Doctor Muscle Suplementos: do treino à mesa', 'Suplementos esportivos e produtos naturais em Paraguaçu Paulista e no Marília Shopping. Monte sua lista e consulte pelo WhatsApp.')
  return <>
    <Hero family={family} onFamily={pick} />
    <section className={`vitrine ${family}`} id="vitrine" aria-labelledby="vitrine-t">
      <div className="vitrine-topo">
        <h2 id="vitrine-t" className="titulo">Explore o catálogo</h2>
        <ul className="atalhos">{CATEGORIES.filter((c) => c.family === family).map((c) => <li key={c.slug}><Link to={'/categoria/' + c.slug}>{c.name}</Link></li>)}<li><Link to="/categoria/tudo">Ver tudo</Link></li></ul>
      </div>
      <ul className="prateleira" ref={grid}>{HOME[family].map((s) => <Card key={s} product={productBySlug(s)!} />)}</ul>
      <Link className="botao claro" to={'/categoria/' + FAMILY_SLUG[family]}>{family === 'naturais' ? 'Ver todos os naturais' : 'Ver todos os suplementos'}<Icon name="seta" /></Link>
    </section>
    <Flavors />
    <section className="juntos">
      <div>
        <h2 className="titulo menor">300 g ou 600 g?</h2>
        <p>Coloque até três opções lado a lado e veja marca, peso, sabor e custo por 100 g quando houver preço.</p>
        <div className="par" aria-hidden="true">{DUO.map((i) => { const h = lookup(i)!; return <Visual key={i} product={h.product} variant={h.variant} /> })}</div>
        <button className="botao claro" onClick={() => { if (!compare) set({ compare: DUO }); navigate('/comparar') }}>{compare ? `Ver comparação (${compare})` : 'Comparar as duas creatinas'}</button>
      </div>
      <div>
        <h2 className="titulo menor">Treino e despensa na mesma lista</h2>
        <p>Combine as duas famílias, ajuste as quantidades e mande tudo em uma só consulta.</p>
        <div className="par" aria-hidden="true">{MIX.map((i) => { const h = lookup(i)!; return <Visual key={i} product={h.product} variant={h.variant} /> })}</div>
        <button className="botao claro" onClick={() => { if (!kit) set({ kit: MIX.map((id) => ({ id, qty: 1 })) }); navigate('/meu-kit') }}>{kit ? 'Continuar meu kit' : 'Montar meu kit com estes'}</button>
      </div>
    </section>
    <section className={`passagem ${other}`} aria-labelledby="passagem-t">
      <img className="passagem-foto" src={img(other === 'naturais' ? 'cena-cafe' : 'cena-treino')} alt={other === 'naturais' ? 'Xícara de café sobre a mesa de madeira, com amêndoas, avelãs e pistaches' : 'Halter montado sobre fundo escuro'} width={1600} height={1000} loading="lazy" />
      <div>
        <h2 id="passagem-t" className="titulo">{other === 'naturais' ? 'A mesma bancada, agora na hora do café.' : 'Da despensa para o treino.'}</h2>
        <p>{other === 'naturais' ? 'Castanhas, sementes, cereais, chás e temperos em porções para o dia a dia.' : 'Creatina, proteínas, pré-treino e aminoácidos de marcas diferentes, lado a lado.'}</p>
        <button className="botao cheio" onClick={() => { pick(other); document.getElementById('vitrine')?.scrollIntoView() }}>{other === 'naturais' ? 'Mostrar naturais na vitrine' : 'Mostrar suplementos na vitrine'}</button>
      </div>
    </section>
    <section className="historia" id="historia" aria-labelledby="historia-t">
      <p className="desde" aria-hidden="true">2012</p>
      <div>
        <h2 id="historia-t" className="titulo">Suplementando saúde desde 2012!</h2>
        <p>A Doctor Muscle reúne marcas de suplementos e uma despensa de naturais no mesmo balcão. São duas lojas no interior de São Paulo e uma conversa direta com quem atende.</p>
        <a className="texto" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Ver bastidores no Instagram, @doctormuscle.ofc</a>
      </div>
    </section>
    <Units />
  </>
}
