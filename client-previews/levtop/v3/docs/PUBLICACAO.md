# Publicação, manutenção e retorno de versão

Versão: `LEVTOP-V3-PREMIUM-GEOSPATIAL`. O arquivo `/versao.txt` informa qual versão está no ar.

## Endereços
- Comercial: https://levtop.feronti.com.br/
- Homologação: https://feronti-levtop-concept.vercel.app/
- Código: https://github.com/ferontigroup/feronti/tree/claude/project-thread-07dqh1/client-previews/levtop/v3
- Projeto Vercel: `feronti-levtop-concept` (`prj_8COL2xwH93gJb7er5wnuv5lGonya`)
- Hostinger: `public_html/clientes/levtop/` dentro de feronti.com.br, raiz exclusiva do subdomínio `levtop`

## Atualizar
1. Editar `src/content/` (textos) ou `src/styles/` e `src/templates/`. Rodar `npm run build`.
2. Rodar `npm run audit` e `node tools/interacoes.mjs` com `npm run serve` ativo.
3. Fazer commit e push.
4. Vercel: criar deployment de produção a partir do commit, com diretório raiz `client-previews/levtop/v3/site` e sem etapa de build. O projeto não publica sozinho a cada push.
5. Hostinger: enviar somente o conteúdo de `site/` para `clientes/levtop/`, com `assets/` primeiro e os HTML depois. O `vercel.json` não precisa subir.

**Nunca** executar `hostinger up` ou publicação por arquivo em feronti.com.br: substitui o site da Feronti e as demos dos clientes.

Os nomes em `assets/` mudam a cada alteração, então o cache longo não prende versões antigas. Arquivos antigos podem ficar na pasta sem efeito. `default.php` é a página provisória da Hostinger; o `.htaccess` responde 404 para ela.

Depois de qualquer publicação do site principal da Feronti, conferir se `clientes/` continua respondendo.

## Voltar uma versão
- **Vercel:** promover `dpl_HFHV6V2wxA6mK2DvEez8tta6PmLf` (última V2) ou outra implantação no painel, em Deployments, Promote to Production.
- **Hostinger, versão anterior da V3:** fazer checkout do commit desejado e reenviar `site/`.
- **Hostinger, V2:** enviar o conteúdo de `client-previews/levtop/v2/` com o `.htaccess` da V3, trocando o Content-Security-Policy, pois a V2 usa código embutido na página.
- **Tirar do ar:** remover o subdomínio `levtop` no hPanel. Não afeta os demais.

## Demonstração comercial
Todas as páginas enviam `noindex, nofollow, noarchive` na meta tag e no cabeçalho HTTP. Não há canonical nem cadastro em ferramentas de busca. O `robots.txt` permite a leitura para que os buscadores vejam o noindex.
