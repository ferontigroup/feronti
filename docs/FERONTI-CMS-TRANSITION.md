# Feronti Digital Studio — decisão 2026-12-21

MyOnePage SaaS descontinuado por autorização do proprietário. Prioridade: prospecção B2B, demonstrações premium exclusivas, fechamento por projeto, CMS modular individual, entrega na Hostinger sem mensalidade obrigatória Feronti. Hospedagem inclusa sob condições contratuais, sem promessa vitalícia.

## Arquitetura e escopo
A base reutilizável é engenharia, nunca template visual. Módulos declarativos configuráveis por projeto: textos, imagens, banners, listas de serviços, produtos, cases, contatos, SEO e social share. Campos tipados, limites editoriais, imagens desktop/mobile, ponto focal, alt, validação MIME e tamanho, compressão, rascunho, prévia, publicação e histórico. Cliente edita conteúdo sem modificar layout. Instância e credenciais isoladas por cliente. Autenticação segura, autorização server-side, proteção CSRF, queries parametrizadas, backups e testes de restauração. Não construir SaaS multi-tenant nem editor drag-and-drop. Supabase apenas quando requisitos justificarem.

## Evidência técnica
README atual do repositório feronti documenta Node.js e MySQL na Hostinger para formulário; reaproveitar ambiente após verificar plano e runtime. Não alterar produção para o piloto. Criar branch de desenvolvimento, testar localmente, homologar em ambiente separado, obter aprovação antes de publicar. Verificar branch piloto-g1-1 do repositório legado e selecionar apenas componentes auditados, sem transportar credenciais ou dados de clientes.

## Encerramento seguro
Drive histórico: https://drive.google.com/drive/folders/1m8lNV01HnYFOdt7kgS2yt24ddE2MSjKU . Repositório legado: https://github.com/ferontigroup/feronti-myonepage . Vercel myonepage-comercial: suspensão solicitada. Vercel onepage: manter até migrar ou confirmar desuso dos domínios boavistaengenharia.com.br e minhawebie.com.br. Supabase OnePage e MyOnePage ativos: auditar dependências, backups e restauração antes de pausa/exclusão; dois projetos 2.0 inativos: preservar até verificar backup. Não tocar Braunn, ASCEND, GTP ou outros clientes. Não cancelar conta compartilhada.

## Critérios de homologação CMS
Editar texto e imagem, publicar e reverter, testar desktop/mobile, impedir acesso não autorizado, upload malicioso, acesso cruzado e exposição de segredos; verificar performance, SEO e restauração. Documentar instalação, configuração por módulo e entrega. Status: especificação inicial, não implementado. Prosseguir prospecção existente sem depender da conclusão CMS.
