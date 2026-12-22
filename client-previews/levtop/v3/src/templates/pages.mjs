import { site, equipment, segments } from '../content/site.mjs';
import { services, groups, bySlug } from '../content/services.mjs';
import { guides } from '../content/guides.mjs';
import { library, blog, blogUrl } from '../content/library.mjs';
import { figure, edge, field } from '../lib/figures.mjs';
import { contours, elevation } from '../lib/terrain.mjs';
import { pathOf } from '../lib/figures.mjs';
import { heroOverlay } from '../lib/hero-overlay.mjs';
import { picture, link, btn, mail } from './layout.mjs';
import { lab } from './lab.mjs';

const ul = (a, c = '') => `<ul class="${c}">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const figLazy = (k, A, alt = '') => `<div class="figbox" data-fig="${A.fig[k]}"><noscript><img src="${A.fig[k]}" alt="${alt}" width="800" height="600"></noscript></div>`;
const groupFig = { topografia: 'plani', agrimensura: 'loteamento', geodesia: 'georref', aereo: 'aereo', batimetria: 'batimetria', industrial: 'industrial' };
const inGroup = (id) => services.filter((s) => s.group === id);

const cta = (title, text, subject) => `
<section class="cta wine">
  ${edge(196, true)}
  <div class="wrap cta-in"><h2 class="d2">${title}</h2><div><p>${text}</p><p class="acts">${btn('/contato/', 'Falar com a engenharia', 'light')}${link(mail(subject || 'Contato pelo site'), site.email)}</p></div></div>
</section>`;

// ---------- indicadores: cada gráfico contém exatamente a quantidade indicada ----------
const rings = () => {
  // 25 isolinhas de uma elevação do terreno sintético, uma por ano.
  const f = (x, y) => { const u = x / 1.25, v = y; return Math.hypot(u, v) * (1 + 0.1 * Math.sin(3 * Math.atan2(v, u) + 0.6) + 0.05 * Math.cos(5 * Math.atan2(v, u))); };
  const lv = Array.from({ length: 25 }, (_, i) => 6 + i * 3.7);
  const c = contours(f, -140, -112, 140, 112, 2, lv);
  return `<svg class="rings" viewBox="-140 -112 280 224" role="img" aria-label="Vinte e cinco curvas concêntricas, uma para cada ano">${c.map((k, i) => `<path pathLength="1" style="--i:${i}" class="${(i + 1) % 5 ? '' : 'mj'}" d="${pathOf(k.pts.filter((_, j) => j % 2 === 0), 1)}"/>`).join('')}</svg>`;
};
const square = () => {
  let c = ''; for (let i = 0; i < 20; i++) c += `<rect x="0" y="${190 - i * 10}" width="200" height="10" style="--i:${i}"/>`;
  let g = ''; for (let i = 1; i < 20; i++) g += `M${i * 10} 0V200M0 ${i * 10}H200`;
  return `<svg class="sq" viewBox="-34 -8 246 246" role="img" aria-label="Quadrado de 20 metros por 20 metros, equivalente a 400 metros quadrados"><g class="cells">${c}</g><path class="g" d="${g}"/><path class="b" pathLength="1" d="M0 200H200V0H0Z"/><path class="dm" pathLength="1" d="M0 218H200M0 212v12M200 212v12"/><path class="dm" pathLength="1" d="M-14 200V0M-20 200h12M-20 0h12"/><text x="100" y="234" text-anchor="middle">20 m</text><text x="-20" y="100" text-anchor="middle" transform="rotate(-90 -20 100)">20 m</text></svg>`;
};
const numbers = () => `
<section class="nums" aria-labelledby="nums-t">
  <h2 class="vh" id="nums-t">Indicadores institucionais</h2>
  <div class="num num-a" data-num>
    <canvas data-dots width="10" height="10" role="img" aria-label="Matriz com cinco mil pontos, um para cada projeto"></canvas>
    <div class="wrap"><p class="big"><span data-count="5000">5.000</span><sup>+</sup></p><p class="cap"><strong>projetos executados</strong> Cada ponto acima vale um projeto.</p></div>
  </div>
  <div class="wrap num-row">
    <div class="num num-b" data-num>${rings()}<div><p class="big"><span data-count="25">25</span><sup>+</sup></p><p class="cap"><strong>anos de experiência</strong> Uma curva para cada ano, do centro para fora.</p></div></div>
    <div class="num num-c" data-num>${square()}<div><p class="big"><span data-count="400">400</span><small> m²</small><sup>+</sup></p><p class="cap"><strong>de estrutura física</strong> O equivalente a um quadrado de 20 m de lado.</p></div></div>
  </div>
  <p class="wrap note">Indicadores publicados pela Levtop em seu site institucional.</p>
