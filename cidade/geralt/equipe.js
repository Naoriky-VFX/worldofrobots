// Os IDs à esquerda pertencem ao Geralt. A ordem e os nomes visíveis não são chaves.
// A cor do traje é distinta da cor dos indicadores do painel original.
const cadastro = [
  [
    'entrada',
    'Heitor',
    'Percepção',
    'percepcao',
    '#00cfea',
    '#22d3ee',
    164,
    144,
    '',
    'Recebe mensagens, imagens e áudio.',
  ],
  [
    'interpretacao',
    'Rafael Lucas',
    'Interpretação',
    'interpretacao',
    '#397cff',
    '#60a5fa',
    160,
    104,
    '',
    'Identifica a intenção e o assunto do pedido.',
  ],
  [
    'cena',
    'Leandro',
    'Juiz de cena',
    'juiz-cena',
    '#cd8856',
    '#6366f1',
    168,
    188,
    'film',
    'Avalia o contexto e se vale participar.',
  ],
  [
    'iniciativa',
    'Bianca',
    'Iniciativa',
    'iniciativa',
    '#9edd21',
    '#8b5cf6',
    216,
    112,
    '',
    'Decide quando iniciar uma participação.',
  ],
  [
    'conversa',
    'Elias',
    'Juiz da conversa',
    'juiz-conversa',
    '#ac65ff',
    '#c084fc',
    224,
    156,
    '',
    'Avalia a continuidade do diálogo.',
  ],
  [
    'emocoes',
    'Raka Docinho',
    'Emoções',
    'emocoes',
    '#ff459b',
    '#f472b6',
    124,
    232,
    '',
    'Analisa o tom e o contexto emocional.',
  ],
  [
    'memoria',
    'Bigode',
    'Memória e estudo',
    'memoria-estudo',
    '#ffca05',
    '#2dd4bf',
    392,
    104,
    '',
    'Consulta o conhecimento e registra aprendizados.',
  ],
  [
    'pesquisa',
    'Med',
    'Pesquisa',
    'pesquisa',
    '#24df7c',
    '#4ade80',
    392,
    188,
    'map',
    'Busca referências e informações.',
  ],
  [
    'horadrim',
    'Wagner',
    'Juiz Horadrim',
    'juiz-horadrim',
    '#ff3b51',
    '#facc15',
    280,
    192,
    'judge',
    'Avalia assuntos específicos do domínio Horadrim.',
  ],
  [
    'licoes',
    'Cecília',
    'Lições',
    'licoes',
    '#eaf5ff',
    '#a3e635',
    336,
    112,
    '',
    'Registra correções. No diagnóstico atual, este nó tem apenas dados agregados.',
  ],
  ['geracao', 'Alice', 'Geração', 'geracao', '#ff821d', '#fb923c', 336, 156, '', 'Produz o conteúdo da resposta.'],
  [
    'revisor',
    'Joaquim',
    'Revisor universal',
    'revisor-universal',
    '#0debbb',
    '#f43f5e',
    436,
    232,
    '',
    'Confere a resposta e identifica correções.',
  ],
  [
    'saida',
    'Efenex',
    'Fala',
    'fala',
    '#ff9380',
    '#f8fafc',
    280,
    244,
    '',
    'Registra o envio da resposta ou a decisão de ficar em silêncio.',
  ],
  [
    'reflexao',
    'Yuri',
    'Reflexão noturna',
    'reflexao-noturna',
    '#858dfb',
    '#fde68a',
    276,
    100,
    '',
    'Consolida aprendizados e observações do dia.',
  ],
  [
    'regras',
    'Naoriky',
    'Regras e notas',
    'regras-notas',
    '#9cb8d3',
    '#94a3b8',
    396,
    144,
    '',
    'Consulta regras e notas de contexto.',
  ],
];
export const equipe = Object.freeze(
  cadastro.map(([id, nome, funcao, modelo, cor, corPainel, x, y, mesa, descricao], indice) =>
    Object.freeze({
      id,
      nome,
      funcao,
      modelo,
      cor,
      corPainel,
      x,
      y,
      mesa,
      descricao,
      indice,
      rotulo: nome + ' - ' + funcao,
    }),
  ),
);
export const porId = new Map(equipe.map((n) => [n.id, n]));
export const LARGURA = 560,
  ALTURA = 336;
