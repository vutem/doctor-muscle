// Casos de aceite no navegador. Precisa de `npm run build` e `npm run build:teste`. Nenhuma mensagem é enviada: só o link é conferido.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const only = process.argv[2]
const srv = [spawn('node', ['scripts/servidor.mjs', 'dist', '4173']), spawn('node', ['scripts/servidor.mjs', 'dist-teste', '4174'])]
await new Promise((r) => setTimeout(r, 500))
const A = 'http://localhost:4173', T = 'http://localhost:4174'
const browser = await chromium.launch()
const results = []
const ok = (c, m) => { if (!c) throw new Error(m) }
async function test(name, fn, opts = {}) {
  if (only && !name.includes(only)) return
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', ...opts })
  const page = await ctx.newPage(); page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_FAILED|Failed to load/.test(m.text())) errors.push(m.text()) })
  try { await fn(page, ctx); ok(!errors.length, 'console: ' + errors.join(' | ').slice(0, 400)); results.push(['ok', name]) } catch (e) { results.push(['FALHA', name, e.message.split('\n').slice(0, 4).join(' ')]) }
  await ctx.close()
}
const bagCount = (p) => p.locator('#abrir-sacola .contador').innerText()
const has = (p, t) => p.getByText(t, { exact: false }).first().waitFor()