</section>`;

export const home = (A) => ({
  path: '/', title: 'Levtop | Engenharia de agrimensura e tecnologia geoespacial',
  description: 'Levantamentos topográficos, georreferenciamento, mapeamento aéreo 3D, batimetria e topografia industrial. Engenharia de agrimensura em Barra Mansa, RJ.',
  preload: `<link rel="preload" as="image" type="image/avif" media="(min-width: 1001px)" imagesrcset="${A.img.hero.sizes.map((s) => `${A.img.hero.base}-${s.w}.avif ${s.w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high"><link rel="preload" as="image" type="image/avif" media="(max-width: 1000px)" imagesrcset="${A.img.heroM.sizes.map((s) => `${A.img.heroM.base}-${s.w}.avif ${s.w}w`).join(', ')}" imagesizes="100vw" fetchpriority="high">`,
  body: `
<section class="hero dark">
  <div class="hero-media">
    ${picture(A.img.hero, { mobile: A.img.heroM, bp: 1000, alt: 'Profissional de capacete branco e colete vinho opera um receptor GNSS diante de uma obra de terraplenagem entre montanhas', eager: true })}
    <svg class="hov hov-d" viewBox="0 0 1672 941" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">${heroOverlay()}</svg>
    <svg class="hov hov-m" viewBox="900 0 753 941" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${heroOverlay()}</svg>
  </div>
  <div class="hero-in wrap">
    <p class="eyebrow">Engenharia de agrimensura e tecnologia geoespacial</p>
    <h1 class="d1">A precisão<br>ganha forma.</h1>
    <div class="hero-foot">
      <p class="lead">Soluções em levantamentos topográficos e inteligência geoespacial para projetos, empreendimentos e operações industriais.</p>
      <p class="acts">${btn('/solucoes/', 'Conheça nossas soluções', 'light')}${link('/projetos/', 'Explore nossa experiência')}</p>
    </div>
  </div>
  <p class="credit">Imagem conceitual gerada por IA. Medições ilustrativas.</p>
</section>

<section class="intro wrap">
  <p class="statement">Toda obra começa por uma pergunta simples: onde, exatamente? A Levtop responde com medição de campo, instrumentos de precisão e processamento de dados.</p>
  <div class="intro-b"><p>De Barra Mansa, no sul fluminense, a empresa atua nos segmentos rural, urbano, civil e industrial. O mesmo rigor vale para a divisa de uma fazenda, o eixo de uma estrada e o trilho de uma ponte rolante.</p>${link('/empresa/', 'Conheça a empresa')}</div>
</section>
${numbers()}
${lab(A)}

<section class="sol wrap" aria-labelledby="sol-t" data-sol>
  <h2 class="d2" id="sol-t">Seis especialidades,<br>uma base comum.</h2>
  <div class="sol-g"><div class="sol-l">
    <ul class="sol-list">${groups.map((g, i) => `<li${i === 0 ? ' class="on"' : ''} data-k="${groupFig[g.id]}"><a href="/solucoes/#${g.id}"><h3>${g.name}</h3><p>${g.lead}</p></a><div class="sol-m">${figLazy(groupFig[g.id], A)}</div></li>`).join('')}</ul>
    ${btn('/solucoes/', 'Ver todas as soluções')}
  </div>
  <div class="sol-r" data-sol-fig aria-hidden="true">${figLazy('plani', A)}</div></div>
</section>

