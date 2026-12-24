// Servidor local da versão com rotas reais: node scripts/servidor.mjs [pasta] [porta]
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'
const root = process.argv[2] ?? 'dist', port = Number(process.argv[3] ?? 4173)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' }
createServer((q, s) => {
  let f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))), code = 200
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html')
  if (!existsSync(f)) { if (extname(f) && extname(f) !== '.html') { s.writeHead(404); return s.end() } f = join(root, existsSync(join(root, '404.html')) ? '404.html' : 'index.html'); code = 404 }
  const t = types[extname(f)] ?? 'application/octet-stream', b = readFileSync(f), z = /text/.test(t)
  s.writeHead(code, { 'content-type': t, ...(z && { 'content-encoding': 'gzip' }), 'cache-control': t.includes('html') ? 'no-cache' : 'max-age=31536000' })
  s.end(z ? gzipSync(b) : b)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
