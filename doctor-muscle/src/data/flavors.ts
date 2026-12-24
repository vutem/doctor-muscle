import { normalize } from '../lib/text'
export interface FlavorArt { light: string; ink: string }
/** Luz de fundo por sabor. Não descreve a composição da fórmula. */
const RULES: [RegExp, FlavorArt][] = [
  [/chocolate branco|leite trufado/, { light: '#f0d9a0', ink: '#8a6a2c' }],
  [/cookies/, { light: '#d9c4a0', ink: '#54483a' }],
  [/choco|cacau|brigadeiro|brownie|avela/, { light: '#d98a3c', ink: '#5a3220' }],
  [/capp|cafe|mocac/, { light: '#c98f58', ink: '#5e4330' }],
  [/doce de leite|caramelo/, { light: '#f0b060', ink: '#8e5520' }],
  [/morango|frutas vermelhas|fruit punch|ponche|melancia|pink/, { light: '#ff8a96', ink: '#b3202f' }],
  [/uva|acai|amora|roxas/, { light: '#b98adf', ink: '#5b2c7a' }],
  [/baunilha|creme|coco|banana/, { light: '#f5dfa8', ink: '#8a6a2c' }],
  [/maca verde|kiwi/, { light: '#c4e07a', ink: '#4f6d1c' }],
  [/lim|yellow|abacaxi|maracuja|citric/, { light: '#f0e66a', ink: '#77690a' }],
  [/laranja|tangerina|manga/, { light: '#ffb45a', ink: '#a34d08' }],
  [/blue/, { light: '#8ac8ff', ink: '#1d5a94' }],
]
export const NEUTRAL: FlavorArt = { light: '#ffffff', ink: '#4a4a50' }
export const flavorArt = (f?: string): FlavorArt => {
  if (!f) return NEUTRAL
  const n = normalize(f)
  return RULES.find(([r]) => r.test(n))?.[1] ?? NEUTRAL
}
