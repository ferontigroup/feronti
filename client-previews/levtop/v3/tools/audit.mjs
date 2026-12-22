// Auditoria automática: npm run audit (com o servidor local ativo) ou npm run audit -- https://endereco
import { createRequire } from 'node:module'; import fs from 'node:fs/promises';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, ''); const axe = await fs.readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
const WIDTHS = [[1920, 1080], [1440, 900], [1280, 720], [768, 1024], [430, 932], [390, 844], [360, 800]];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const seen = new Set(['/']), queue = ['/'], anchors = [];
const probe = await b.newPage();
while (queue.length) { const u = queue.shift(); const r = await probe.goto(base + u, { waitUntil: 'domcontentloaded' }); if (r.status() !== 200) console.log('STATUS', r.status(), u); const l = await probe.$$eval('a[href]', (a) => a.map((x) => x.getAttribute('href'))); for (const h of l) if (h.startsWith('/')) { const [p, id] = h.split('#'); if (!seen.has(p)) { seen.add(p); queue.push(p); } if (id) anchors.push([p, id]); } }
const pages = [...seen]; console.log(pages.length, 'páginas alcançáveis');
for (const [p, id] of new Map(anchors.map((a) => [a.join('#'), a])).values()) { await probe.goto(base + p, { waitUntil: 'domcontentloaded' }); if (!(await probe.$('#' + id))) console.log('ÂNCORA AUSENTE', p, id); }
const res = { pages: pages.length, checks: 0, overflow: [], errors: [], failed: [], axe: [] };
const jobs = WIDTHS.flatMap((w) => pages.map((p) => [w, p])); 
const worker = async () => { for (let j; (j = jobs.shift());) {
  const [[w, h], u] = j; const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', bypassCSP: true }), p = await c.newPage(); const tag = `${u} @${w}`;
  p.on('console', (m) => m.type() === 'error' && res.errors.push(`${tag}: ${m.text()}`)); p.on('pageerror', (e) => res.errors.push(`${tag}: ${e.message}`)); p.on('response', (r) => r.status() >= 400 && res.failed.push(`${tag}: ${r.status()} ${r.url()}`));
  await p.goto(base + u, { waitUntil: 'load' });
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += h) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(40); }
  const o = await p.evaluate(() => { const W = innerWidth; const out = [...document.querySelectorAll('main *, footer *, header *')].filter((e) => { if (e.closest('svg, .lab-view, .wipe-stage, .hero-media, .vh, .sub, .field')) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).slice(0, 3).map((e) => e.className || e.tagName); return { d: document.documentElement.scrollWidth - W, out }; });
  if (o.d > 0 || o.out.length) res.overflow.push(`${tag}: ${o.d}px ${o.out.join(',')}`);
  if ([1440, 390].includes(w)) { await p.waitForTimeout(500); await p.evaluate(axe); const v = await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })); for (const x of v.violations) res.axe.push(`${tag}: ${x.id} (${x.impact}) ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`); }
  res.checks++; await c.close();
} };
await Promise.all([worker(), worker(), worker(), worker()]); await b.close();
console.log(JSON.stringify(res, null, 1));
