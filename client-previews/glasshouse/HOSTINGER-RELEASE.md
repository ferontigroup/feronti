# GLASSHOUSE-V2.1-HOSTINGER

Publicação da proposta comercial GlassHouse, conceito da Feronti Digital Studio. Não é o site oficial do cliente.

- Endereço público: https://glasshouse.feronti.com.br/
- Data: 22/12/2026
- Fonte publicada: `client-previews/glasshouse/v2.1-hostinger/`
- Base: `client-previews/glasshouse/v2.1/`, preservada sem alterações (idêntica byte a byte ao que estava em https://feronti-glasshouse-concept.vercel.app/)
- Repositório: `ferontigroup/feronti`, commit `708dcc7`, branch `claude/project-thread-nst0rv`. Sem merge na `main`. A versão é identificada pelo commit e por este documento; a tag Git não foi criada porque o ambiente recusou o envio de tags (HTTP 403).

## Hospedagem

- Conta Hostinger Feronti, website `feronti.com.br`.
- Document root: `domains/feronti.com.br/public_html/clientes/glasshouse`
- DNS: um único registro novo, `glasshouse` ALIAS `glasshouse.feronti.com.br.cdn.hstgr.net`, criado pela Hostinger com o subdomínio. A comparação da zona antes e depois não mostrou outra diferença.
- SSL: Let's Encrypt para `glasshouse.feronti.com.br`, válido até 22/03/2027. O painel indica renovação vitalícia.
- O `.htaccess` da pasta desliga o app Node.js da Feronti apenas ali, força HTTPS, envia `X-Robots-Tag` e redireciona o caminho `feronti.com.br/clientes/glasshouse/` para o subdomínio.

## Diferenças em relação à V2.1

1. Fotografias servidas localmente em WebP, sem CDN externo; hero com preload e prioridade, segunda foto com lazy loading.
2. Gráfico SmartCo: a curva "Variable response" era cortada antes do fim; agora é desenhada por inteiro. O rótulo "TARGET BAND" subiu para não encostar na curva.
3. Numeração da seção de contato corrigida de 05 para 07 (05 estava repetido).
4. Menu em tablet: "Advanced control" não quebra mais em duas linhas.
5. Rodapé do hero em telas de até 400 px em uma linha.
6. Contraste de textos auxiliares ajustado (4,47:1 para acima de 4,5:1) e nome acessível da logomarca corrigido.
7. Menu mobile fecha com a tecla Escape.
8. `robots.txt` passou de bloqueio total para rastreamento permitido, para que os buscadores leiam o `noindex`.

## Origem das fotografias

As duas imagens são ilustrações conceituais geradas por IA, legendadas na página como "Conceptual photography". Não retratam instalações, equipamentos ou pessoas do cliente. Originais (1344 × 756) em `source-photos/`:

| Arquivo | Origem | SHA-256 |
| --- | --- | --- |
| hero-float-line-original.jpg | cdn.creativeclaw.co, 3d4e38e1-06b9-4acc-89e5-0c5dd07c8bfa | d24820eecfd54ecc5988e0d7cc07c291f977985f2d8d4e17793105aa8587bf35 |
| glass-inspection-original.jpg | cdn.creativeclaw.co, efd7c55c-2f9c-4d70-88f0-b46054f474c7 | cd50f54efbef7b27b46e7949a25a337596ad2bf5ed00aed006680f68562ca5aa |

## Auditoria (22/12/2026)

Feita no endereço público com Chromium em 1920×1080, 1440×900, 1280×800, 768×1024, 430×932, 390×844 e 360×800.

| Verificação | Resultado |
| --- | --- |
| Overflow horizontal | Nenhum nas 7 resoluções |
| Erros de console e requisições com falha | Nenhum |
| Acessibilidade (axe-core) | 0 violações nas 7 resoluções |
| Arquivos publicados | Todos HTTP 200 e idênticos aos do repositório |
| Certificado | Válido para o subdomínio |
| Não indexação | Meta robots e cabeçalho `X-Robots-Tag: noindex, nofollow, noarchive` |
| Links dos 7 artigos e site oficial | HTTP 200, títulos conferem |
| Telefones e e-mail | Iguais aos da página Contact de vitreous.com.br |
| Demais sites | feronti.com.br, carlos.feronti.com.br e gtpmusic.com respondem HTTP 200 |

Interações testadas numa cópia local da mesma versão: 5 etapas do diagrama, menu mobile (abrir, Escape, navegar), animações ativas e nenhuma animação com `prefers-reduced-motion`. Comparação visual com a V2.1 em 1440 px: mesma altura de página e 2.695 pixels diferentes em cerca de 11,3 milhões (tolerância de cor de 4%).

### Lighthouse 13.9.1

| | Performance | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mobile | 100 | 100 | 100 | 66 | 1,4 s | 0 | 70 ms |
| Desktop | 100 | 100 | 100 | 66 | 0,3 s | 0 | 0 ms |

Medido numa réplica local com arquivos idênticos aos publicados: a CDN da Hostinger respondeu ao Lighthouse com um desafio anti-robô (HTTP 403). Os números não incluem a latência real da rede. O SEO é reduzido só pela não indexação, que é intencional.

### Não verificado

- O redirecionamento HTTP para HTTPS está ativo no painel da Hostinger e no `.htaccess`, mas não foi observado: o ambiente de teste não faz conexões HTTP simples.
- Testes em aparelhos físicos, Safari e Firefox.

## Atualização

1. Editar `client-previews/glasshouse/v2.1-hostinger/` e registrar o commit.
2. Enviar somente os arquivos alterados para `public_html/clientes/glasshouse/`, pelo Gerenciador de Arquivos do hPanel. Não usar deploy que substitua `public_html` de feronti.com.br.
3. Ao trocar uma imagem, usar um nome novo (cache de 30 dias).
4. Conferir o endereço público e o cabeçalho `X-Robots-Tag`.

Após cada novo deploy do site feronti.com.br, confirmar que a pasta `clientes/` continua no lugar, pois ela fica dentro do `public_html` daquele site.

## Rollback

- Voltar a esta versão: reenviar o conteúdo de `v2.1-hostinger/` do commit `708dcc7`, incluindo o `.htaccess`.
- Tirar do ar: remover o subdomínio `glasshouse` no hPanel. Nenhum outro site depende dele.