<section class="wipe dark" aria-labelledby="wipe-t">
  <div class="wipe-stage" data-wipe>
    ${picture(A.img.aereo, { mobile: A.img.aereoM, alt: 'Operador com rádio controle acompanha o voo de um drone sobre uma obra de estrada em terreno ondulado' })}
    <canvas aria-hidden="true"></canvas>
    <div class="wipe-line" aria-hidden="true"><i></i></div>
    <label class="wipe-ctl"><span>Fotografia</span><input type="range" min="0" max="100" value="100" aria-label="Transição entre fotografia e malha digital"><span>Malha digital</span></label>
  </div>
  <div class="wrap wipe-txt"><h2 class="d2" id="wipe-t">Do voo à malha.</h2><div><p>Fotografias sobrepostas revelam pontos em comum. Os pontos formam uma nuvem, a nuvem forma uma malha e a malha pode ser medida. Arraste a linha para acompanhar a passagem.</p>${link('/solucoes/mapeamento-aereo-3d/', 'Mapeamento aéreo 3D')}<p class="note">Imagem conceitual gerada por IA, com malha ilustrativa.</p></div></div>
</section>

<section class="seg wrap" aria-labelledby="seg-t">
  <h2 class="d2" id="seg-t">Onde a medida decide.</h2>
  <div class="seg-g">${segments.map((s) => `<a href="/segmentos/#${s.id}"><h3>${s.name}</h3><p class="l">${s.lead}</p>${ul(s.items)}</a>`).join('')}</div>
</section>

<section class="case wine" aria-labelledby="case-t">
  ${field('case-f')}
  <div class="wrap case-in">
    <p class="k">Projeto documentado</p>
    <h2 class="d1" id="case-t">Aeroporto Executivo Catarina</h2>
    <div class="case-b"><p>Levantamento planialtimétrico cadastral georreferenciado, fiscalização de obras e elaboração de desenhos e relatórios em São Roque, São Paulo.</p><dl><div><dt>Local</dt><dd>São Roque, SP</dd></div><div><dt>Empresas citadas</dt><dd>Arcadis Logos e JHSF</dd></div></dl>${link('/projetos/', 'Ver projetos e experiência')}</div>
  </div>
</section>

<section class="know wrap" aria-labelledby="know-t">
  <div class="know-h"><h2 class="d2" id="know-t">Conhecimento para especificar melhor.</h2>${link('/conhecimento/', 'Abrir a biblioteca técnica')}</div>
  <ul class="know-l">${guides.slice(0, 3).map((g) => `<li><a href="/conhecimento/${g.slug}/">${figLazy(g.figure, A)}<h3>${g.title}</h3><p>${g.excerpt}</p></a></li>`).join('')}</ul>
</section>
${cta('Qual terreno vamos medir?', 'Conte a localização, a finalidade e o prazo. A equipe indica o método e o escopo adequados.', 'Novo projeto')}`,
});

const pageHead = (title, lead, extra = '') => `<section class="ph wrap"><h1 class="d1">${title}</h1><p class="lead">${lead}</p>${extra}</section>`;

export const empresa = (A) => ({
  path: '/empresa/', title: 'A empresa | Levtop', crumbs: [{ name: 'A empresa', href: '/empresa/' }],
  description: 'Fundada em 1999 em Barra Mansa, RJ, a Levtop atua em engenharia de agrimensura nos segmentos rural, urbano, civil e industrial.',
  body: `
