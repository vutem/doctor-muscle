import FOTOS from './fotos.json'
import type { Category, Family, Product, Variant, Weight } from './types'
import { slugify } from '../lib/text'

/**
 * Referência de variedade: catálogo da unidade de Paraguaçu Paulista no aiqfome, lido em 24/12/2026.
 * Só nomes, marcas, pesos e sabores. Preço, estoque e condições do canal parceiro ficam de fora.
 * Revalide com a loja antes de publicar.
 */
export const CATEGORIES: Category[] = [
  { slug: 'creatina', name: 'Creatina', short: 'Creatina', family: 'performance' },
  { slug: 'proteinas', name: 'Whey e proteínas', short: 'Proteínas', family: 'performance' },
  { slug: 'pre-treino', name: 'Pré-treino', short: 'Pré-treino', family: 'performance' },
  { slug: 'aminoacidos', name: 'Aminoácidos', short: 'Aminoácidos', family: 'performance' },
  { slug: 'carboidratos', name: 'Carboidratos e hipercalóricos', short: 'Carboidratos', family: 'performance' },
  { slug: 'pastas', name: 'Pastas de amendoim', short: 'Pastas', family: 'naturais' },
  { slug: 'oleaginosas', name: 'Oleaginosas', short: 'Oleaginosas', family: 'naturais' },
  { slug: 'sementes-e-graos', name: 'Sementes e grãos', short: 'Sementes', family: 'naturais' },
  { slug: 'cereais-e-farinhas', name: 'Cereais e farinhas', short: 'Cereais', family: 'naturais' },
  { slug: 'frutas-desidratadas', name: 'Frutas desidratadas', short: 'Frutas', family: 'naturais' },
  { slug: 'chas', name: 'Chás e ervas', short: 'Chás', family: 'naturais' },
  { slug: 'temperos', name: 'Temperos', short: 'Temperos', family: 'naturais' },
]
export const FAMILY_LABEL: Record<Family, string> = { performance: 'Suplementos', naturais: 'Naturais' }
export const FAMILY_SLUG: Record<Family, string> = { performance: 'suplementos', naturais: 'naturais' }

const w = (s: string): Weight | undefined => {
  const m = /^([\d.]+)(g|kg|ml|cap)$/.exec(s)
  return m ? { value: Number(m[1]), unit: m[2] === 'cap' ? 'cápsulas' : (m[2] as Weight['unit']) } : undefined
}
export const weightLabel = (x?: Weight) => (x ? `${x.value.toLocaleString('pt-BR')} ${x.unit}` : '')

type Opt = { still?: string; k?: string }
/** pesos: "300g" ou "300g|Refil"; sabores separados por vírgula. */
function make(category: string, name: string, brand: string, weights: string, flavors = '', o: Opt = {}): Product {
  const slug = slugify(`${name} ${brand}`)
  const variants: Variant[] = []
  for (const raw of weights ? weights.split(',') : ['']) {
    const [ws, form] = raw.trim().split('|')
    for (const f of flavors ? flavors.split(',').map((x) => x.trim()) : ['']) {
      const weight = w(ws)
      const id = [slug, ws.replace('.', '-'), form && slugify(form), f && slugify(f)].filter(Boolean).join('--')
      const size = (FOTOS as Record<string, number[]>)[id]
      variants.push({
        id, photo: size && { front: 'p-' + id, width: size[0], height: size[1] },
        weight, form: form || undefined, flavor: f || undefined,
      })
    }
  }
  const family = CATEGORIES.find((c) => c.slug === category)!.family
  return { slug, name, brand: brand || undefined, family, category, variants, still: o.still, keywords: o.k ?? '' }
}
const S = (c: string) => (n: string, b: string, ws: string, f = '', o: Opt = {}) => make(c, n, b, ws, f, o)
const N = (c: string) => (n: string, still: string, ws = '100g', k = '') => make(c, n, '', ws, '', { still, k })

const cr = S('creatina'), pr = S('proteinas'), pt = S('pre-treino'), am = S('aminoacidos'), cb = S('carboidratos'), pa = S('pastas')
const ol = N('oleaginosas'), se = N('sementes-e-graos'), ce = N('cereais-e-farinhas'), fr = N('frutas-desidratadas'), ch = N('chas'), te = N('temperos')
const HD = 'Chocolate, Morango, Baunilha, Cookies e cream, Chocolate com amendoim'

