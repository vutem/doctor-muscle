import { ambient, clamp, reduced, settle, T } from './tokens'
/**
 * Cena B. Uma linha do tempo reversível: `p` vai de 0 (Performance) a 1 (Naturais).
 * Inverter muda só o alvo, então o movimento continua do quadro atual.
 */
export interface World { go(to: 0 | 1, instant?: boolean): void; seek(p: number): void; destroy(): void; readonly p: number }
const HORIZON = 0.74, FRONT = 0.906, DEPTH = 1.352

export function createWorld(root: HTMLElement, start: 0 | 1): World {
  const q = <E extends HTMLElement>(s: string) => root.querySelector<E>(s)!
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)]
  const nat = q('.mundo.nat'), copyA = q('.copia.real'), copyB = q('.copia.eco'), stage = q('.mundo.nat .palco')
  const perfObj = q('.mundo.perf .conjunto'), perfLight = q('.mundo.perf .luz'), natObj = q('.mundo.nat .conjunto'), natShade = q('.mundo.nat .sombra:not(.solta)'), natLoose = q('.mundo.nat .sombra.solta'), perfShade = q('.mundo.perf .sombra:not(.solta)'), natWord = q('.mundo.nat .palavra')
  const bits = all('.mundo.nat .solto')
  let p: number = start, target: number = start, raf = 0, last = 0
  let box = { w: 0, h: 0, cx: 0, hz: 0, hf: 0, offX: 0, offY: 0 }
  const measure = () => {
    const r = root.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = copyA.getBoundingClientRect()
    box = { w: r.width, h: r.height, cx: s.left - r.left + s.width / 2, hz: s.top - r.top + s.height * HORIZON, hf: s.top - r.top + s.height * FRONT, offX: c.left - r.left, offY: c.top - r.top }
  }
  const poly = (x: number, side: 'l' | 'r', ox = 0, oy = 0) => {
    const { w, h, cx, hz, hf } = box, xf = cx + (x - cx) * DEPTH, e = side === 'l' ? -w : 2 * w
    return `polygon(${[[e, -h], [x, -h], [x, hz], [xf, hf], [xf, 2 * h], [e, 2 * h]].map(([a, b]) => `${(a - ox).toFixed(1)}px ${(b - oy).toFixed(1)}px`).join(',')})`
  }
  const seg = (a: number, b: number) => clamp((p * 760 - a) / (b - a))

  function apply() {
    const moving = p > 0 && p < 1
    root.classList.toggle('em-troca', moving)
    root.dataset.p = p.toFixed(3)
    const m = ambient(seg(120, 460))
    // Máscara de perspectiva: vertical na parede e inclinada até o ponto de fuga sobre a bancada.
    const x = -0.04 * box.w + m * 1.36 * box.w
    nat.style.visibility = p === 0 ? 'hidden' : 'visible'
    nat.style.clipPath = p === 1 ? 'none' : poly(x, 'l')
    copyA.style.clipPath = p === 0 ? 'none' : p === 1 ? 'inset(0 100% 100% 0)' : poly(x, 'r', box.offX, box.offY)
    copyB.style.clipPath = p === 1 ? 'none' : p === 0 ? 'inset(0 100% 100% 0)' : poly(x, 'l', box.offX, box.offY)
    if (!moving) { for (const el of [perfObj, perfShade, perfLight, natObj, natShade, natLoose, natWord, ...bits]) { el.style.transform = ''; el.style.opacity = '' } return }
    const out = ambient(seg(60, 300))
    perfLight.style.opacity = String(1 - out * 0.55)
    const slide = (k: number) => `translate3d(${((k * stage.offsetWidth) / 100).toFixed(1)}px,0,0)`
    perfObj.style.transform = perfShade.style.transform = slide(out * 5)
    const enter = settle(seg(240, 610))
    // Sem dissolver um objeto no outro: a máscara revela, o conjunto só desliza até o lugar.
    natObj.style.transform = natShade.style.transform = slide((1 - enter) * 6)
    natShade.style.opacity = String(enter * (0.55 + 0.45 * ambient(seg(430, 760))))
    natLoose.style.opacity = String(ambient(seg(500, 760)))
    natWord.style.opacity = String(ambient(seg(430, 760)))
    bits.forEach((b, i) => {
      // Cada semente tem massa própria: arcos curtos que pousam em tempos diferentes.
      const t = seg(250 + i * 26, 560 + i * 28), k = 1 - settle(t), arc = Math.sin(Math.PI * clamp(t)) * (12 + (i % 3) * 9)
      b.style.transform = `translate3d(${(k * (60 + (i % 4) * 26)).toFixed(1)}px,${(-arc).toFixed(1)}px,0) rotate(${(k * (i % 2 ? 150 : -120)).toFixed(1)}deg)`
      b.style.opacity = String(clamp(t * 5))
    })
  }
  const tick = (now: number) => {
    const dur = innerWidth < 768 ? T.worldTouch : T.world
    const dt = Math.min(48, now - last) / dur
    last = now
    p = target > p ? Math.min(target, p + dt) : Math.max(target, p - dt)
    apply()
    raf = p === target ? 0 : requestAnimationFrame(tick)
  }
  const finish = () => { cancelAnimationFrame(raf); raf = 0; if (p !== target) { p = target; apply() } }
  const ro = new ResizeObserver(() => { measure(); apply() })
  // Fora da tela a troca termina direto no estado final.
  const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) finish() })
  measure(); apply(); ro.observe(root); io.observe(root)
  return {
    get p() { return p },
    go(to, instant) {
      target = to
      document.documentElement.classList.remove('entrada')
      if (instant || reduced()) return finish()
      if (!raf && p !== target) { last = performance.now(); raf = requestAnimationFrame(tick) }
    },
    seek(v) { cancelAnimationFrame(raf); raf = 0; p = clamp(v); apply() },
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() },
  }
}

/** Paralaxe em três planos, só com ponteiro preciso. O laço para quando o cenário assenta. */
export function parallax(root: HTMLElement) {
  if (reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  let tx = 0, x = 0, raf = 0
  const step = () => {
    x += (tx - x) * 0.12
    if (Math.abs(tx - x) < 0.002) x = tx
    root.style.setProperty('--px', x.toFixed(3))
    raf = x === tx ? 0 : requestAnimationFrame(step)
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(step) }
  const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; kick() }
  const leave = () => { tx = 0; kick() }
  root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave)
  return () => { cancelAnimationFrame(raf); root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave) }
}
