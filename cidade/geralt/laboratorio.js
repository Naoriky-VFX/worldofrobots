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
const { sin, cos, PI, floor, round } = Math;
export function laboratorio(p, z, t, relogio, a, item) {
  const { r, l, b, grad, glow, spot, ring, oval, mold, panel, viga, banco, maceta, boton } = p;
  const cores = [P, C, G, V, Y],
    q = relogio('quimica'),
    op = relogio('montagem'),
    fab = relogio('invencao'),
    d = relogio('drone');
  function frasco(x, y, k, m, larg = 9) {
    b(x - 4, y - 26, 9, 15, K, 2);
    r(x - 2, y - 24, 5, 10, '#75a9bc');
    b(x - 5, y - 27, 11, 4, '#b2deed', 1);
    b(x - larg, y - 16, larg * 2 + 1, 17, K, 5);
    b(x - larg + 1, y - 15, larg * 2 - 1, 14, '#518699', 4);
    b(x - larg + 2, y - 11, larg * 2 - 3, 10, k, 3);
    r(x - larg + 3, y - 11, larg * 2 - 6, 2, '#ffffff9e');
    r(x - larg + 3, y - 6, larg * 2 - 6, 4, '#040f2d30');
    r(x - larg + 2, y - 12, 2, 6, W);
    r(x - 2, y - 23, 1, 7, W);
    glow(x, y - 8, 24, 20, k, 0.33);
    for (let j = 0; j < 3; j++) r(x + floor(3 * sin(j * 3 + m / 680)), y - 4 - ((m / 165 + j * 4) % 8), 1, 2, W);
  }
  function engrenagem(x, y, h, k, v) {
    for (let i = 0; i < 8; i++) {
      const f = (i * PI) / 4 + v;
      r(x + h * cos(f) - 2, y + h * sin(f) - 2, 5, 5, k);
    }
    oval(x, y, h, h, k);
    oval(x, y, h - 4, h - 4, K);
    r(x - 2, y - 2, 5, 5, k);
  }
  function braco(x, y, u, v, dir, k) {
    const a = x + dir * 8,
      b1 = y - 24 + sin(u * 0.3) * 3;
    viga(x, y, a, b1, 9, '#53668c');
    viga(a, b1, u, v - 8, 7, k);
    boton(x, y, Y);
    boton(a, b1, C);
    viga(u, v - 7, u, v, 3, '#badbee');
    for (let s of [-1, 1]) {
      l(u, v, u + s * 4, v + 5, K, 2);
      l(u + s * 4, v + 5, u + s * 2, v + 8, '#9aacc4', 2);
    }
  }
  // Prateleiras, frascos e programa de cores.
  z(98, () => {
    mold(29, 35, 174, 63, C, '#102839');
    panel('LAB', 116, 25, C, 2);
    for (let u of [40, 166])
      for (let j = 0; j < 3; j++) {
        const x = u + 10 * j,
          k = cores[(j + (u === 40 ? 0 : 2)) % 5];
        b(x, 46, 7, 31, '#4d7187', 2);
        b(x + 1, 56 + j * 4, 5, 20 - j * 4, k, 2);
        r(x + 1, 47, 1, 24, '#e9ffffb5');
        r(x - 1, 45, 9, 2, W);
        r(x + 3, 56 + ((t / 182 + j * 3) % 15), 1, 2, W);
        r(x - 2, 78, 11, 3, '#7895a9');
      }
    molecula(116, 70, q, 29);
    r(37, 88, 160, 3, '#477087');
    r(50, 90, 135, 1, C);
    mold(358, 48, 171, 54, Y, '#182f48');
    panel('ROBOTICA', 444, 37, Y);
    for (let j = 0; j < 2; j++) {
      engrenagem(382 + j * 124, 73, 12, '#51899c', t / 2600);
      engrenagem(400 + j * 90, 64, 7, Y, -t / 1800);
      for (let u = 0; u < 5; u++) r(367 + j * 119 + u * 8, 94, 5, 1, u === floor(t / 470) % 5 ? Y : '#527599');
    }
  });
  function molecula(x, y, m, w) {
    let v = [];
    for (let j = 0; j < 5; j++) {
      const f = m / 1850 + (j * 2 * PI) / 5,
        xx = x + cos(f) * w,
        yy = y + sin(f) * 13;
      l(x, y, xx, yy, '#a4e1ef', 2);
      v.push([xx, yy, cores[j]]);
    }
    v.push([x, y, '#77e6ff']);
    for (const [xx, yy, k] of v.sort((u, v) => u[1] - v[1])) {
      oval(xx, yy, 5, 5, K);
      oval(xx, yy, 4, 4, k);
      r(xx - 2, yy - 2, 2, 2, W);
    }
  }
  z(157, () => {
    banco(116, 146, 161, C);
    for (const [i, x] of [52, 92, 140, 180].entries()) {
      const k = cores[(floor((q + 900) / 5000) + i) % 5];
      frasco(x, 143, k, q, i % 2 === 0 ? 8 : 10);
      if (a('quimica', floor(i / 2)))
        for (let j = 0; j < 5; j++) {
          const h = (q / 46 + j * 9) % 39;
          const xx = x + sin(j + h * 0.32) * 4;
          ring(xx, 113 - h, 1 + (j % 2), 1 + (j % 2), k + 'ce');
        }
    }
    const f = q % 5000;
    viga(116, 138, 116, 112, 2, '#b8d9df');
    r(104, 111, 24, 4, '#445a6c');
    r(107, 114, 19, 1, C);
    if (f > 4160 && a('quimica'))
      for (let h = 0; h < 7; h++) spot(116 + sin(h + q / 289) * 12, 98 + cos(h * 8) * 8, 3, G);
  });
  // Construção do pequeno ajudante. Os braços se aproximam, instalam a cabeça e recuam.
  z(154, () => {
    const f = op % 7000,
      v = Math.min(1, Math.max(0, (f - 1800) / 1900)),
      k = a('montagem') ? Y : A;
    banco(444, 141, 77, k);
    for (let i of [-1, 1]) {
      const dx = 444 + i * 37;
      braco(
        dx,
        99,
        444 + i * (f > 4900 ? 30 : 11 + 3 * sin(op / 360)),
        (f < 2500 ? 106 : f < 4700 ? 78 + v * 18 : 85) + i * 3,
        -i,
        Y,
      );
      r(420 + (i + 1) * 17, 146, 13, 1, Y);
    }
    // Autômato local sem vínculo com o cadastro de IA.
    const h = f > 5500 ? 5 * Math.abs(sin(op / 190)) : 0;
    const y = 134 - h,
      ty = y - 23 - round(20 * (1 - v));
    oval(444, 136, 16, 3, K);
    b(434, y - 15, 21, 15, K);
    b(436, y - 14, 17, 11, '#7e96ab');
    r(440, y - 11, 9, 4, f > 4100 ? G : K);
    for (let s of [-1, 1]) {
      const u = 444 + s * 8;
      b(u - 3, y - 2, 6, 4, '#bddce2');
      viga(u, y - 11, u + s * 6, y - 7 - (s === 1 && f > 5140 ? 11 + sin(op / 117) * 4 : 0), 3, Y);
    }
    b(430, ty - 10, 29, 21, K, 5);
    b(432, ty - 8, 25, 17, '#ffab47', 4);
    b(434, ty - 5, 21, 12, K);
    r(436, ty - 7, 14, 1, W);
    for (let x of [439, 448]) r(x, ty - 2, 3, f > 4580 ? 5 : 1, f > 4580 ? C : '#7f7b78');
    if (f > 4300) {
      glow(444, ty, 25, 23, C, 0.38);
      for (let j = 0; j < 3; j++) spot(430 + sin(t / 400 + j) * 8, ty - 14 + j * 10, 3, Y);
    } else if (f > 1920)
      for (let j = 0; j < 4; j++) l(455, ty, 455 + 7 * sin(j + op / 80), ty - 6 * cos(j * 2), Y);
  });
  z(146, () => {
    // Cápsula de energia em vidro e hélice de luz.
    glow(280, 89, 63, 90, C, 0.44);
    viga(280, 26, 280, 45, 10, '#365f80');
    mold(243, 42, 74, 98, C, '#0c2842');
    grad(249, 50, 62, 79, ['#154b5c', '#0b2137', '#11676b']);
    for (let j = 0; j < 34; j++) {
      const f = j * 0.28 + t / 900,
        y = 53 + j * 2.14,
        u = 16 * sin(f);
      if (j % 3 === 0) l(280 - u, y, 280 + u, y, '#6df6eb99');
      oval(280 - u, y, 2, 2, G);
      oval(280 + u, y, 2, 2, C);
    }
    for (let x of [247, 303]) {
      r(x, 55, 7, 69, '#5696b380');
      r(x + 2, 56, 1, 64, '#e5fff899');
      for (let j = 0; j < 6; j++) r(x, 61 + j * 10, 5, 1, C);
    }
    for (let y of [42, 129]) {
      mold(240, y, 80, 13, G);
      r(253, y + 5, 54, 2, C);
    }
    r(247, 57 + ((t / 52) % 65), 66, 1, '#e3ffff98');
  });
  z(247, () => {
    mold(34, 202, 164, 52, A, '#101b3c');
    panel('MAKER', 116, 194, A);
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 3; i++) r(46 + j * 119, 213 + i * 9, 19 - i * 4, 4, [Y, V, C][i]);
    mold(366, 209, 156, 43, C, '#0b2842');
    panel('VOO', 444, 200, G);
    for (let j = 0; j < 6; j++) l(374 + j * 25, 214, 433 + (j - 3) * 7, 244, '#206170');
    for (let y = 0; y < 5; y++) r(370, 215 + 7 * y, 147, 1, '#39657c');
  });
  z(286, () => {
    const f = fab % 6100,
      v = f / 6100,
      h = f < 4450 ? floor(v * 38) : 28,
      y = 263 - h;
    banco(116, 275, 70, A);
    for (let x of [87, 144]) viga(x, 217, x, 270, 4, '#879fb9');
    viga(86, 215, 144, 215, 5, A);
    const x = 116 + sin(fab / 125) * 16;
    viga(91, y - 13, 141, y - 13, 2, '#3e6993');
    b(x - 5, y - 18, 11, 13, K);
    r(x - 3, y - 16, 7, 9, Y);
    if (f < 4440 && a('invencao')) {
      r(x, y - 6, 1, 9, C);
      spot(x, y, 4, C);
    }
    for (let j = 0; j <= h; j++) {
      const w = round(5 + 10 * sin(j / 8));
      r(116 - w, 267 - j, w * 2, 1, j % 4 ? V : C);
    }
    if (f > 4450) {
      glow(116, 249, 45, 35, V, 0.56);
      spot(115 + 12 * cos(fab / 160), 249 + 9 * sin(fab / 160), 4, W);
    }
    banco(444, 293, 136, G);
    for (let i = 0; i < 2; i++) {
      const xx = 400 + i * 88;
      for (let j = 0; j < 4; j++) r(xx - 7 + 5 * j, 289, 3, 2, cores[j]);
      if (a('drone', i)) b(xx - 7, 273, 15, 5, K, 2);
      ring(xx, 252, 15, 10, i ? C : Y, 2);
      glow(xx, 252, 21, 16, i ? C : Y, 0.22);
    }
  });
  z(310, () => {
    for (const i of [0, 1]) {
      const x = 444 + (i ? 1 : -1) * 54 * cos(d / 873),
        y = 240 + (i ? 1 : -1) * 14 * sin(d / 430);
      const v = a('drone', i),
        px = v ? x : 393 + i * 102,
        py = v ? y : 237;
      oval(px, 251, 10, 2, '#020a1d7a');
      const cor = i ? C : Y;
      for (let j of [-1, 1]) {
        r(px + j * 8, py - 5, 2, 6, '#789ab7');
        r(px + j * 8 - 5, py - 5, v && sin(d / 25) > 0.1 ? 9 : 6, 1, W);
      }
      b(px - 9, py - 1, 20, 5, K);
      b(px - 5, py - 3, 11, 8, cor);
      r(px - 2, py, 5, 3, K);
      r(px, py + 1, 1, 1, W);
      glow(px, py, 19, 14, cor, 0.26);
    }
  });
  z(299, () => {
    for (let j of [-1, 1]) {
      viga(280 + j * 22, 292, 280 + j * 19, 258, 6, '#507396');
      boton(280 + j * 19, 258, V);
    }
    glow(280, 256, 52, 62, '#5084fd', 0.58);
    for (let y = 0; y < 24; y++) {
      const h = round(y < 9 ? y * 1.9 : 1.1 * (24 - y)),
        v = cos(t / 910) * h * 0.5;
      r(280 - h, 229 + y * 2, h * 2 + 1, 2, '#7966fe');
      r(280 - h, 229 + y * 2, h + v, 2, '#68eaff');
      r(280 + v, 229 + y * 2, 2, 2, '#cbfaff');
    }
    for (let i = 0; i < 3; i++) {
      const y = 284 - i * 5;
      oval(280, y, 33, 7, K);
      ring(280, y, 33, 7, i ? A : C);
    }
    for (let j = 0; j < 12; j++) {
      const a = j * 3.6 + t / 960;
      r(280 + 26 * sin(a), 259 + 25 * cos(j + t / 871), 2, 2, j % 2 ? W : C);
    }
  });
}