export const PRODUCTS: Product[] = [
  cr('Creatina', 'New Millen', '150g,300g'),
  cr('Creatina', 'Nutrata', '300g,300g|Refil'),
  cr('Creatina', 'Probiótica', '300g'),
  cr('Creatina', 'Black Skull', '300g'),
  cr('Creatina', 'Dux', '600g'),
  cr('Creatina Creapure', 'Dux', '300g'),
  cr('Creatina', 'Uêvo', '300g|Refil'),
  cr('Creatina', 'Demons Lab', '300g'),

  pr('Whey 100% HD', 'Black Skull', '900g', HD),
  pr('Whey 100%', 'Probiótica', '900g|Pote', 'Chocolate duplo, Chocolate branco, Baunilha, Cookies, Iogurte com morango'),
  pr('Whey concentrado', 'Nutrata', '900g|Refil', 'Double chocolate, Milk shake de morango, Creme de baunilha, Creme de coco, Cookies e cream'),
  pr('Whey 100% refil', 'Max Titanium', '', 'Chocolate, Morango, Baunilha, Cookies'),
  pr('Tasty Whey 3W', 'Adaptogen', '900g|Pote', 'Brigadeiro, Cappuccino, Chocolate suíço, Doce de leite, Sorvete de baunilha, Sorvete de coco'),
  pr('Gold Whey', 'Adaptogen', '900g|Refil', 'Chocolate, Coco, Doce de leite'),
  pr('Hit Protein', 'Adaptogen', '900g|Refil', 'Baunilha, Doce de leite, Morango'),
  pr('Tasty Isolate Juice', 'Adaptogen', '900g', 'Abacaxi com coco, Manga com laranja, Maracujá, Kiwi', { k: 'proteina da carne beef' }),
  pr('Whey Protein Isolado', 'Dux', '900g', 'Morango, Cappuccino'),
  pr('Fresh Whey 3W', 'Dux', '900g|Pote', 'Chocolate e avelã, Frutas vermelhas'),
  pr('Whey 100% concentrado', 'Dux', '1.8kg', 'Chocolate branco'),
  pr('Whey 3W Bold', '', '450g|Refil', 'Chocolate ao leite, Mousse de morango, Milk shake de baunilha, Cookies e cream'),
  pr('Beef Protein', 'Nutrata', '', 'Frutas vermelhas, Frutas cítricas, Frutas roxas', { k: 'proteina da carne' }),
  pr('Albumina', 'Uêvo', '420g|Refil', 'Explosão de chocolate, Moranguinho, Baunilha incrível, Café mocaccino especial', { k: 'ovo' }),

  pt('Pré-treino Panic', 'Adaptogen', '300g', 'Limonada, Morango, Ponche de frutas'),
  pt('Pré-treino Bone Crusher', 'Black Skull', '150g,300g', 'Fruit punch, Yellow fever'),
  pt('Pré-treino B.O.P.E', 'Black Skull', '150g,300g', 'Fruit punch, Yellow fever'),
  pt('Pré Workout', 'Dux', '300g', 'Frutas vermelhas, Maçã verde'),
  pt('Pré Workout sem cafeína', 'Dux', '300g', 'Frutas vermelhas, Maçã verde'),
  pt('Pré-treino Nervous', 'Nutrata', '', 'Maçã verde, Pink limonade'),
  pt('Pré-treino Tremor', 'Adaptogen', '240g', 'Amora, Frutas vermelhas, Maçã verde'),
  pt('Insane Clown', 'Demons Lab', '210g', 'Fruit punch, Blue crystal'),
  pt('C4 Caffeine Free', 'New Millen', '220g', 'Melancia'),
  pt('Cafeína', 'Adaptogen', '90cap'),
  pt('Cafeína', 'Dux', '30cap'),

  am('Glutamina', 'Nutrata', '300g'),
  am('Glutamina', 'Dux', '300g'),
  am('Glutamina', 'Max Titanium', '300g'),
  am('BCAA Powder', 'Dux', '200g', 'Abacaxi, Laranja, Limão'),
  am('Super BCAA', 'Adaptogen', '225g', 'Limão'),
  am('BCAA 2400', 'Max Titanium', '100cap'),
  am('Beta-alanina', 'New Millen', '120g'),
  am('Beta-alanina', 'Nutrata', '120g'),
  am('Arginine', 'Adaptogen', '100g', '', { k: 'arginina' }),

  cb('Palatinose', 'Dux', '400g', 'Baunilha, Chocolate, Morango'),
  cb('Palatinose', 'Ocean Drop', '300g'),
  cb('Palatinose', 'Max Titanium', '300g'),
  cb('Carb Up Energy Blend', 'Probiótica', '30g', 'Açaí com guaraná, Laranja, Banana, Chocolate', { k: 'gel' }),
  cb('Isotonic Reidrat', '', '1kg', 'Limão, Laranja, Tangerina, Uva, Maracujá, Morango', { k: 'isotonico' }),
  cb('Mass Titanium 17.500', 'Max Titanium', '3kg', 'Chocolate, Morango, Baunilha, Torta de limão', { k: 'hipercalorico' }),
  cb('Tastymass', 'Adaptogen', '3kg', 'Chocolate, Morango, Baunilha', { k: 'hipercalorico' }),
  cb('Masstodon', 'Black Skull', '3kg', 'Chocolate, Morango, Baunilha', { k: 'hipercalorico' }),

  pa('Pasta de amendoim tradicional', 'Power One', '1kg', 'Lisa, Granulada', { still: 'amendoim' }),
  pa('Pasta de amendoim com whey', 'Nutrata', '600g', 'Avelã, Brownie, Cookies e cream, Leite trufado, Morango, Doce de leite', { still: 'amendoim' }),
  pa('Pasta de amendoim com whey pistache', 'Nutrata', '400g', '', { still: 'amendoim' }),
  pa('Pasta Sweet', 'Power One', '500g', 'Brigadeiro, Caramelo com bombom, Avelã com bombom', { still: 'amendoim', k: 'amendoim' }),

  ol('Mix de nuts', 'mix', '100g', 'castanhas'),
  ol('Castanha de caju inteira', 'caju'),
  ol('Castanha-do-pará inteira', 'para', '100g', 'castanha do brasil'),
  ol('Amêndoa defumada', 'amendoa'),
  ol('Nozes quartz quebradas', 'nozes'),
  ol('Amendoim sem pele com sal', 'amendoim'),

  se('Chia', 'chia'), se('Linhaça dourada', 'linhaca'), se('Quinoa branca', 'quinoa'), se('Quinoa preta', 'quinoapreta'),
  se('Semente de abóbora sem casca e sem sal', 'abobora'), se('Girassol sem casca', 'girassol', '100g', 'semente'),
  se('Gergelim branco sem casca', 'gergelim'), se('Grão-de-bico', 'graodebico'),

  ce('Aveia em flocos finos', 'aveiafina'), ce('Aveia em flocos grossos', 'aveia'), ce('Granola integral zero', 'granola'),
  ce('Farelo de aveia', 'aveiafina'), ce('Farinha de amêndoas', 'amendoa'), ce('Farinha de coco branca', 'coco'),
  ce('Farinha de linhaça dourada', 'linhaca'), ce('Cacau alcalino 100%', 'cacau'), ce('Cacau alcalino 50%', 'cacau'),
  ce('Leite de coco em pó', 'coco'), ce('Leite em pó integral', 'leite'), ce('Psyllium', 'psyllium'), ce('Spirulina', 'spirulina'),

  fr('Damasco turco', 'damasco'), fr('Tâmara sem caroço', 'tamara'), fr('Ameixa sem caroço', 'ameixa'),
  fr('Uva-passa preta', 'uvapassa'), fr('Uva-passa branca', 'uvabranca'), fr('Cranberry desidratado', 'cranberry'),
  fr('Goji berry', 'goji'), fr('Coco ralado grosso', 'coco'),

  ch('Camomila', 'camomila', '60g', 'cha'), ch('Hibisco em flores', 'hibisco', '100g', 'cha'), ch('Chá-verde em folhas', 'chaverde', '60g'),
  ch('Chá-preto', 'chapreto', '50g'), ch('Capim-limão', 'capim', '50g', 'cha'), ch('Hortelã', 'hortela', '50g', 'cha'),
  ch('Erva-cidreira', 'cidreira', '60g', 'cha'), ch('Melissa', 'cidreira', '50g', 'cha'),

  te('Açafrão premium', 'acafrao'), te('Páprica defumada', 'paprica'), te('Páprica doce', 'papricadoce'), te('Páprica picante', 'papricapicante'),
  te('Canela em pó', 'canela'), te('Curry', 'curry'), te('Cominho em pó', 'cominho'), te('Alho em pó', 'alho'),
  te('Gengibre em pó', 'gengibre'), te('Orégano', 'oregano', '50g'), te('Lemon pepper', 'lemonpepper'), te('Sal rosa', 'salrosa'),
]

