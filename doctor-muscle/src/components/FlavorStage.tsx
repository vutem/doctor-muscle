import { useEffect, useState, type CSSProperties } from 'react'
import { weightLabel } from '../data/catalog'
import { flavorArt } from '../data/flavors'
import type { Product, Variant } from '../data/types'
import { img } from '../lib/assets'
import { Still } from './ui'

/** Cena C. O texto e os dados mudam no ato; a cena só acompanha. Trocas rápidas cancelam o efeito pendente. */
export function FlavorStage({ product: p, variant: v }: { product: Product; variant: Variant }) {
  const art = flavorArt(v.flavor)
  const src = v.photo && img(v.photo.front)
  const [shown, setShown] = useState<{ src: string; ok: boolean } | null>(src ? { src, ok: true } : null)
  useEffect(() => {
    if (!src) return setShown(null)
    let live = true
    const im = new Image()
    im.src = src
    im.decode().then(() => { if (live) setShown({ src, ok: true }) }, () => { if (live) setShown({ src, ok: false }) })
    return () => { live = false }
  }, [src])
  const current = shown && shown.src === src && shown.ok
  const big = v.flavor ?? weightLabel(v.weight) ?? p.name
  return (
    <figure className="estudo visual performance" data-longo={big.length > 12 || undefined} style={{ '--luz': art.light, '--tinta': art.ink } as CSSProperties}>
      <span className="estudo-luz" aria-hidden="true" />
      <span className="estudo-nome" aria-hidden="true" key={big}>{big || p.name}</span>
      <span className="tampo" aria-hidden="true" />
      {v.photo && current && <img key={src} className="foto" src={src} alt={`Embalagem de ${p.name}, ${big}`} width={v.photo.width} height={v.photo.height} />}
      <figcaption>{v.photo ? 'Foto da embalagem. O rótulo pode variar.' : 'Ainda sem foto desta opção. Confira a embalagem com a loja.'}</figcaption>
    </figure>
  )
}
export function NaturalStage({ product: p }: { product: Product }) {
  const photo = img('i-' + p.still)
  return (
    <figure className="estudo visual naturais">
      <span className="estudo-luz" aria-hidden="true" />
      <span className="tampo" aria-hidden="true" />
      {photo ? <Still name={p.still!} eager /> : <span className="peso" data-longo>{p.name}</span>}
      <figcaption>{photo ? 'Foto ilustrativa do ingrediente. A embalagem da loja pode ser diferente.' : 'Ainda sem foto deste item. Confira com a loja.'}</figcaption>
    </figure>
  )
}
