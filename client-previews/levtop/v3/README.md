# LEVTOP-V3-PREMIUM-GEOSPATIAL

Proposta conceitual da Feronti Digital Studio para a Levtop. Site estático com 25 páginas, sem CMS, banco de dados ou serviços externos. V1 e V2 permanecem em `../v1` e `../v2`.

## Estrutura
- `src/content/`: textos e dados. É aqui que se edita conteúdo.
- `src/templates/`: HTML das páginas e componentes.
- `src/styles/`, `src/client/`: apresentação e comportamento.
- `src/lib/terrain.mjs`: terreno sintético, medições e curvas de nível. A mesma função alimenta o laboratório 3D, a planta 2D, as figuras e as bordas das seções.
- `masters/`: originais preservados. `site/`: resultado pronto para publicar. Não editar `site/` à mão.

## Manutenção
```
npm ci
npm run build                 # gera site/
npm run serve                 # http://localhost:4173
npm run audit                 # 25 páginas em 7 larguras: rolagem lateral, console, links, axe
node tools/interacoes.mjs     # interações e conferência dos cálculos
sh tools/lighthouse.sh        # relatórios em auditoria/
```

## Laboratório geoespacial
Área de 360 m por 240 m, grade de 2 m, cotas relativas, sem exagero vertical. Distâncias e declividades vêm das coordenadas dos pontos; o perfil é amostrado a cada 1 m; a área usa a fórmula de Gauss; corte e aterro somam prismas de 1 m por 1 m em um platô de 80 m por 60 m, sem taludes. O three.js só é baixado perto da seção, o desenho para fora da tela e, sem WebGL, a planta 2D assume com as mesmas medições. Com movimento reduzido, tudo aparece no estado final.

## Publicação
Ver `docs/PUBLICACAO.md`.
