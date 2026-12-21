import {
  escuro as K,
  azul as A,
  branco as W,
  ciano as C,
  amarelo as Y,
  rosa as P,
  lavanda as V,
  verde as G,
} from './paleta.js';
const { round, sin, cos, PI, floor } = Math;
// Cada instrumento, tela ou microfone consulta os ocupantes da própria posição.
export function estudio(p, z, t, relogio, a, item) {
  const { r, l, glow, b, ring, grad, spot, oval, texto, mold, panel, viga, banco, boton, maceta } = p;
  const cores = [P, Y, C, V],
    som = relogio('banda'),
    voz = relogio('karaoke'),
    filme = relogio('cinema'),
    ep = relogio('podcast');
  function somCaixa(x, y, h = 47) {
    mold(x - 10, y - h, 20, h, '#a58bbf', '#1c1732');
    for (let d of [14, h - 14]) {
      oval(x, y - h + d, 7, 7, K);
      ring(x, y - h + d, 6, 6, '#9766a2');
      oval(x, y - h + d, 3, 3, '#414067');
      r(x - 1, y - h + d - 1, 2, 2, P);
    }
  }
  function luz(x, y, w, h, k, op) {
    for (let u = 0; u < h; u++) r(x + (u * w) / h - u * 0.23, y + u, 6 + 0.46 * u, 1, k + op);
    glow(x + w, y + h, 32, 12, k, 0.39);
  }
  function onda(x, y, q, s, k) {
    for (let j = 0; j < q; j++) {
      const h = round(2 + Math.abs(11 * sin(j * 0.6 + s / 430) * cos(j * 0.23 + s / 290)));
      r(x + j * 5, y - h, 3, 2 * h, k + 'a5');
      r(x + j * 5, y - h, 3, 1, W);
    }
  }
  function notas(x, y, tempo, k) {
    for (let j = 0; j < 3; j++) {
      const f = (tempo / 1500 + j / 3) % 1,
        u = x + sin(j + f * 4) * 9,
        v = y - 30 * f;
      if (f > 0.9) continue;
      oval(u, v, 2, 1, k);
      r(u + 1, v - 7, 1, 7, k);
      r(u + 2, v - 7, 3, 2, k);
    }
  }
  function mic(x, y, sg, baixo = false) {
    const h = baixo ? 14 : 28,
      dx = sg * 8;
    if (!baixo) oval(x, y, 6, 2, K);
    viga(x, y - h + 5, x, y, 2, '#8b8aa6');
    viga(x, y - h + 5, x + dx, y - h, 2, '#909ab6');
    b(x + dx - 3, y - h - 4, 7, 10, K, 2);
    r(x + dx - 2, y - h - 3, 5, 6, '#bac4e1');
    r(x + dx - 2, y - h - 2, 5, 2, '#677994');
    r(x + dx - 2, y - h + 1, 5, 1, P);
  }
  // Ensaio e cabine de karaokê.
  z(95, () => {
    for (const [x, ativo, h, k] of [
      [116, a('banda'), som, P],
      [444, a('karaoke'), voz, V],
    ]) {
      mold(x - 79, 39, 158, 54, k, '#201838');
      for (let u = -73; u < 78; u += 8) {
        r(x + u, 42, 3, 44, '#452654');
        r(x + u + 1, 44, 1, 41, '#875279');
      }
      for (let s of [-1, 1]) {
        somCaixa(x + 76 * s, 111);
        b(x + s * 60 - 6, 34, 14, 9, K);
        r(x + s * 60 - 4, 40, 10, 2, k);
        luz(x + s * 60 - 2, 42, -s * (25 + 13 * sin(t / 1100)), 98, k, ativo ? '1e' : '0b');
      }
      r(x - 65, 96, 130, 2, k);
      r(x - 57, 100, 114, 1, '#ffddcb');
      for (let q = 0; q < 12; q++) {
        const u = x - 56 + q * 10,
          H = ativo ? 6 + (1 + sin(h / 181 + q * 3)) * 10 : 5 + 5 * sin(t / 900 + q);
        for (let j = 0; j < H; j += 4) r(u, 84 - j, 7, 3, j < 10 ? k : j < 20 ? Y : C);
      }
    }
    panel('BANDA', 116, 32, Y, 2);
    panel('KARAOKE', 444, 32, C, 2);
    mold(397, 55, 94, 32, V);
    for (let j = 0; j < 2; j++)
      for (let k = 0; k < 7; k++) r(406 + k * 11, 63 + j * 7, 9, 3, k < (voz / 410 + j * 3) % 8 ? P : W);
    r(405, 78, 77, 2, '#5e446d');
    r(405, 78, 77 * ((voz % 5550) / 5550), 2, C);
    for (let x of [72, 156, 404, 484]) {
      oval(x, 140, 28, 8, K);
      oval(x, 138, 28, 7, '#c9527c');
      oval(x, 137, 27, 6, '#452342');
      ring(x, 137, 25, 5, '#ffbb95');
    }
  });
  z(149, () => {
    const dx = a('banda', 0) ? round(2 * sin(som / 113)) : 0;
    const x = 72,
      y = a('banda', 0) ? 125 + dx : 127;
    if (!a('banda', 0)) viga(x, 111, x, 138, 2, '#8875a6');
    viga(x + 4, y - 2, x + 25, y - 15, 4, '#d48664');
    viga(x + 24, y - 14, x + 30, y - 18, 5, Y);
    for (const u of [-3, 5]) {
      oval(x + u, y, 8, 8, K);
      oval(x + u, y - 1, 7, 6, '#eb4267');
    }
    oval(x + 6, y - 2, 6, 4, '#ffdf9a');
    r(x - 6, y - 4, 3, 8, K);
    l(x - 3, y, x + 26, y - 16, W);
    for (let i = 0; i < 3; i++) r(x + 19 + i * 3, y - 14 - i * 2, 2, 2, Y);
    if (a('banda', 0)) {
      notas(47, 110, som, C);
      viga(62, 118, 69, 124 + 4 * sin(som / 90), 3, Y);
    }
    for (let sg of [-1, 1]) {
      const x = 156 + sg * 23,
        y = 127 + (sg > 0 ? 1 : 0);
      viga(x, 114, x, 141, 1, '#cec1dc');
      oval(x, 114, 10, 2, '#cf853d');
      r(x - 8, 113, 16, 1, Y);
      r(x - 1, 111, 3, 2, W);
      b(x - sg * 10 - 6, y, 13, 11, K, 2);
      b(x - sg * 10 - 5, y + 1, 11, 7, '#bd457a', 2);
      r(x - sg * 10 - 5, y + 1, 11, 2, W);
      if (a('banda', 1)) l(156 + sg * 8, 124, 156 + sg * 18, 118 + sin(som / 99 + sg) * 8, Y, 2);
    }
    oval(156, 136, 11, 10, K);
    oval(156, 135, 10, 9, '#7fa4d7');
    oval(156, 135, 8, 8, '#332456');
    r(151, 135, 10, 1, P);
    r(155, 131, 2, 9, P);
    if (a('banda', 1)) notas(175, 105, som, Y);
    for (let i = 0; i < 2; i++) {
      const x = 404 + i * 80,
        sg = i ? -1 : 1;
      mic(x + sg * 13, 143, -sg);
      if (a('karaoke', i)) {
        notas(x - sg * 15, 110, voz + i * 650, i ? P : C);
        glow(x, 121, 29, 43, i ? C : P, 0.14);
      }
    }
    b(25, 150, 182, 8, K);
    b(353, 150, 182, 8, K);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 18; j++) r(31 + i * 328 + j * 10, 152, 7, 3, cores[(floor(t / 400) + j) % 4]);
  });
  z(148, () => {
    // Disco de vinil motorizado e braços cromados.
    glow(280, 101, 73, 83, P, 0.41);
    oval(280, 95, 45, 45, K);
    ring(280, 95, 44, 44, P);
    for (let j = 0; j < 10; j++) ring(280, 95, 17 + j * 2.5, 17 + j * 2.5, j % 2 ? '#393554' : '#1f2547');
    for (let a = 0; a < 2; a++)
      for (let h = 17; h < 43; h++)
        for (let j = 0; j < 7; j++) {
          const v = t / 1380 + a * PI + j / 36;
          r(280 + h * cos(v), 95 + h * sin(v), 2, 2, '#c4c4ff2b');
        }
    oval(280, 95, 17, 17, '#cd457e');
    oval(280, 95, 14, 14, P);
    oval(280, 95, 5, 5, K);
    oval(280 + 10 * sin(t / 1380), 95 + 10 * cos(t / 1380), 2, 2, Y);
    viga(316, 70, 318, 100, 3, '#bec8ea');
    viga(318, 100, 306, 113, 3, '#bec8ea');
    boton(316, 71, V);
    b(300, 110, 10, 8, Y, 2);
    panel('ESTUDIO', 280, 137, P);
  });
  z(242, () => {
    // Filme original em quatro planos com paralaxe.
    mold(39, 189, 154, 61, Y, K);
    grad(43, 194, 146, 50, ['#1e2162', '#b64181', '#ffba71']);
    const s = filme;
    oval(143, 221, 15, 15, Y);
    for (let j = 0; j < 7; j++) r(127, 222 + j * 3, 33, 1, '#f4907c');
    for (let i = 0; i < 146; i++)
      for (let j = 0; j < 3; j++) {
        const x = i + s / (172 - j * 43),
          h = round(5 + (3 - j) * 4 + sin(x * 0.073) * 6 + sin(0.18 * x) * 3);
        r(43 + i, 244 - h + 2 * j, 1, h - 2 * j, ['#723d72', '#383665', '#162045'][j]);
      }
    const xx = 76 + ((s / 135) % 74),
      yy = 210 + sin(s / 840) * 4;
    l(xx - 11, yy, xx - 26, yy + 1, Y, 2);
    b(xx - 11, yy - 3, 21, 7, W);
    r(xx - 6, yy - 6, 7, 5, C);
    r(xx - 4, yy - 4, 6, 4, '#305d96');
    r(xx - 10, yy + 2, 11, 3, P);
    r(44, 241, 144, 3, '#202443');
    r(45, 241, 142 * ((s % 22000) / 22000), 1, P);
    for (let sg of [-1, 1]) {
      r(112 + sg * 72, 193, 7, 54, '#972d56');
      r(114 + sg * 72, 194, 2, 48, P);
    }
    glow(116, 243, 94, 36, Y, 0.2);
    for (const x of [88, 144]) {
      b(x - 24, 264, 48, 26, K, 6);
      b(x - 22, 265, 44, 21, '#8a3458', 6);
    }
    // Estação de rádio.
    mold(365, 207, 157, 36, '#d47da4', '#261939');
    onda(380, 226, 26, ep, C);
    panel('NO AR', 444, 190, a('podcast') ? P : '#ae95ab', 2);
    for (let x of [388, 500]) {
      b(x - 12, 255, 24, 23, '#0f132b');
      b(x - 10, 256, 20, 20, '#834151');
    }
  });
  z(292, () => {
    for (let x of [88, 144]) {
      b(x - 26, 278, 52, 19, K, 5);
      b(x - 24, 279, 48, 15, '#82294e', 4);
      r(x - 20, 280, 40, 3, '#f16986');
      r(x - 18, 287, 36, 4, '#672246');
    }
    b(106, 270, 16, 16, '#ffe2bf');
    for (let j = 0; j < 3; j++) r(108 + j * 5, 272, 3, 13, P);
    for (let j = 0; j < 7; j++) oval(108 + 2 * j, 269 + (j % 3), 2, 2, j % 2 ? Y : W);
    banco(444, 273, 73, Y);
    mic(418, 268, -1, true);
    mic(470, 268, 1, true);
    mold(430, 253, 28, 19, C);
    for (let j = 0; j < 5; j++) r(436 + 4 * j, 260, 2, 5 + round(3 * sin(ep / 143 + j)), cores[j % 4]);
    for (let j = 0; j < 2; j++)
      if (a('podcast', j)) {
        const x = 388 + j * 112;
        glow(x, 245, 18, 21, P, 0.23);
        b(x + (j ? 6 : -12), 245, 7, 11, K);
        r(x + (j ? 8 : -10), 247, 3, 6, P);
      }
  });
  z(300, () => {
    for (let q of [-1, 1]) somCaixa(280 + q * 34, 280, 64);
    mold(253, 226, 54, 57, P, '#281a39');
    onda(260, 243, 9, som + voz, Y);
    for (let j = 0; j < 12; j++) {
      r(257 + j * 4, 265, 3, 11, W);
      if (![2, 6, 9].includes(j)) r(259 + j * 4, 265, 2, 6, K);
    }
    for (let j = 0; j < 8; j++) r(258 + j * 6, 258, 4, 3, cores[(j + floor(t / 441)) % 4]);
    panel('MIX', 280, 204, C);
    if (a('banda') || a('karaoke')) notas(280, 206, t, Y);
  });
}
