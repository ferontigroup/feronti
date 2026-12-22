// Testes de interação e conferência independente dos cálculos do laboratório.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { elevation, MARKS, PLATFORM } from '../src/lib/terrain.mjs';
const base = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, ''); const out = []; const ok = (n, c, d = '') => { out.push(c); console.log(c ? 'ok   ' : 'FALHA', n, d); };
const num = (s) => parseFloat(s.replace(/\./g, '').replace(',', '.').replace('\u2212', '-'));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const open = async (path, o = {}) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...o }); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); await p.goto(base + path); return p; };
const val = (p, k) => p.$eval('[data-read]', (r, k) => [...r.querySelectorAll('dl > div')].find((d) => d.querySelector('dt').textContent === k)?.querySelector('dd span').textContent, k).then((v) => (v ? num(v) : NaN));
const near = (a, c, t) => Math.abs(a - c) <= t;

const lab = async () => {
  const p = await open('/tecnologia/'); await p.locator('.lab-stage').scrollIntoViewIfNeeded(); await p.waitForSelector('.lab.ready .lab-view canvas'); await p.evaluate(() => { const e = document.querySelector('.lab-stage'); scrollTo(0, e.getBoundingClientRect().top + scrollY - 84); }); await p.waitForTimeout(600);
  ok('modelo 3D ativo', !(await p.$('.lab.is2d')));
  const bx = await p.locator('.lab-view canvas').boundingBox(); await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.waitForTimeout(300);
  const e = await val(p, 'Leste'), n = await val(p, 'Norte'), z = await val(p, 'Cota'); ok('clique lê a cota do ponto', near(z, elevation(e, n), 0.06), `(${e}; ${n}) = ${z} m`);
  await p.locator('label:has(input[value=distance])').click(); await p.waitForTimeout(300);
  const A = MARKS[1], B = MARKS[3], h = Math.sqrt((A.x - B.x) ** 2 + (A.y - B.y) ** 2), dz = elevation(B.x, B.y) - elevation(A.x, A.y);
  ok('distância horizontal', near(await val(p, 'Distância horizontal'), h, 0.006), h.toFixed(3)); ok('distância inclinada', near(await val(p, 'Distância inclinada'), Math.sqrt(h * h + dz * dz), 0.006)); ok('desnível', near(await val(p, 'Desnível'), dz, 0.006)); ok('declividade', near(await val(p, 'Declividade média'), (100 * dz) / h, 0.006)); ok('perfil visível', await p.isVisible('[data-profile] svg'));
  await p.locator('[data-mark=M1]').click(); await p.locator('[data-mark=M5]').click(); await p.waitForTimeout(200); ok('medição por marcos', near(await val(p, 'Distância horizontal'), Math.hypot(282, 32), 0.006));
  await p.locator('label:has(input[value=area])').click(); await p.waitForTimeout(300); await p.locator('[data-act=clear]').click(); for (const m of ['M1', 'M3', 'M6']) await p.locator(`[data-mark=${m}]`).click(); await p.waitForTimeout(200);
  const [a, c, d] = [MARKS[0], MARKS[2], MARKS[5]], s = [[a, c], [c, d], [d, a]].map(([u, v]) => Math.hypot(u.x - v.x, u.y - v.y)), sp = (s[0] + s[1] + s[2]) / 2, heron = Math.sqrt(sp * (sp - s[0]) * (sp - s[1]) * (sp - s[2]));
  ok('área pela fórmula de Heron', near(await val(p, 'Área projetada'), heron, 0.6), `${heron.toFixed(1)} m²`); ok('hectares', near(await val(p, 'Em hectares'), heron / 1e4, 0.0001)); ok('perímetro', near(await val(p, 'Perímetro'), 2 * sp, 0.006));
  await p.locator('[data-act=undo]').click(); ok('desfazer ponto', (await p.textContent('[data-read]')).includes('três vértices'));
  await p.locator('label:has(input[value=volume])').click(); await p.waitForTimeout(300);
  let cut = 0, fill = 0; const q = 0.25; for (let y = PLATFORM.y0 + q / 2; y < PLATFORM.y1; y += q) for (let x = PLATFORM.x0 + q / 2; x < PLATFORM.x1; x += q) { const v = elevation(x, y) - 124; v > 0 ? (cut += v * q * q) : (fill -= v * q * q); }
  const vc = await val(p, 'Corte'), vf = await val(p, 'Aterro'); ok('volumes contra malha 16 vezes mais densa', near(vc, cut, cut * 0.002) && near(vf, fill, fill * 0.002), `${vc}/${cut.toFixed(0)} e ${vf}/${fill.toFixed(0)} m³`);
  await p.locator('[data-act=balance]').click(); await p.waitForTimeout(300); const k = await val(p, 'Corte'), f = await val(p, 'Aterro'); ok('cota de compensação', Math.abs(k - f) < 25, `${k} e ${f} m³`);
  await p.focus('#cota'); await p.keyboard.press('ArrowRight'); ok('cota pelo teclado', (await val(p, 'Aterro')) !== f);
  for (const v of ['ortho', 'slope', 'mesh', 'cloud', 'relief']) { await p.locator(`label:has(input[value=${v}])`).click(); await p.waitForTimeout(150); } ok('cinco representações', !p.errs.length);
  await p.locator('[data-act=mode]').click(); await p.waitForTimeout(400); ok('vista em planta', !!(await p.$('.lab.is2d canvas.plan'))); await p.locator('label:has(input[value=distance])').click(); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/planta.png' }); await p.locator('[data-act=mode]').click(); await p.waitForTimeout(600); ok('retorno ao 3D', !(await p.$('.lab.is2d')));
  ok('laboratório sem erros', !p.errs.length, p.errs.join('|'));
};
const fallback = async () => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true }); const p = await c.newPage(); await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(base + '/tecnologia/'); await p.evaluate(() => document.querySelector('.lab-stage').scrollIntoView()); await p.waitForSelector('.lab.is2d canvas.plan'); await p.locator('label:has(input[value=distance])').tap(); await p.waitForTimeout(300); ok('sem WebGL: planta 2D mede', near(await val(p, 'Distância horizontal'), 165.47, 0.01)); await p.screenshot({ path: '/tmp/fallback.png' });
};
const ui = async () => {
  const p = await open('/', { viewport: { width: 390, height: 844 } }); await p.click('[data-burger]'); ok('menu móvel abre', await p.isVisible('#menu')); ok('conteúdo inerte sob o menu', await p.$eval('main', (m) => m.inert)); await p.screenshot({ path: '/tmp/menu.png' }); await p.keyboard.press('Escape'); ok('Esc fecha o menu', !(await p.isVisible('#menu')) && (await p.evaluate(() => document.activeElement.matches('[data-burger]'))));
  const w = p.locator('.wipe-ctl input'); await w.scrollIntoViewIfNeeded(); await w.focus(); await w.fill('30'); ok('transição foto e malha', await p.waitForFunction(() => document.querySelector('.wipe-line').style.transform.includes('117px'), null, { timeout: 4000 }).then(() => true, () => false));
  const d = await open('/conhecimento/'); await d.fill('[data-find] input', 'batimetr'); ok('filtro da biblioteca', (await d.$$eval('[data-lib] li:not([hidden])', (l) => l.length)) === 4, await d.textContent('[data-find-n]'));
  const f = await open('/contato/'); await f.click('form button'); ok('formulário valida', (await f.textContent('[data-err]')).startsWith('Preencha')); ok('foco no campo inválido', await f.evaluate(() => document.activeElement.name === 'nome'));
  const k = await open('/'); await k.keyboard.press('Tab'); ok('atalho para o conteúdo', await k.evaluate(() => document.activeElement.className === 'skip')); await k.click('.sub-btn'); ok('submenu de soluções', await k.waitForSelector('#sub-solucoes', { state: 'visible', timeout: 3000 }).then(() => true, () => false)); const nf = await k.goto(base + '/inexistente/'); ok('página 404', nf.status() === 404);
  const m = await k.goto(base + '/'); ok('noindex no cabeçalho e no HTML', /noindex/.test(m.headers()['x-robots-tag'] || '') && !!(await k.$('meta[name=robots][content*=noindex]'))); ok('sem canonical', !(await k.$('link[rel=canonical]')));
};
await Promise.all([lab(), fallback(), ui()]); await b.close(); console.log(`${out.filter(Boolean).length}/${out.length}`); process.exit(out.every(Boolean) ? 0 : 1);
