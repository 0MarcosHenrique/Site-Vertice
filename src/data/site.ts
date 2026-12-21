export interface MediaAsset {
  id: string; description: string; aspectRatio: string; width: number; height: number;
  path: string; alt: string; status: 'pending' | 'ready';
}
const asset = (id: string, description: string, path: string, width = 1600, height = 2000): MediaAsset => ({
  id, description, path, width, height, aspectRatio: `${width} / ${height}`, alt: description, status: 'pending',
});
export const media = {
  studio: {
    ...asset('02', 'Luz natural, matéria e espaço. Um olhar sobre o estúdio.', '/images/studio/vertice-materialidade.webp'),
    alt: 'Luz natural sobre paredes de concreto aparente, piso de pedra e painel de madeira ripada.',
    status: 'ready',
  } satisfies MediaAsset,
  residential: {
    ...asset('03', 'Fachada residencial — concreto, madeira e vidro.', '/images/projects/vertice-arquitetura.webp', 1120, 1400),
    alt: 'Imagem conceitual de residência contemporânea com concreto aparente, madeira, grandes janelas e jardim.',
    status: 'ready',
  } satisfies MediaAsset,
  interiors: {
    ...asset('04', 'Interior — materiais naturais e luz.', '/images/projects/vertice-interiores.webp', 1120, 1400),
    alt: 'Imagem conceitual de sala com sofá de linho, mesa de pedra, marcenaria de madeira e jardim visto através do vidro.',
    status: 'ready',
  } satisfies MediaAsset,
  construction: {
    ...asset('05', 'Detalhe de execução — encontro entre estrutura e matéria.', '/images/projects/vertice-construcao.webp', 1120, 1400),
    alt: 'Imagem conceitual do encontro entre pilar e laje de concreto aparente, painel de madeira ripada e esquadria metálica.',
    status: 'ready',
  } satisfies MediaAsset,
  architecture: {
    ...asset('06', 'Arquitetura — relação entre volumes e entorno.', '/images/specialties/vertice-especialidade-arquitetura.webp', 1536, 1024),
    alt: 'Imagem conceitual de residência contemporânea com fachada de concreto, madeira e vidro.',
    status: 'ready',
  } satisfies MediaAsset,
  building: {
    ...asset('07', 'Construção — precisão na execução.', '/images/specialties/vertice-especialidade-construcao.webp', 1536, 1024),
    alt: 'Imagem conceitual de detalhe construtivo com concreto aparente, esquadria e painel de madeira.',
    status: 'ready',
  } satisfies MediaAsset,
  interior: {
    ...asset('08', 'Interiores — materialidade e atmosfera.', '/images/specialties/vertice-especialidade-interiores.webp', 1536, 1024),
    alt: 'Imagem conceitual de sala contemporânea com sofá claro, madeira e vista para um jardim.',
    status: 'ready',
  } satisfies MediaAsset,
  concept: asset('09', 'Conceito — croqui ou estudo volumétrico.', '/images/process/concept.webp', 1200, 800),
  development: asset('10', 'Desenvolvimento — planos, proporções e materiais.', '/images/process/development.webp', 1200, 800),
  materialization: asset('11', 'Materialização — representação final do espaço.', '/images/process/materialization.webp', 1200, 800),
};
export const site = {
  name: 'VÉRTICE', title: 'VÉRTICE — Arquitetura, construção e interiores',
  description: 'Arquitetura, construção e interiores em uma visão integrada. Espaços que expressam identidade, da primeira linha ao último detalhe.',
  hero: { label: 'Arquitetura · Construção · Interiores', firstLine: 'Espaços que', secondLine: 'transcendem.', description: 'Da primeira linha ao último detalhe, criamos espaços que expressam identidade e transformam a maneira de habitar.' },
  contact: { whatsapp: null, email: null, instagram: null, location: null } as {
    whatsapp: string | null; email: string | null; instagram: string | null; location: string | null;
  },
  ogImage: '/images/hero/residence-1672.webp',
};
export const projects = [
  { id: 'residential', number: '01', name: 'Arquitetura residencial', subtitle: 'O espaço como expressão de identidade.', media: media.residential },
  { id: 'interiors', number: '02', name: 'Interiores', subtitle: 'A experiência de habitar, em cada detalhe.', media: media.interiors },
  { id: 'construction', number: '03', name: 'Construção', subtitle: 'Da intenção à matéria.', media: media.construction },
];
export const specialties = [
  { number: '01', title: 'Arquitetura', text: 'Espaços concebidos a partir da relação entre identidade, funcionalidade e experiência.', media: media.architecture },
  { number: '02', title: 'Construção', text: 'A materialização do conceito arquitetônico, com atenção à execução e aos detalhes.', media: media.building },
  { number: '03', title: 'Interiores', text: 'Materiais, proporções e sensações que transformam a experiência de habitar.', media: media.interior },
];
export const processSteps = [
  { title: 'Conceito', text: 'Intenção, leitura do espaço e linguagem arquitetônica.', media: media.concept },
  { title: 'Desenvolvimento', text: 'Organização de planos, proporções e materiais.', media: media.development },
  { title: 'Materialização', text: 'Representação final da arquitetura e dos interiores.', media: media.materialization },
];