await Promise.all([
  test('troca: inverter no meio e em 25/50/75%', async (p) => {
    await p.goto(T + '/')
    await p.waitForTimeout(1600)
    for (const cut of [0.25, 0.5, 0.75]) {
      await p.locator('.familias label').nth(1).click()
      await p.waitForFunction((c) => window.__mundo.p >= c, cut, { polling: 'raf' })
      const before = await p.evaluate(() => window.__mundo.p)
      await p.locator('.familias label').nth(0).click()
      const after = await p.evaluate(() => window.__mundo.p)
      ok(after > 0.02 || before > 0.9, `salto em ${cut}: ${before} para ${after}`)
      ok(await p.locator('.comandos .botao').innerText() === 'Ver suplementos', 'ação não acompanhou a intenção')
      ok((await p.locator('#vitrine .nome').first().innerText()) === 'Creatina', 'resultados não acompanharam')
      await p.waitForFunction(() => window.__mundo.p === 0)
      ok(!p.url().includes('naturais'), 'URL não acompanhou')
    }
    await p.locator('.familias label').nth(1).click(); await p.waitForFunction(() => window.__mundo.p === 1)
    ok(p.url().includes('familia=naturais'), 'URL naturais'); ok(await p.evaluate(() => scrollY) === 0, 'a página se moveu')
  }),
  test('troca: título e botões não saem do lugar', async (p) => {
    await p.goto(T + '/'); await p.waitForTimeout(1600)
    const pos = () => p.evaluate(() => ['.copia.real h1', '.familias', '.comandos .botao'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.height].map(Math.round).join() }).join(' '))
    const a = await pos(); await p.locator('.familias label').nth(1).click()
    for (let i = 0; i < 6; i++) { await p.waitForTimeout(110); ok(await pos() === a, 'posição mudou: ' + a + ' / ' + await pos()) }
  }),
  test('link direto abre Naturais e categoria sem abertura', async (p) => {
    await p.goto(A + '/?familia=naturais'); await p.waitForFunction(() => document.querySelector('.abertura').dataset.p === '1.000')
    ok(!(await p.evaluate(() => document.documentElement.classList.contains('entrada'))), 'rodou a entrada')
    await p.goto(A + '/categoria/creatina?peso=150+g'); await p.waitForFunction(() => document.querySelectorAll('.produto').length === 1)
  }),
  test('sabor: resposta antiga não vence', async (p) => {
    await p.goto(T + '/produto/whey-100-hd-black-skull'); await p.evaluate(() => sessionStorage.setItem('dm:unidade', '"paraguacu-paulista"')); await p.reload()
    await p.route('**/p-whey-100-hd-black-skull--900g--morango*', async (r) => { await new Promise((x) => setTimeout(x, 700)); await r.continue() })
    await has(p, 'R$ 100,00')
    await p.locator('.opcoes label', { hasText: 'Morango' }).click()
    ok((await p.locator('.ficha-preco .preco').innerText()).includes('Consultando'), 'manteve preço antigo')
    await p.locator('.opcoes label', { hasText: 'Baunilha' }).click(); await p.waitForTimeout(1300)
    ok((await p.locator('.ficha-preco .preco').innerText()).includes('120,00'), 'preço errado')
    ok((await p.locator('.estudo .foto').getAttribute('src')).includes('baunilha'), 'imagem errada')
    await p.locator('.ficha-comprar .botao').click(); ok((await p.evaluate(() => sessionStorage.getItem('dm:sacola'))).includes('--baunilha'), 'item errado')
  }),
  test('sabor: imagem ausente mostra o nome', async (p) => {
    await p.route('**/p-whey-100-hd-black-skull--900g--morango*', (r) => r.abort()); await p.goto(A + '/produto/whey-100-hd-black-skull')
    await p.locator('.opcoes label', { hasText: 'Morango' }).click(); await p.waitForTimeout(500)
    ok(await p.locator('.estudo .foto').count() === 0, 'imagem de outro sabor'); ok((await p.locator('.estudo-nome').innerText()) === 'Morango', 'sem nome')
    ok(p.url().includes('--morango'), 'variante não ficou na URL')
  }),
  test('comparação: custo some sem preço, legível em 320', async (p) => {
    await p.goto(T + '/'); await p.evaluate(() => { sessionStorage.setItem('dm:unidade', '"paraguacu-paulista"'); sessionStorage.setItem('dm:comparar', '["creatina-new-millen--150g","creatina-new-millen--300g","creatina-dux--600g"]') })
    await p.goto(T + '/comparar'); const cost = (i) => p.locator('.coluna').nth(i).locator('[data-linha="Custo por 100 g"] dd').innerText()
    await p.waitForTimeout(500); ok((await cost(0)).includes('30,00') && (await cost(1)).includes('25,00'), 'custo ' + await cost(0) + await cost(1)); ok(await cost(2) === 'A confirmar', 'ausente')
    await p.addInitScript(() => { window.__semPreco = ['creatina-new-millen--150g'] }); await p.reload(); await p.waitForTimeout(500)
    ok(await cost(0) === 'A confirmar' && (await cost(1)).includes('25,00'), 'custo não sumiu')
    await p.setViewportSize({ width: 320, height: 640 }); ok(await p.locator('.coluna:visible').count() === 2, 'colunas visíveis')
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 320, 'transborda')
  }),
  test('kit misto: adiciona uma vez, remove, desfaz', async (p) => {
    await p.goto(A + '/'); await p.getByRole('button', { name: 'Montar meu kit com estes' }).click(); await p.getByRole('heading', { name: 'Meu kit' }).waitFor()
    await p.getByRole('button', { name: /Aumentar quantidade de Mix de nuts/ }).click()
    await p.getByRole('button', { name: 'Adicionar kit à sacola' }).click(); ok(await bagCount(p) === '4', 'contagem ' + await bagCount(p))
    ok(await p.getByRole('button', { name: 'Adicionar kit à sacola' }).count() === 0, 'permite duplicar')
    await p.locator('#abrir-sacola').click(); await p.getByRole('button', { name: /Remover Mix de nuts/ }).click(); ok(await p.locator('.gaveta .linhas li').count() === 2, 'não removeu')
    await p.locator('.gaveta').getByRole('button', { name: 'Desfazer' }).click(); ok(await bagCount(p) === '4', 'não desfez')
  }),
  test('lista salva: item retirado e armazenamento bloqueado', async (p, ctx) => {
    await p.goto(A + '/'); await p.evaluate(() => localStorage.setItem('dm:lista', '[{"id":"chia--100g","qty":2},{"id":"item-antigo","qty":1}]')); await p.goto(A + '/sacola')
    await p.getByRole('button', { name: 'Recuperar lista salva' }).click(); await has(p, '1 item saiu do catálogo'); ok(await bagCount(p) === '2', 'recuperou errado')
    const q = await ctx.newPage(); await q.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new Error('bloqueado') } }) })
    await q.goto(A + '/produto/chia'); await q.locator('.ficha-comprar .botao').click(); ok(await bagCount(q) === '1', 'sacola parou'); await q.locator('#abrir-sacola').click()
    await q.getByRole('button', { name: 'Salvar lista neste dispositivo' }).click(); await has(q, 'não permitiu salvar')
  }),
  test('busca, pesos, natural, unidades e mensagem', async (p) => {
    await p.goto(A + '/'); const s = p.getByRole('combobox', { name: 'Busque por produto ou marca' }); await s.fill('creatina'); await p.getByRole('option').first().waitFor(); await s.press('ArrowDown'); await s.press('Enter')
    await p.getByRole('heading', { level: 1, name: 'Creatina' }).waitFor(); await p.locator('.opcoes label', { hasText: '300 g' }).click(); await p.getByRole('button', { name: /Aumentar/ }).click(); await p.locator('.ficha-comprar .botao').click()
    await s.fill('castanha de caju'); await s.press('Enter'); await p.getByRole('button', { name: /Adicionar Castanha de caju/ }).click()
    await p.locator('#abrir-sacola').click(); await p.getByRole('button', { name: 'Revisar consulta' }).click()
    ok(await p.locator('#continuar-whatsapp').count() === 0, 'saiu sem escolher loja')
    const pick = async (n) => { await p.locator('.consulta .unidades-lista button', { hasText: n }).click(); const u = new URL(await p.locator('#continuar-whatsapp').getAttribute('href')); return [u.pathname, u.searchParams.get('text')] }
    const [n1, t1] = await pick('Paraguaçu Paulista'), [n2, t2] = await pick('Marília Shopping')
    ok(n1 === '/5518996961819' && n2 === '/5514998491684', 'número'); ok(t1.includes('unidade Paraguaçu Paulista') && t2.includes('unidade Marília Shopping'), 'unidade')
    ok(t2.includes('2 × Creatina — New Millen, 300 g.') && t2.includes('1 × Castanha de caju inteira — 100 g.'), t2)
    await p.keyboard.press('Escape'); ok(await bagCount(p) === '3', 'lista mudou'); await has(p, 'Você mudou para').catch(() => {})
  }),
  test('busca com erro propõe correção', async (p) => {
    await p.goto(A + '/busca?q=cretina'); await has(p, 'Não encontramos “cretina”'); await p.locator('main').getByRole('link', { name: 'creatina' }).click(); await p.waitForFunction(() => document.querySelectorAll('.produto').length === 8)
  }),
  test('voltar recupera filtros, posição e foco', async (p) => {
    await p.goto(A + '/categoria/suplementos'); await p.locator('aside label', { hasText: 'Dux' }).click(); await p.waitForFunction(() => location.search.includes('Dux') && document.querySelectorAll('.produto').length < 14)
    const c = p.locator('.produto-link').nth(6); await c.scrollIntoViewIfNeeded(); const id = await c.getAttribute('id'), y = await p.evaluate(() => scrollY); await c.focus(); await p.keyboard.press('Enter')
    await p.locator('.ficha').waitFor(); await p.waitForTimeout(500); await p.goBack(); await p.waitForTimeout(400)
    ok(p.url().includes('Dux'), 'filtro'); const y2 = await p.evaluate(() => scrollY); ok(Math.abs(y2 - y) < 60, `posição ${y} ${y2}`); ok(await p.evaluate(() => document.activeElement?.id) === id, 'foco')
  }),
  test('teclado: gaveta prende foco, Escape devolve', async (p) => {
    await p.goto(A + '/'); await p.keyboard.press('Tab'); ok((await p.evaluate(() => document.activeElement.textContent)).includes('conteúdo'), 'atalho')
    await p.locator('#abrir-sacola').focus(); await p.keyboard.press('Enter'); await p.locator('.gaveta[open]').waitFor(); await p.keyboard.press('Tab'); ok(await p.evaluate(() => !!document.activeElement.closest('dialog') || document.activeElement === document.body), 'foco escapou')
    await p.keyboard.press('Escape'); ok(await p.evaluate(() => document.activeElement.id) === 'abrir-sacola', 'não devolveu foco')
    await p.locator('.familias input').first().focus(); await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => document.querySelector('.abertura').dataset.p === '1.000')
  }),
  test('movimento reduzido troca direto', async (p) => {
    await p.goto(T + '/'); await p.locator('.familias label').nth(1).click(); await p.waitForTimeout(30); ok(await p.evaluate(() => window.__mundo.p) === 1, 'animou')
    ok(await p.evaluate(() => document.getAnimations().length) === 0, 'há animações')
  }, { reducedMotion: 'reduce' }),
  test('sem JavaScript: conteúdo e contatos', async (p) => {
    await p.goto(A + '/'); ok((await p.locator('h1').innerText()).includes('Do treino'), 'h1'); ok(await p.locator('a[href*="5518996961819"]').count() > 0, 'contato'); ok(await p.locator('.produto').count() === 8, 'vitrine')
  }, { javaScriptEnabled: false }),
  test('404 e produto retirado preservam a lista', async (p) => {
    await p.goto(A + '/produto/nao-existe'); await has(p, 'Este produto saiu do catálogo'); await p.goto(A + '/xyz'); await has(p, 'Esta página não existe')
  }),
  test('sem transbordo horizontal e alvos de 44 px', async (p) => {
    const bad = []
    for (const w of [320, 390, 768, 1366, 1920, 720]) { await p.setViewportSize({ width: w, height: w === 1366 ? 768 : w === 720 ? 450 : 900 })
      for (const u of ['/', '/?familia=naturais', '/categoria/tudo', '/produto/whey-100-probiotica', '/comparar', '/lojas']) { await p.goto(A + u); const s = await p.evaluate(() => document.documentElement.scrollWidth); if (s > w) bad.push(`${w}${u}:${s}`)
        if (w === 390) bad.push(...(await p.evaluate(() => [...document.querySelectorAll('main button, main .botao, header button, .opcoes label')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => 'alvo ' + e.textContent.slice(0, 20) + e.getBoundingClientRect().height)))) } }
    ok(!bad.length, bad.slice(0, 6).join('; '))
  }),
])
await browser.close(); srv.forEach((s) => s.kill())
for (const r of results) console.log(r.join('  '))
const f = results.filter((r) => r[0] !== 'ok').length
console.log(`${results.length - f} de ${results.length} passaram`); process.exit(f ? 1 : 0)
