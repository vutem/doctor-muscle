import { useFixture } from '../lib/pricing'
/** Dados isolados de teste. Só entram com --mode teste; nunca fazem parte da prévia. */
export const install = () => {
  const r = (cents: number) => ({ cents, source: 'teste', validUntil: '2099-01-01' })
  const w = window as unknown as { __semPreco?: string[] }
  const all: Record<string, ReturnType<typeof r>> = { 'creatina-new-millen--150g': r(4500), 'creatina-new-millen--300g': r(7500), 'whey-100-hd-black-skull--900g--chocolate': r(10000), 'whey-100-hd-black-skull--900g--morango': r(11000), 'whey-100-hd-black-skull--900g--baunilha': r(12000) }
  for (const id of w.__semPreco ?? []) delete all[id]
  // Morango responde devagar para provar que resposta antiga não vence a escolha recente.
  useFixture({ 'paraguacu-paulista': all }, (id) => (id.endsWith('--morango') ? 900 : 120))
}
