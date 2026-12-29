# Set Inspection, proposta de redesign V1

Demonstração comercial não solicitada, criada pela Feronti. O site oficial (setinspection.net) não foi alterado.

- `src/`: textos (`index.html`), estilo (`site.css`), roteiro da rolagem (`app.js`), palco WebGL (`cena.js`) e modelos 3D (`models.js`).
- `npm install && npm run build` gera `site/`, que é a pasta publicada.
- `masters/logo.png`, quando existir, substitui o nome escrito no cabeçalho.
- Todas as páginas enviam noindex. Não há formulário com servidor: o pedido abre uma mensagem no WhatsApp publicado pela empresa.

## Fonte do conteúdo
Serviços, equipamentos, normas, contatos e política vêm das páginas públicas do site oficial, lidas em 29/12/2026. A aplicação resumida de cada norma foi escrita pela Feronti. Vaso, defeito e medidas são ilustrativos.

## Confirmar com o cliente antes de um site definitivo
- "Nunca tivemos lesões ou incidentes": afirmação do site atual, não usada.
- NBR 14842 citada para soldadores no site atual: não usada, confirmar o escopo da norma.
- Página de compliance atual menciona "Dakron", aparente sobra de outro documento.
- Certificações ISO 9001, 14001 e 45001 (DSG): constam do selo no site atual, validade não conferida.
- Escritórios em São Paulo e no Rio de Janeiro, e entidades de referência.
- Versões em inglês e espanhol existem no site atual e não fazem parte desta demonstração.

## Publicação
- Endereço: https://setinspection.feronti.com.br/ (Hostinger, `public_html/clientes/setinspection` dentro de feronti.com.br), desde 29/12/2026. Prévia: https://feronti-set-inspection-concept.vercel.app/
- Atualizar: `npm run build` e enviar só o conteúdo de `site/` para essa pasta, `assets/` primeiro e `index.html` por último. `vercel.json` não precisa subir. Nunca usar `hostinger up` em feronti.com.br, porque substitui o site da Feronti e as demos.
- Na Vercel, sempre informar o diretório raiz `client-previews/set-inspection/v1/site` ao criar o deployment.
- Tirar do ar: remover o subdomínio `setinspection` no hPanel. Não afeta os demais.
- Depois de publicar o site principal da Feronti, conferir se `clientes/` continua respondendo.
