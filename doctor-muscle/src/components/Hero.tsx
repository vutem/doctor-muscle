import { useEffect, useRef, type CSSProperties } from 'react'
import layout from '../data/stage.json'
import type { Family } from '../data/types'
import { img } from '../lib/assets'
import { useIsoLayout } from '../lib/hooks'
import { Link } from '../lib/router'
import { createWorld, parallax, type World } from '../motion/world'
import { Icon } from './ui'

type Box = { src: string; x: number; y: number; w: number; h: number; pw: number; ph: number }
const at = (b: Box): CSSProperties => ({ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` })
const Layer = ({ b, className, first }: { b: Box; className: string; first?: boolean }) => (
  <img className={className} src={img(b.src)} alt="" width={b.pw} height={b.ph} style={at(b)} decoding="async" fetchPriority={first ? 'high' : 'low'} draggable={false} />
)
const WORD = { perf: 'FORÇA', nat: 'GRÃOS' }
function Scene({ kind }: { kind: 'perf' | 'nat' }) {
  const s = layout[kind]
  return (
    <div className={`mundo ${kind}`} aria-hidden="true">
      <div className="luz" />
      <div className="palco">
        <span className="palavra">{WORD[kind]}</span>
        <Layer b={s.bench} className="bancada" first={kind === 'perf'} />
        <Layer b={s.shadow} className="sombra" />
        {'lshadow' in s && <Layer b={s.lshadow} className="sombra solta" />}
        <div className="conjunto"><Layer b={s.obj} className="objeto" first={kind === 'perf'} />
          {kind === 'perf' && <span className="brilho" style={{ ...at(s.obj), maskImage: `url(${img(s.obj.src)})`, WebkitMaskImage: `url(${img(s.obj.src)})` }} />}
        </div>
        <div className="soltos">{(s.bits as Box[]).map((b) => <Layer key={b.src} b={b} className="solto" />)}</div>
      </div>
    </div>
  )
}
const Copy = () => <>Suplementos e produtos naturais em Paraguaçu Paulista e no Marília Shopping.</>

export function Hero({ family, onFamily }: { family: Family; onFamily: (f: Family) => void }) {
  const root = useRef<HTMLElement>(null)
  const world = useRef<World | null>(null)
  const nat = family === 'naturais'
  useIsoLayout(() => {
    world.current = createWorld(root.current!, nat ? 1 : 0)
    if (import.meta.env.MODE === 'teste') (window as unknown as { __mundo: World }).__mundo = world.current
    const off = parallax(root.current!)
    return () => { off(); world.current?.destroy() }
    // A cena nasce no estado inicial e depois só recebe intenções.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const first = useRef(true)
  useEffect(() => { world.current?.go(nat ? 1 : 0, first.current); first.current = false }, [nat])
  return (
    <section className="abertura" data-familia={family} ref={root} aria-labelledby="titulo-abertura">
      <Scene kind="perf" />
      <Scene kind="nat" />
      <div className="abertura-grade">
        <div className="copias">
          <div className="copia real"><h1 id="titulo-abertura">Do treino <br />à mesa.</h1><p><Copy /></p></div>
          <div className="copia eco" aria-hidden="true"><div className="h1">Do treino <br />à mesa.</div><p><Copy /></p></div>
        </div>
        <div className="comandos">
          <fieldset className="familias">
            <legend className="oculto">Escolha o que ver na vitrine</legend>
            {(['performance', 'naturais'] as const).map((f) => (
              <label key={f}><input type="radio" name="familia" value={f} checked={family === f} onChange={() => onFamily(f)} />{f === 'performance' ? 'Suplementos' : 'Naturais'}</label>
            ))}
            <span className="regua" aria-hidden="true" />
          </fieldset>
          <Link className="botao cheio" to={nat ? '/categoria/naturais' : '/categoria/suplementos'}>{nat ? 'Ver produtos naturais' : 'Ver suplementos'}<Icon name="seta" /></Link>
        </div>
      </div>
    </section>
  )
}
