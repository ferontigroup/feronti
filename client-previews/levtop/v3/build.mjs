// Gera o site estático em ./site. Uso: npm run build
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import sharp from 'sharp';
import { all } from './src/templates/pages.mjs';
import { page } from './src/templates/layout.mjs';
import { figure } from './src/lib/figures.mjs';
import { services } from './src/content/services.mjs';
import { site } from './src/content/site.mjs';

const root = path.dirname(fileURLToPath(import.meta.url)); process.chdir(root);
const OUT = 'site', CACHE = '.cache';
await fs.rm(OUT, { recursive: true, force: true }); await fs.mkdir(`${OUT}/assets`, { recursive: true }); await fs.mkdir(CACHE, { recursive: true });
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const put = async (name, ext, buf) => { const u = `/assets/${name}.${hash(buf)}.${ext}`; await fs.writeFile(OUT + u, buf); return u; };

// ---------- imagens (masters preservados em ./masters) ----------
const memo = async (key, fn) => { const f = `${CACHE}/${key}`; try { return await fs.readFile(f); } catch { const b = await fn(); await fs.writeFile(f, b); return b; } };
const photo = async (name, file, crop, widths) => {
  const src = await fs.readFile(`masters/${file}`), id = hash(Buffer.concat([src, Buffer.from(JSON.stringify([crop, widths, 2]))]));
  const sizes = [];
  for (const w of widths) {
    const h = Math.round((w * crop.height) / crop.width); sizes.push({ w, h });
    const img = () => sharp(src).extract(crop).resize(w, h);
    await fs.writeFile(`${OUT}/assets/${name}.${id}-${w}.avif`, await memo(`${name}-${id}-${w}.avif`, () => img().avif({ quality: 56, effort: 6 }).toBuffer()));
    await fs.writeFile(`${OUT}/assets/${name}.${id}-${w}.webp`, await memo(`${name}-${id}-${w}.webp`, () => img().webp({ quality: 80, effort: 6 }).toBuffer()));
  }
  return { base: `/assets/${name}.${id}`, sizes };
};
const full = { left: 0, top: 0, width: 1672, height: 941 };
const H1 = 'LEVTOP-HERO-01-MASTER.png', H2 = 'LEVTOP-HERO-02-MASTER.png', AE = 'LEVTOP-AEROLEVANTAMENTO-MASTER.png';
const img = {
  hero: await photo('hero', H1, full, [1120, 1672]),
  heroM: await photo('hero-retrato', H1, { left: 900, top: 0, width: 753, height: 941 }, [480, 753]),
  aereo: await photo('aerolevantamento', AE, full, [1120, 1672]),
  aereoM: await photo('aerolevantamento-retrato', AE, { left: 640, top: 100, width: 673, height: 841 }, [480, 673]),
  campo: await photo('campo', H2, full, [760, 1120, 1672]),
  drone: await photo('drone', AE, { left: 900, top: 0, width: 760, height: 620 }, [480, 760]),
};
const OGB = await sharp(`masters/${H1}`).extract({ left: 0, top: 32, width: 1672, height: 878 }).resize(1200, 630).jpeg({ quality: 82, mozjpeg: true }).toBuffer();

