import { site, nav } from '../content/site.mjs';
import { groups, services } from '../content/services.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export const mail = (subject, body = '') => `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
export const arrow = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7"/></svg>';
export const link = (href, label, cls = '') => `<a class="go ${cls}" href="${href}"><span>${label}</span>${arrow}</a>`;
export const btn = (href, label, cls = '') => `<a class="btn ${cls}" href="${href}"><span>${label}</span>${arrow}</a>`;

export const picture = (img, { alt, sizes = '100vw', cls = '', eager = false, mobile, bp = 760 } = {}) => {
  const set = (i, f) => i.sizes.map((s) => `${i.base}-${s.w}.${f} ${s.w}w`).join(', ');
  const last = img.sizes.at(-1);
  const src = (i, m, s) => ['avif', 'webp'].map((f) => `<source ${m ? `media="${m}" ` : ''}type="image/${f}" srcset="${set(i, f)}" sizes="${s}"${m ? ` width="${i.sizes.at(-1).w}" height="${i.sizes.at(-1).h}"` : ''}>`).join('');
  return `<picture class="${cls}">${mobile ? src(mobile, `(max-width: ${bp}px)`, '100vw') : ''}${src(img, '', sizes)}<img src="${img.base}-${last.w}.webp" width="${last.w}" height="${last.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
};

const header = (path, A) => `
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="top" data-top>
  <div class="top-in">
    <a class="logo" href="/" aria-label="Levtop, página inicial"><img src="${A.logo}" width="${A.logoW}" height="${A.logoH}" alt="Levtop"></a>
    <nav class="nav" aria-label="Principal">
      <ul>${nav.map((n) => {
        const on = path.startsWith(n.href);
        if (n.href !== '/solucoes/') return `<li><a href="${n.href}"${on ? ' aria-current="page"' : ''}>${n.label}</a></li>`;
        return `<li class="has-sub"><a href="${n.href}"${on ? ' aria-current="page"' : ''}>${n.label}</a><button type="button" class="sub-btn" aria-expanded="false" aria-controls="sub-solucoes" aria-label="Abrir lista de soluções"><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button>
        <div class="sub" id="sub-solucoes"><div class="sub-in">${groups.map((g) => `<div><p>${g.name}</p><ul>${services.filter((s) => s.group === g.id).map((s) => `<li><a href="/solucoes/${s.slug}/">${s.short}</a></li>`).join('')}</ul></div>`).join('')}</div></div></li>`;
      }).join('')}</ul>
      <a class="nav-cta" href="/contato/"${path === '/contato/' ? ' aria-current="page"' : ''}>Contato</a>
    </nav>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" data-burger><span class="b-label">Menu</span><i aria-hidden="true"></i></button>
  </div>
</header>
<div class="menu" id="menu" hidden data-menu>
  <nav aria-label="Menu móvel"><ul>${[{ href: '/', label: 'Início' }, ...nav, { href: '/contato/', label: 'Contato' }].map((n) => `<li><a href="${n.href}"${path === n.href ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('')}</ul></nav>
  <p><a href="${site.phones[0].href}">${site.phones[0].label}</a><a href="mailto:${site.email}">${site.email}</a></p>
</div>`;

const footer = (A) => `
<footer class="foot">
  <div class="wrap foot-in">
    <div class="foot-brand">
      <a href="/" aria-label="Levtop, página inicial"><img src="${A.logo}" width="${A.logoW}" height="${A.logoH}" alt="Levtop" loading="lazy"></a>
      <p>${site.legalName}</p>
      <address>${site.address.street}<br>${site.address.district}, ${site.address.city}, ${site.address.state}<br>CEP ${site.address.zip}</address>
    </div>
    <nav aria-label="Soluções"><h2>Soluções</h2><ul>${services.map((s) => `<li><a href="/solucoes/${s.slug}/">${s.short}</a></li>`).join('')}</ul></nav>
    <nav aria-label="Institucional"><h2>Institucional</h2><ul>${nav.filter((n) => n.href !== '/solucoes/').map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}<li><a href="/contato/">Contato</a></li></ul></nav>
    <div><h2>Atendimento</h2><ul>${site.phones.map((p) => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}<li><a href="mailto:${site.email}">${site.email}</a></li></ul></div>
  </div>
  <div class="wrap foot-note">
    <p><strong>Proposta conceitual desenvolvida pela Feronti Digital Studio.</strong> Este não é o site oficial da Levtop. Fotografias geradas por inteligência artificial, sem relação com obras, equipes ou equipamentos da empresa. Dados do laboratório geoespacial são sintéticos.</p>
    <p><a href="${site.official}" rel="noopener">Site oficial da Levtop</a></p>
  </div>
</footer>`;

export const org = {
  '@type': 'ProfessionalService', '@id': '#levtop', name: 'Levtop', legalName: site.legalName, email: site.email,
  telephone: site.phones.map((p) => p.href.replace('tel:', '')),
  address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: site.address.city, addressRegion: site.address.state, postalCode: site.address.zip, addressCountry: 'BR' },
  geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
};

export const page = ({ path, title, description, body, crumbs = [], schema = [], preload = '', A, inline }) => {
  const graph = [org, ...schema];
  if (crumbs.length) graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ name: 'Início', href: '/' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: site.origin + c.href })) });
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="theme-color" content="#F7F6F3">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Levtop">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${site.origin}${A.og}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${A.icon}">
<link rel="preload" href="${A.font}" as="font" type="font/woff2" crossorigin>
${preload}
<script>${inline}</script>
<link rel="stylesheet" href="${A.css}">
<script type="module" src="${A.js}"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body>
${header(path, A)}
<main id="conteudo" tabindex="-1">
${crumbs.length ? `<nav class="crumbs wrap" aria-label="Você está em"><ol><li><a href="/">Início</a></li>${crumbs.map((c, i) => `<li>${i === crumbs.length - 1 ? `<span aria-current="page">${c.name}</span>` : `<a href="${c.href}">${c.name}</a>`}</li>`).join('')}</ol></nav>` : ''}
${body}
</main>
${footer(A)}
</body>
</html>`;
};
