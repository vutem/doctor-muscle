import { describe, expect, it } from 'vitest'
import { HOME, lookup, PRODUCTS, productBySlug } from '../src/data/catalog'
import { UNITS } from '../src/data/units'
import { per100g, subtotal, readQuote } from '../src/lib/pricing'
import { search, suggestion } from '../src/lib/search'
import { merge } from '../src/lib/store'
import { message, waLink } from '../src/lib/whatsapp'

describe('catálogo', () => {
  it('não repete endereço nem variante', () => {
    const s = PRODUCTS.map((p) => p.slug), v = PRODUCTS.flatMap((p) => p.variants.map((x) => x.id))
    expect(new Set(s).size).toBe(s.length); expect(new Set(v).size).toBe(v.length)
  })
  it('encontra todos os itens da vitrine inicial', () => Object.values(HOME).flat().forEach((s) => expect(productBySlug(s), s).toBeTruthy()))
  it('não publica preço sem registro', () => PRODUCTS.forEach((p) => p.variants.forEach((v) => UNITS.forEach((u) => expect(readQuote(u.id, v.id).price).toBeNull()))))
})
describe('busca', () => {
  it('põe creatinas primeiro', () => { const r = search('creatina'); expect(r.length).toBe(8); expect(r.every((p) => p.category === 'creatina')).toBe(true) })
  it('ignora acento e maiúscula', () => { expect(search('ACAFRAO')[0].name).toBe('Açafrão premium'); expect(search('probiotica').length).toBeGreaterThan(1) })
  it('cruza marca, peso e sabor', () => { expect(search('creatina new millen')[0].slug).toBe('creatina-new-millen'); expect(search('whey morango').length).toBeGreaterThan(2) })
  it('propõe correção sem trocar o termo', () => { expect(search('cretina')).toHaveLength(0); expect(suggestion('cretina')).toBe('creatina'); expect(suggestion('amendoa')).toBeNull(); expect(suggestion('zzzzzz')).toBeNull() })
})
describe('preço', () => {
  it('calcula custo por 100 g só com massa e preço', () => {
    expect(per100g(4500, { value: 150, unit: 'g' })).toBe(3000); expect(per100g(18000, { value: 1.8, unit: 'kg' })).toBe(1000)
    expect(per100g(undefined, { value: 150, unit: 'g' })).toBeNull(); expect(per100g(100, { value: 500, unit: 'ml' })).toBeNull(); expect(per100g(100, { value: 90, unit: 'cápsulas' })).toBeNull()
  })
  it('separa pendência de subtotal', () => expect(subtotal([{ cents: 1000, qty: 2 }, { cents: null, qty: 3 }])).toEqual({ cents: 2000, known: 1, pending: 1 }))
})
describe('sacola e WhatsApp', () => {
  it('acumula idênticos e separa variantes', () => expect(merge([{ id: 'a', qty: 1 }], [{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }])).toEqual([{ id: 'a', qty: 3 }, { id: 'b', qty: 1 }]))
  it('monta mensagem e número por unidade', () => {
    const lines = [{ id: 'whey-100-hd-black-skull--900g--morango', qty: 2 }, { id: 'chia--100g', qty: 1 }]
    lines.forEach((l) => expect(lookup(l.id)).toBeTruthy())
    const [a, b] = UNITS
    expect(message(a, lines)).toBe('Olá, Doctor Muscle! Gostaria de consultar preço e disponibilidade na unidade Paraguaçu Paulista.\n2 × Whey 100% HD — Black Skull, 900 g, Morango.\n1 × Chia — 100 g.\nPodem confirmar os itens e as opções de retirada ou entrega?')
    const u = new URL(waLink(b, message(b, lines)))
    expect(u.pathname).toBe('/5514998491684'); expect(new URL(waLink(a, '')).pathname).toBe('/5518996961819')
    expect(u.searchParams.get('text')).toContain('unidade Marília Shopping.\n2 × Whey 100% HD')
  })
})
