import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.FERONTI_NO_LISTEN = '1';
const { handle, clientIp } = await import('../server.js');

const srv = http.createServer((q, s) => handle(q, s));
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;
test.after(() => srv.close());

const get = (p, o = {}) => fetch(base + p, { redirect: 'manual', ...o });

for (const [p, title] of [['/', 'Feronti'], ['/media-commerce', ''], ['/digital-experience', ''], ['/sobre', ''], ['/contato', ''], ['/privacidade', ''], ['/termos-de-uso', '']]) {
  test(`route ${p} 200 html noindex`, async () => {
    const r = await get(p);
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type'), /text\/html/);
    assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
    const t = await r.text();
    assert.match(t, /<h1/);
    if (title) assert.match(t, new RegExp(title));
  });
}
test('unknown route returns 404 page with status 404', async () => {
  const r = await get('/nao-existe');
  assert.equal(r.status, 404);
  assert.match(await r.text(), /<html/i);
});
test('/404 returns 404 status', async () => assert.equal((await get('/404')).status, 404));
test('cleanUrls: .html redirects 308', async () => {
  const r = await get('/sobre.html');
  assert.equal(r.status, 308);
  assert.equal(r.headers.get('location'), '/sobre');
  assert.equal((await get('/index.html')).headers.get('location'), '/');
});
test('trailing slash redirects', async () => assert.equal((await get('/sobre/')).headers.get('location'), '/sobre'));
test('assets served with types', async () => {
  assert.match((await get('/assets/site.css')).headers.get('content-type'), /text\/css/);
  assert.match((await get('/assets/site.js')).headers.get('content-type'), /javascript/);
  assert.equal(await (await get('/robots.txt')).text(), 'User-agent: *\nAllow: /\n\nSitemap: https://feronti.com.br/sitemap.xml\n');
  assert.match((await get('/sitemap.xml')).headers.get('content-type'), /xml/);
});
test('path traversal blocked', async () => {
  for (const p of ['/../server.js', '/%2e%2e/server.js', '/..%2fpackage.json', '/assets/../../api/contact.js']) assert.equal((await get(p)).status, 404, p);
});
test('server source not exposed', async () => {
  for (const p of ['/server.js', '/api/contact.js', '/package.json', '/.env']) assert.notEqual((await get(p)).status, 200, p);
});
test('GET /api/contact 405 and unconfigured POST fails closed 503', async () => {
  assert.equal((await get('/api/contact')).status, 405);
  const r = await get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', origin: base.replace('http:', 'https:') }, body: '{}' });
  assert.ok([403, 400, 503].includes(r.status));
});
test('oversized body rejected 413', async () => {
  const r = await get('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'x'.repeat(30000) });
  assert.equal(r.status, 413);
});
test('recipient never in public pages', async () => {
  for (const p of ['/', '/contato', '/privacidade', '/assets/contact.js']) assert.doesNotMatch(await (await get(p)).text(), /carlos@|notificacoes@|@gmail/i);
});
test('clientIp uses right-most valid forwarded entry', () => {
  assert.equal(clientIp({ headers: { 'x-forwarded-for': '6.6.6.6, 203.0.113.9' }, socket: {} }), '203.0.113.9');
  assert.equal(clientIp({ headers: { 'x-real-ip': '198.51.100.2' }, socket: {} }), '198.51.100.2');
  assert.equal(clientIp({ headers: {}, socket: { remoteAddress: '::ffff:192.0.2.1' } }), '192.0.2.1');
  assert.equal(clientIp({ headers: { 'x-forwarded-for': 'garbage' }, socket: {} }), '');
});

test('official domain is indexable (no noindex header/meta)', async () => {
  const r = await get('/sobre', { headers: { 'x-forwarded-host': 'feronti.com.br' } });
  assert.equal(r.status, 200); assert.equal(r.headers.get('x-robots-tag'), null);
  assert.doesNotMatch(await r.text(), /name="robots"/);
});
test('preview host keeps noindex', async () => {
  const r = await get('/', { headers: { 'x-forwarded-host': 'evident-yellow-barracuda-52.hostingersite.com' } });
  assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
});
test('www redirects 301 to apex keeping path and query', async () => {
  const r = await get('/sobre?a=1', { headers: { 'x-forwarded-host': 'www.feronti.com.br' } });
  assert.equal(r.status, 301); assert.equal(r.headers.get('location'), 'https://feronti.com.br/sobre?a=1');
});
test('404 page keeps its own noindex meta', async () => {
  const r = await get('/nao-existe', { headers: { 'x-forwarded-host': 'feronti.com.br' } });
  assert.equal(r.status, 404); assert.match(await r.text(), /noindex/);
});
