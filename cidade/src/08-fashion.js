// Figuras originais em coordenadas do atlas 24 x 34. O visor, a direção e a pose são do robô.
const linhas = [
  ['Dōjō', 'Ninja da Névoa|Mensageiro do Vale|Faixa de Rubi|Monge da Montanha|Lótus do Vento|Vigia do Bambu'],
  [
    'Mar aberto',
    'Corsário da Lua|Capitã de Coral|Piloto de Marés|Faroleiro Azul|Timoneiro Solar|Cartógrafa das Ilhas',
  ],
  [
    'Academia arcana',
    'Mago de Âmbar|Arcanista Polar|Bruxa da Lavanda|Guardião dos Sonhos|Astróloga do Eclipse|Alquimista de Jade',
  ],
  [
    'Torres celestes',
    'Cavaleiro de Cristal|Príncipe da Chuva|Rainha das Nuvens|Duque de Bronze|Regente da Aurora|Oráculo da Neve',
  ],
  [
    'Mechas',
    'Piloto Hélix|Androide de Quartzo|Corredor de Íons|Unidade Nebulosa|Resgate Orbital|Sentinela de Titânio',
  ],
  [
    'Festival',
    'Dançarina de Neon|Tocador de Taiko|Ídolo da Noite|Cantora de Cetim|DJ Cometa|Mestre das Lanternas',
  ],
  ['Yōkai', 'Espírito do Rio|Oni de Cobre|Guardião do Cedro|Máscara de Vento|Sombra de Ônix|Dragão de Papel'],
  [
    'Aventureiros',
    'Patrulha do Deserto|Guardião do Atlas|Mochileira da Serra|Detetive do Porto|Chef das Estrelas|Viajante do Tempo',
  ],
  ['Cosmos', 'Anjo Boreal|Guia de Saturno|Guardião do Sol|Navegante do Céu|Coletora de Estrelas|Prisma Lunar'],
  ['Bichos', 'Dinossauro|Ursinho|Raposa|Coelho|Panda|Gatinho'],
];
const tintas = [
  '#1e9d93',
  '#da446a',
  '#744fca',
  '#436bd0',
  '#cb8130',
  '#398653',
  '#c4429d',
  '#2079a7',
  '#995466',
  '#6b6fc5',
  '#469cbc',
  '#cb5340',
  '#9654cf',
  '#389087',
  '#394891',
  '#af5d83',
  '#c07434',
  '#277ad8',
];
const fantasias = linhas.flatMap(([grupo, nomes], tipo) =>
  nomes.split('|').map((nome, v) => {
    const id = tipo * 6 + v;
    return {
      id,
      nome,
      grupo,
      tipo,
      v,
      cor:
        tipo === 9
          ? ['#4da854', '#ad7248', '#eb7530', '#bf85a6', '#e2e7f0', '#545575'][v]
          : tintas[(tipo * 7 + v * 5) % tintas.length],
      luz: ['#ffe686', '#a8fff6', '#fdb5e0', '#edfaff', '#a2d4ff', '#befe83'][(tipo + v) % 6],
    };
  }),
);