${pageHead('Medir bem é o começo de tudo.', 'A Levtop é uma empresa de engenharia de agrimensura fundada em 1999, em Barra Mansa, no estado do Rio de Janeiro.')}
<figure class="full">${picture(A.img.campo, { alt: 'Profissional com receptor GNSS em ponto elevado, com estrada em construção e montanhas ao fundo' })}<figcaption class="wrap note">Imagem conceitual gerada por IA. Não retrata colaborador ou obra da Levtop.</figcaption></figure>
<section class="two wrap"><h2 class="d3">Da medição convencional aos sistemas digitais</h2><div class="prose"><p>A trajetória da empresa acompanha a mudança dos instrumentos de topografia. Investimentos em tecnologia e formação técnica sustentaram a passagem para um processo digital, do campo ao desenho.</p><p>Hoje, a atuação cobre os segmentos rural, urbano, civil e industrial. A empresa informa mais de 5.000 projetos executados e atendimento em todo o Brasil.</p></div></section>
${numbers()}
<section class="struct wrap" aria-labelledby="st-t"><h2 class="d2" id="st-t">Uma estrutura feita para o projeto.</h2>
<p class="lead">A sede reúne mais de 400 m² distribuídos em três usos.</p>
<dl class="rows"><div><dt>Desenvolvimento de projetos</dt><dd>Ambiente de produção para processamento de dados, cálculo e desenho técnico.</dd></div><div><dt>Capacitação</dt><dd>Espaço para treinamento das equipes, cursos, palestras, workshops e seminários.</dd></div><div><dt>Apresentações</dt><dd>Sala para reuniões com clientes, apresentação de projetos e videoconferências.</dd></div></dl></section>
<section class="linkband wrap"><a href="/tecnologia/"><span class="d3">Tecnologia e equipamentos</span><p>Receptores GNSS, estações totais, drone, ecobatímetro e níveis de precisão.</p></a><a href="/projetos/"><span class="d3">Projetos e experiência</span><p>Áreas de atuação e o trabalho no Aeroporto Executivo Catarina.</p></a></section>
${cta('Conheça a equipe por trás da medida.', 'A Levtop atende em Barra Mansa e em campo. Agende uma conversa técnica.', 'Conversa técnica')}`,
});

export const solucoes = (A) => ({
  path: '/solucoes/', title: 'Soluções e serviços | Levtop', crumbs: [{ name: 'Soluções', href: '/solucoes/' }],
  description: 'Catálogo de serviços da Levtop: topografia, locação de obras, agrimensura, loteamentos, georreferenciamento, geodésia, mapeamento aéreo, batimetria e topografia industrial.',
  body: `
${pageHead('Soluções para cada escala de terreno.', 'Onze serviços em seis especialidades, do imóvel rural ao conjunto mecânico.', `<nav class="jump" aria-label="Especialidades">${groups.map((g) => `<a href="#${g.id}">${g.name}</a>`).join('')}</nav>`)}
${groups.map((g, i) => `<section class="grp wrap${i % 2 ? ' alt' : ''}" id="${g.id}" aria-labelledby="g-${g.id}"><div class="grp-f">${figLazy(groupFig[g.id], A)}</div><div class="grp-t"><h2 class="d2" id="g-${g.id}">${g.name}</h2><p class="lead">${g.lead}</p><ul class="svc">${inGroup(g.id).map((s) => `<li><a href="/solucoes/${s.slug}/"><h3>${s.title}</h3><p>${s.value}</p></a></li>`).join('')}</ul></div></section>`).join('')}
${cta('Não sabe qual serviço pedir?', 'Descreva o objetivo do projeto. A equipe técnica define o método de medição.', 'Orientação sobre serviços')}`,
});

export const servico = (s) => (A) => {
  const g = groups.find((x) => x.id === s.group), gd = guides.find((x) => x.service === s.slug);
  const rel = [...inGroup(s.group), ...services].filter((x, i, a) => x !== s && a.indexOf(x) === i).slice(0, 3);
  return {
    path: `/solucoes/${s.slug}/`, title: `${s.title} | Levtop`, description: `${s.value} ${s.uses.slice(0, 3).join(', ')}.`.slice(0, 158),
    crumbs: [{ name: 'Soluções', href: '/solucoes/' }, { name: s.short, href: `/solucoes/${s.slug}/` }],
    schema: [{ '@type': 'Service', name: s.title, description: s.body[0], serviceType: g.name, provider: { '@id': '#levtop' }, areaServed: 'BR' }],
    body: `
<section class="sv wrap"><div class="sv-t"><h1 class="d2">${s.title}</h1><p class="lead">${s.value}</p><p class="acts">${btn(mail(s.title), s.cta)}</p></div><figure class="sv-f" data-draw>${figure(s.figure)}<figcaption class="note">Ilustração técnica com geometria demonstrativa.</figcaption></figure></section>
<section class="two wrap"><h2 class="d3">Como funciona</h2><div class="prose">${s.body.map((p) => `<p>${p}</p>`).join('')}</div></section>
<section class="spec dark"><div class="wrap spec-in"><div><h2 class="d3">Aplicações</h2>${ul(s.uses, 'lines')}</div><div><h2 class="d3">Entregáveis</h2>${ul(s.deliver, 'lines')}<p class="note">Entregas usuais do serviço. O escopo final é definido em proposta.</p></div><div><h2 class="d3">Instrumentos</h2>${ul(s.tools, 'lines')}${link('/tecnologia/', 'Ver equipamentos')}</div></div></section>
${gd ? `<section class="two wrap"><h2 class="d3">Leitura relacionada</h2><div class="prose"><p>${gd.excerpt}</p>${link(`/conhecimento/${gd.slug}/`, gd.title)}</div></section>` : ''}
<section class="rel wrap"><h2 class="d3">Outros serviços</h2><ul class="svc">${rel.map((r) => `<li><a href="/solucoes/${r.slug}/"><h3>${r.title}</h3><p>${r.value}</p></a></li>`).join('')}</ul></section>
${cta('Vamos definir o escopo.', 'Localização, área aproximada e finalidade já permitem uma primeira avaliação.', s.title)}`,
  };
};

export const tecnologia = (A) => ({
  path: '/tecnologia/', title: 'Tecnologia e equipamentos | Levtop', crumbs: [{ name: 'Tecnologia', href: '/tecnologia/' }],
  description: 'GNSS geodésico RTK, estações totais Nikon, drone, ecobatímetro e níveis de precisão: os instrumentos da Levtop e o que cada um mede.',
  body: `
