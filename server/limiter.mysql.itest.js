// Integration test against a real MySQL/MariaDB (run with CONTACT_DB_* env). Not part of npm test.
import test from 'node:test';
import assert from 'node:assert/strict';
const env = { CONTACT_ENABLE_REAL_SEND: 'true', CONTACT_TO: 'destino@example.com', CONTACT_SMTP_USER: 'remetente@example.com', CONTACT_SMTP_HOST: 'smtp.example.com', CONTACT_SMTP_PASSWORD: 'TEST', CONTACT_DB_HOST: process.env.CONTACT_DB_HOST, CONTACT_DB_NAME: process.env.CONTACT_DB_NAME, CONTACT_DB_USER: process.env.CONTACT_DB_USER, CONTACT_DB_PASSWORD: process.env.CONTACT_DB_PASSWORD, CONTACT_RATE_LIMIT_KEY: 'k'.repeat(40) };
const A = (await import('../api/contact.js?a')).makeHandler, B = (await import('../api/contact.js?b')).makeHandler;
let sent = 0; const send = async () => { sent++; };
const ha = A({ env, send }), hb = B({ env, send });
const valid = { name: 'Pessoa Teste', company: '', email: 'teste@example.com', interest: 'web', message: 'Mensagem exclusivamente sintética.', website: '' };
function call(h, ip) { const resp = { code: 0, setHeader() {}, status(n) { this.code = n; return this; }, json() { return this; } }; return h({ method: 'POST', headers: { host: 'h.example', origin: 'https://h.example', 'content-type': 'application/json' }, clientIp: ip, body: { ...valid } }, resp).then(() => resp.code); }
test('per-IP limit is shared across two independent instances (5 per 10 min)', async () => {
  const codes = []; for (let i = 0; i < 4; i++) { codes.push(await call(ha, '198.51.100.7')); codes.push(await call(hb, '198.51.100.7')); }
  assert.deepEqual(codes.filter((c) => c === 200).length, 5); assert.ok(codes.slice(5).every((c) => c === 429));
});
test('global limit 40 holds under concurrency across instances', async () => {
  const before = sent; const jobs = [];
  for (let i = 0; i < 60; i++) jobs.push(call(i % 2 ? ha : hb, `203.0.113.${i + 1}`));
  const codes = await Promise.all(jobs);
  assert.equal(codes.filter((c) => c === 503).length, 0); // no lock/deadlock failure
  assert.equal(codes.filter((c) => c === 200).length, 32); // every attempt counts globally (as the original Lua): 40 - 8 attempts above
  assert.equal(sent - before, 32);
});
test('stored keys are HMAC hex only', async () => {
  const { default: mysql } = await import('mysql2/promise');
  const c = await mysql.createConnection({ host: env.CONTACT_DB_HOST, user: env.CONTACT_DB_USER, password: env.CONTACT_DB_PASSWORD, database: env.CONTACT_DB_NAME });
  const [rows] = await c.query('SELECT k FROM contact_rate_v1'); await c.end();
  assert.ok(rows.length > 0 && rows.every((r) => /^[0-9a-f]{64}$/.test(r.k)));
});
test.after(() => setTimeout(() => process.exit(0), 100));
