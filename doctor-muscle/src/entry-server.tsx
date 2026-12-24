import { renderToString } from 'react-dom/server'
import { App } from './App'
import { CATEGORIES, PRODUCTS, fullName } from './data/catalog'
import { setServerPath } from './lib/router'
export const render = (path: string) => { setServerPath(path); return renderToString(<App />) }
const S = ' | Doctor Muscle Suplementos'
export const routes: { path: string; title: string; description: string }[] = [
  { path: '/', title: 'Doctor Muscle Suplementos: do treino à mesa', description: 'Suplementos esportivos e produtos naturais em Paraguaçu Paulista e no Marília Shopping. Monte sua lista e consulte pelo WhatsApp.' },
  ...[['tudo', 'Todo o catálogo'], ['suplementos', 'Suplementos'], ['naturais', 'Produtos naturais'], ...CATEGORIES.map((c) => [c.slug, c.name])].map(([s, t]) => ({ path: '/categoria/' + s, title: t + S, description: `${t} na Doctor Muscle. Monte a lista e consulte preço e disponibilidade na sua loja.` })),
  ...PRODUCTS.map((p) => ({ path: '/produto/' + p.slug, title: fullName(p) + S, description: `${fullName(p)}: veja as opções e consulte preço e disponibilidade na Doctor Muscle.` })),
  { path: '/lojas', title: 'Lojas em Paraguaçu Paulista e Marília' + S, description: 'Fale pelo WhatsApp com a Doctor Muscle de Paraguaçu Paulista ou do Marília Shopping.' },
  ...[['/sacola', 'Minha sacola'], ['/comparar', 'Comparar produtos'], ['/meu-kit', 'Meu kit'], ['/favoritos', 'Favoritos'], ['/busca', 'Busca'], ['/404', 'Página não encontrada']].map(([path, t]) => ({ path, title: t + S, description: 'Doctor Muscle Suplementos.' })),
]