${pageHead('O instrumento certo para cada medida.', 'Nenhum equipamento resolve tudo. A combinação entre eles é que dá consistência ao levantamento.')}
<section class="tech wrap"><figure class="tech-p">${picture(A.img.drone, { alt: 'Drone de quatro hélices com câmera em voo contra o céu', sizes: '(max-width: 760px) 100vw, 45vw' })}<figcaption class="note">Imagem conceitual gerada por IA. Não retrata equipamento da Levtop.</figcaption></figure>
<ul class="tech-l">${equipment.map((e) => `<li><div><h2 class="d3">${e.name}</h2><p class="s">${e.spec}</p></div><p>${e.text}</p><p class="m"><span class="vh">Mede: </span>${e.measures}</p></li>`).join('')}</ul></section>
${lab(A, { title: 'O que os dados<br>permitem ver.' })}
<section class="flow wrap" aria-labelledby="fl-t"><h2 class="d2" id="fl-t">Do ponto ao produto.</h2><ol class="rows"><li><h3>Apoio</h3><p>Implantação de pontos com coordenadas conhecidas, que amarram todas as medições seguintes.</p></li><li><h3>Coleta</h3><p>Medição em campo com o instrumento adequado: GNSS, estação total, drone, ecobatímetro ou nível.</p></li><li><h3>Processamento</h3><p>Ajuste das observações, geração de nuvens de pontos, malhas e modelos digitais.</p></li><li><h3>Representação</h3><p>Plantas, perfis, seções, mapas, volumes e relatórios para uso em projeto e obra.</p></li></ol></section>
${cta('Precisa de um método específico?', 'Informe as condições do local e a precisão exigida pelo projeto.', 'Consulta sobre equipamentos')}`,
});

export const segmentos = (A) => ({
  path: '/segmentos/', title: 'Segmentos atendidos | Levtop', crumbs: [{ name: 'Segmentos', href: '/segmentos/' }],
  description: 'Indústria, infraestrutura, energia e redes, território e imóveis: segmentos atendidos pela Levtop com levantamentos topográficos e geoespaciais.',
  body: `
${pageHead('Quatro frentes, um mesmo critério.', 'Siderurgia, aeroportos, dutos e fazendas têm escalas diferentes. A exigência de medir direito é a mesma.')}
${segments.map((s, i) => `<section class="sgm${i % 2 ? ' dark' : ''}" id="${s.id}" aria-labelledby="s-${s.id}"><div class="wrap sgm-in"><div><h2 class="d1" id="s-${s.id}">${s.name}</h2><p class="lead">${s.lead}</p><div class="sgm-f">${figLazy({ industria: 'industrial', infraestrutura: 'corredor', 'energia-e-redes': 'geodesia', territorio: 'loteamento' }[s.id], A)}</div></div><div><p>${s.text}</p>${ul(s.items, 'lines')}<h3>Serviços relacionados</h3><ul class="tags">${s.services.map((k) => `<li><a href="/solucoes/${k}/">${bySlug[k].title}</a></li>`).join('')}</ul></div></div></section>`).join('')}
${cta('Seu setor pede uma leitura própria.', 'Apresente o contexto da operação e o resultado esperado.', 'Consulta por segmento')}`,
});

export const projetos = (A) => ({
  path: '/projetos/', title: 'Projetos e experiência | Levtop', crumbs: [{ name: 'Projetos', href: '/projetos/' }],
  description: 'Experiência documentada da Levtop: levantamento cadastral georreferenciado e fiscalização de obras no Aeroporto Executivo Catarina, em São Roque, SP.',
  body: `
