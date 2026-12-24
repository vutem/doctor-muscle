// Gera um HTML por rota: conteúdo e contatos disponíveis antes do JavaScript, com título próprio.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const out = process.argv[2] ?? 'dist'
const { render, routes } = await import(pathToFileURL('dist-ssr/entry-server.js').href)
const shell = readFileSync(`${out}/index.html`, 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
for (const r of routes) {
  const html = shell.replace(/<title>.*?<\/title>/, () => `<title>${esc(r.title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(r.description)).replace('<div id="root"><!--app-->', () => `<div id="root" data-rota="${r.path}">${render(r.path)}`)
  const file = r.path === '/' ? 'index.html' : r.path === '/404' ? '404.html' : `${r.path.slice(1)}/index.html`
  mkdirSync(`${out}/${file}`.replace(/\/[^/]*$/, ''), { recursive: true })
  writeFileSync(`${out}/${file}`, html)
}
console.log(routes.length, 'rotas geradas')
