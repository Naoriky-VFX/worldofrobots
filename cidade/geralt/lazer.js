// Cenografia pixel a pixel. Jogos visuais próprios, sincronizados aos ocupantes.
import { areas } from './equipe.js';
const { floor: fl, round: rd, sin, cos, PI } = Math;
const sombra = '#080f24',
  gelo = '#e5fbff',
  ouro = '#ffd572',
  aqua = '#68ffe6',
  azul = '#599ff7',
  rosa = '#ff5f9a',
  roxo = '#bc91ff';
export function lazer(c, p, estado, atores, equipe) {
  const { r, l, block: B, grad, spot, glow, ring } = p;
  const t = estado.reduzido ? 0 : estado.tempo;
  const itens = [];
  const add = (y, draw) => itens.push({ y, draw });
  const ao = Object.fromEntries(
    areas.map((z) => [z.id, estado.lazer.filter((q) => q.area === z.id && q.fase === 'lazer')]),
  );
  const esta = (k, i) => ao[k].some((q) => q.lugar === i);
  const rel = estado.jogos;
  const disco = (x, y, d, k) => {
    for (let j = -d; j <= d; j++) {
      const h = rd(Math.sqrt(d * d - j * j));
      r(x - h, y + j, h * 2 + 1, 1, k);
    }
  };
  function estrela(x, y, k) {
    r(x - 2, y, 5, 1, k);
    r(x, y - 2, 1, 5, k);
    r(x, y, 1, 1, gelo);
  }
  function tela(x, serie) {
    const k = serie ? 'serie' : 'console',
      ac = ao[k].length > 0;
    const fx = serie ? rosa : azul;
    glow(x, 70, 78, 60, fx, ac ? 0.4 : 0.18);
    B(x - 42, 83, 84, 15, sombra, 3);
    B(x - 40, 84, 80, 10, '#415577', 2);
    r(x - 37, 88, 74, 6, '#1a2542');
    r(x - 33, 90, 25, 3, '#060e21');
    r(x - 30, 90, 14, 1, fx);
    r(x + 9, 90, 24, 1, '#3a5477');
    B(x - 38, 38, 76, 46, sombra, 3);
    r(x - 35, 39, 70, 1, '#7091b7');
    r(x - 36, 41, 72, 39, '#345383');
    r(x - 5, 84, 10, 2, '#0c172e');
    r(x - 2, 82, 4, 1, ac ? aqua : '#e86e78');
    const a = rel[k];
    c.save();
    c.beginPath();
    c.rect(x - 35, 42, 70, 37);
    c.clip();
    if (!serie) {
      grad(x - 35, 42, 70, 17, ['#33206a', '#db4f9d', '#ff994e']);
      disco(x + 10, 53, 7, '#ffce84');
      for (let j = 0; j < 4; j++) r(x + 2, 53 + 2 * j, 16, 1, '#fc735e');
      for (let j = 0; j < 16; j++) {
        let h = 2 + fl(3 + 3 * sin(j * 9));
        r(x - 38 + j * 5, 60 - h, 5, h, '#452665');
        r(x - 36 + j * 5, 61 - h, 1, 2, '#f787dd');
      }
      r(x - 35, 59, 70, 20, '#43235f');
      for (let j = 0; j < 20; j++) {
        const z = j / 20,
          m = x + sin(a / 1400) * (1 - z) * 10,
          v = rd(3 + z * 31);
        r(m - v, j + 59, v * 2 + 1, 1, '#151d42');
        for (let sg of [-1, 1]) {
          r(m + sg * v, 59 + j, 2, 1, fl(Math.sqrt(j + 1) * 3 - a / 115) % 2 ? '#ff6685' : gelo);
          if ((j - a / 22 + 25000) % 7 < 3) r(m + sg * v * 0.31, j + 59, 1 + z, 1, '#c5d7fe');
        }
      }
      for (let i = 0; i < 2; i++) {
        const xx = x + (i ? 7 : -7) + rd(3 * sin(a / 530 + i)),
          y = 69 + rd(3 * sin(a / 710 + i * PI));
        if (ac) r(xx - 3, y + 4, 6, 1, '#14294a');
        B(xx - 5, y - 2, 10, 7, sombra, 1);
        B(xx - 4, y - 3, 8, 7, i ? rosa : aqua, 2);
        r(xx - 2, y - 2, 4, 2, '#283266');
        r(xx - 4, y + 1, 8, 2, i ? '#ac1d53' : '#118aae');
        for (const f of [-4, 2]) r(xx + f, y + 1, 2, 1, gelo);
      }
      for (let j = 0; j < 6; j++) r(x - 33 + j * 3, 44, 2, 2, ac && j < 3 + sin(a / 650) * 3 ? aqua : '#484570');
    } else {
      // As cenas da série espacial trocam entre órbita, horizonte e decolagem.
      const corte = fl(a / 4900) % 3;
      grad(
        x - 35,
        42,
        70,
        37,
        corte === 0
          ? ['#101243', '#402769', '#d8528f']
          : corte === 1
            ? ['#190e40', '#9d5cbd', '#ff945f']
            : ['#112240', '#165895', '#8af5ed'],
      );
      for (let j = 0; j < 36; j++)
        r(x + 34 - ((j * 37 + a / (150 + j * 7)) % 69), 43 + ((j * 19) % 34), 1, 1, j % 3 ? gelo : ouro);
      let m = x + (corte === 0 ? -14 : 15);
      disco(m, 57, 10, corte === 2 ? ouro : '#ffd3b0');
      disco(m + 3, 56, 8, corte === 2 ? '#e87f55' : '#ce688b');
      l(m - 14, 63, m + 15, 52, '#ffdcb0', 2);
      if (corte !== 0)
        for (let j = -35; j < 35; j++) {
          const h = rd(8 + sin(j * 0.3) * 3 + sin(j * 0.11) * 5);
          r(x + j, 79 - h, 1, h, '#272055');
        }
      const xx = x - 28 + (a % 4900) / 87,
        yy = 62 + sin(a / 820) * 5;
      l(xx - 17, yy + 1, xx, yy + 1, '#fea57a');
      r(xx - 10, yy, 10, 3, '#ffce75');
      r(xx - 5, yy - 1, 13, 4, '#77acf2');
      r(xx - 1, yy - 3, 5, 2, gelo);
      r(xx + 4, yy - 1, 6, 2, gelo);
      r(xx - 3, yy, 3, 2, '#3158b5');
      l(xx - 6, yy - 4, xx - 2, yy, rosa, 2);
      spot(xx - 7, yy + 1, 3, ouro);
      r(x - 35, 42, 70, 2, sombra);
      r(x - 35, 77, 70, 2, sombra);
    }
    if (!ac) r(x - 35, 42, 70, 37, '#0b143d7d');
    c.restore();
    for (let j = 0; j < 3; j++) r(x + 24 + j * 3, 82, 2, 1, j ? fx : gelo);
    if (!serie) {
      // Console bicolor sobre base iluminada.
      B(x + 34, 94, 16, 4, sombra, 1);
      B(x + 36, 73, 12, 22, '#132139', 2);
      for (let j = 0; j < 21; j++) {
        r(x + 36 + Math.min(2, fl(j / 3)), 73 + j, 3, 1, gelo);
        r(x + 45 - Math.min(1, fl(j / 5)), 73 + j, 3, 1, '#bfdde9');
      }
      r(x + 41, 77, 1, 17, '#3989ff');
      r(x + 44, 87, 1, 5, '#214171');
      glow(x + 41, 85, 6, 15, '#299dff', 0.45);
    } else {
      B(x + 31, 81, 14, 15, sombra, 2);
      r(x + 33, 82, 10, 13, '#ed5974');
      for (let i = 0; i < 3; i++) r(x + 34 + i * 3, 82, 1, 13, '#fff8e6');
      for (let i = 0; i < 8; i++) disco(x + 32 + i * 1.6, 81 + 2 * sin(i * 4), 2, i % 2 ? '#fff6ca' : '#ffc568');
    }
  }
  function sofa(x, rosaTV, frente) {
    const a = rosaTV ? '#a74068' : '#3957a5',
      b = rosaTV ? '#e57584' : '#6c92e8',
      h = rosaTV ? '#6f2550' : '#2c3772',
      v = rosaTV ? '#ffa199' : '#9cd1ff';
    if (!frente) {
      B(x - 42, 118, 84, 31, sombra, 5);
      B(x - 39, 119, 78, 22, a, 4);
      for (const dx of [-36, 1]) {
        B(x + dx, 117, 35, 17, b, 3);
        r(x + dx + 3, 118, 28, 1, v);
        r(x + dx + 2, 129, 30, 3, a);
      }
      for (const dx of [-43, 35]) {
        B(x + dx, 120, 9, 23, sombra, 3);
        B(x + dx + 1, 121, 7, 19, b, 2);
        r(x + dx + 2, 122, 5, 2, v);
      }
    } else {
      B(x - 40, 124, 80, 25, sombra, 4);
      B(x - 39, 125, 78, 21, h, 3);
      for (let j = 0; j < 3; j++) {
        const u = x - 37 + j * 25;
        B(u, 125, 24, 17, a, 2);
        r(u + 1, 125, 22, 2, b);
        r(u + 3, 125, 17, 1, v);
        r(u + 11, 132, 2, 2, h);
        r(u + 3, 139, 18, 1, h);
      }
      r(x - 33, 145, 66, 1, a);
      r(x - 35, 148, 6, 2, sombra);
      r(x + 29, 148, 6, 2, sombra);
    }
  }
  for (const [x, k] of [
    [82, false],
    [478, true],
  ]) {
    add(97, () => tela(x, k));
    add(116, () => sofa(x, k, false));
    add(144, () => sofa(x, k, true));
  }
  add(145, () => {
    for (const q of ao.console) {
      const b = atores.find((v) => v.n.id === q.id);
      const j = q.lugar ? -1 : 1;
      if (!b || b.dir === 'up' || b.pose === 'cheer') continue;
      const x = b.x + (b.dir === 'down' ? 0 : 10 * j),
        y = 120 + rd(sin(rel.console / 128));
      B(x - 8, y - 3, 16, 8, sombra, 2);
      B(x - 7, y - 2, 14, 6, gelo, 2);
      r(x - 6, y + 2, 3, 3, gelo);
      r(x + 3, y + 2, 3, 3, gelo);
      r(x - 5, y, 3, 1, sombra);
      r(x - 4, y - 1, 1, 3, sombra);
      r(x - 1, y + 1, 3, 2, '#3975d0');
      r(x + 3, y, 2, 2, rosa);
      r(x + 5, y - 1, 1, 1, azul);
    }
  });
  function arcade(x, i) {
    const v = i ? '#4feaff' : '#fb73b6',
      k = i ? '#1b7697' : '#a43677',
      ac = esta('arcade', i),
      a = rel.arcade;
    glow(x, 177, 29, 37, v, ac ? 0.4 : 0.17);
    B(x - 17, 149, 34, 61, sombra, 3);
    B(x - 15, 150, 30, 57, k, 2);
    r(x - 14, 151, 28, 43, '#262049');
    r(x - 12, 162, 24, 23, sombra);
    B(x - 16, 150, 32, 10, '#11142d', 2);
    r(x - 13, 151, 26, 1, v);
    r(x - 14, 159, 28, 1, v);
    const pixels = i
      ? ['00100100100', '00011111000', '00111111100', '01101110110', '11111111111', '10100000101']
      : ['01001010111', '11001010101', '01001010111', '01001010100', '11101110100', '00000000000'];
    pixels.forEach((w, j) => {
      for (let u = 0; u < w.length; u++) if (w[u] === '1') r(x + 2 * u - 11, 153 + j, 2, 1, j === 3 ? gelo : v);
    });
    grad(x - 11, 163, 22, 20, ['#101732', '#3f2466']);
    for (let j = 0; j < 13; j++)
      r(x - 10 + ((j * 5) % 21), 163 + ((j * 7 + fl(a / 120)) % 19), 1, 1, j % 2 ? v : '#7974dd');
    if (i) {
      for (let j = 0; j < 4; j++)
        for (let n = 0; n < 3; n++) r(x - 10 + j * 5, 165 + n * 3, 4, 2, [ouro, rosa, aqua][n]);
      r(x + sin(a / 240) * 6 - 3, 180, 7, 1, gelo);
      disco(x + sin(a / 240) * 6, 176 + sin(a / 146) * 3, 1, ouro);
    } else {
      for (let j = 0; j < 3; j++) {
        r(x - 9 + j * 6, 166 + rd(2 * sin(j * 3 + a / 370)), 4, 3, rosa);
        r(x - 8 + j * 6, 167 + rd(2 * sin(j * 3 + a / 370)), 2, 1, gelo);
      }
      const j = x + rd(6 * sin(a / 348));
      r(j - 3, 179, 7, 2, aqua);
      r(j - 1, 177, 3, 3, gelo);
      r(j, 176 - (fl(a / 63) % 9), 1, 2, ouro);
    }
    for (let q of [-15, 14]) r(x + q, 162, 1, 22, v);
    B(x - 17, 185, 34, 10, sombra, 2);
    r(x - 15, 186, 30, 5, '#55678f');
    r(x - 15, 191, 30, 1, v);
    r(x - 9, 183, 1, 6, sombra);
    disco(x - 9 + (ac ? sin(a / 121) : 0), 183, 2, '#ff416d');
    r(x - 10, 182, 1, 1, gelo);
    for (let j = 0; j < 3; j++) r(x + 1 + j * 4, 187, 3, 2, [v, ouro, aqua][j]);
    r(x - 12, 194, 24, 11, '#1b2447');
    r(x - 4, 196, 8, 7, sombra);
    r(x - 2, 198, 4, 1, ouro);
    r(x - 12, 205, 24, 1, k);
  }
  add(207, () => {
    arcade(44, 0);
    arcade(80, 1);
  });
  function halter(x, y, k) {
    r(x - 9, y - 1, 18, 3, sombra);
    r(x - 7, y - 1, 14, 1, '#d9e9ff');
    for (const f of [-7, 4]) {
      B(x + f - 1, y - 5, 6, 10, sombra, 1);
      r(x + f, y - 4, 4, 7, '#486082');
      r(x + f + 1, y - 4, 1, 7, k);
    }
  }
  add(189, () => {
    const a = rel.treino;
    // Espaldar e pesos.
    B(457, 158, 41, 32, sombra, 3);
    r(459, 161, 37, 26, '#324767');
    r(460, 162, 35, 13, '#1a2e4d');
    for (const q of [464, 474, 484]) {
      r(q, 165, 6, 7, '#3f6894');
      r(q, 165, 6, 1, '#699ec3');
    }
    r(459, 178, 36, 2, '#7c98ae');
    r(459, 187, 36, 2, '#7c98ae');
    for (let i = 0; i < 4; i++) halter(469 + (i % 2) * 17, 174 + fl(i / 2) * 10, [aqua, roxo, rosa, ouro][i]);
    // Esteira de perfil e painel com gráfico.
    B(500, 207, 40, 12, sombra, 4);
    B(501, 208, 38, 8, '#52728c', 3);
    r(503, 208, 34, 5, '#192a44');
    for (let j = 0; j < 6; j++) r(503 + ((j * 6 + fl(a / 48)) % 32), 209, 2, 3, '#58859e');
    r(505, 215, 28, 1, aqua);
    l(506, 207, 502, 183, sombra, 4);
    l(506, 207, 502, 183, '#6088aa', 2);
    l(503, 184, 515, 186, gelo, 2);
    B(499, 174, 12, 11, sombra, 2);
    r(501, 176, 8, 5, '#15566f');
    for (let i = 0; i < 4; i++) r(501 + i * 2, 179, 1, -1 - fl(1 + sin(a / 167 + i)), aqua);
  });
  add(213, () => {
    if (esta('treino', 0)) {
      const a = rel.treino;
      for (let j = 0; j < 2; j++) {
        const x = 476 + (j ? 12 : -12),
          y = 197 + rd(5 * cos(a / 349 + j * PI));
        l(476 + (j ? 8 : -8), 192, x, y, '#a0bed5', 2);
        halter(x, y, ouro);
      }
    }
  });
  function mesa(x, tipo) {
    const w = tipo === 1 ? 32 : 37;
    B(x - w, 289, w * 2, 12, '#090f26ba', 5);
    for (let d of [-1, 1]) {
      const z = x + d * (w - 7);
      r(z - 4, 279, 8, 20, sombra);
      r(z - 3, 281, 6, 16, tipo === 0 ? '#884330' : '#475679');
      r(z - 2, 282, 2, 13, tipo === 0 ? '#ce8351' : '#8a9dc5');
      r(z - 4, 296, 8, 2, '#151933');
    }
    const rim = ['#9e5e36', '#674483', '#2d6cad'][tipo],
      luz = [ouro, '#e8bcff', '#6ee5ff'][tipo];
    B(x - w - 1, 255, 2 * w + 2, 36, sombra, 5);
    B(x - w, 257, 2 * w, 30, rim, 4);
    r(x - w + 2, 281, 2 * w - 4, 5, tipo === 0 ? '#713d30' : '#293456');
    r(x - w + 4, 285, 2 * w - 8, 1, luz);
    B(x - w, 253, 2 * w, 28, sombra, 4);
    B(x - w + 1, 254, 2 * w - 2, 26, rim, 3);
    r(x - w + 4, 254, 2 * w - 8, 1, luz);
    if (tipo === 0) {
      B(x - w + 3, 256, w * 2 - 6, 22, '#0e524b', 3);
      B(x - w + 4, 257, w * 2 - 8, 20, '#118067', 2);
      r(x - 29, 258, 58, 1, '#20a783');
      for (let dx of [-31, 0, 31]) for (let y of [257, 276]) disco(x + dx, y, 2, sombra);
      for (let j = 0; j < 4; j++) r(x - 15 + j * 10, 279, 1, 1, ouro);
      r(x - 7, 282, 14, 2, sombra);
      r(x - 5, 282, 8, 1, ouro);
    } else if (tipo === 1) {
      B(x - 28, 256, 56, 22, '#251731', 4);
      B(x - 26, 257, 52, 19, '#392357', 3);
      ring(x, 267, 14, 7, '#8e668c');
      ring(x, 267, 11, 6, '#67437a');
      for (let q of [-21, 21]) {
        r(x + q - 3, 261, 7, 11, '#131737');
        r(x + q - 2, 262, 5, 8, '#8c67ca');
        r(x + q, 263, 1, 6, ouro);
      }
      for (let q of [-26, 25]) r(x + q, 281, 2, 3, ouro);
    } else {
      r(x - 35, 255, 70, 24, '#c1eaff');
      r(x - 34, 256, 68, 22, '#2574bf');
      r(x - 33, 257, 66, 19, '#298fcd');
      r(x - 34, 267, 68, 1, '#b6eafa');
      r(x - 31, 281, 62, 1, '#5e90c7');
      r(x - 1, 250, 3, 30, sombra);
      r(x, 250, 1, 29, gelo);
      for (let j = 0; j < 9; j++) r(x - 1, 252 + j * 3, 3, 1, '#7c9cc6');
    }
  }
  add(287, () => {
    mesa(108, 0);
    mesa(280, 1);
    mesa(452, 2);
  });
  function bola(x, y, k) {
    if(estado.bolaHD)return estado.bolaHD(c,x,y,2.41,0,0,k);
    disco(x, y + 1, 2, '#051729');
    disco(x, y, 2, k);
    r(x - 1, y - 1, 2, 1, gelo);
  }
  add(289, () => {
    const a = rel.sinuca,
      par = ao.sinuca.length === 2;
    const u = estado.jogada?Math.min(1,estado.jogada.sec/3.6):(a % 3600) / 3600,
      s = estado.jogada?.s??(fl(a / 3600) % 2 ? -1 : 1);
    // A branca encosta na colorida, que cai na caçapa. A próxima jogada parte do outro lado.
    const batida = Math.min(1, Math.max(0, (u - 0.22) / 0.21)),
      rolar = Math.min(1, Math.max(0, (u - 0.43) / 0.35));
    const m = 108 - 18 * s + s * (19 * batida + 17 * rolar),
      n = 268 - 3 * batida + 6 * rolar;
    for (const [x, y, k] of [
      [-21, 273, ouro],
      [14, 261, '#64a0fc'],
      [7, 272, roxo],
      [-9, 261, '#ff921c'],
      [24, 269, '#14293c'],
    ])
      bola(108 + x, y, k);
    bola(m, n, gelo);
    if (rolar < 1 && !estado.jogada?.pocket) bola(108 + s * (5 + 26 * rolar), 265 - 8 * rolar, rosa);
    if (par && u < 0.44) {
      const dx = 108 - s * (21 + Math.max(0, 1 - Math.abs(u - 0.12) / 0.1) * 8 + (u > 0.25 ? 6 : 0));
      l(dx - s * 29, 269, dx, 268, sombra, 3);
      l(dx - s * 29, 269, dx, 268, '#ffc47d', 1);
      l(dx - s * 27, 269, dx - s * 17, 269, '#ad5640', 2);
      r(dx, 268, 1, 2, aqua);
    }
    if (par && rolar === 1 && u < 0.94) spot(108 + s * 31, 257, 5, ouro);
  });
  function carta(x, y, v, k, face) {
    const w = Math.max(1, rd(9 * v));
    B(x - w / 2 - 1, y - 1, w + 2, 15, sombra, 1);
    r(x - w / 2, y, w, 13, '#ffe3a1');
    if (w < 4) return;
    r(x - w / 2 + 1, y + 1, w - 2, 11, face ? '#352252' : '#3e4992');
    if (!face) {
      r(x - 1, y + 3, 2, 6, k);
      return;
    }
    r(x - w / 2 + 1, y + 1, w - 2, 7, k);
    if (w >= 7) {
      l(x - 3, y + 6, x - 1, y + 2, '#45245c');
      l(x - 1, y + 2, x + 2, y + 5, '#45245c');
      r(x, y + 4, 2, 2, gelo);
      r(x - 2, y + 9, 5, 1, '#fff3ca');
      r(x - 2, y + 11, 3, 1, '#fd9d66');
    }
  }
  add(290, () => {
    const v = rel.cartas / 2150,
      q = v % 1,
      s = fl(v) % 2 ? 1 : -1,
      w = ao.cartas.length === 2;
    for (let i of [-1, 1]) {
      const ativo = i === s && w;
      const f = ativo ? Math.min(1, q * 3.5) : 1;
      const k = i === 1 ? '#52ecff' : '#ed6f98';
      carta(280 + i * (9 + 28 * (1 - f)), 260 - 8 * sin(PI * f), Math.abs(cos(PI * f)), k, f > 0.5);
    }
    if (w && q > 0.36 && q < 0.96) {
      const u = (q - 0.36) / 0.6,
        x = 280 + s * 7 * (1 - u * 2),
        y = 265 - 22 * sin(u * PI),
        k = s === 1 ? aqua : rosa;
      glow(x, y, 20, 20, k, 0.65);
      for (let j = 0; j < 7; j++) {
        const m = u * 6 + j * 5;
        r(x + sin(m) * 8, y + cos(m) * 7, 1, 2, j % 2 ? k : ouro);
      }
      for (let j = 0; j < 5; j++) r(x - j, y - 5 + 2 * j, j * 2 + 1, 2, k);
      estrela(x, y + 1, gelo);
    }
  });
  add(291, () => {
    const g=estado.troca,a=rel.tenis/911,s=g?.s||1,f=g?.u||0;
    const par = ao.tenis.length === 2;
    const xx = 452+44*(g?.x||0),yy=268-17*(g?.h||0)+11*(g?.z||0);
    if (par&&g?.scored)return;
    if (par) {
      for (const d of [-1, 1]) {
        const x = 452 + d * 43,
          y = 263 + 4 * sin(a * PI + d);
        l(x + d * 4, y + 8, x, y + 3, '#e19461', 2);
        disco(x, y, 4, sombra);
        disco(x, y, 3, d < 0 ? rosa : '#202d4f');
        r(x - 2, y - 2, 3, 1, d < 0 ? '#ffbcc3' : '#597290');
      }
      r(xx - 2, 269, 4, 1, '#143366');
      r(xx - s * 4, yy, 3, 1, '#fff4a58c');
      if(estado.bolaHD)estado.bolaHD(c,xx,yy,2.26);else{disco(xx, yy, 2, ouro);r(xx - 1, yy - 1, 2, 2, gelo)}
      if (f > 0.76 && f < 0.82) spot(xx, 268, 4, gelo);
    } else {
      disco(471, 266, 2, ouro);
      disco(425, 264, 4, rosa);
      l(425, 266, 428, 271, ouro, 2);
    }
  });
  // Os pontos discretos no piso são os terminais de serviço.
  for (const n of equipe) {
    if (n.mesa || n.andar !== 0) continue;
    const k = n.cor;
    const x = n.x,
      y = n.y;
    const agente = atores.find((a) => a.n.id === n.id);
    const visita = estado.lazer.find((z) => z.id === n.id);
    const ativo = agente?.alerta > 0;
    const espera = visita?.chamado;
    if (ativo || espera) {
      add(y - 1, () => {
        glow(x, y - 5, 27, 22, k, 0.52);
        ring(x, y, 16, 5, k);
        ring(x, y, 13, 4, gelo);
        for (let i = 0; i < 5; i++) {
          const z = (t / 52 + i * 3) % 16;
          r(x - 12 + i * 6, y - z, 1, 2, k);
        }
      });
      if (agente && !visita && Math.abs(agente.x - x) < 1 && Math.abs(agente.y - y) < 1)
        add(y + 1, () => {
          B(x - 12, y - 13, 24, 12, '#0a213aef', 2);
          r(x - 10, y - 12, 20, 1, k);
          r(x - 10, y - 3, 20, 1, k);
          for (let i = 0; i < 6; i++) {
            const h = 2 + rd(1.5 + 1.5 * sin(i + t / 129));
            r(x + i * 3 - 8, y - 5 - h, 2, h, i % 2 ? gelo : k);
          }
        });
    } else if (visita)
      add(y - 2, () => {
        const v = fl((t / 310 + n.indice) % 6);
        for (let i = 0; i < 5; i++) r(x - 7 + i * 3, y - 1, 2, 1, i === v ? k : '#6c8fb3a0');
      });
  }

  return itens;
}

