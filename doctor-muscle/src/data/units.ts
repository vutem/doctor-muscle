import type { UnitId } from './types'
export interface Unit {
  id: UnitId; name: string; city: string; shortCity: string; phoneLabel: string; whatsapp: string
  /** Canal parceiro exclusivo da unidade. */
  partner?: { label: string; url: string }
  /** Preencha somente após validação com a loja. */
  address?: string; mapUrl?: string; photo?: string
}
/** Única fonte de contatos do site. Altere aqui para mudar todos os botões e mensagens. */
export const UNITS: Unit[] = [
  { id: 'paraguacu-paulista', name: 'Paraguaçu Paulista', city: 'Paraguaçu Paulista, SP', shortCity: 'Paraguaçu', phoneLabel: '(18) 99696-1819', whatsapp: '5518996961819',
    partner: { label: 'Pedir pelo aiqfome', url: 'https://aiqfome.com/SP/paraguacu-paulista/doctor-muscle' } },
  { id: 'marilia-shopping', name: 'Marília Shopping', city: 'Marília, SP', shortCity: 'Marília', phoneLabel: '(14) 99849-1684', whatsapp: '5514998491684' },
]
export const unitById = (id: string | null | undefined) => UNITS.find((u) => u.id === id)
export const INSTAGRAM = 'https://www.instagram.com/doctormuscle.ofc/'
/** Coloque o arquivo oficial em public/brand e informe o caminho para trocar a assinatura tipográfica. */
export const LOGO: string | null = null
