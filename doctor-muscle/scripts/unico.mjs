// Junta CSS e JavaScript no HTML para a prévia abrir com dois cliques, sem servidor.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const d = 'dist-unico/assets/', f = readdirSync(d)
const js = readFileSync(d + f.find((x) => x.endsWith('.js')), 'utf8').replace(/<\/script/g, '<\\/script'), css = readFileSync(d + f.find((x) => x.endsWith('.css')), 'utf8')
const html = readFileSync('dist-unico/index.html', 'utf8').replace(/<script type="module"[^>]*src=[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`).replace('</body>', () => `<script type="module">${js}</script></body>`)
writeFileSync('doctor-muscle-previa.html', html)
console.log((html.length / 1e6).toFixed(2), 'MB')
