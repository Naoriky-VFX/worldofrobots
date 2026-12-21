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
export const fantasias = linhas.flatMap(([grupo, nomes], tipo) =>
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
const mix = (a, b, f) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const ink = '#0a1226',
  branco = '#f4ffff',
  ouro = '#ffd16c';
export function roupa(c, n, x, y, d, pose, frame, s, veste) {
  if (!veste && !n.personalizado) return;
  const cor = veste?.cor || n.cor,
    v = veste?.v || 0,
    luz = veste?.luz || mix(cor, branco, 0.47),
    dk = mix(cor, ink, 0.5),
    br = mix(cor, branco, 0.37);
  const side = d === 'left' || d === 'right',
    back = d === 'up',
    pulo = ['walk', 'run', 'stretch', 'cheer', 'laugh'].includes(pose) ? frame % 2 : 0;
  const baixo = ['sit', 'type', 'game'].includes(pose) ? 1 : 0;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale((d === 'right' ? -1 : 1) * s, s);
  const r = (i, j, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(i, j + baixo - pulo, w, h);
  };
  const los = (i, j, k) => {
    r(i - 2, j, 5, 1, k);
    r(i - 1, j - 1, 3, 3, k);
    r(i, j - 2, 1, 5, k);
    r(i, j, 1, 1, branco);
  };
  const asa = (q, h, k) => {
    for (let a = 0; a < 4; a++) r(q * (8 + a) - (q < 0 ? 2 : 0), h - a, 2, 5 - a, a % 2 ? k : br);
  };
  const orelha = (q, h, k) => {
    const u = q * 6 - 3;
    r(u + 1, h - 1, 4, 8, ink);
    r(u, h, 6, 6, ink);
    r(u + 1, h, 4, 5, k);
    r(u + 2, h + 1, 2, 3, luz);
  };
  // Casaco, gola e detalhes de lapela.
  if (veste || n.traje !== 'Uniforme') {
    r(-4, -13, 8, 6, dk);
    r(-3, -12, 6, 4, cor);
    r(-4, -9, 8, 1, luz);
    if (!side) {
      r(-1, -13, 2, 4, luz);
      r(-3, -13, 6, 1, br);
      if (!back) r(2, -11, 1, 1, ouro);
    }
    if (veste) {
      r(-5, -14, 10, 2, luz);
      for (const j of [-5, 3]) {
        r(j, -12, 2, 6, dk);
        r(j, -12, 1, 5, br);
      }
      if (v % 2 === 0) {
        r(side ? 4 : -5, -12, 3, 7, cor);
        r(side ? 5 : -6, -7, 3, 2, br);
      }
      if (back) los(0, -10, luz);
    }
  }
  // Moldura colorida sem tapar os olhos originais.
  if (veste || n.personalizado) {
    r(-6, -27, 12, 3, cor);
    r(-6, -27, 12, 1, br);
    r(-8, -24, 2, 8, cor);
    r(6, -24, 2, 8, dk);
    r(-6, -16, 12, 2, dk);
    r(-5, -16, 10, 1, cor);
    if (back) {
      r(-6, -24, 12, 8, cor);
      r(-5, -23, 10, 5, dk);
      r(-4, -22, 8, 1, luz);
      r(-4, -20, 4, 1, br);
    }
  }
  const cinta = (k) => {
    r(-9, -27, 18, 4, ink);
    r(-8, -26, 16, 2, k);
    r(-6, -27, 12, 1, br);
  };
  const gorra = () => {
    r(-6, -30, 12, 5, ink);
    r(-5, -30, 10, 4, cor);
    r(-7, -27, 14, 3, br);
    r(-10, -25, side ? 10 : 18, 2, dk);
    r(-8, -25, 10, 1, luz);
  };
  const corona = () => {
    for (let j of [-7, -1, 5]) {
      r(j, -31, 3, 6, dk);
      r(j, -31, 2, 5, ouro);
      r(j, -32, 2, 2, luz);
    }
    cinta(ouro);
    los(side ? -4 : 0, -26, cor);
  };
  const fones = () => {
    for (let a of [-10, 7]) {
      r(a, -23, 4, 7, ink);
      r(a + 1, -22, 2, 5, luz);
      r(a + 1, -21, 2, 2, cor);
    }
    r(-6, -29, 12, 2, dk);
    r(-5, -29, 10, 1, br);
  };
  const flor = () => {
    los(side ? 5 : -6, -26, cor);
    los(side ? 6 : -7, -28, luz);
    r(side ? 6 : -7, -28, 1, 1, ouro);
  };
  if (!veste) {
    switch (n.acessorio) {
      case 'Antena':
        r(3, -32, 1, 6, branco);
        los(3, -32, cor);
        break;
      case 'Fones':
        fones();
        break;
      case 'Flor':
        flor();
        break;
      case 'Boné':
        gorra();
        break;
      case 'Coroa':
        corona();
        break;
      case 'Óculos':
        if (!back) {
          r(-7, -22, 14, 1, luz);
          r(-7, -22, 1, 4, luz);
          r(5, -22, 1, 4, luz);
          r(-7, -18, 13, 1, luz);
          r(0, -22, 1, 4, luz);
        }
        break;
      case 'Laço':
        r(-9, -29, 4, 5, cor);
        r(-4, -29, 4, 5, cor);
        r(-6, -28, 2, 3, luz);
        break;
      case 'Estrela':
        los(5, -29, ouro);
        break;
    }
    c.restore();
    return;
  }
  const tipo = veste.tipo;
  if (tipo === 0) {
    cinta(cor);
    r(-7, -26, 14, 1, luz);
    r(6, -25, 4, 2, dk);
    r(9, -24, 2, 5, cor);
    r(10, -20, 2, 3, dk);
    r(-4, -28, 7, 4, dk);
    r(-3, -27, 5, 2, luz);
    if (v % 2) r(-5, -17, 10, 3, cor);
  } else if (tipo === 1) {
    for (let j = 0; j < 6; j++) {
      r(-5 - j, -32 + j, 10 + 2 * j, 1, ink);
      r(-4 - j, -32 + j, 8 + 2 * j, 1, j === 5 ? luz : dk);
    }
    for (let q of [-1, 1]) r(q * 9 - 1, -30, 2, 4, ouro);
    los(0, -29, luz);
  } else if (tipo === 2) {
    for (let j = 0; j < 9; j++) {
      r(4 - j - Math.floor(j / 2), -35 + j, 2 + j * 1.3, 1, dk);
      r(4 - j - Math.floor(j / 2), -35 + j, 1 + j * 0.77, 1, cor);
    }
    r(-11, -27, 22, 3, ink);
    r(-10, -27, 20, 2, br);
    r(-6, -29, 12, 2, luz);
    los(4, -30, ouro);
  } else if (tipo === 3) {
    corona();
    if (v % 2) for (let q of [-1, 1]) asa(q, -25, luz);
  } else if (tipo === 4) {
    cinta(dk);
    for (let q of [-1, 1]) {
      asa(q, -24, luz);
      r(q * 8 - 1, -25, 2, 9, cor);
      r(q * 8 - 1, -22, 2, 2, luz);
    }
    r(-2, -30, 4, 6, dk);
    r(-1, -30, 2, 5, luz);
  } else if (tipo === 5) {
    fones();
    flor();
    r(-6, -27, 7, 2, luz);
    for (let j = 0; j < 3; j++) r(7 + j, -26 + j, 2, 9 - j * 2, cor);
  } else if (tipo === 6) {
    cinta(cor);
    for (let q of [-1, 1])
      for (let j = 0; j < 6; j++)
        r(q * (5 + Math.round(j * 0.55)) - 1, -27 - j, j < 3 ? 3 : 2, 1, j > 3 ? luz : br);
    r(-4, -17, 8, 3, cor);
    r(-3, -16, 1, 2, branco);
    r(2, -16, 1, 2, branco);
  } else if (tipo === 7) {
    if (v === 4) {
      r(-7, -30, 14, 6, branco);
      r(-6, -25, 12, 1, cor);
    } else {
      gorra();
      r(-5, -32, 10, 4, cor);
      r(-6, -30, 12, 1, luz);
      r(-11, -26, 22, 2, dk);
    }
  } else if (tipo === 8) {
    for (let q of [-1, 1]) asa(q, -25, luz);
    for (let j = -8; j < 9; j++) {
      r(j, -33 + Math.round((j * j) / 32), 1, 1, ouro);
      r(j, -30 - Math.round((j * j) / 64), 1, 1, luz);
    }
    los(-4, -31, branco);
  } else {
    for (const q of [-1, 1]) {
      if (v === 0) {
        r(q * 6 - 2, -30, 4, 5, dk);
        r(q * 6 - 1, -30, 3, 4, br);
        r(q * 6, -29, 1, 2, ink);
      } else if (v === 1 || v === 4) orelha(q, -30, v === 4 ? ink : cor);
      else if (v === 3) {
        r(q * 5 - 2, -35, 4, 10, dk);
        r(q * 5 - 1, -34, 2, 7, '#ffbddf');
      } else
        for (let j = 0; j < 7; j++) {
          r(q * 6 - Math.floor(j / 2), -32 + j, j + 1, 1, dk);
          if (j > 2) r(q * 6 - 1, -29 + j / 2, 3, 1, '#ffb198');
        }
    }
    cinta(cor);
    if (v === 0) {
      r(-2, -32, 4, 5, dk);
      r(-1, -33, 2, 5, ouro);
      for (let j = 0; j < 4; j++) r(-6 + j * 4, -24, 1, 2, branco);
      for (let j = 0; j < 6; j++) r(3 + j, -8 - j / 2, 2, 4 - j / 2, cor);
    } else {
      r(-3, -17, 6, 3, '#fff0c5');
      r(-1, -17, 2, 2, ink);
      r(-2, -11, 4, 3, '#ffedcc');
    }
  }
  if (tipo !== 9) {
    const u = v % 3;
    if (u === 0) los(-6, -26, luz);
    if (u === 1) for (let j = 0; j < 3; j++) r(-6 + j * 2, -26, 1, 2, luz);
    if (u === 2) {
      r(-8, -27, 4, 4, dk);
      r(-7, -26, 2, 2, ouro);
    }
    if (v >= 3) {
      r(6, -16, 2, 6, luz);
      r(7, -12, 3, 2, br);
      r(9, -13 - (frame % 2), 2, 2, luz);
    }
  }
  c.restore();
}
