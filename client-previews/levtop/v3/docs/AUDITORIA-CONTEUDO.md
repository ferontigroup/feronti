# Auditoria do site original

Fonte: https://www.levtop.com.br/, consultada em 22/12/2026. Parte das páginas foi lida em cópia armazenada de outubro e novembro de 2026.

## Inventário
- 7 páginas de menu: Home, Empresa, Serviços, Blog, Informações, Contato e Mapa do site.
- 33 páginas informativas, todas indexadas em `/conhecimento/` com link para a origem.
- Blog com quatro categorias (Topografia, Georreferenciamento, Projetos, Licença ambiental). Os temas são citados; os textos não foram copiados.

## Dados confirmados e onde aparecem
| Dado | Página de origem |
|---|---|
| Razão social, endereço, telefones, e-mail | `/contato`, `/empresa` |
| 25+ anos e 5.000+ projetos | `/empresa` |
| Mais de 400 m² e os três usos do espaço | `/empresa`, home |
| Fundação em 1999, Barra Mansa, atuação em todo o Brasil | `/topografia-industrial` |
| GNSS RTK L1/L2, estação total Nikon, ecobatímetro, níveis automático e eletrônico, drone | `/empresa`, home |
| Aeroporto Executivo Catarina: escopo, São Roque (SP), Arcadis Logos e JHSF | `/empresa` |
| Tipos de projeto e áreas de atuação | `/servicos`, home |

A origem de cada serviço está no campo `source` de `src/content/services.mjs`.

## Decisões editoriais
- O site original cita "Lei 6766/74". O correto é Lei 6.766/79, usado na V3.
- "Líder regional", "pioneira" e "precisão incomparável" foram retirados por falta de comprovação.
- O site quase não descreve entregáveis. A V3 lista entregas usuais do serviço, com aviso de que o escopo é definido em proposta. Validar com a Levtop.
- A página de topobatimetria menciona varredura multifeixe, mas a lista de equipamentos cita apenas "ecobatímetro". A V3 não afirma que há equipamento multifeixe.
- Os seis guias técnicos foram escritos para a demonstração e precisam do aval do responsável técnico.
- Fotografias do site original não foram usadas: não há confirmação de autoria ou autorização.
