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
const { sin, cos, PI, round, floor } = Math;
export function observatorio(p, z, t, relogio, a, item) {
  const { r, l, glow, spot, b, oval, grad, ring, maceta, mold, boton, planeta, orbita, viga, banco, panel } = p;
  const te = relogio('telescopio'),
    or = relogio('planetario'),
    s = relogio('missao'),
    f = relogio('mirante');
  // Céu aberto, meteoros e iluminação de borda.
  z(30, () => {
    for (let j = 0; j < 4; j++) {
      const tempo = (t + 5500 * j) % 21500;
      if (tempo < 3000) {
        const u = tempo / 3000,
          x = 196 + j * 116 - u * 155,
          y = 12 + u * 63;
        for (let k = 0; k < 20; k++) r(x + k * 2, y - k * 0.8, 2, 1, k < 6 ? '#effffcbd' : '#7cebfd66');
        spot(x, y, 5, C);
      }
    }
    for (const x of [48, 128, 380, 505])
      for (let j = 0; j < 9; j++) {
        const xx = x + 20 * sin(j * 7.6 + x),
          yy = 38 + j * 4 + 12 * cos(x + j);
        if (j > 0) l(xx, yy, x + 20 * sin((j - 1) * 7.6 + x), 38 + (j - 1) * 4 + 12 * cos(x + j - 1), '#e5c9fd54');
        spot(xx, yy, j % 2 ? 2 : 4, W);
      }
  });
  z(115, () => {
    // Límbulo luminoso e plataforma dos telescópios.
    for (const x of [116, 444]) {
      const k = x === 116 ? A : V;
      oval(x, 118, 83, 34, K);
      oval(x, 115, 82, 33, '#1c2552');
      ring(x, 115, 81, 32, k, 2);
      ring(x, 115, 76, 28, '#414678');
      glow(x, 106, 90, 58, k, 0.17);
      for (let m = 0; m < 20; m++) {
        const a = (m * PI) / 10;
        r(x + 72 * cos(a), 115 + 25 * sin(a), 3, 2, k + 'ab');
      }
    }
    for (let i = 0; i < 2; i++) {
      const h = i ? 1 : -1,
        x = i ? 187 : 57,
        y = 121,
        m = a('telescopio', i) ? 0.42 + sin(te / 1700) * 0.21 : 0.56;
      for (let j of [-1, 0, 1]) viga(x, y - 16, x + j * 11, y + 10 + ((j + 1) % 2) * 4, 2, '#5a7bad');
      boton(x, y - 16, C);
      const dx = x + h * 26 * cos(m),
        dy = y - 16 - 26 * sin(m);
      viga(x - h * 16, y - 7, dx, dy, 8, '#bfd9ec');
      viga(x - h * 20, y - 5, x - h * 12, y - 9, 5, '#6073ae');
      viga(dx - h * 7, dy + 3, dx, dy, 12, V);
      viga(dx - h * 2, dy + 2, dx, dy, 13, '#728abb');
      viga(dx - h * 1, dy - 5, dx + h * 2, dy + 4, 4, C);
      viga(x - h * 22, y - 4, x - h * 19, y - 5, 4, '#a088e4');
      glow(dx, dy, 20, 20, C, 0.49);
      if (a('telescopio', i)) {
        l(dx, dy, dx + 23 * h * cos(m), dy - 23 * sin(m), '#8adcec99');
        spot(dx, dy, 5, W);
      }
    }
    b(96, 93, 53, 24, K);
    b(98, 95, 49, 20, '#103250');
    for (let j = 0; j < 6; j++) {
      let xx = 103 + 7 * j,
        yy = 106 + sin(j * 3.6) * 6;
      l(xx, yy, xx + 7, 106 + sin((j + 1) * 3.6) * 6, '#65a0c6');
      spot(xx, yy, 3, C);
    }
    r(119, 117, 6, 8, '#537591');
  });
  z(148, () => {
    // Mesa holográfica com órbitas inclinadas e planetas independentes.
    oval(444, 133, 39, 11, K);
    oval(444, 130, 38, 11, '#425582');
    ring(444, 130, 34, 10, C);
    oval(444, 129, 27, 7, '#10224b');
    glow(444, 105, 53, 67, C, 0.33);
    for (let j = -18; j <= 18; j += 4) l(444 + j, 129, 444 + 2 * j, 83, '#62e3ffa1');
    const tm = or / 980 + t / 13700;
    const orbitas = [
      { g: -0.27, r: 29, k: C },
      { g: 0.24, r: 48, k: P },
      { g: -0.15, r: 68, k: Y },
    ];
    for (let { g, r } of orbitas) orbita(444, 91, r, 10, g, '#83bcde96', false);
    function sat(inicio) {
      orbitas.forEach(({ g, r, k }, j) => {
        let f = tm * (1 - j * 0.21) + j * 4.7;
        if (sin(f) < 0 !== inicio) return;
        const x = r * cos(f),
          y = 10 * sin(f);
        planeta(444 + x * cos(g) - y * sin(g), 91 + x * sin(g) + y * cos(g), j + 4, k, '#4a498c');
      });
    }
    sat(true);
    glow(444, 91, 37, 37, '#ffa53a', 0.72);
    oval(444, 91, 16, 16, '#ff9f54');
    oval(444, 90, 14, 14, '#ffdd80');
    oval(442, 88, 10, 10, '#fff2ba');
    spot(439, 88, 8, W);
    for (let { g, r } of orbitas) orbita(444, 91, r, 10, g, '#c7e1ff', true);
    sat(false);
    // Instrumento de navegação.
    oval(280, 141, 26, 6, '#30346e');
    ring(280, 141, 25, 5, '#74e3fc');
    for (let j = 0; j < 5; j++) {
      const x = 280 + 13 * cos(t / 1450 + j * 1.257),
        y = 139 + 4 * sin(t / 1450 + j * 1.257);
      r(x - 1, y - 2, 3, 3, W);
    }
    glow(280, 137, 46, 22, C, 0.21);
  });
  z(248, () => {
    mold(29, 202, 174, 57, A, '#121634');
    panel('ORBITA', 116, 191, C);
    grad(35, 209, 162, 42, ['#111532', '#29377a', '#805590']);
    for (let j = 0; j < 80; j++)
      r(36 + ((j * 59 + s / (45 + (j % 5) * 25)) % 159), 210 + ((j * 31) % 40), 1, 1, '#e8e9ffae');
    for (let j = 0; j < 15; j++) {
      const u = floor(Math.sqrt(j) * 14);
      r(146 - u, 236 + j, 2 * u, 1, j < 2 ? C : j < 5 ? A : '#394791');
    }
    const x = 74 + ((s / 190) % 62),
      y = 221 + 3 * sin(s / 650);
    if (a('missao')) {
      l(x - 11, y, x - 21 - sin(s / 100) * 7, y + 1, Y, 3);
      glow(x - 11, y, 16, 8, P, 0.41);
    }
    b(x - 10, y - 3, 19, 7, W);
    r(x - 5, y - 8, 5, 16, '#8cbcdc');
    r(x - 8, y - 6, 5, 12, '#d06498');
    r(x + 4, y - 2, 4, 3, C);
    for (let i of [38, 167]) {
      b(i, 234, 24, 15, '#0f203e');
      for (let j = 0; j < 3; j++) r(i + 2, 237 + j * 3, 7 + j * 4, 1, C);
    }
    for (let v of [-1, 1]) {
      const x = 116 + 40 * v;
      b(x - 21, 261, 42, 26, K);
      r(x - 16, 263, 32, 13, '#35577a');
    }
    // Mirante com horizonte curvo, vidraça e duas poltronas.
    mold(355, 193, 177, 67, V, '#161734');
    grad(359, 197, 169, 57, ['#101333', '#393575', '#c083bf']);
    glow(442, 238, 94, 38, '#ac63e1', 0.7);
    for (let j = 0; j < 54; j++) r(362 + ((j * 37) % 162), 198 + ((j * 43) % 44), 1, 1, j % 2 ? W : Y);
    for (let j = 0; j < 160; j++) {
      let w = round(6 + 15 * sin((j / 160) * PI));
      r(363 + j, 254 - w, 1, w, '#4568bc');
      r(363 + j, 254 - w, 1, 2, C);
    }
    planeta(478, 211, 9, '#f7d7e9', '#916a9f');
    for (const x of [375, 441, 507]) viga(x, 195, x, 254, 2, '#545480');
    r(358, 248, 169, 4, '#272854');
    r(358, 248, 169, 1, '#ccacf8');
    for (let x of [404, 484]) {
      b(x - 23, 244, 46, 45, K, 8);
      b(x - 20, 246, 40, 37, '#ad6baa', 8);
      b(x - 18, 249, 36, 34, '#6c407a', 6);
      r(x - 12, 249, 24, 2, '#df9fc3');
    }
  });
  z(299, () => {
    banco(116, 295, 158, A);
    for (const x of [76, 156]) {
      mold(x - 17, 276, 34, 17, C);
      for (let j = 0; j < 6; j++) r(x - 12 + j * 4, 282, 2, 4 + sin(s / 200 + j) * 3, j % 2 ? G : C);
    }
    for (const sg of [-1, 1]) {
      const x = 444 + 40 * sg;
      b(x - 24, 277, 48, 16, K, 4);
      b(x - 22, 279, 44, 11, '#764679', 4);
      r(x - 17, 280, 34, 2, '#ee93bd');
      for (const v of [-1, 1]) {
        b(x + 17 * v - 4, 267, 9, 19, K);
        b(x + 17 * v - 3, 268, 7, 16, '#bc79b5');
      }
      if (a('mirante', sg < 0 ? 0 : 1) && (f + (sg > 0 ? 337 : 0)) % 7500 > 5200) {
        for (let j = 0; j < 2; j++) {
          const xx = x + 8 + j * 5,
            y = 227 - 9 * j + 2 * sin(f / 330);
          p.texto('Z', xx, y, W);
        }
      }
    }
    oval(444, 278, 14, 5, K);
    r(442, 271, 4, 12, '#593b61');
    oval(444, 270, 15, 4, '#cf8d86');
    b(439, 261, 8, 9, K, 1);
    r(440, 262, 6, 6, '#fff1b3');
    for (let j = 0; j < 4; j++) r(442 + sin(j + t / 425) * 2, 253 + j * 2, 2, 2, '#f7ccdbbc');
    maceta(363, 291, 1.1);
    maceta(526, 291, 1.05);
  });
  z(300, () => {
    // Astrolábio.
    glow(280, 252, 59, 66, '#7666fd', 0.48);
    for (let f of [0, 1, 2]) {
      const g = (f * PI) / 3 + t / 11000;
      orbita(280, 252, 40, 14, g, Y, false);
    }
    planeta(280, 252, 21, '#57c9ee', '#423676', t / 1200);
    for (let f of [0, 1, 2]) {
      const g = (f * PI) / 3 + t / 11000;
      orbita(280, 252, 40, 14, g, f === 1 ? C : Y, true);
      const u = t / 1900 + f * PI * 0.54;
      const x = 280 + 40 * cos(u) * cos(g) - 14 * sin(u) * sin(g),
        y = 252 + 40 * cos(u) * sin(g) + 14 * sin(u) * cos(g);
      oval(x, y, 3, 3, W);
      glow(x, y, 9, 9, V, 0.7);
    }
    r(277, 281, 6, 13, '#c08b71');
    oval(280, 293, 17, 3, '#fbcda4');
    r(264, 294, 32, 2, '#94648c');
  });
}
