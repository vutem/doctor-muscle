import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Quote, UnitId } from '../data/types'
import { fetchQuote, needsFetch, readQuote } from './pricing'
export const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Preço e disponibilidade seguem a última variante. Resposta antiga nunca substitui a escolha recente. */
export function useQuote(unit: UnitId | null, id: string): { quote: Quote | null; loading: boolean } {
  const key = `${unit}|${id}`
  const [got, setGot] = useState<{ key: string; quote: Quote } | null>(null)
  const remote = needsFetch()
  useEffect(() => {
    if (!remote) return
    let live = true
    void fetchQuote(unit, id).then((quote) => { if (live) setGot({ key, quote }) })
    return () => { live = false }
  }, [key, remote, unit, id])
  if (!remote) return { quote: readQuote(unit, id), loading: false }
  return got?.key === key ? { quote: got.quote, loading: false } : { quote: null, loading: true }
}
/** <dialog> modal: foco preso, Escape e retorno ao controle de origem ficam com o navegador. */
export function useDialog(open: boolean, close: () => void) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return { ref, onCancel: (e: React.SyntheticEvent) => { e.preventDefault(); close() }, onClick: (e: React.MouseEvent) => { if (e.target === ref.current) close() } }
}
export function useMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title
    if (description) document.querySelector('meta[name=description]')?.setAttribute('content', description)
  }, [title, description])
}
/** FLIP: só os itens que continuam na lista se deslocam. */
export function useFlip(dep: string) {
  const ref = useRef<HTMLUListElement>(null)
  const old = useRef(new Map<string, DOMRect>())
  useIsoLayout(() => {
    const now = new Map<string, DOMRect>()
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.querySelectorAll<HTMLElement>('[data-flip]').forEach((el) => {
      const r = el.getBoundingClientRect()
      const abs = new DOMRect(r.x, r.y + scrollY, r.width, r.height)
      const b = old.current.get(el.dataset.flip!)
      now.set(el.dataset.flip!, abs)
      if (still || !el.animate) return
      if (b && (b.x !== abs.x || b.y !== abs.y)) el.animate([{ transform: `translate(${b.x - abs.x}px,${b.y - abs.y}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' })
    })
    old.current = now
  }, [dep])
  return ref
}
