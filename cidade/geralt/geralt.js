// O anfitrião é um ator local. Não ocupa nenhum dos 80 postos de trabalho.
export function anfitriao(aberto) {
  return {
    id: 'geralt',
    indice: 81,
    humano: true,
    cor: '#ffcc71',
    nome: 'Geralt',
    funcao: 'Anfitrião',
    rotulo: 'Geralt · Anfitrião',
    descricao: 'Amigo da turma e mensageiro do campus.',
    pronome: 'Ele',
    perfil: 'Brincalhão',
    andar: aberto ? 5 : 1,
    x: aberto ? 280 : 200,
    y: aberto ? 156 : 216,
  };
}
// Cabelo em mechas e lentes desenhadas em pixel art com espelhamento lateral.
const ink = '#111126',
  sombra = '#30202b',
  cast = '#503039',
  cast2 = '#70443e',
  brilho = '#aa7154',
  pele = '#f8b377',
  luz = '#ffd196',
  rubor = '#d98061',
  roupa = '#2c334b',
  prega = '#49546c',
  gelo = '#f6fdff',
  neon = '#50f7ef',
  rosa = '#f15699';
export function desenharGeralt(c, x, y, dir, pose, frame, s, vermelho = false) {
  const lado = dir === 'left' || dir === 'right',
    costas = dir === 'up';
  const andando = ['walk', 'run'].includes(pose),
    corre = pose === 'run',
    sentado = ['game', 'sit', 'type', 'sleep'].includes(pose);
  const triste = pose === 'sulk',
    festivo = ['cheer', 'laugh'].includes(pose),
    f = frame % 2;
  const passo = andando ? [0, 1, 0, -1][frame % 4] : 0,
    dy = sentado ? 2 : triste ? 1 : andando ? -f : festivo ? -f : 0;
  const r = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(x, y, w, h);
  };
  const bloco = (x, y, w, h, k) => {
    r(x + 1, y, w - 2, h, k);
    r(x, y + 1, w, h - 2, k);
  };
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir === 'left' ? -s : s, s);
  r(-8, -1, 16, 2, '#03091a77');
  r(-6, 1, 12, 1, '#03091a55');
  // Tênis de cano alto e pernas com passadas opostas
  for (const a of [-1, 1]) {
    const dx = lado ? passo * a * (corre ? 4 : 3) : a * (sentado ? 4 : 3);
    const u = dx - 2,
      v = (sentado ? -1 : 0) + (a * passo > 0 ? (corre ? -3 : -2) : 0);
    r(u, -8 + dy, 5, 7 + v - dy, ink);
    r(u + 1, -7 + dy, 3, 4 + v - dy, '#39456a');
    r(u + 1, -5 + v, 2, 1, '#657493');
    const k = u + (lado ? 1 : a);
    bloco(k - 1, -4 + v, 7, 5, ink);
    r(k, -3 + v, 5, 2, '#8aa8c1');
    r(k, -2 + v, 4, 1, '#41516a');
    r(k, -1 + v, 5, 1, gelo);
    r(k + 1, -3 + v, 2, 1, a === 1 ? neon : rosa);
  }
  c.translate(corre && lado ? 1 : 0, dy);
  const braco = (a) => {
    const levantar = pose === 'cheer' || (pose === 'raise_hand' && a === 1) || pose === 'stretch';
    const usa = ['game', 'type', 'play', 'read', 'use', 'rps', 'drink'].includes(pose);
    let u = lado ? 2 + -passo * a * (corre ? 6 : 4) : a * 7;
    let v = levantar
      ? -18 - f * 2
      : usa
        ? -12 + f
        : pose === 'talk' && a === 1
          ? -14 + f * 3
          : corre
            ? -13
            : -9 + f;
    if (usa) u = lado ? 8 : a * 4;
    if (levantar) u = lado ? a * 6 + 2 : 9 * a;
    const sx = lado ? 0 : a * 5;
    for (let j = 0; j <= 4; j++) {
      const m = Math.round(sx + ((u - sx) * j) / 4),
        n = Math.round(-14 + ((v + 14) * j) / 4);
      bloco(m - 3, n - 3, 6, 6, ink);
    }
    for (let j = 0; j <= 4; j++) {
      const m = Math.round(sx + ((u - sx) * j) / 4),
        n = Math.round(-14 + ((v + 14) * j) / 4);
      bloco(m - 2, n - 2, 4, 4, prega);
      r(m - 1, n, 3, 2, roupa);
    }
    bloco(u - 2, v - 2, 5, 5, ink);
    r(u - 1, v - 1, 3, 3, rubor);
    r(u - 1, v - 1, 3, 2, luz);
  };
  if (lado) braco(-1);
  const w = lado ? 5 : 7;
  bloco(-w, -19, w * 2, 14, ink);
  bloco(-w + 1, -18, w * 2 - 2, 11, roupa);
  r(-w + 1, -14, 1, 6, prega);
  r(-w + 2, -8, w * 2 - 4, 1, '#5a6077');
  if (!lado) {
    braco(-1);
    braco(1);
  }
  if (!costas && !lado) {
    r(-4, -16, 1, 5, '#b0bad0');
    r(3, -16, 1, 5, '#b0bad0');
    r(-2, -14, 4, 1, '#ffc067');
    r(-2, -13, 1, 3, '#ffc067');
    r(-1, -10, 3, 1, neon);
    r(0, -12, 2, 1, rosa);
    r(1, -11, 1, 1, neon);
  }
  if (costas) {
    bloco(-6, -17, 12, 7, ink);
    bloco(-5, -17, 10, 6, prega);
    r(-3, -11, 6, 1, roupa);
  }
  // Cabeça, orelhas, luz da tela e cachos em camadas
  c.save();
  c.translate(corre && lado ? 1 : 0, triste ? 1 : 0);
  bloco(-9, -30, 18, 13, ink);
  bloco(-8, -30, 16, 14, ink);
  bloco(-9, -26, 19, 8, ink);
  bloco(-8, -25, 17, 6, rubor);
  bloco(-7, -28, 15, 12, sombra);
  bloco(-6, -27, 13, 11, rubor);
  bloco(-6, -26, 13, 10, pele);
  r(-4, -24, 10, 5, luz);
  const mecha = (u, v, l = 0) => {
    bloco(u, v, 6, 6, ink);
    bloco(u + 1, v, 5, 5, sombra);
    r(u + 1, v + 1, 4, 2, cast);
    r(u + 2, v, 3, 1, cast2);
    r(u + 1, v + 1, 2, 1, l ? brilho : cast2);
    r(u + 4, v + 2, 1, 2, cast2);
    r(u + 2, v + 4, 2, 1, ink);
  };
  if (costas) {
    bloco(-9, -30, 18, 13, sombra);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) mecha(-10 + i * 5 + (j % 2), -30 + j * 4, i % 2);
  } else {
    if (lado) {
      bloco(-9, -29, 11, 10, sombra);
      mecha(-9, -26);
      mecha(-6, -25);
    }
    const g = lado ? 4 : 0;
    for (const a of [-1, 1]) {
      if (lado && a < 0) continue;
      const u = lado ? 3 : a < 0 ? -7 : 1;
      r(u + 1, -26, 4, 1, sombra);
      bloco(u, -25, 7, 6, ink);
      r(u + 1, -24, 5, 4, '#7e6670');
      r(u + 1, -24, 5, 3, '#f7dcbb');
      r(u + 2, -24, 3, 3, '#754337');
      r(u + 3 + (lado ? 1 : 0), -24, 2, 3, ink);
      r(u + 3, -24, 1, 1, gelo);
      r(u + 1, -24, 1, 2, '#affbff');
      if (frame % 33 === 30 || pose === 'sleep' || (festivo && f)) {
        r(u + 1, -24, 5, 3, pele);
        r(u + 2, -23, 3, 1, ink);
      }
      r(u + 1, -19, 2, 1, '#ff876c');
    }
    r(lado ? -3 : -1, -24, lado ? 7 : 3, 2, ink);
    if (lado) r(8, -21, 2, 2, pele);
    r(g, -20, 1, 1, rubor);
    if (triste) {
      r(g - 1, -18, 3, 1, sombra);
      r(g - 2, -17, 1, 1, sombra);
      r(g + 2, -17, 1, 1, sombra);
    } else {
      r(g - 2, -18, 5, 1, sombra);
      r(g - 1, -17, 3, 1, sombra);
      r(g - 1, -18, 3, 1, gelo);
      if (festivo || (pose === 'talk' && f)) r(g, -17, 2, 1, rosa);
    }
  }
  for (const [u, v, l] of [
    [-10, -29, 0],
    [-9, -32, 1],
    [-5, -34, 1],
    [0, -34, 0],
    [4, -33, 1],
    [6, -30, 0],
    [-4, -31, 0],
    [1, -32, 1],
    [-7, -30, 1],
  ])
    mecha(u, v, l);
  if (!costas) {
    r(-2, -27, 2, 1, cast2);
    r(0, -28, 1, 2, ink);
  }
  if (vermelho) {
    c.globalAlpha *= 0.45;
    bloco(-9, -30, 18, 14, '#ff182c');
  }
  c.restore();
  // Fones grandes, faixa ciano, luz de retorno magenta
  for (const a of [-1, 1]) {
    if (lado && a === 1) continue;
    const u = lado ? -4 : a * 6;
    bloco(u - 3, -18, 6, 7, ink);
    r(u - 2, -17, 4, 5, prega);
    r(u - 1, -17, 2, 4, '#163148');
    r(u - 1, -16, 2, 2, neon);
    r(u - 1, -13, 2, 1, rosa);
    r(u - 2, -17, 1, 2, gelo);
  }
  if (lado) braco(1);
  if (pose === 'game' || pose === 'read' || pose === 'drink') {
    const u = lado ? 7 : -4;
    bloco(u, -13, 8, 5, ink);
    r(u + 1, -12, 6, 2, pose === 'read' ? '#f8da9d' : prega);
    r(u + 1, -12, 2, 1, neon);
    r(u + 5, -12, 1, 1, rosa);
  }
  c.restore();
}
