// Jardim em pixel art. Os caminhos e portas usam a mesma planta da navegação.
import { alas, largura, altura } from './planta.js';
import { lapis, setSprite } from './cenario.js';
const noite = '#10192a',
  ouro = '#ffd477',
  gelo = '#ecfff8',
  agua = '#61ead2',
  coral = '#ff858f';
export function jardim(imagem, extra) {
  const H = altura(extra),
    W = largura,
    fora = 640;
  const fundo = document.createElement('canvas');
  fundo.width = W + fora * 2;
  fundo.height = H + fora * 2;
  const c = fundo.getContext('2d'),
    { r, block: b, glow, l } = lapis(c);
  c.imageSmoothingEnabled = false;
  c.translate(fora, fora);
  let seed = 1831;
  const rnd = (max) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * max);
  };
  const folha = ['#8dbd66', '#558954', '#437654', '#709e64', '#487d59', '#54804c'];
  const grama = (x, y, w, h) => {
    r(x, y, w, h, '#497c54');
    for (let i = 0; i < (w * h) / 57; i++) {
      const u = x + rnd(w),
        v = y + rnd(h);
      r(u, v, rnd(4) + 2, rnd(3) + 1, folha[rnd(6)]);
      if (i % 12 === 0) {
        r(u + 1, v - 2, 2, 3, '#366945');
        r(u - 1, v - 3, 1, 2, '#9abb73');
      }
      if (i % 55 === 0) {
        r(u, v, 4, 4, '#43744b');
        r(u, v - 1, 3, 2, [ouro, coral, gelo][rnd(3)]);
      }
    }
  };
  function arbol(x, y, pino = false) {
    b(x - 21, y - 7, 50, 13, '#162a3477', 6);
    r(x - 4, y - 23, 9, 24, '#192331');
    r(x - 2, y - 22, 5, 21, '#744835');
    r(x - 1, y - 10, 2, 9, '#bb7152');
    if (pino) {
      for (let j = 0; j < 3; j++)
        for (let n = 0; n <= 9 - j * 2; n++) {
          const v = y - 41 - j * 9 + n * 3,
            u = (n + 1) * 2;
          r(x - u, v, 2 * u, 4, '#143135');
          r(x - u + 2, v, 2 * u - 4, 2, '#1f5147');
          r(x - u + 2, v, u - 1, 3, '#357551');
          if (n % 3 === 0) r(x - u + 2, v, 6, 2, '#639555');
        }
    } else {
      const verdes =
        rnd(5) === 0 ? ['#295444', '#52884b', '#83ac4d', '#d2cc64'] : ['#173f39', '#256047', '#468e51', '#92bd57'];
      for (const [u, v, w] of [
        [0, 0, 22],
        [-11, 0, 14],
        [11, -1, 14],
        [-1, -12, 18],
      ]) {
        b(x + u - w, y + v - 33 - w, w * 2, w * 2, '#153035', 8);
        for (let i = 0; i < 3; i++)
          b(x + u - w + 2, y + v - 32 - w, w * 2 - 3 - i * 3, w * 2 - 4 - i * 4, verdes[i], Math.min(w - 3, 8));
        for (let j = 0; j < 12; j++) r(x + u - w + 5 + rnd(w), y + v - 29 - w + rnd(w), 4, 3, verdes[1 + rnd(3)]);
      }
    }
  }
  function baliza(x, y) {
    b(x - 6, y - 3, 14, 6, '#08172888', 2);
    r(x - 2, y - 23, 5, 24, noite);
    r(x, y - 22, 2, 21, '#556378');
    b(x - 6, y - 33, 13, 13, noite, 2);
    r(x - 4, y - 31, 9, 8, ouro);
    r(x - 2, y - 30, 5, 6, '#fffad0');
    r(x - 7, y - 34, 15, 3, noite);
    glow(x, y - 28, 24, 25, ouro, 0.46);
  }
  function banco(x, y) {
    b(x - 2, y - 2, 54, 10, '#0a213877', 4);
    for (const v of [x + 4, x + 40]) r(v, y - 22, 4, 26, noite);
    for (const v of [-22, -16, -8, -3]) {
      r(x - 2, y + v, 52, 5, '#482e32');
      r(x, y + v, 48, 3, '#ca8056');
      r(x, y + v, 48, 1, '#f4b872');
    }
  }
  function piso(x, y, w, h) {
    r(x - 4, y - 4, w + 8, h + 8, '#233746');
    r(x - 2, y - 2, w + 4, h + 4, '#6f827e');
    for (let j = 0; j < h; j += 14)
      for (let i = 0; i < w; i += 20) {
        r(x + i, y + j, Math.min(20, w - i), Math.min(14, h - j), '#a49983');
        r(
          x + i + 1,
          y + j + 1,
          Math.min(19, w - i - 1),
          Math.min(13, h - j - 1),
          ['#cabea4', '#d1c4a9', '#c8bca6', '#bfb59e'][rnd(4)],
        );
      }
  }
  function arbusto(x, y, w) {
    b(x, y, w, 18, '#17352f', 4);
    b(x + 2, y, w - 4, 13, '#347149', 4);
    b(x + 3, y - 2, w - 8, 9, '#628e47', 3);
    for (let i = 0; i < w / 3; i++) r(x + 4 + rnd(w - 9), y + rnd(10), 4, 2, rnd(7) ? '#92b952' : coral);
  }
  grama(-fora, -fora, W + fora * 2, H + fora * 2);
  const rua = H - 103;
  for (let j = -520; j < H + 620; j += 91)
    for (let i = -550; i < W + 590; i += 89) {
      const x = i + rnd(32),
        y = j + rnd(26);
      if ((y < 66 || y > H + 30 || x < -14 || x > W + 14) && !(y > rua - 20 && y < rua + 142))
        arbol(x, y, rnd(5) < 2);
    }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) arbol(102 + i * 632 + j * 96, 41 + rnd(12), j % 3 === 0);
  for (let j = 0; j < (extra ? 2 : 1); j++) piso(27, 413 + 412 * j, 1938, 42);
  for (const x of [48, 680, 1312, 1944]) piso(x - 19, 126, 38, rua - 114);
  // Alameda, faixa de pedestres e sinalização.
  piso(-fora, rua, W + 2 * fora, 115);
  r(-fora, rua + 19, W + 2 * fora, 80, '#31384a');
  for (let i = 0; i < 4400; i++) r(rnd(W + 2 * fora) - fora, rua + 20 + rnd(75), 3 + rnd(8), 2, '#3a4352');
  for (const y of [rua + 20, rua + 95]) r(-fora, y, W + 2 * fora, 2, '#acb1aa');
  for (let x = -600; x < W + 600; x += 52) r(x, rua + 57, 29, 3, '#e6b975');
  for (const x of [48, 680, 1312, 1944]) {
    for (let i = 0; i < 8; i++) r(x - 25, rua + 26 + i * 9, 50, 5, '#ece7cf');
    baliza(x - 36, rua + 12);
  }
  for (let x = 80; x < W - 80; x += 632) {
    for (let i = 0; i < 5; i++) arbusto(x + 10 + i * 110, rua - 42, 91);
    for (const dx of [10, 540]) baliza(x + dx, rua + 12);
    banco(x + 160, rua - 11);
    banco(x + 355, rua - 11);
  }
  for (const a of alas.slice(0, extra ? 9 : 6)) {
    const { x, y, cor } = a;
    b(x - 5, y, 578, 348, '#0a182882', 8);
    b(x - 5, y - 6, 570, 348, '#0d1a2d', 5);
    r(x - 3, y - 4, 566, 343, '#526c86');
    r(x, y - 3, 560, 339, '#9ab1ba');
    r(x + 2, y - 4, 556, 3, cor);
    r(x, y + 337, 560, 3, '#243f53');
    for (const dx of [-31, 591]) {
      const u = x + dx;
      baliza(u, y + 45);
      baliza(u, y + 308);
      for (let i = 0; i < 3; i++) r(u - 3, y + 79 + i * 19, 5, 7, '#f6ddab');
    }
    if (a.linha < (extra ? 2 : 1))
      for (const dx of [60, 395]) {
        banco(x + dx, y + 388);
        arbusto(x + dx + 62, y + 375, 47);
      }
    if (a.i === 5) plaza(c, x, y, imagen());
  }
  function imagen() {
    return setSprite(c, imagem).item;
  }
  return { fundo, fora };
}
function plaza(c, x, y, item) {
  c.save();
  c.translate(x, y);
  const { r, block: b, glow, ring, l } = lapis(c);
  r(0, 0, 560, 336, '#305450');
  for (let i = 0; i < 560; i += 16)
    for (let j = 0; j < 336; j += 16) {
      r(i + 1, j + 1, 15, 15, ((i + j) / 16) % 2 ? '#4d8463' : '#518764');
    }
  for (const [u, v, w, h] of [
    [0, 141, 560, 81],
    [161, 93, 238, 203],
  ]) {
    b(u, v, w, h, '#193348', 10);
    b(u + 3, v + 3, w - 6, h - 6, '#b58562', 8);
    for (let j = v + 6; j < v + h - 6; j += 8) r(u + 5, j, w - 10, 6, j % 3 ? '#e6b771' : '#d89d64');
  }
  for (const u of [23, 455]) {
    for (const v of [38, 260]) {
      b(u - 4, v - 7, 91, 55, '#203342', 5);
      b(u, v - 5, 83, 47, '#31656a', 4);
      for (let i = 0; i < 5; i++) {
        item(i % 2 ? 'flower' : 'ficus', u + i * 16 + 9, v + 26 + (i % 2) * 9, 1.2);
      }
    }
  }
  for (const u of [135, 422]) {
    item('lamp', u, 123, 1.25);
    glow(u, 81, 42, 36, ouro, 0.5);
    item('lamp', u, 297, 1.25);
    glow(u, 255, 42, 36, ouro, 0.5);
  }
  for (const u of [84, 476]) {
    item('sofa', u, 119, 1.42);
    item('sofa', u, 272, 1.42);
  }
  for (let i = 0; i < 3; i++) {
    b(169 + i * 4, 121 + i * 4, 222 - i * 8, 153 - i * 8, [noite, ouro, '#19344c'][i], 23);
  }
  for (let j = 0; j < 13; j++) r(190, 146 + j * 9, 180, 1, '#224557');
  for (let i = -1; i <= 1; i += 2) {
    const k = i < 0 ? agua : coral;
    b(280 + i * 49 - 37, 165, 74, 70, k, 9);
    b(280 + i * 49 - 35, 167, 70, 66, i < 0 ? '#215363' : '#59334b', 8);
    ring(280 + 40 * i, 208, 24, 7, k);
    for (let j = 0; j < 8; j++) r(280 + i * 83, 170 + 8 * j, 2, 4, k);
  }
  b(255, 187, 50, 25, noite, 7);
  c.textAlign = 'center';
  c.font = 'bold 16px monospace';
  c.fillStyle = gelo;
  c.fillText('VS', 280, 205);
  for (let u of [173, 382]) {
    r(u, 31, 6, 87, noite);
    r(u + 2, 36, 2, 75, '#808fa2');
  }
  b(152, 20, 256, 72, noite, 8);
  b(156, 24, 248, 64, ouro, 7);
  b(159, 27, 242, 58, '#19263e', 5);
  for (let i = 0; i < 3; i++) icone(c, 213 + i * 67, 56, i, 1.7);
  for (let j = 0; j < 15; j++) {
    r(166 + j * 16, 30, 5, 3, j % 2 ? coral : agua);
    r(166 + j * 16, 78, 5, 3, j % 2 ? agua : coral);
  }
  for (let i = 0; i < 2; i++) {
    item('arcade', 137 + i * 286, 90, 1.5);
    item('armchair', 194 + i * 173, 310, 1.12);
  }
  for (let j = 0; j < 9; j++) {
    const u = 100 + 45 * j,
      v = 7 + Math.round(10 * Math.sin((j * Math.PI) / 8));
    l(u, v, u + 45, v + (j < 4 ? 3 : -3), noite, 2);
    r(u, v, 3, 7, noite);
    r(u - 1, v + 6, 6, 5, [coral, ouro, agua][j % 3]);
    glow(u, v + 6, 12, 12, ouro, 0.45);
  }
  c.restore();
}
export function batentes(c, a) {
  const { r } = lapis(c),
    y = a.y + 192;
  for (const dx of [-1, 1]) {
    const x = a.x + (dx > 0 ? 560 : 0);
    r(x - 14, y - 23, 28, 33, '#2c4450');
    r(x - 13, y - 18, 26, 25, '#a28e75');
    for (let i = -2; i < 3; i++) r(x + i * 5 - 1, y - 17, 4, 23, '#cebb97');
    for (let h of [-25, 8]) {
      r(x - 10, y + h, 20, 5, noite);
      r(x - 8, y + h, 16, 2, a.cor);
    }
  }
}
export function icone(c, x, y, i, e = 1) {
  c.save();
  c.translate(x, y);
  c.scale(e, e);
  const { r, block: b, l } = lapis(c);
  if (i === 0) {
    b(-9, -5, 18, 13, '#0e1730', 3);
    b(-6, -9, 11, 9, noite, 3);
    b(-7, -5, 14, 11, '#94bbd6', 3);
    b(-5, -7, 10, 6, '#e3f6ff', 2);
    r(-5, -2, 6, 3, '#b6e0e8');
    r(2, 0, 4, 4, '#6787a5');
    r(-3, 5, 7, 1, '#496591');
  } else if (i === 1) {
    r(-8, -9, 16, 19, noite);
    r(-6, -8, 12, 16, gelo);
    r(2, -8, 4, 4, '#ffb45c');
    for (let j = 0; j < 3; j++) r(-4, -2 + 3 * j, 8, 1, '#4386b7');
  } else {
    l(-6, -8, 5, 5, gelo, 2);
    l(6, -8, -5, 5, gelo, 2);
    for (const u of [-6, 6]) {
      b(u - 4, 1, 8, 9, coral, 2);
      b(u - 2, 3, 4, 5, noite, 1);
    }
    r(-1, -1, 4, 4, ouro);
  }
  c.restore();
}
export function placas(c, escala, ox, oy, w, h, extra) {
  if (escala > 2) return;
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold ' + Math.max(11, Math.min(15, Math.round(escala * 17))) + 'px system-ui';
  for (const a of alas.slice(0, extra ? 9 : 6)) {
    const x = Math.round((a.x + 280) * escala + ox),
      y = Math.round(a.y * escala + oy + 4);
    if (y < 8 || y > h || x < 0 || x > w) continue;
    const tam = c.measureText(a.nome).width + 24;
    c.fillStyle = '#08152bf5';
    c.beginPath();
    c.roundRect(x - tam / 2, y - 11, tam, 22, 6);
    c.fill();
    c.fillStyle = a.cor;
    c.fillRect(Math.round(x - tam / 2 + 2), y - 5, 3, 10);
    c.fillStyle = gelo;
    c.fillText(a.nome, x + 2, y);
  }
  c.restore();
}
