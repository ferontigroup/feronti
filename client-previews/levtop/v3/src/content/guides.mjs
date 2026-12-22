// Guias redigidos para a demonstração. Validação pelo responsável técnico da Levtop pendente.
export const guides = [
  {
    slug: 'como-ler-curvas-de-nivel', figure: 'plani', title: 'Como ler curvas de nível', service: 'levantamento-planialtimetrico-cadastral',
    excerpt: 'O espaçamento entre as linhas conta a história do relevo. Um guia rápido para interpretar plantas planialtimétricas.',
    sections: [
      ['O que a linha representa', ['Uma curva de nível une pontos de mesma altitude. Quem caminha sobre ela não sobe nem desce. A diferença de altitude entre duas curvas vizinhas é a equidistância, indicada na legenda da planta.']],
      ['Espaçamento e declividade', ['Curvas próximas indicam terreno íngreme. Curvas afastadas indicam terreno suave. A declividade média entre duas curvas é a equidistância dividida pela distância horizontal que as separa.', 'Exemplo: com equidistância de 1 m e afastamento de 20 m, a declividade é de 5%.']],
      ['Topos, fundos e talvegues', ['Curvas fechadas com cotas crescentes para dentro indicam um topo. Com cotas decrescentes, uma depressão. Nos vales, as curvas formam um V que aponta para montante, contra o sentido da água.']],
      ['Limites da representação', ['A curva é uma interpolação entre pontos medidos. A densidade de pontos e a equidistância precisam ser compatíveis com a escala e com a finalidade do projeto.']],
    ],
  },
  {
    slug: 'corte-aterro-e-compensacao', figure: 'corredor', title: 'Corte, aterro e compensação de volumes', service: 'levantamentos-para-infraestrutura',
    excerpt: 'Por que alguns centímetros na cota de um platô mudam toda a movimentação de terra.',
    sections: [
      ['Duas superfícies, um volume', ['O cálculo compara o terreno natural com a superfície projetada. Onde o terreno está acima do projeto há corte. Onde está abaixo há aterro.']],
      ['Como o volume é calculado', ['Os métodos usuais somam prismas em uma malha regular, comparam modelos triangulados ou integram seções transversais. Todos dependem da qualidade do modelo do terreno.', 'No laboratório deste site, o volume é a soma de prismas de 1 m por 1 m.']],
      ['Cota de compensação', ['Em um platô horizontal com faces verticais, a cota que iguala corte e aterro é a média das cotas do terreno na área. Em obra, entram também taludes, empolamento e redução por compactação.']],
      ['O efeito da área', ['Em um platô de 4.800 m², cada 10 cm de variação na cota representam 480 m³ de diferença entre corte e aterro.']],
    ],
  },
  {
    slug: 'modelos-digitais-mdt-e-mds', figure: 'aereo', title: 'MDT e MDS: qual modelo o projeto precisa', service: 'mapeamento-aereo-3d',
    excerpt: 'Um descreve o solo. O outro descreve tudo o que está sobre ele. A escolha muda o resultado.',
    sections: [
      ['Modelo digital de superfície', ['O MDS registra a primeira superfície vista de cima: copas de árvores, telhados, veículos e solo exposto. É o resultado direto do processamento de imagens aéreas.']],
      ['Modelo digital de terreno', ['O MDT representa apenas o solo. Para obtê-lo a partir de uma nuvem de pontos, é preciso classificar e remover vegetação e construções.']],
      ['Quando usar cada um', ['O MDS atende estudos de obstáculos, visibilidade e volumes de pilhas sem cobertura. O MDT é necessário para terraplenagem, drenagem e curvas de nível.', 'Sob vegetação densa, a fotogrametria não enxerga o solo. Nesses trechos, o levantamento terrestre complementa o voo.']],
    ],
  },
  {
    slug: 'gnss-rtk-em-campo', figure: 'geodesia', title: 'GNSS RTK: como a correção chega ao ponto', service: 'geodesia',
    excerpt: 'Base, receptor móvel e correção em tempo real, explicados sem fórmulas.',
    sections: [
      ['O problema', ['O sinal dos satélites sofre atrasos na atmosfera e carrega erros de órbita e de relógio. Um receptor isolado não consegue separar esses efeitos com a precisão exigida pela topografia.']],
      ['A solução com dois receptores', ['No método RTK, um receptor permanece em um ponto conhecido, a base. O outro percorre os pontos de interesse. Como ambos observam os mesmos satélites, a base calcula as correções e as transmite ao receptor móvel.']],
      ['O que afeta o resultado', ['Árvores, edificações e superfícies refletoras degradam o sinal. A distância até a base também importa. Nesses casos, a estação total assume a medição.']],
    ],
  },
  {
    slug: 'topobatimetria-de-reservatorios', figure: 'batimetria', title: 'Topobatimetria de reservatórios', service: 'batimetria',
    excerpt: 'Unir margem e fundo no mesmo referencial é o que torna o volume confiável.',
    sections: [
      ['Um único modelo', ['A margem é medida por topografia ou voo. O fundo, por ecobatímetro. Os dois conjuntos precisam do mesmo sistema de coordenadas e da mesma referência de altitude.']],
      ['Do eco à profundidade', ['O equipamento mede o tempo entre a emissão do pulso e o retorno. A profundidade depende da velocidade do som na água, que varia com temperatura e salinidade e deve ser verificada.']],
      ['Curva cota, área e volume', ['Com o modelo pronto, calcula-se a área alagada e o volume para cada nível d’água. Levantamentos repetidos permitem estimar o assoreamento.']],
    ],
  },
  {
    slug: 'geometria-de-pontes-rolantes', figure: 'industrial', title: 'Geometria de pontes rolantes', service: 'topografia-industrial',
    excerpt: 'Vão, nivelamento e paralelismo dos trilhos: o que medir e por quê.',
    sections: [
      ['O que se mede', ['Quatro grandezas descrevem o caminho de rolamento: o vão entre trilhos, o alinhamento de cada trilho, o nível ao longo do percurso e o desnível entre os dois lados.']],
      ['Por que medir', ['Desvios fazem a ponte rodar inclinada ou forçar os flanges das rodas. O efeito aparece como desgaste, ruído e esforço adicional na estrutura.']],
      ['Como interpretar', ['Os desvios são comparados às tolerâncias do fabricante ou da norma adotada no contrato. O relatório indica onde ajustar e em que sentido.']],
    ],
  },
];