${pageHead('Experiência que se comprova em campo.', 'Mais de 5.000 projetos informados pela empresa, em obras públicas, plantas industriais e propriedades.')}
<section class="case wine" aria-labelledby="ca-t">${field('case-f')}<div class="wrap case-in"><p class="k">Infraestrutura aeroportuária</p><h2 class="d1" id="ca-t">Aeroporto Executivo Catarina</h2><div class="case-b"><p>A Levtop registra em seu site a participação no empreendimento com três frentes de trabalho, realizadas em São Roque, no interior de São Paulo.</p><dl><div><dt>Local</dt><dd>São Roque, SP</dd></div><div><dt>Empresas citadas</dt><dd>Arcadis Logos e JHSF</dd></div></dl></div>
<ol class="scope"><li><h3>Levantamento</h3><p>Planialtimétrico cadastral georreferenciado.</p></li><li><h3>Acompanhamento</h3><p>Fiscalização de obras.</p></li><li><h3>Documentação</h3><p>Elaboração de desenhos e relatórios.</p></li></ol></div></section>
<p class="wrap note after">Informações conforme publicação institucional da Levtop. Curvas de fundo sintéticas, sem relação com o terreno do aeroporto. Fotografias da obra dependem de autorização.</p>
<section class="struct wrap" aria-labelledby="ti-t"><h2 class="d2" id="ti-t">Tipos de projeto atendidos.</h2><dl class="rows">${[
    ['Água e saneamento', 'Levantamentos para redes de abastecimento e esgotamento.', 'levantamentos-para-infraestrutura'], ['Polidutos', 'Traçados de gasodutos, oleodutos e minerodutos.', 'levantamentos-para-infraestrutura'], ['Energia', 'Linhas de transmissão de energia elétrica.', 'levantamentos-para-infraestrutura'],
    ['Barragens e obras de engenharia', 'Topografia do terreno e batimetria de reservatórios.', 'batimetria'], ['Projetos industriais', 'Implantação, montagem e controle geométrico.', 'topografia-industrial'], ['Estradas e projetos rurais', 'Eixos, perfis e cadastro de propriedades.', 'engenharia-de-agrimensura'],
    ['Telecomunicações', 'Torres de celular e fibra óptica.', 'levantamentos-para-infraestrutura'], ['Parcelamento do solo', 'Áreas urbanas e rurais.', 'projeto-de-loteamento']].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b} ${link(`/solucoes/${c}/`, 'Serviço relacionado')}</dd></div>`).join('')}</dl></section>
${cta('O próximo projeto pode ser o seu.', 'Envie a localização e o objetivo do trabalho para uma avaliação técnica.', 'Avaliação de projeto')}`,
});

export const conhecimento = (A) => ({
  path: '/conhecimento/', title: 'Conhecimento técnico | Levtop', crumbs: [{ name: 'Conhecimento', href: '/conhecimento/' }],
  description: 'Biblioteca técnica da Levtop: guias sobre curvas de nível, volumes, MDT e MDS, GNSS RTK, topobatimetria e pontes rolantes.',
  body: `
${pageHead('Biblioteca técnica.', 'Guias curtos para quem contrata, projeta ou acompanha um levantamento.')}
<ul class="know-l wrap g6">${guides.map((g) => `<li><a href="/conhecimento/${g.slug}/">${figLazy(g.figure, A)}<h2>${g.title}</h2><p>${g.excerpt}</p></a></li>`).join('')}</ul>
<section class="lib" aria-labelledby="li-t"><div class="wrap"><div class="lib-h"><h2 class="d2" id="li-t">Acervo do site oficial</h2><p>As 33 páginas informativas publicadas pela Levtop, organizadas por assunto. Os links abrem o site oficial.</p><label class="find" hidden data-find><span>Filtrar por título</span><input type="search" autocomplete="off"></label><p class="vh" role="status" data-find-n></p></div>
<div class="lib-g" data-lib>${library.map((g) => `<section><h3>${g.name}</h3><ul>${g.items.map((i) => `<li><a href="${i.href}" rel="noopener">${i.title}</a></li>`).join('')}</ul></section>`).join('')}</div>
<div class="lib-b"><div><h3 class="d3">Temas do blog</h3><p>Seleção de artigos publicados no blog da empresa.</p>${link(blogUrl, 'Abrir o blog oficial')}</div><div>${blog.map((b) => `<details><summary>${b.name}</summary>${ul(b.items)}</details>`).join('')}</div></div></div></section>
${cta('Ficou uma dúvida técnica?', 'Pergunte diretamente à equipe de engenharia.', 'Dúvida técnica')}`,
});

