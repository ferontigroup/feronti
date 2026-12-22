// Dados institucionais. Fonte: levtop.com.br, auditado em 22/12/2026. Ver docs/AUDITORIA-CONTEUDO.md.
export const site = {
  name: 'Levtop',
  legalName: 'Levtop Tecnologia em Levantamentos Topográficos Ltda.',
  official: 'https://www.levtop.com.br/',
  origin: 'https://levtop.feronti.com.br',
  release: 'LEVTOP-V3-PREMIUM-GEOSPATIAL',
  email: 'atendimento@levtop.com.br',
  phones: [
    { label: '(24) 3322-9268', href: 'tel:+552433229268' },
    { label: '(24) 3323-9012', href: 'tel:+552433239012' },
  ],
  address: { street: 'Rua Promotor Francisco C. Bruno, 13', district: 'Centro', city: 'Barra Mansa', state: 'RJ', zip: '27310-270' },
  geo: { lat: -22.5418113, lng: -44.1742843 },
  map: 'https://www.google.com/maps/search/?api=1&query=Rua%20Promotor%20Francisco%20Chagas%20Bruno%2C%2013%2C%20Barra%20Mansa%20RJ',
};

export const nav = [
  { href: '/empresa/', label: 'A empresa' },
  { href: '/solucoes/', label: 'Soluções' },
  { href: '/tecnologia/', label: 'Tecnologia' },
  { href: '/segmentos/', label: 'Segmentos' },
  { href: '/projetos/', label: 'Projetos' },
  { href: '/conhecimento/', label: 'Conhecimento' },
];

export const equipment = [
  { name: 'GNSS geodésico RTK', spec: 'Receptores L1/L2', text: 'Posicionamento por satélite com correção em tempo real. Define pontos de apoio, limites e coordenadas em áreas abertas.', measures: 'Coordenadas' },
  { name: 'Estações totais Nikon', spec: 'Diversos modelos', text: 'Medição combinada de ângulos e distâncias. Atende cadastro, locação e controle geométrico onde o sinal de satélite não chega.', measures: 'Ângulos e distâncias' },
  { name: 'Drone (VANT)', spec: 'Captura e processamento de imagens', text: 'Fotografias aéreas com sobreposição, processadas em conjunto para formar mapas georreferenciados e modelos de superfície.', measures: 'Superfícies' },
  { name: 'Ecobatímetro', spec: 'Associado a posicionamento GPS', text: 'Mede a profundidade por pulso acústico. Revela a geometria do fundo de rios, lagos e reservatórios.', measures: 'Profundidades' },
  { name: 'Nível eletrônico', spec: 'Leitura em mira com código de barras', text: 'Leitura automática da mira, com registro digital. Reduz a interferência do operador em nivelamentos extensos.', measures: 'Desníveis' },
  { name: 'Nível automático', spec: 'Com micrômetro', text: 'O micrômetro óptico subdivide a leitura da mira. É o instrumento dos nivelamentos de maior exigência.', measures: 'Desníveis' },
];

export const segments = [
  {
    id: 'industria', name: 'Indústria', lead: 'Geometria para montar, alinhar e manter.',
    text: 'Siderúrgicas, metalúrgicas e fábricas dependem de máquinas niveladas, eixos alinhados e pontes rolantes paralelas. A topografia industrial leva a medição de campo para dentro da planta.',
    items: ['Siderúrgicas', 'Metalúrgicas', 'Fábricas', 'Usinas hidrelétricas e termelétricas'],
    services: ['topografia-industrial', 'alinhamento-e-nivelamento', 'locacao-de-obras'],
  },
  {
    id: 'infraestrutura', name: 'Infraestrutura', lead: 'Do relevo ao eixo da obra.',
    text: 'Estradas, aeroportos, portos e barragens começam pelo conhecimento do terreno, dentro e fora da água. O levantamento apoia o projeto, a locação e o acompanhamento da construção.',
    items: ['Aeroportos', 'Portos', 'Barragens', 'Estradas'],
    services: ['levantamento-planialtimetrico-cadastral', 'batimetria', 'levantamentos-para-infraestrutura'],
  },
  {
    id: 'energia-e-redes', name: 'Energia e redes', lead: 'Faixas longas, medidas contínuas.',
    text: 'Linhas de transmissão, polidutos, saneamento e telecomunicações atravessam municípios e propriedades. Cada traçado pede perfil do terreno, cadastro de interferências e referência única de coordenadas.',
    items: ['Linhas de transmissão', 'Gasodutos, oleodutos e minerodutos', 'Água e saneamento', 'Torres de celular e fibra óptica'],
    services: ['levantamentos-para-infraestrutura', 'geodesia', 'mapeamento-aereo-3d'],
  },
  {
    id: 'territorio', name: 'Território e imóveis', lead: 'Limites claros, propriedade segura.',
    text: 'Fazendas, prefeituras e loteamentos residenciais precisam de limites definidos e documentação coerente com o terreno. A agrimensura une medição, cálculo de áreas e peças técnicas.',
    items: ['Fazendas', 'Prefeituras', 'Loteamentos residenciais', 'Imóveis urbanos e rurais'],
    services: ['engenharia-de-agrimensura', 'georreferenciamento', 'projeto-de-loteamento'],
  },
];