export const productBySlug = (s: string) => PRODUCTS.find((p) => p.slug === s)
export const categoryBySlug = (s: string) => CATEGORIES.find((c) => c.slug === s)
const index = new Map(PRODUCTS.flatMap((p) => p.variants.map((v) => [v.id, { product: p, variant: v }] as const)))
export const lookup = (id: string) => index.get(id)
export const variantLabel = (v: Variant) => [weightLabel(v.weight), v.form, v.flavor].filter(Boolean).join(', ')
export const fullName = (p: Product) => (p.brand ? `${p.name} ${p.brand}` : p.name)
/** Itens de entrada da vitrine. Ordem editorial, sem alegação de venda ou curadoria. */
export const HOME: Record<Family, string[]> = {
  performance: ['creatina-new-millen', 'whey-100-hd-black-skull', 'pre-treino-panic-adaptogen', 'bcaa-powder-dux', 'creatina-dux', 'gold-whey-adaptogen', 'whey-100-probiotica', 'beta-alanina-new-millen'],
  naturais: ['mix-de-nuts', 'aveia-em-flocos-grossos', 'damasco-turco', 'chia', 'pasta-de-amendoim-tradicional-power-one', 'hibisco-em-flores', 'castanha-de-caju-inteira', 'acafrao-premium'],
}
