/** Armazenamento tolerante a falhas: navegação privada ou cota cheia não derrubam a sacola em memória. */
const area = (kind: 'local' | 'session') => (kind === 'local' ? window.localStorage : window.sessionStorage)
export function load<T>(kind: 'local' | 'session', key: string): T | null {
  try { const s = area(kind).getItem('dm:' + key); return s ? (JSON.parse(s) as T) : null } catch { return null }
}
export function save(kind: 'local' | 'session', key: string, value: unknown): boolean {
  try { if (value === null) area(kind).removeItem('dm:' + key); else area(kind).setItem('dm:' + key, JSON.stringify(value)); return true } catch { return false }
}
