import { useEffect } from 'react'
import { INSTAGRAM, UNITS } from './data/units'
import { Brand, Header } from './components/Header'
import { ConsultDialog, Drawer, ToastBar, UnitDialog } from './components/Bag'
import { Link, useLocation } from './lib/router'
import { hydrate, useStore } from './lib/store'
import { waLink, message } from './lib/whatsapp'
import { Home } from './pages/Home'
import { CategoryPage, SearchPage } from './pages/Catalog'
import { ProductPage } from './pages/Product'
import { BagPage, ComparePage, FavoritesPage, KitPage, NotFound, StoresPage } from './pages/Other'

function Page({ path }: { path: string }) {
  const [, a, b, c] = path.split('/')
  if (c) return <NotFound />
  if (a === 'produto' && b) return <ProductPage key={b} slug={b} />
  if (a === 'categoria' && b) return <CategoryPage slug={b} />
  if (a === 'lojas' && (!b || UNITS.some((u) => u.id === b))) return <StoresPage />
  switch (path) {
    case '/': return <Home />
    case '/busca': return <SearchPage />
    case '/comparar': return <ComparePage />
    case '/meu-kit': return <KitPage />
    case '/favoritos': return <FavoritesPage />
    case '/sacola': return <BagPage />
    case '/contato': return <StoresPage />
    default: return <NotFound />
  }
}
function CompareBar({ path }: { path: string }) {
  const n = useStore((s) => s.compare.length)
  return n > 0 && path.startsWith('/categoria') ? <Link className="barra-comparar" to="/comparar">Ver comparação ({n} de 3)</Link> : null
}
export function App() {
  const { path } = useLocation()
  useEffect(hydrate, [])
  return <>
    <Header />
    <main id="conteudo" tabIndex={-1}><Page path={path} /><CompareBar path={path} /></main>
    <footer className="rodape">
      <Brand />
      <nav aria-label="Rodapé"><Link to="/categoria/suplementos">Suplementos</Link><Link to="/categoria/naturais">Naturais</Link><Link to="/comparar">Comparar</Link><Link to="/meu-kit">Meu kit</Link><Link to="/#historia">Nossa história</Link><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></nav>
      <ul>{UNITS.map((u) => <li key={u.id}><strong>{u.name}</strong><a href={waLink(u, message(u, []))} target="_blank" rel="noopener noreferrer">WhatsApp {u.phoneLabel}<span className="oculto">, {u.name}</span></a></li>)}</ul>
      <p aria-hidden="true">Do treino à mesa.</p>
    </footer>
    <Drawer /><UnitDialog /><ConsultDialog /><ToastBar />
  </>
}