// Objetos adicionais no piso. x e y representam o centro da base.
export const objetosFixos = [
  ['palm', 29, 100, 10, 9],
  ['books', 426, 96, 15, 8],
  ['palm', 531, 100, 9, 8],
  ['bonsai', 132, 100, 8, 6],
  ['pot', 142, 210, 6, 5],
  ['pot', 420, 210, 6, 5],
  ['plant', 26, 306, 8, 8],
  ['plant', 532, 306, 8, 8],
  ['speaker', 196, 309, 8, 7],
  ['generator', 364, 309, 8, 7],
  ['lamp', 443, 150, 6, 5],
  ['drinks', 118, 162, 10, 8],
];
export const limites = [16, 92, 544, 316];
export const areas = [
  ['arcade', 'Fliperama', 62, 189, 44, 80, 224, 'up', 'up'],
  ['console', 'Videogame', 80, 94, 64, 100, 132, 'up', 'up'],
  ['serie', 'Série', 480, 94, 460, 496, 132, 'up', 'up'],
  ['treino', 'Academia', 498, 195, 476, 520, 212, 'down', 'down'],
  ['sinuca', 'Sinuca', 108, 272, 56, 160, 284, 'right', 'left'],
  ['cartas', 'Cartas', 280, 272, 232, 328, 284, 'right', 'left'],
  ['tenis', 'Pingue-pongue', 452, 272, 396, 508, 284, 'right', 'left'],
].map(([id, nome, x, y, a, b, py, d, e]) => ({
  id,
  nome,
  x,
  y,
  lugares: [
    { x: a, y: py, dir: d },
    { x: b, y: py, dir: e },
  ],
}));
// Volumes do mobiliário com margem para o corpo do robô.
export const obstaculos = [
  [80, 90, 47, 11],
  [480, 90, 47, 11],
  [82, 144, 49, 8],
  [478, 144, 49, 8],
  [62, 192, 42, 16],
  [498, 184, 41, 12],
  [108, 281, 45, 22],
  [280, 281, 39, 22],
  [452, 281, 46, 22],
];

