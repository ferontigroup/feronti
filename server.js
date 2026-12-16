// Feronti — WOW-001 — Hostinger Node.js runtime adapter.
// Serves the Editorial V4 static pages unchanged (cleanUrls, 404, noindex headers as in vercel.json)
// and mounts the existing serverless handler api/contact.js at POST /api/contact.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { isIP } from 'node:net';
import { timingSafeEqual, createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import contact from './api/contact.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = Number(process.env.PORT || 3000);
const MAX_BODY = 24000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2' };

// Conservative hardening headers that do not affect layout or scripts.
// Indexing (owner decision 12/12/2026, "liberar Google agora"): only the official domain is indexable;
// the Hostinger preview host and local/IP hosts keep noindex. www.feronti.com.br 301 -> https://feronti.com.br.
const BASE_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000'
};

// Optional HTTP Basic gate (credentials only in server env). Disabled unless HOMOLOG_GATE=on (owner decision 12/12/2026: site visible).
const digest = (v) => createHash('sha256').update(String(v)).digest();
const GATE_USER = process.env.HOMOLOG_BASIC_USER || '';
const GATE_PASS = process.env.HOMOLOG_BASIC_PASS || '';
function gateOk(req) {
  if (process.env.HOMOLOG_GATE !== 'on' || !GATE_USER || !GATE_PASS) return true;
  const m = /^Basic\s+([A-Za-z0-9+/=]+)$/i.exec(String(req.headers.authorization || ''));
  if (!m) return false;
  const raw = Buffer.from(m[1], 'base64').toString('utf8');
  const i = raw.indexOf(':');
  if (i < 0) return false;
  const u = timingSafeEqual(digest(raw.slice(0, i)), digest(GATE_USER));
  const p = timingSafeEqual(digest(raw.slice(i + 1)), digest(GATE_PASS));
  return u && p;
}

// Client IP: the platform proxy appends the connecting address to X-Forwarded-For; use the right-most
// valid entry (not spoofable by the client), falling back to X-Real-IP and the socket address.
export function clientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
  for (let i = xff.length - 1; i >= 0; i--) if (isIP(xff[i])) return xff[i];
  const real = String(req.headers['x-real-ip'] || '').trim();
  if (isIP(real)) return real;
  const sock = String(req.socket?.remoteAddress || '').replace(/^::ffff:/, '');
  return isIP(sock) ? sock : '';
}

// Vercel-compatible response helpers for the unchanged handler.
function vercelRes(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); return res; };
  return res;
}

function readBody(req) {
  return new Promise((resolve) => {
    let size = 0; const chunks = []; let over = false;
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { over = true; chunks.length = 0; } else if (!over) chunks.push(c); });
    req.on('end', () => resolve(over ? null : Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(null));
  });
}

async function fileFor(urlPath) {
  let p;
  try { p = decodeURIComponent(urlPath); } catch { return null; }
  if (p.includes('\0')) return null;
  const rel = path.normalize(p).replace(/^([/\\])+/, '');
  const full = path.join(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep) && full !== ROOT) return null;
  try { const s = await stat(full); return s.isFile() ? { full, size: s.size } : null; } catch { return null; }
}

function send(req, res, status, file, extra = {}) {
  const ext = path.extname(file.full).toLowerCase();
  res.writeHead(status, {
    ...BASE_HEADERS,
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Content-Length': file.size,
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600',
    ...extra
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file.full).pipe(res);
}

async function notFound(req, res) {
  const f = await fileFor('/404.html');
  if (f) return send(req, res, 404, f);
  res.writeHead(404, { ...BASE_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found');
}

const seenHosts = new Set();
export async function handle(req, res) {
  for (const [k, v] of Object.entries(BASE_HEADERS)) res.setHeader(k, v);
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  if (seenHosts.size < 20 && !seenHosts.has(host)) { seenHosts.add(host); console.log(JSON.stringify({ level: 'INFO', message: 'host seen', host, xfh: req.headers['x-forwarded-host'] ? 1 : 0 })); }
  if (host === 'www.feronti.com.br' && (req.method === 'GET' || req.method === 'HEAD')) {
    res.writeHead(301, { ...BASE_HEADERS, Location: 'https://feronti.com.br' + (req.url || '/') }); return res.end();
  }
  if (!host || host.endsWith('.hostingersite.com') || host === 'localhost' || isIP(host.replace(/^\[|\]$/g, ''))) res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (!gateOk(req)) {
    res.writeHead(401, { ...BASE_HEADERS, 'WWW-Authenticate': 'Basic realm="Feronti homologacao", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end('Autenticação necessária.');
  }
  const url = new URL(req.url || '/', 'http://localhost');
  const pathname = url.pathname;

  if (pathname === '/api/contact') {
    req.clientIp = clientIp(req);
    const ct = String(req.headers['content-type'] || '');
    if (req.method === 'POST' && /^application\/json/i.test(ct)) {
      const raw = await readBody(req);
      if (raw === null) { vercelRes(res).status(413); res.setHeader('Cache-Control', 'no-store'); return res.json({ sent: false }); }
      req.body = raw;
    }
    return contact(req, vercelRes(res));
  }
  if (pathname.startsWith('/api/')) return notFound(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...BASE_HEADERS, Allow: 'GET, HEAD' }); return res.end();
  }

  // cleanUrls semantics (Vercel): /x.html -> 308 /x ; /index -> / ; trailing slash removed.
  if (/\.html$/i.test(pathname)) {
    let target = pathname.replace(/\.html$/i, '');
    if (target.endsWith('/index') || target === '/index') target = target.slice(0, -'index'.length) || '/';
    if (target.length > 1 && target.endsWith('/')) target = target.slice(0, -1) || '/';
    res.writeHead(308, { ...BASE_HEADERS, Location: target + url.search }); return res.end();
  }
  if (pathname.length > 1 && pathname.endsWith('/')) {
    res.writeHead(308, { ...BASE_HEADERS, Location: pathname.replace(/\/+$/, '') + url.search }); return res.end();
  }
  if (pathname === '/404') return notFound(req, res);
  const direct = pathname === '/' ? await fileFor('/index.html') : await fileFor(pathname);
  if (direct) return send(req, res, 200, direct);
  if (!path.extname(pathname)) {
    const page = await fileFor(pathname + '.html');
    if (page) return send(req, res, 200, page);
  }
  return notFound(req, res);
}

if (process.env.FERONTI_NO_LISTEN !== '1') {
  http.createServer((req, res) => {
    handle(req, res).catch(() => { if (!res.headersSent) { res.writeHead(500, { ...BASE_HEADERS, 'Content-Type': 'text/plain' }); } res.end(); });
  }).listen(PORT, () => console.log(JSON.stringify({ level: 'INFO', timestamp: new Date().toISOString(), message: 'feronti server listening' })));
}
