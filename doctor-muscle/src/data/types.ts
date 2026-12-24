export type Family = 'performance' | 'naturais'
export type UnitId = 'paraguacu-paulista' | 'marilia-shopping'
export interface Weight { value: number; unit: 'g' | 'kg' | 'ml' | 'cápsulas' }
export interface Variant {
  id: string
  weight?: Weight
  /** Apresentação informada pela fonte, por exemplo "Refil". */
  form?: string
  flavor?: string
  /** Foto real da embalagem deste sabor e peso, pelo nome em assets/img. Sem ela, a interface mostra só o texto. */
  photo?: { front: string; width: number; height: number }
}
export interface Product {
  slug: string
  name: string
  brand?: string
  family: Family
  category: string
  variants: Variant[]
  /** Foto do ingrediente em assets/img, com prefixo `i-`. Nunca representa a embalagem. */
  still?: string
  keywords: string
}
export interface Category { slug: string; name: string; short: string; family: Family }
/** Preço só existe com unidade, origem e validade. Sem registro, a interface mostra "Consultar preço". */
export interface PriceRecord { cents: number; source: string; validUntil: string }
export interface Quote { price: PriceRecord | null; availability: 'a-confirmar' | 'disponivel' | 'indisponivel' }
