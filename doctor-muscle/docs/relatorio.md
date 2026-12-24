# Relatório da prévia, 24/12/2026

## Decisões tiradas da Max Titanium
Vistas: página inicial no computador, ficha da creatina 500 g no celular e a estrutura das duas em texto. O menu móvel aberto não foi examinado.

- **Descoberta:** a busca fica sempre visível, em linha própria no celular. Aplicado, com sugestões por produto, marca e sabor.
- **Apresentação:** o objeto domina a primeira tela da ficha no celular, antes de preço e texto. Aplicado, com nome, cena, opções e ação em sequência.
- **O que mudou:** lá a loja é de uma marca só e recebe a pessoa com faixas promocionais. Aqui não há faixa: a pessoa escolhe entre dois universos, mistura marcas e naturais na mesma lista e define a unidade só na hora de consultar.

As outras referências do briefing (Growth, Nike, Gymshark, Apple, Liquid Death, Huel, AG1, Stripe, Awwwards) não foram consultadas. O Instagram não permitiu leitura automática; bio e contatos foram conferidos pelo Linktree.

## Direção de arte
- **Bancada em três escalas:** sustenta a abertura, alinha as prateleiras e vira a régua que marca peso, sabor, família e loja.
- **Fotos no lugar do 3D.** A pedido, todas as imagens 3D saíram. Suplementos usam a embalagem real da marca; naturais, foto do ingrediente. Onde não havia foto do mesmo sabor e peso, aparece só o texto, nunca a embalagem de outra opção.
- **Recorte:** amplo (1,0) e fechado (1,35) comparados em 1440 px com o mesmo texto. No fechado, a palavra de cenário invade o título. Ficou 1,1.
- **Peso leve em Naturais** vale para os títulos de seção. O título da abertura mantém o peso para não sair de posição durante a troca.

## Inventário de imagens
| Arquivos | Origem | Uso |
|---|---|---|
| `p-*` (69) | Fotos de embalagem das lojas oficiais das marcas e da Drogasil / Droga Raia, com fundo retirado | Suplementos e pastas |
| `i-*` (40) | Fotos do Unsplash | Naturais |
| `perf-*`, `nat-*` | Montagem de fotos reais, em planos separados | Abertura |
| `cena-*` | Fotos do Unsplash | "A mesma bancada, agora na hora do café" e "Da despensa para o treino" |

A lista completa, com links, está em `docs/fotos.md`. Nenhuma imagem veio de redes sociais nem da Max Titanium.

## Movimento
| Item | Situação |
|---|---|
| Entrada (A01, A02, A03, A07) | Feita em CSS, até 1,05 s. No celular, menos de 0,5 s |
| Troca de família (A17) | Linha do tempo única e reversível, 760 ms (380 ms no celular). O texto muda de cor pela mesma máscara do cenário, então nunca perde contraste |
| Sabor (A12) | Dados, embalagem e luz de fundo mudam no ato |
| Paralaxe, foco, categoria, vitrine para ficha, busca, filtros, sacola (A06, A08, A09, A11, A13 a A16, A20) | Feitos, com alternativa direta em movimento reduzido |
| Miniatura voando até a sacola (A13) | Trocada por confirmação no botão, porque o trajeto seria longo |
| Atração pelo ponteiro (A10) | Fora: somaria deslocamento à elevação do item |
| Giro 360° e zoom (A04) | Fora: dependem de sequência fotográfica |
| Fachadas (A18) | Trocadas pelo nome da cidade sobre a bancada, até haver fotos |
| WebGL | Não usado |
| Arrastar no kit | Fora. O kit funciona por botões e teclado |

## O que foi testado
Chromium automatizado, em laboratório. Não houve teste em aparelho físico, Safari, Firefox ou leitor de tela, nem com pessoas.

- 11 testes de regras e 16 cenários no navegador, todos aprovados: inversão da troca em 25, 50 e 75%; posição fixa do título e dos botões; link direto; sabor em rede lenta; imagem ausente; custo por 100 g some sem preço; kit misto; lista salva com item retirado; armazenamento bloqueado; número e mensagem das duas unidades; volta com filtro, posição e foco; teclado; movimento reduzido; página sem JavaScript; larguras de 320 a 1920 px; alvos de 44 px. A tela de 720 × 450 px equivale a 1440 × 900 com zoom de 200%.
- axe-core em 10 telas: os três avisos encontrados (contraste do rodapé, ordem de títulos, barra fora da região principal) foram corrigidos.
- Celular simulado (390 px, rede de 1,6 Mb/s, processador 4× mais lento): 607 KB na carga inicial (as fotos reais pesam mais que as imagens anteriores), 100 KB de JavaScript, maior elemento visível em 1,8 s, nenhum deslocamento de layout.
- Troca de família em 1440 px: mediana de 16,7 ms por quadro, 95% até 33,4 ms, sem placa gráfica.
- A gravação foi montada quadro a quadro para conferência: ida, volta, inversão em 50% e uma passagem a 0,25×.

Falhas corrigidas: sombras das castanhas apareciam antes delas; objetos se dissolviam um no outro; o "desfazer" ficava preso atrás da gaveta; uma emenda escura na borda da madeira.

## Pendências antes de publicar
1. Arquivo oficial do logotipo com o emblema. O cabeçalho usa o nome em tipografia.
2. Autorização das marcas para usar as fotos de embalagem, fotos das opções que faltam e tabelas nutricionais.
3. Fotos das duas fachadas e da equipe.
4. Preços e disponibilidade por loja, com validade.
5. Revisão do catálogo: nomes, pesos e sabores vieram do aiqfome de Paraguaçu Paulista. Marília pode ter outra variedade.
6. Endereços e horários. O aiqfome mostra um endereço em Paraguaçu Paulista; ficou fora do site até a loja confirmar.
7. Situação de doutormusculo.com.br e de qualquer checkout existente, com o responsável.

Do catálogo ficaram fora, de propósito: termogênicos, vitaminas, própolis, ervas de uso medicinal e itens com nome ou sabor ilegível na fonte. A inclusão depende da loja. Grafias evidentes foram corrigidas, como "morando" para "Morango".