export function balao(c, estado, atores, escala, ox, oy, w, h, nomes) {
  const f = estado.fala;
  if (!f || estado.reduzido || w < 140) return;
  const b = atores.find((a) => a.n.id === f.id);
  if (!b || b.inativo) return;
  const px = b.x * escala + ox,
    py = b.y * escala + oy;
  if (px < 0 || px > w || py < 0 || py - 36 * escala > h) return;
  c.save();
  const tam = Math.min(18, Math.max(w < 520 ? 11 : 12, escala * 6.8));
  c.font = 'bold ' + tam + 'px system-ui, sans-serif';
  const max = Math.min(18 * tam, w - 32);
  const linhas = [''];
  for (const palavra of f.texto.split(' ')) {
    const linha = (linhas.at(-1) + ' ' + palavra).trim();
    if (c.measureText(linha).width <= max) linhas[linhas.length - 1] = linha;
    else linhas.push(palavra);
  }
  const largura = Math.ceil(Math.max(...linhas.map((v) => c.measureText(v).width))) + 24;
  const altura = linhas.length * (tam + 4) + 14;
  const borda = Math.max(7, Math.min(w - largura - 7, px - largura / 2));
  const embaixo =
    (([
      'arcade',
      'ritmo',
      'closet',
      'pista',
      'telescopio',
      'planetario',
      'banda',
      'karaoke',
      'montagem',
      'quimica',
    ].includes(f.area) ||
      (f.area === 'poker' && b.y >= 270)) &&
      py + altura + 20 < h) ||
    py - escala * 42 - altura - 14 < 3;
  const suplemento =
    f.area === 'jokenpo' ||
    f.area === 'chamado' ||
    estado.partidas?.some((g) => g.fase === 'festa' && g.ids.includes(f.id));
  const y = embaixo
    ? py + (suplemento ? 54 : 12)
    : py - escala * (suplemento ? 62 : nomes === 'todos' || b.alerta ? 52 : 39) - 11 - altura;
  const topo = Math.max(4, Math.min(h - altura - 4, y)),
    base = embaixo ? topo : topo + altura;
  const tx = Math.max(borda + 10, Math.min(borda + largura - 10, px));
  c.globalAlpha = Math.max(0, Math.min(1, (estado.tempo - f.inicio + 40) / 170, (f.fim - estado.tempo) / 180));
  c.shadowColor = '#020b20aa';
  c.shadowBlur = 8;
  c.shadowOffsetY = 3;
  c.fillStyle = '#f3faff';
  c.lineWidth = 2;
  c.strokeStyle = '#091127';
  c.beginPath();
  c.roundRect(borda, topo, largura, altura, 8);
  c.fill();
  c.shadowBlur = c.shadowOffsetY = 0;
  c.stroke();
  c.beginPath();
  c.moveTo(tx - 7, base);
  c.lineTo(tx, base + (embaixo ? -9 : 9));
  c.lineTo(tx + 7, base);
  c.fill();
  c.stroke();
  c.fillRect(tx - 6, base - 2, 12, 4);
  c.fillStyle = b.n.cor;
  c.fillRect(borda + 8, topo + 1, Math.min(28, largura - 16), 3);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#11213e';
  linhas.forEach((linha, i) => c.fillText(linha, borda + largura / 2, topo + 8 + (tam + 4) * (i + 0.5)));
  c.restore();
}
