# Feronti — WOW-001 — Editorial V4 — Hostinger Node.js adaptation (v1.2.0)
Base: Feronti_Editorial_V4_source.zip SHA-256 843c10c418196b35cbbb25801b325ad13086410431292d4da9a85f36e8e80e8a.
public/ is byte-identical to V4 (layout, animations, photography, copy, legal pages, consent). See MANIFEST.

Runtime: `npm start` (node server.js, node:http, no framework). Serves public/ with Vercel cleanUrls semantics
(/x.html -> 308 /x, trailing slash -> 308, unknown -> 404.html with status 404), X-Robots-Tag noindex as in vercel.json
plus conservative hardening headers. POST /api/contact mounts the unchanged V4 handler via a Vercel-compatible req/res shim.

Contact backend changes (api/contact.js): only (1) shared limiter Redis REST -> MySQL of the Hostinger plan
(127.0.0.1, InnoDB transaction, fixed lock order, deadlock retry; HMAC keys, 5/IP + 40 global per 10 min, same semantics),
(2) client IP supplied by server.js (right-most valid X-Forwarded-For, then X-Real-IP, then socket).
Validations, honeypot, origin check, header-injection guards, SMTP 465 TLS, Reply-To, fail-closed gate preserved.
Optional HTTP Basic gate (HOMOLOG_BASIC_USER/PASS) for protected homologation.

Tests: `npm test` (unit + HTTP routing + gate). MySQL integration: server/limiter.mysql.itest.js with CONTACT_DB_* env.

## Fluxo de publicação
- `main` = versão aprovada. Produção: Hostinger (app Node.js, domínio feronti.com.br).
- Vercel (projeto `feronti-site`) = prévia para aprovação. `vercel.json` serve `public/` com cleanUrls e noindex; o formulário de contato fica desativado na prévia (sem variáveis de ambiente).
