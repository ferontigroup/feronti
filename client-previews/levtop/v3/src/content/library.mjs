// Índice do acervo editorial do site oficial (mapa do site e menu do blog, 22/12/2026).
const O = 'https://www.levtop.com.br/';
const i = (t, s) => ({ title: t, href: O + s });
export const library = [
  { id: 'info-topografia', name: 'Topografia', items: [
    i('Empresa de topografia', 'empresa-topografia'), i('Empresa de levantamento topográfico', 'empresa-levantamento-topografico'), i('Empresa de topografia com drone', 'empresa-topografia-drone'),
    i('Levantamento planialtimétrico cadastral', 'levantamento-planialtimetrico-cadastral'), i('Levantamento topográfico', 'levantamento-topografico'), i('Levantamento topográfico 3D', 'levantamento-topografico-3d'),
    i('Levantamento topográfico: preço', 'levantamento-topografico-preco'), i('Levantamento topográfico no RJ', 'levantamento-topografico-rj'), i('Locação de obras', 'locacao-obras-topografia'),
    i('Serviços de topografia', 'servicos-topografia'), i('Serviços de topografia: preços', 'servicos-topografia-precos'), i('Topografia rural', 'topografia-rural'), i('Topografia urbana', 'topografia-urbana')] },
  { id: 'info-agrimensura', name: 'Agrimensura e georreferenciamento', items: [
    i('Empresa de engenharia de agrimensura', 'empresa-engenharia-agrimensura'), i('Empresa de topografia e agrimensura', 'empresa-topografia-agrimensura'), i('Serviços de agrimensura', 'servicos-agrimensura'), i('Projeto de loteamento', 'projeto-loteamento'),
    i('Empresa de topografia e georreferenciamento', 'empresa-topografia-georreferenciamento'), i('Georreferenciamento com drone', 'georreferenciamento-drone'), i('Georreferenciamento de imóveis urbanos', 'georreferenciamento-imoveis-urbanos'),
    i('Georreferenciamento de imóveis urbanos e rurais', 'georreferenciamento-imoveis-urbanos-rurais'), i('Levantamento topográfico georreferenciado', 'levantamento-topografico-georreferenciado'), i('Serviço de georreferenciamento', 'servico-georreferenciamento')] },
  { id: 'info-aereo', name: 'Mapeamento aéreo', items: [
    i('Empresa de mapeamento aéreo', 'empresa-mapeamento-aereo'), i('Levantamento aerofotogramétrico', 'levantamento-aerofotogrametrico'), i('Levantamento aerofotogramétrico com drone', 'levantamento-aerofotogrametrico-drone'), i('Mapeamento aéreo com drones', 'mapeamento-aereo-drones')] },
  { id: 'info-batimetria', name: 'Batimetria', items: [
    i('Batimetria no Rio de Janeiro', 'batimetria-rio-janeiro'), i('Empresas de batimetria', 'empresas-batimetria'), i('Levantamento batimétrico', 'levantamento-batimetrico'), i('Levantamento topobatimétrico', 'levantamento-topobatimetrico')] },
  { id: 'info-industrial', name: 'Topografia industrial', items: [
    i('Alinhamento e nivelamento de máquinas e equipamentos', 'alinhamento-nivelamento-maquinas-equipamentos'), i('Topografia industrial', 'topografia-industrial')] },
];
export const blog = [
  { name: 'Topografia', items: ['Nivelamento topográfico', 'Topografia mecânica', 'Nivelamento geométrico simples', 'Topografia industrial', 'Topografia 3D', 'Topografia urbana', 'Topografia rural', 'Levantamento topográfico planimétrico', 'Levantamento topográfico com drone', 'Mapeamento topográfico com drone', 'Aerofotogrametria com drone', 'Batimetria e topografia', 'Batimetria monofeixe', 'Batimetria de barragem', 'Engenharia de agrimensura'] },
  { name: 'Georreferenciamento', items: ['Engenharia de agrimensura e cartografia', 'Empresa de topografia e georreferenciamento', 'Levantamento topográfico georreferenciado', 'Empresa de georreferenciamento'] },
  { name: 'Projetos', items: ['Mapeamento aéreo com drone', 'Projeto de loteamento urbano', 'Projeto de loteamento completo', 'Projeto urbanístico de loteamento', 'Projeto de loteamento rural'] },
  { name: 'Licença ambiental', items: ['Licença ambiental simplificada', 'Licença ambiental de regularização', 'Licença ambiental rural', 'Licença ambiental para construção', 'Licença de operação ambiental', 'Autorização ambiental'] },
];
export const blogUrl = O + 'blog/';
