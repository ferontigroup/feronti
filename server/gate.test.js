import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
process.env.FERONTI_NO_LISTEN = '1';
process.env.HOMOLOG_GATE = 'on';
process.env.HOMOLOG_BASIC_USER = 'homolog';
process.env.HOMOLOG_BASIC_PASS = 'TEST-ONLY-pass-123';
const { handle } = await import('../server.js');
const srv = http.createServer((q, s) => handle(q, s));
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;
test.after(() => srv.close());
const auth = (u, p) => 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64');
test('gate blocks anonymous with 401 + noindex', async () => {
  const r = await fetch(base + '/');
  assert.equal(r.status, 401);
  assert.match(r.headers.get('www-authenticate'), /Basic/);
  assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
  assert.doesNotMatch(await r.text(), /<html/i);
});
test('gate blocks wrong password and API', async () => {
  assert.equal((await fetch(base + '/', { headers: { authorization: auth('homolog', 'x') } })).status, 401);
  assert.equal((await fetch(base + '/api/contact', { method: 'POST' })).status, 401);
});
test('gate allows valid credentials', async () => {
  assert.equal((await fetch(base + '/sobre', { headers: { authorization: auth('homolog', 'TEST-ONLY-pass-123') } })).status, 200);
});
