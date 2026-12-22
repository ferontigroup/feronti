// Builds the two language pages from template.html. Text is written as {{English||Português}}.
// Usage: node src/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const template = readFileSync(new URL('src/template.html', root), 'utf8');
const render = (i) => template.replace(/\{\{([\s\S]*?)\|\|([\s\S]*?)\}\}/g, (_, ...t) => t[i]);
mkdirSync(new URL('pt/', root), { recursive: true });
for (const [i, file] of ['index.html', 'pt/index.html'].entries()) {
  const html = render(i);
  if (/\{\{|\|\|/.test(html.split('<script>')[0])) throw new Error(`Unresolved token in ${file}`);
  writeFileSync(new URL(file, root), html);
}
