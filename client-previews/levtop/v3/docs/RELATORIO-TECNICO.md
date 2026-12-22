# Relatório técnico e de homologação

LEVTOP-V3-PREMIUM-GEOSPATIAL, 22/12/2026.

## O que foi construído
- 25 páginas: home, empresa, soluções e 11 serviços, tecnologia, segmentos, projetos, conhecimento e 6 guias, contato e 404.
- Hero com fotografia e camada técnica animada, números com representação gráfica, transição entre fotografia e malha, 11 figuras técnicas próprias.
- Geospatial Lab: terreno 3D com cinco representações, distância e declividade, perfil, área e perímetro, corte e aterro com cota de compensação, vista em planta.
- Site estático, sem CMS, banco de dados, rastreadores ou serviços externos.

## Resultados
| Verificação | Resultado |
|---|---|
| 25 páginas em 1920, 1440, 1280, 768, 430, 390 e 360 px | 175 verificações, nenhuma rolagem lateral, erro de console ou requisição falha |
| Acessibilidade automática (axe) em 1440 e 390 px | nenhuma violação |
| Interações e cálculos no endereço publicado | 32 de 32, em 4 rodadas |
| Arquivos em levtop.feronti.com.br | conteúdo igual ao do repositório; duas imagens são recomprimidas pela CDN da Hostinger |
| HTTPS, cabeçalhos de segurança, noindex, 404, cache | conferidos no endereço publicado |
| feronti.com.br, carlos.feronti.com.br, glasshouse.feronti.com.br | respondem 200, com o mesmo tamanho de antes da publicação |

Os volumes foram conferidos contra uma grade 16 vezes mais densa, e as áreas contra a fórmula de Heron.

## Lighthouse (testes de laboratório, versão publicada na Vercel)
| Página | Performance | Acessibilidade | Boas práticas | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| Home, celular | 100 | 100 | 100 | 1,8 s | 0 | 0 ms |
| Home, desktop | 100 | 100 | 100 | 0,5 s | 0 | 0 ms |
| Tecnologia, celular | 100 | 100 | 100 | 1,2 s | 0 | 0 ms |
| Tecnologia, desktop | 100 | 100 | 100 | 0,2 s | 0 | 0 ms |
| Batimetria, celular | 100 | 100 | 100 | 0,9 s | 0 | 0 ms |

- A nota de SEO é 66 por causa do noindex, que é intencional.
- Na Hostinger o Lighthouse não roda: a CDN responde 403 à ferramenta. As medições são dos mesmos arquivos na Vercel.
- O laboratório 3D fica abaixo da primeira tela e carrega depois, portanto quase não entra nessas medições.
- **INP não é medido pelo Lighthouse.** Em simulação no endereço publicado, a interação mais lenta levou 104 ms em 1440 px e 80 ms em 390 px, em navegador sem placa de vídeo. É uma referência, não um INP de campo.
- Dados de campo (usuários reais) só existirão com tráfego.

## Inspeção visual
Todos os tipos de página foram vistos em 1440 px. A home foi vista em todas as larguras, inclusive no endereço publicado (1440 e 390). Correções feitas nessa etapa: colisões entre título e linhas técnicas, texto sobre o rosto no tablet, contornos incompletos, malha sem convergência na perspectiva, planta sob a coluna de leitura e estouro lateral em títulos longos no celular.

## Não testado
- Aparelhos físicos, Safari e Firefox. Os testes usaram Chromium.
- Redirecionamento de HTTP para HTTPS: está configurado, mas o ambiente de teste não permite conferir HTTP simples.
- Leitor de tela com uma pessoa.

## Pendências reais
1. **WhatsApp:** o site oficial tem o botão, mas não mostra o número. A V3 não traz WhatsApp até a Levtop informar.
2. **Validação técnica pela Levtop:** entregáveis dos serviços e os seis guias.
3. **Fotografias reais** de obras, equipe e equipamentos, com autorização. As atuais são conceituais e identificadas assim.
4. **Logomarca em vetor**, para impressão e telas muito grandes.
5. **Artigos do blog:** os temas são citados com link; a migração dos textos depende de contratação.
6. **Formulário:** abre o e-mail do visitante com a mensagem pronta. Envio direto exige servidor, fora desta etapa.
7. **Projetos:** só o Aeroporto Catarina tem documentação pública suficiente.