export const guia = (g) => (A) => {
  const s = bySlug[g.service], next = guides[(guides.indexOf(g) + 1) % guides.length];
  return {
    path: `/conhecimento/${g.slug}/`, title: `${g.title} | Levtop`, description: g.excerpt,
    crumbs: [{ name: 'Conhecimento', href: '/conhecimento/' }, { name: g.title, href: `/conhecimento/${g.slug}/` }],
    schema: [{ '@type': 'TechArticle', headline: g.title, description: g.excerpt, inLanguage: 'pt-BR', about: s.title }],
    body: `
<article class="art wrap"><header><h1 class="d2">${g.title}</h1><p class="lead">${g.excerpt}</p></header>
<figure data-draw>${figure(g.figure)}</figure>
<div class="prose">${g.sections.map(([h, p]) => `<h2>${h}</h2>${p.map((x) => `<p>${x}</p>`).join('')}`).join('')}<p class="note">Texto informativo da proposta conceitual, sujeito à validação do responsável técnico da Levtop.</p></div>
<aside><h2 class="d3">Serviço relacionado</h2><p>${s.value}</p>${link(`/solucoes/${s.slug}/`, s.title)}<h2 class="d3">Próxima leitura</h2>${link(`/conhecimento/${next.slug}/`, next.title)}</aside></article>`,
  };
};

export const contato = (A) => ({
  path: '/contato/', title: 'Contato | Levtop', crumbs: [{ name: 'Contato', href: '/contato/' }],
  description: 'Fale com a Levtop em Barra Mansa, RJ: (24) 3322-9268, (24) 3323-9012 ou atendimento@levtop.com.br.',
  body: `
${pageHead('Vamos falar do seu terreno.', 'Localização, finalidade e prazo ajudam a equipe a responder com objetividade.')}
<section class="ct wrap"><div class="ct-i"><h2 class="vh">Canais de atendimento</h2>${site.phones.map((p) => `<a class="d3" href="${p.href}">${p.label}</a>`).join('')}<a class="d3 e" href="mailto:${site.email}">${site.email}</a><address>${site.address.street}<br>${site.address.district}, ${site.address.city}, ${site.address.state}<br>CEP ${site.address.zip}</address>${link(site.map, 'Abrir no mapa')}</div>
<form data-form action="mailto:${site.email}" method="post" enctype="text/plain" novalidate><h2 class="d3">Descreva o projeto</h2>
<div class="f2"><label>Nome<input name="nome" autocomplete="name" required></label><label>Empresa<input name="empresa" autocomplete="organization"></label></div>
<div class="f2"><label>Município e estado<input name="local"></label><label>Serviço<select name="servico"><option value="">Ainda não sei</option>${services.map((s) => `<option>${s.title}</option>`).join('')}</select></label></div>
<label>Objetivo do levantamento<textarea name="mensagem" rows="5" required></textarea></label>
<p class="err" role="alert" data-err></p><button class="btn" type="submit"><span>Preparar e-mail</span></button>
<p class="note">O botão abre o seu programa de e-mail com a mensagem pronta. Nada é enviado ou armazenado por este site.</p></form></section>`,
});

export const notFound = (A) => ({ path: '/404.html', title: 'Página não encontrada | Levtop', description: 'A página procurada não existe.', body: `${pageHead('Ponto fora da área levantada.', 'Esta página não existe ou mudou de endereço.', `<p class="acts">${btn('/', 'Voltar ao início')}${link('/solucoes/', 'Ver soluções')}</p>`)}` });

export const all = [home, empresa, solucoes, ...services.map(servico), tecnologia, segmentos, projetos, conhecimento, ...guides.map(guia), contato, notFound];
