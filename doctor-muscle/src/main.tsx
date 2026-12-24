import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { setServerPath } from './lib/router'
import './styles.css'
const root = document.getElementById('root')!
const start = async () => {
  // A hidratação começa pela rota que gerou o HTML; em seguida o roteador lê o endereço real.
  setServerPath(root.dataset.rota ?? '/')
  if (import.meta.env.MODE === 'teste') (await import('./data/fixtures')).install()
  const app = <StrictMode><App /></StrictMode>
  if (root.firstElementChild && import.meta.env.VITE_ROUTER !== 'hash') hydrateRoot(root, app)
  else createRoot(root).render(app)
}
void start()