export const predio = ['Central', 'Clube', 'Estúdio', 'Laboratório', 'Observatório'];
export const portais = [
  [280, 140],
  [280, 188],
  [280, 192],
  [280, 192],
  [280, 192],
].map(([x, y], andar) => ({ x, y, andar }));
export const clubes = [
  [
    'pula',
    'Pula-pula',
    96,
    261,
    80,
    47,
    [
      [64, 276],
      [132, 276],
    ],
  ],
  [
    'ritmo',
    'Arcade de dança',
    96,
    109,
    80,
    60,
    [
      [64, 144],
      [132, 144],
    ],
  ],
  [
    'golfe',
    'Minigolfe',
    460,
    269,
    86,
    46,
    [
      [396, 280, 'right'],
      [520, 280, 'left'],
    ],
  ],
  [
    'poker',
    'Pôquer',
    280,
    265,
    89,
    49,
    [
      [216, 276, 'right'],
      [256, 240],
      [304, 240],
      [344, 276, 'left'],
    ],
  ],
  [
    'closet',
    'Vestiário',
    456,
    108,
    87,
    56,
    [
      [396, 144],
      [428, 144],
      [460, 144],
      [492, 144],
      [524, 144],
    ],
  ],
  [
    'pista',
    'Discoteca',
    280,
    110,
    86,
    59,
    [
      [232, 112, 'right'],
      [328, 112, 'left'],
      [252, 152],
      [308, 152],
    ],
  ],
].map(([id, nome, x, y, w, h, pts]) => ({
  id,
  nome,
  x,
  y,
  w,
  h,
  andar: 1,
  lugares: pts.map(([x, y, dir = 'down']) => ({ x, y, dir, andar: 1 })),
}));
for (const z of areas) {
  z.andar = 0;
  for (const p of z.lugares) p.andar = 0;
}
// Os três pisos superiores têm uma ala de convivência e outra de trabalho.
// Os dois lados compartilham o corredor do meio. Cada andar conta com um
// acesso ao elevador por ala, sem saltos entre pontos de um mesmo piso.
export const anexos = portais.map((p, i) => (i < 2 ? p : { x: 784, y: 192, andar: i }));
export const acesso = (p) => (p.x > 560 ? anexos : portais)[p.andar];
export const setores = [
  [
    2,
    'banda',
    'Banda ao vivo',
    116,
    110,
    [
      [72, 136],
      [156, 136],
    ],
  ],
  [
    2,
    'karaoke',
    'Karaokê',
    444,
    110,
    [
      [404, 136],
      [484, 136],
    ],
  ],
  [
    2,
    'cinema',
    'Cinema',
    116,
    258,
    [
      [88, 280, 'up'],
      [144, 280, 'up'],
    ],
  ],
  [
    2,
    'podcast',
    'Podcast',
    444,
    258,
    [
      [388, 272, 'right'],
      [500, 272, 'left'],
    ],
  ],
  [
    3,
    'quimica',
    'Experimentos',
    116,
    110,
    [
      [72, 136],
      [156, 136],
    ],
  ],
  [
    3,
    'montagem',
    'Montagem de robôs',
    444,
    110,
    [
      [388, 136, 'right'],
      [500, 136, 'left'],
    ],
  ],
  [
    3,
    'invencao',
    'Invenções',
    116,
    258,
    [
      [60, 280, 'right'],
      [172, 280, 'left'],
    ],
  ],
  [
    3,
    'drone',
    'Pista de drones',
    444,
    258,
    [
      [400, 284],
      [488, 284],
    ],
  ],
  [
    4,
    'telescopio',
    'Telescópios',
    116,
    110,
    [
      [88, 144, 'left'],
      [160, 144, 'right'],
    ],
  ],
  [
    4,
    'planetario',
    'Planetário',
    444,
    110,
    [
      [388, 144, 'right'],
      [500, 144, 'left'],
    ],
  ],
  [
    4,
    'missao',
    'Expedição espacial',
    116,
    258,
    [
      [76, 284, 'up'],
      [156, 284, 'up'],
    ],
  ],
  [
    4,
    'mirante',
    'Mirante',
    444,
    258,
    [
      [404, 276],
      [484, 276],
    ],
  ],
].map(([andar, id, nome, x, y, lugares]) => ({
  andar,
  id,
  nome,
  x,
  y,
  w: 98,
  h: y < 200 ? 62 : 56,
  lugares: lugares.map(([x, y, dir = 'down']) => ({ x, y, dir, andar })),
}));
export const atividades = [...clubes, ...areas, ...setores];
export const volumes = [
  [560, 114, 17, 55],
  [560, 274, 17, 58], // paredes e passagem para o escritório
  [280, 114, 48, 38],
  [280, 275, 48, 31], // instalações centrais
  [116, 95, 87, 22],
  [444, 95, 87, 22],
  [116, 236, 82, 20],
  [444, 236, 82, 20],
];
export const volumesLocais = {
  2: [
    [72, 155, 37, 8],
    [156, 155, 36, 8],
    [116, 294, 79, 7],
    [444, 275, 33, 14],
  ],
  3: [
    [116, 151, 81, 9],
    [444, 135, 35, 17],
    [116, 276, 34, 15],
    [444, 299, 75, 7],
  ],
  4: [
    [56, 128, 15, 12],
    [188, 128, 13, 12],
    [444, 136, 35, 14],
    [116, 299, 78, 7],
    [444, 292, 80, 7],
  ],
};
export const paredesClube = [
  [96, 88, 74, 14],
  [456, 88, 80, 14],
  [280, 84, 75, 10],
  [280, 272, 48, 22],
  [96, 294, 78, 10],
  [458, 274, 42, 19],
];
export const postos = Array.from({ length: 80 }, (_, i) => {
  if (i < 15) return { andar: 0, x: equipe[i].x, y: equipe[i].y, mesa: equipe[i].mesa };
  if (i < 20) return { andar: 1, x: [52, 144, 392, 452, 512][i - 15], y: 196, mesa: '' };
  return {
    andar: 2 + Math.floor((i - 20) / 20),
    x: 628 + 104 * (i % 5),
    y: 112 + 56 * (Math.floor(i / 5) % 4),
    mesa: 'pro',
  };
});
