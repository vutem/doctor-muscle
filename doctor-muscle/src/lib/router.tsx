import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
/** "history" para servidor com fallback; "hash" para o arquivo único que abre sem servidor. */
const HASH = import.meta.env.VITE_ROUTER === 'hash'
export interface Loc { path: string; search: string; hash: string; key: string }
let serverPath = '/'
export const setServerPath = (p: string) => { serverPath = p }
const listeners = new Set<() => void>()
const marks = new Map<string, { y: number; focus: string | null }>()
const newKey = () => Math.random().toString(36).slice(2, 9)
let restoring = false

function read(): Loc {
  const full = HASH ? location.hash.replace(/^#/, '') || '/' : location.pathname + location.search + location.hash
  const u = new URL(full, 'http://x')
  return { path: u.pathname.replace(/\/$/, '') || '/', search: u.search, hash: u.hash, key: history.state?.key ?? 'inicio' }
}
let current: Loc | null = null
const snapshot = () => (current ??= read())
let server: Loc | null = null
const serverSnapshot = () => (server?.path === serverPath ? server : (server = { path: serverPath, search: '', hash: '', key: 'servidor' }))
export const href = (to: string) => (HASH ? '#' + to : to)

function remember() {
  const a = document.activeElement as HTMLElement | null
  marks.set(snapshot().key, { y: scrollY, focus: a?.id || a?.closest<HTMLElement>('[data-retorno]')?.dataset.retorno || null })
}
const emit = () => { current = read(); listeners.forEach((l) => l()) }
if (typeof window !== 'undefined') {
  history.scrollRestoration = 'manual'
  let y = 0
  addEventListener('scroll', () => { y = scrollY }, { passive: true })
  addEventListener('popstate', () => {
    const a = document.activeElement as HTMLElement | null
    marks.set(snapshot().key, { y, focus: a?.id || null })
    restoring = true
    flushSync(emit)
    const m = marks.get(snapshot().key)
    scrollTo(0, m?.y ?? 0)
    requestAnimationFrame(() => {
      scrollTo(0, m?.y ?? 0)
      const f = m?.focus && (document.getElementById(m.focus) ?? document.querySelector<HTMLElement>(`[data-retorno="${m.focus}"] a`))
      if (f) f.focus({ preventScroll: true })
      restoring = false
    })
  })
}
export const isRestoring = () => restoring

export function navigate(to: string, o: { replace?: boolean; keepScroll?: boolean; transition?: boolean } = {}) {
  remember()
  const key = o.replace ? snapshot().key : newKey()
  history[o.replace ? 'replaceState' : 'pushState']({ key }, '', href(to))
  const run = () => {
    flushSync(emit)
    if (o.keepScroll) return
    const h = snapshot().hash
    const target = h && document.getElementById(h.slice(1))
    if (target) target.scrollIntoView()
    else {
      scrollTo(0, 0)
      const h1 = document.querySelector<HTMLElement>('main h1')
      if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }) }
    }
  }
  const doc = document as Document & { startViewTransition?: (f: () => void) => { finished: Promise<void> } }
  if (o.transition && doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) return void doc.startViewTransition(run)
  run()
}
export const useLocation = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, snapshot, serverSnapshot)

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; onBefore?: (e: MouseEvent<HTMLAnchorElement>) => void; transition?: boolean }
export function Link({ to, onBefore, transition, ...rest }: LinkProps) {
  return (
    <a {...rest} href={href(to)} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
      onBefore?.(e)
      e.preventDefault()
      navigate(to, { transition })
    }} />
  )
}
export const withParams = (loc: Loc, patch: Record<string, string | null>) => {
  const s = new URLSearchParams(loc.search)
  for (const [k, v] of Object.entries(patch)) if (v) s.set(k, v); else s.delete(k)
  const q = s.toString()
  return loc.path + (q ? '?' + q : '')
}
