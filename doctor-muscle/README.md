# Doctor Muscle Suplementos, prévia

Site em português do Brasil com catálogo, sacola de consulta e encaminhamento ao WhatsApp da unidade escolhida. Não tem pagamento, estoque nem frete. As páginas saem com `noindex`.

## Rodar

```
npm install
npm run dev              # desenvolvimento
npm run build            # dist/: um HTML por rota
npm start                # http://localhost:4173
npm run build:unico      # doctor-muscle-previa.html, abre com dois cliques
npm test                 # regras de busca, preço, sacola e mensagem
npm run build && npm run build:teste && npx playwright install chromium && npm run test:navegador
```

## Onde mudar

| O quê | Arquivo |
|---|---|
| WhatsApp, nomes das lojas, aiqfome, Instagram, logotipo | `src/data/units.ts` |
| Produtos, pesos, sabores, vitrine inicial | `src/data/catalog.ts` |
| Cor de cada sabor | `src/data/flavors.ts` |
| Preços por unidade, com origem e validade | `LIVE` em `src/lib/pricing.ts` |
| Tempos e curvas | `src/motion/tokens.ts` e `:root` em `src/styles.css` |

**Foto de embalagem.** O arquivo é `src/assets/img/p-<id da variante>.webp`, com fundo transparente, e o tamanho fica em `src/data/fotos.json`. Sem foto, a interface mostra peso, marca ou sabor em texto. Nunca use a embalagem de outro sabor ou peso. Ingredientes são `i-<nome>.webp`, indicados no catálogo.

**Logotipo.** Salve o arquivo oficial em `public/brand/` e informe o caminho em `LOGO`.

**API de preço e estoque.** Troque o corpo de `fetchQuote` e faça `needsFetch` devolver `true`. `useQuote` já descarta respostas antigas.

**Rotas.** `dist/` precisa de um servidor que entregue `404.html` para endereços desconhecidos. `scripts/servidor.mjs` faz isso localmente.

**Preparar fotos.** `scripts/fotos/` guarda os scripts em Python que recortam o fundo (`cut.py`), montam a abertura (`cena.py`, `monta.py`) e geram os arquivos finais (`prep.py`). A origem de cada foto está em `docs/fotos.md`.

`src/data/fixtures.ts` tem preços fictícios só para o modo `teste`. Eles não entram na prévia.

Fontes Barlow Condensed e Manrope, licença SIL OFL, hospedadas no projeto.
