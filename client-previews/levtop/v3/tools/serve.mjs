// Servidor local com os mesmos cabeçalhos da publicação.
import http from 'node:http'; import fs from 'node:fs/promises'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site'), port = +process.argv[2] || 4173;
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
const H = Object.fromEntries(JSON.parse(await fs.readFile(path.join(root, 'vercel.json'))).headers[0].headers.map((h) => [h.key, h.value])); delete H['Strict-Transport-Security'];
http.createServer(async (q, r) => {
  let p = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html'; let code = 200, b;
  try { b = await fs.readFile(path.join(root, p)); } catch { code = 404; p = '/404.html'; b = await fs.readFile(path.join(root, p)); }
  const ext = path.extname(p).slice(1), h = { ...H, 'Content-Type': T[ext] || 'application/octet-stream', 'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if (['html', 'css', 'js', 'svg', 'txt'].includes(ext) && /gzip/.test(q.headers['accept-encoding'] || '')) { b = zlib.gzipSync(b); h['Content-Encoding'] = 'gzip'; }
  r.writeHead(code, h); r.end(b);
}).listen(port, () => console.log(`http://localhost:${port}`));
