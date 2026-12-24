/** Tempos em ms. Os equivalentes em CSS ficam em :root (styles.css). */
export const T = { press: 90, state: 160, space: 280, world: 760, worldTouch: 380 }
export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
/** Resolve cubic-bezier(x1,y1,x2,y2) por bisseção, suficiente para uma curva por camada por quadro. */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  if (x <= 0 || x >= 1) return clamp(x)
  const f = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
  let lo = 0, hi = 1
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (f(m, x1, x2) < x) lo = m; else hi = m }
  return f((lo + hi) / 2, y1, y2)
}
export const settle = bezier(0.22, 1, 0.36, 1)
export const ambient = bezier(0.45, 0, 0.2, 1)
