import {
  arte,
  temas,
  escuro as K,
  azul as A,
  branco as W,
  ciano as C,
  amarelo as Y,
  rosa as P,
  lavanda as V,
  verde as G,
} from './paleta.js';
import { estudio } from './estudio.js';
import { laboratorio } from './laboratorio.js';
import { observatorio } from './observatorio.js';
const { sin, cos, round, PI } = Math;
// O desenho do lado de convivência é criado uma vez por piso. As mesas
// adicionais continuam acessíveis na ala leste, depois da passagem iluminada.
export function ambiente(c, p, i) {
  const { r, l, glow, grad, spot, ring, b, panel, oval, viga, planeta, orbita, maceta } = arte(c, p);
  const { k, f, n, piso, base } = temas[i];
  let seed = i * 107;
  const rnd = (m) => {
    seed = (Math.imul(seed, 16807) + 7) >>> 0;
    return Math.floor((seed / 4294967296) * m);
  };
  c.save();
  c.beginPath();
  c.rect(-290, -96, 852, 550);
  c.clip();
  grad(-290, -96, 855, 550, ['#050919', base, '#050917']);
  grad(-290, 22, 850, 303, piso);
  for (let y = 67; y < 325; y += 16)
    for (let x = -282; x < 561; x += 28) {
      r(x, y, 28, 1, '#0b0a2870');
      r(x, y, 1, 16, '#090b2373');
      r(x + 1, y + 1, 26, 1, '#a6c4ff16');
      if (rnd(5) === 2) r(x + 2, y + 3, 2, 1, '#95bada42');
      if (i === 2) for (let a = 0; a < 4; a++) r(x + 2, y + 2 + rnd(13), rnd(20), 1, '#eb8caa0d');
    }
  // Grandes janelas específicas de cada setor.
  if (i === 2) {
    grad(0, -18, 560, 109, ['#141338', '#843b90', '#ff9178']);
    for (let j = 0; j < 95; j++) r(rnd(560), rnd(75), 1, 1, '#ffe7e9');
    oval(340, 55, 25, 25, '#ffd092');
    for (let j = 0; j < 6; j++) r(312, 55 + j * 4, 54, 1 + j / 4, '#e07b8f');
    for (let lay = 0; lay < 3; lay++)
      for (let x = 0; x < 560; x += 9 + rnd(11)) {
        const y = 32 + rnd(33) + lay * 7;
        b(x, y, 16, 88 - y, ['#855389', '#532d62', '#1e214b'][lay], 1);
        for (let j = y + 3; j < 85; j += 4)
          for (let v = x + 2; v < x + 14; v += 3) if (!rnd(4)) r(v, j, 2, 2, [Y, V, C, P][rnd(4)] + '9a');
      }
    for (let x = 6; x < 554; x += 44) {
      r(x, 0, 4, 92, '#271934');
      r(x + 2, 5, 1, 68, '#dd80b644');
      l(x + 20, 14, x, 58, '#ffe5fc1f', 3);
    }
    for (const x of [14, 191, 345, 528]) {
      b(x, 10, 19, 90, '#130f24');
      for (let j = 0; j < 14; j++) b(x + 2, 12 + j * 6, 15, 4, j % 2 ? '#973252' : '#592d52', 1);
      r(x + 1, 19, 1, 58, P);
    }
  } else if (i === 3) {
    grad(0, 0, 560, 96, ['#0a202f', '#17686d', '#26516b']);
    for (let j = 0; j < 112; j++) {
      const x = (j % 28) * 21,
        y = Math.floor(j / 28) * 20;
      for (let m = 0; m < 6; m++) {
        let a = (m * PI) / 3;
        l(x + 11 * cos(a), y + 10 * sin(a), x + 11 * cos(a + PI / 3), y + 10 * sin(a + PI / 3), '#68fddb25');
      }
    }
    for (let x = 20; x < 556; x += 36) {
      b(x, 17, 27, 72, '#0d3048', 5);
      b(x + 3, 20, 21, 64, '#1a5265', 4);
      r(x + 7, 21, 13, 59, '#127474');
      glow(x + 13, 50, 19, 44, C, 0.22);
      r(x + 7, 22, 2, 56, '#baffff5c');
      for (let m = 0; m < 6; m++) {
        const y = 28 + rnd(45);
        r(x + 10 + rnd(7), y, 2, 2, '#96f3ea64');
      }
      r(x + 3, 76, 18, 2, '#375368');
      r(x + 7, 79, 9, 1, G);
    }
    for (let x of [32, 178, 365, 515]) {
      viga(x, 0, x, 46, 7, '#45738b');
      for (let a = 0; a < 3; a++) r(x - 5, 16 + a * 9, 11, 3, '#0f2b48');
    }
  } else {
    grad(0, -80, 561, 232, ['#050921', '#0b1033', '#191d54', '#543773']);
    for (let j = 0; j < 48; j++)
      glow(
        7 + j * 12,
        50 - 30 * sin(j / 7) + rnd(25),
        20 + rnd(50),
        14 + rnd(15),
        j % 2 ? '#324bfb' : '#ce5bf2',
        0.09,
      );
    for (let j = 0; j < 800; j++) r(rnd(560), rnd(134) - 6, 1, 1, [W, A, V, '#b0dfed92', '#fd8da4aa'][rnd(5)]);
    glow(280, 99, 122, 112, '#446bfb', 0.52);
    const x = 280,
      y = 85;
    orbita(x, y, 99, 19, -0.29, '#ffe1c4', false);
    orbita(x, y, 91, 14, -0.29, '#d8a0ff', false);
    planeta(x, y, 50, '#ce80c5', '#54398e', 0.8);
    for (let j = 0; j < 10; j++)
      orbita(x, y, 81 + 2 * j, 13 + j * 0.67, -0.29, ['#ffcfb2', '#ef93ad', '#744698', '#ffcda9'][j % 4], true);
    orbita(x, y, 104, 21, -0.29, '#91c6ff', true);
    planeta(445, 48, 16, '#76bbeb', '#383375', 1);
    planeta(82, 32, 7, '#ffd69c', '#b95391', 0.4);
    for (const x of [4, 150, 411, 554]) viga(x + (x < 230 ? 34 : -34), -8, x, 107, 5, '#263462');
    for (let j = 0; j < 3; j++) l(40 + j * 10, 10, 4 + j * 10, 93, '#e2f0ff12', 3);
  }
  r(-290, -96, 852, 96, '#0b1022');
  for (const yy of [0, 322]) {
    r(-290, yy, 861, 14, K);
    r(-290, yy + 2, 861, 2, '#365070');
    for (let x = 0; x < 561; x += 56) {
      b(x + 3, yy + 3, 50, 9, '#263454', 2);
      r(x + 5, yy + 4, 46, 1, '#59749a');
      r(x + 13, yy + 8, 30, 2, k);
      glow(x + 28, yy + 8, 29, 7, k, 0.35);
    }
  }
  panel('GERALT', 280, 5, f, 2);
  for (let x of [4, 548]) {
    r(x - 4, 0, 16, 330, K);
    for (let y = 9; y < 321; y += 36) {
      b(x - 2, y, 12, 35, '#34456a');
      r(x, y + 2, 8, 30, '#171936');
      r(x + 2, y + 4, 3, 18, k);
      r(x + 2, y + 24, 3, 4, f);
      glow(x + 2, y + 10, 9, 16, k, 0.38);
    }
  }
  // Plafonds de scène et surfaces d'appui.
  function ilot(x, y, w, h, k, teinte) {
    b(x - 1, y + 3, w + 2, h + 1, '#060b1e99', 10);
    b(x, y, w, h, K, 10);
    b(x + 1, y + 1, w - 2, h - 2, n, 9);
    b(x + 3, y + 3, w - 6, h - 6, teinte, 8);
    for (let j = 10; j < h - 6; j += 4) r(x + 7, y + j, w - 14, 1, '#0a0c231e');
    for (let u of [x + 15, x + w - 39]) {
      r(u, y + 3, 24, 1, k + '88');
      r(u, y + h - 4, 24, 1, k + 'd0');
      r(u + 9, y + h - 5, 6, 1, k);
    }
    r(x + 3, y + 21, 1, h - 42, k + '60');
    r(x + w - 4, y + 21, 1, h - 42, k + '60');
  }
  const cor = [
    null,
    null,
    ['#703550', '#462856', '#452542', '#522f59'],
    ['#173f53', '#154c59', '#273e65', '#1c535d'],
    ['#263360', '#292760', '#202e56', '#462858'],
  ][i];
  for (let j = 0; j < 4; j++) {
    const x = j % 2 === 0 ? 20 : 348,
      y = j < 2 ? 75 : 218;
    ilot(x, y, 192, j < 2 ? 89 : 91, j % 2 === 0 ? k : f, cor[j]);
    glow(x + 93, y + 43, 114, 80, j % 2 ? k : f, 0.1);
  }
  for (let x of [42, 371]) {
    for (let v of [176, 208]) {
      r(x, v, 148, 1, k + '48');
      r(x, v, 23, 1, k + '99');
      r(x + 125, v, 23, 1, k + '99');
      for (let j = 0; j < 4; j++) r(x + 66 + j * 5, v - 1, 2, 3, '#8693bb');
    }
  }
  for (let x of [221, 312])
    for (let j = 0; j < 4; j++) {
      l(x + j * 6, 189, x + 3 + j * 6, 192, k + '94');
      l(x + j * 6, 195, x + 3 + j * 6, 192, k + '94');
    }
  glow(280, 191, 60, 22, k, 0.18);
  for (let y of [147, 299]) {
    oval(280, y + 1, 46, 12, K);
    oval(280, y - 1, 45, 11, n);
    oval(280, y - 3, 43, 10, base);
    ring(280, y - 4, 40, 8, k + '99');
    ring(280, y - 5, 32, 6, f + '65');
    glow(280, y - 16, 60, 32, k, 0.25);
  }
  for (let x of [29, 532]) maceta(x, 165, 0.88);
  c.restore();
  // Le passage est dessiné par-dessus le raccord des deux moitiés.
  grad(543, 166, 42, 53, [K, '#203458', base, K]);
  for (let j = 0; j < 8; j++) r(544 + 5 * j, 172, 2, 40, '#8df5ff26');
  for (let y of [167, 211]) {
    r(540, y, 46, 5, K);
    r(544, y + 1, 38, 1, k);
    glow(562, y, 22, 5, k, 0.4);
  }
}
export function atividadesDoAndar(c, p, s, i, atores, item) {
  const art = arte(c, p),
    { r, l, glow, spot } = art;
  const t = s.reduzido ? 0 : s.tempo;
  const { k, f } = temas[i];
  const itens = [],
    z = (y, draw) => itens.push({ y, draw });
  const presente = (id, n) =>
    s.lazer.some((a) => a.area === id && a.fase === 'lazer' && (n === undefined || a.lugar === n));
  const relogio = (id) => s.jogos[id] || 0;
  z(1, () => {
    for (let j = 0; j < 3; j++) {
      const x = 548 + j * 6;
      l(x, 189, x + 3, 192, j === Math.floor(t / 310) % 3 ? W : k + '77');
      l(x, 195, x + 3, 192, j === Math.floor(t / 310) % 3 ? W : k + '77');
    }
    for (let j = 0; j < 30; j++) {
      const x = ((73 * j + 45) % 530) + 15,
        y = 17 + ((j * 17) % 59);
      if (sin(t / 750 + j * 5) > 0.72) spot(x, y, 3, j % 2 ? f : k);
    }
  });
  [null, null, estudio, laboratorio, observatorio][i](art, z, t, relogio, presente, item, atores);
  return itens;
}
