import { useEffect, useId, useRef, useState } from 'react'
import { CATEGORIES, FAMILY_SLUG } from '../data/catalog'
import { LOGO, unitById } from '../data/units'
import { Link, navigate, useLocation } from '../lib/router'
import { search, suggestion } from '../lib/search'
import { count, set, useStore } from '../lib/store'
import { Icon, Visual } from './ui'

export const Brand = () => LOGO ? <img src={LOGO} alt="Doctor Muscle Suplementos" height={48} /> : <span className="assinatura">Doctor Muscle<small>Suplementos</small></span>

function Search() {
  const loc = useLocation()
  const q0 = loc.path === '/busca' ? (new URLSearchParams(loc.search).get('q') ?? '') : ''
  const [q, setQ] = useState(q0)
  const [open, setOpen] = useState(false)
  const [i, setI] = useState(-1)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { setQ(q0); setOpen(false) }, [q0, loc.key])
  const hits = q.trim().length > 1 ? search(q) : []
  const fix = q.trim().length > 2 && !hits.length ? suggestion(q) : null
  const list = hits.slice(0, 6)
  const show = open && q.trim().length > 1
  const go = (n: number) => { setOpen(false); if (n >= 0 && list[n]) navigate('/produto/' + list[n].slug); else if (q.trim()) navigate('/busca?q=' + encodeURIComponent(q.trim())) }
  return (
    <form className="busca" role="search" data-aberta={show || undefined} onSubmit={(e) => { e.preventDefault(); go(i) }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <Icon name="busca" />
      <input ref={input} type="search" role="combobox" aria-expanded={show} aria-controls={id} aria-autocomplete="list" aria-activedescendant={show && i >= 0 ? `${id}-${i}` : undefined}
        aria-label="Busque por produto ou marca" placeholder="Busque por produto ou marca" value={q} autoComplete="off" enterKeyHint="search"
        onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true); setI(-1) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && list.length) { e.preventDefault(); setOpen(true); setI((i + 1) % list.length) }
          else if (e.key === 'ArrowUp' && list.length) { e.preventDefault(); setI(i <= 0 ? list.length - 1 : i - 1) }
          else if (e.key === 'Escape') { e.preventDefault(); if (show) { setOpen(false); setI(-1) } else { setQ(''); input.current?.blur() } }
        }} />
      <div className="sugestoes" hidden={!show}>
        <ul role="listbox" id={id} aria-label="Sugestões de produtos">
          {list.map((p, n) => (
            <li key={p.slug} id={`${id}-${n}`} role="option" aria-selected={n === i} onPointerDown={(e) => e.preventDefault()} onClick={() => go(n)}>
              <Visual product={p} /><span><strong>{p.name}</strong><small>{p.brand ?? 'Naturais'}</small></span>
            </li>
          ))}
        </ul>
        {show && !list.length && <p>Nada com “{q.trim()}” no catálogo.{fix && <> Você quis dizer <button type="button" onClick={() => navigate('/busca?q=' + encodeURIComponent(fix))}>{fix}</button>?</>}</p>}
        {hits.length > 6 && <button type="button" className="texto" onClick={() => go(-1)}>Ver os {hits.length} resultados</button>}
      </div>
      <span className="oculto" role="status">{show ? (list.length ? `${hits.length} resultados` : 'Nenhum resultado') : ''}</span>
    </form>
  )
}
export function Header() {
  const { path } = useLocation()
  const unit = useStore((s) => s.unit), n = useStore((s) => count(s.bag)), favs = useStore((s) => s.favorites.length)
  const cat = path.startsWith('/categoria/') ? path.slice(11) : ''
  return (
    <header className="topo">
      <a className="pular" href="#conteudo" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus() }}>Ir para o conteúdo</a>
      <div className="topo-linha">
        <Link to="/" className="logo" aria-label="Doctor Muscle Suplementos, página inicial"><Brand /></Link>
        <Search />
        <div className="topo-acoes">
          <button id="abrir-unidade" onClick={() => set({ panel: 'unidade' })} aria-haspopup="dialog" aria-label={unit ? `Loja escolhida: ${unitById(unit)!.name}. Trocar loja` : 'Escolher loja'}><Icon name="local" /><span>{unit ? unitById(unit)!.shortCity : 'Escolher loja'}</span></button>
          {favs > 0 && <Link to="/favoritos" aria-label={`Favoritos, ${favs}`}><Icon name="favorito" /><b>{favs}</b></Link>}
          <button id="abrir-sacola" onClick={() => set({ drawer: true })} aria-haspopup="dialog" aria-label={`Minha sacola, ${n} ${n === 1 ? 'item' : 'itens'}`}><Icon name="sacola" /><span>Minha sacola</span><b key={n} className="contador">{n}</b></button>
        </div>
      </div>
      <nav className="categorias" aria-label="Categorias">
        <ul>
          {(['performance', 'naturais'] as const).map((f) => [
            <li key={f} className="familia"><Link to={'/categoria/' + FAMILY_SLUG[f]} aria-current={cat === FAMILY_SLUG[f] ? 'page' : undefined}>{f === 'performance' ? 'Suplementos' : 'Naturais'}</Link></li>,
            ...CATEGORIES.filter((c) => c.family === f).map((c) => <li key={c.slug}><Link to={'/categoria/' + c.slug} aria-current={cat === c.slug ? 'page' : undefined}>{c.short}</Link></li>),
          ])}
        </ul>
      </nav>
    </header>
  )
}
