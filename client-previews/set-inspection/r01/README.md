# Set Inspection R01 (CLIENT-SET-INSPECTION-001)

Demonstração conceitual não oficial, publicada pelo comando SET-DEPLOY-001 em 29/12/2026.

- Endereço: https://setinspection2.feronti.com.br/
- Hostinger: `/home/u620723829/domains/feronti.com.br/public_html/clientes/setinspection2`
- `site/index.html` e `site/hero.webp` são idênticos, byte a byte, aos do pacote Set_Inspection_WOW_R01.zip. Foram criados só `.htaccess` e `robots.txt`.
- A CSP libera o script embutido pelo hash. Se o `<script>` de `index.html` mudar, atualize o hash em `.htaccess`, senão a página fica sem menu, esquema e formulário.

## Atualizar
Enviar o conteúdo de `site/` só para essa pasta, `index.html` por último. Nunca usar `hostinger up` em feronti.com.br: substitui o site da Feronti e as demos.

## Rollback
Não havia instalação anterior. Para tirar do ar, remover só o subdomínio `setinspection2` no hPanel e depois a pasta `clientes/setinspection2`. Para restaurar a R01, reenviar `site/` deste diretório.

## Testes
`qa/qa-live.cjs` (funcional, responsivo e axe) e `qa/a11y-manual.cjs` (contraste, foco, alvos) rodam contra o endereço publicado; precisam de playwright, axe-core e pngjs.