// Marca aprovada: apenas remoção da margem transparente e redução proporcional.
const trimmed = await sharp('masters/LEVTOP-LOGO-APROVADA-V3.png').trim({ threshold: 8 }).png().toBuffer({ resolveWithObject: true });
const LW = 640, LH = Math.round((LW * trimmed.info.height) / trimmed.info.width);
const logo = await put('levtop', 'webp', await sharp(trimmed.data).resize(LW, LH, { kernel: 'lanczos3' }).webp({ lossless: true, effort: 6 }).toBuffer());
const icon = await put('icone', 'png', await sharp(trimmed.data).resize(180, 180, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer());

const font = await put('archivo', 'woff2', await fs.readFile('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'));
const poster = await put('laboratorio', 'webp', await fs.readFile('masters/laboratorio-poster.webp').catch(() => sharp({ create: { width: 1600, height: 900, channels: 3, background: '#141417' } }).webp().toBuffer()));

// ---------- figuras ----------
const NS = '<svg xmlns="http://www.w3.org/2000/svg" ';
const fig = {}; for (const k of new Set(services.map((s) => s.figure))) fig[k] = await put(`fig-${k}`, 'svg', Buffer.from(figure(k).replace('<svg ', NS)));

// ---------- css e js ----------
const cssSrc = (await Promise.all(['base', 'figures', 'home', 'lab', 'pages'].map((f) => fs.readFile(`src/styles/${f}.css`, 'utf8')))).join('\n').replace('__FONT__', font);
const css = await put('site', 'css', Buffer.from((await esbuild.transform(cssSrc, { loader: 'css', minify: true, target: ['chrome111', 'safari16.4', 'firefox113'] })).code));
const js = await esbuild.build({ entryPoints: { app: 'src/client/main.js' }, bundle: true, splitting: true, format: 'esm', minify: true, target: ['chrome111', 'safari16.4', 'firefox113'], outdir: `${OUT}/assets`, entryNames: '[name].[hash]', chunkNames: '[name].[hash]', metafile: true, legalComments: 'none' });
const app = Object.keys(js.metafile.outputs).find((k) => js.metafile.outputs[k].entryPoint === 'src/client/main.js').replace(OUT, '');

// ---------- páginas ----------
const inline = "document.documentElement.classList.add('js')";
const A = { img, logo, logoW: LW, logoH: LH, icon, font, poster, fig, css, js: app, og: await put('compartilhar', 'jpg', OGB), lab: '' };
const urls = [];
for (const make of all) {
  const p = make(A), file = p.path.endsWith('.html') ? p.path : `${p.path}index.html`;
  await fs.mkdir(path.dirname(OUT + file), { recursive: true });
  await fs.writeFile(OUT + file, page({ ...p, A, inline }).replace(/\n\s*\n/g, '\n'));
  if (p.path !== '/404.html') urls.push(p.path);
}

// ---------- servidor ----------
const csp = `default-src 'self'; script-src 'self' 'sha256-${crypto.createHash('sha256').update(inline).digest('base64')}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self' mailto:`;
const headers = { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Content-Security-Policy': csp, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()', 'Strict-Transport-Security': 'max-age=31536000' };
await fs.writeFile(`${OUT}/robots.txt`, '# Demonstração comercial, sem indexação.\n# O rastreamento fica liberado para que a diretiva noindex (meta e X-Robots-Tag) possa ser lida.\nUser-agent: *\nAllow: /\n');
await fs.writeFile(`${OUT}/vercel.json`, JSON.stringify({ cleanUrls: false, trailingSlash: true, headers: [{ source: '/(.*)', headers: Object.entries(headers).map(([key, value]) => ({ key, value })) }, { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }] }, null, 2));
await fs.writeFile(`${OUT}/.htaccess`, `# Levtop V3, proposta conceitual Feronti (${site.origin}), versão ${site.release}.
# A pasta fica dentro de feronti.com.br/public_html, cujo .htaccess entrega as requisições ao
# aplicativo Node.js da Feronti (Passenger). Ele é desligado somente aqui.
PassengerEnabled off

Options -Indexes -MultiViews
DirectoryIndex index.html
ErrorDocument 404 /404.html

RewriteEngine On
RewriteBase /

# Validação do certificado sempre liberada.
RewriteRule ^\\.well-known/ - [L]

# Somente o endereço oficial da demonstração, sempre em HTTPS.
RewriteCond %{HTTP_HOST} !^levtop\\.feronti\\.com\\.br$ [NC]
RewriteRule ^(.*)$ ${site.origin}/$1 [R=301,L]
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteRule ^(.*)$ ${site.origin}/$1 [R=301,L]

# Arquivos ocultos, configuração da Vercel e página provisória da hospedagem.
RewriteRule ^(default\\.php|vercel\\.json)$ - [R=404,L]
RewriteRule (^|/)\\. - [R=404,L]

<IfModule mod_headers.c>
${Object.entries(headers).map(([k, v]) => `  Header always set ${k} "${v}"`).join('\n')}
  <FilesMatch "\\.(html|txt)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
  <FilesMatch "\\.(avif|webp|svg|png|jpg|woff2|js|css)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>

<IfModule mod_mime.c>
  AddType image/avif .avif
  AddType image/webp .webp
  AddType image/svg+xml .svg
  AddType font/woff2 .woff2
  AddType text/javascript .js
  AddCharset utf-8 .html .css .js .svg
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript image/svg+xml text/plain
</IfModule>
`);
await fs.writeFile(`${OUT}/versao.txt`, `${site.release}\n`);
console.log(`${urls.length} páginas`, Object.entries(js.metafile.outputs).map(([k, v]) => `${path.basename(k)} ${(v.bytes / 1024).toFixed(0)}K`).join(', '));
