import { desenharGeralt } from './geralt.js';
import { roupa } from './figurinos.js';
// Planta própria em pixels lógicos. Cenário frontal 3/4 com objetos ordenados pelos pés.
import { equipe as padrao, objetosFixos, postos } from './equipe.js';
import { poses, objetos, modelos } from './atlas.js';
export const baseX = 290,
  baseY = 96;
const noite = '#091126',
  fundo = '#101933',
  aqua = '#59f4ea',
  gelo = '#caedff',
  oro = '#ffc780';
const arred = Math.round;
const glifos = {
  G: ['01111', '11000', '11000', '11011', '11001', '11001', '01111'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  R: ['11110', '11001', '11001', '11110', '11100', '11010', '11001'],
  A: ['01110', '11001', '11001', '11111', '11001', '11001', '11001'],
  L: ['11000', '11000', '11000', '11000', '11000', '11000', '11111'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};
export function lapis(c) {
  const r = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(arred(x), arred(y), arred(w), arred(h));
  };
  function l(x, y, b, d, k, t = 1) {
    const n = Math.max(Math.abs(b - x), Math.abs(d - y), 1);
    for (let i = 0; i <= n; i++) r(x + ((b - x) * i) / n, y + ((d - y) * i) / n, t, t, k);
  }
  function glow(x, y, w, h, k, op = 0.4) {
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    c.globalAlpha *= op;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, k);
    g.addColorStop(1, k + '00');
    r(-1, -1, 2, 2, g);
    c.restore();
  }
  function spot(x, y, t, k, p = 1) {
    glow(x, y, t * 1.5, t, k, 0.28);
    r(x - t / 2, y, t, p, k);
    r(x, y - t / 2, p, t, k);
    r(x, y, 1, 1, '#ffffff');
  }
  function grad(x, y, w, h, stops) {
    const g = c.createLinearGradient(x, y, x, y + h);
    stops.forEach((k, i) => g.addColorStop(i / (stops.length - 1), k));
    r(x, y, w, h, g);
  }
  function block(x, y, w, h, k, cut = 3) {
    r(x + cut, y, w - 2 * cut, h, k);
    r(x, y + cut, w, h - cut * 2, k);
    for (let i = 1; i < cut; i++) {
      r(x + cut - i, y + i, w - 2 * (cut - i), 1, k);
      r(x + cut - i, y + h - 1 - i, w - 2 * (cut - i), 1, k);
    }
  }
  function ring(x, y, w, h, k, t = 1) {
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      r(x + w * Math.cos(a), y + h * Math.sin(a), t, t, k);
    }
  }
  return { r, l, glow, spot, grad, block, ring };
}
export function setSprite(c, img) {
  c.imageSmoothingEnabled = false;
  const item = (k, x, y, s = 1) => {
    const [u, v, w, h, ax, ay] = objetos[k];
    c.drawImage(img, u, v, w, h, arred(x - ax * s), arred(y - ay * s), arred(w * s), arred(h * s));
  };
  const robot = (p, x, y, dir, pose, frame, s = 1.25, veste = null) => {
    if (p.humano) {
      desenharGeralt(c, x, y, dir, pose, frame, s, p.raiva);
      roupa(c, p, x, y, dir, pose, frame, s, veste);
      return;
    }
    const [u, n] = poses[pose],
      i = modelos.indexOf(p.modelo),
      d = ['down', 'left', 'right', 'up'].indexOf(dir);
    c.drawImage(
      img,
      24 * (u + (frame % n)),
      34 * (i * 4 + d),
      24,
      34,
      arred(x - 12 * s),
      arred(y - 31 * s),
      arred(24 * s),
      arred(34 * s),
    );
    roupa(c, p, x, y, dir, pose, frame, s, veste);
  };
  return { item, robot };
}
export function fundoFixo(canvas, img, piso = 0, equipe = padrao) {
  const c = canvas.getContext('2d');
  const lado = piso >= 2 ? 560 : 0;
  c.translate(baseX + lado, baseY);
  const { r, l, glow, spot, grad, block, ring } = lapis(c),
    { item } = setSprite(c, img);
  let seed = 4617 + piso * 571;
  function rnd(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed * n) / 4294967296);
  }
  const logo = (x, y, k, s = 1) => {
    for (const ch of 'GERALT') {
      glifos[ch].forEach((row, v) => {
        for (let u = 0; u < row.length; u++) if (row[u] === '1') r(x + u * s, y + v * s, s, s, k);
      });
      x += 6 * s;
    }
  };
  grad(-baseX, -baseY, 1140, 560, ['#050a18', '#121b32', '#111936', '#070c1b']);
  // Panorama noturno com janelas, níveis de profundidade e linhas de luz.
  grad(-baseX, -baseY, 1140, 178, ['#050b24', '#0a1536', '#182d65', '#654997', '#ee829c']);
  glow(333, 51, 117, 74, '#ff7b9b', 0.95);
  for (let i = 0; i < 232; i++)
    r(rnd(1140) - 290, rnd(89) - 35, 1, 1, ['#6281b1', '#5879b5', '#9aace3', gelo][rnd(4)]);
  for (let y = -20; y < 21; y++) {
    const w = Math.floor(Math.sqrt(20 * 20 - y * y));
    if (y < 0 || y % 4 > 0) r(331 - w, 37 + y, w * 2, 1, y < -5 ? '#fff6bf' : y < 3 ? '#ffce9e' : '#ff8d8a');
  }
  for (let layer = 0; layer < 3; layer++) {
    const colors = ['#655495', '#323967', '#151f47'];
    for (let x = -290; x < 850;) {
      const w = 7 + rnd(15),
        h = 10 + rnd(42) - layer * 6;
      const y = Math.max(22, 80 - h + (Math.abs(x - 330) < 32 ? 14 : 0));
      const k = colors[layer];
      r(x, y, w, 82 - y, k);
      if (rnd(3)) {
        r(x + 2, y - 3, w - 4, 5, k);
        r(x + 4, y - 7, 1, 4, k);
        r(x + 4, y - 8, 1, 1, '#ff6879');
      }
      r(x + 1, y + 2, 1, 79 - y, '#91aff92b');
      r(x + w - 2, y + 1, 2, 80 - y, '#0d143633');
      const line = ['#81aaf4', '#fc9d8c', '#ff87b3', '#76fdfc'][rnd(4)];
      if (rnd(4) === 0) r(x + 2, y + 1, 1, Math.floor((81 - y) * 0.65), line);
      for (let a = y + 3; a < 79; a += 3)
        for (let j = 3; j < w - 2; j += 3) if (rnd(4) === 1) r(x + j, a, 1 + rnd(2), 1, rnd(4) ? line : '#ffd3aa');
      x += w + rnd(5);
    }
  }
  for (let i = 0; i < 10; i++) {
    const x = i * 98 - 146;
    l(x, 8, x - 28, 76, '#dae5ff17', 4);
    l(x + 9, 8, x - 19, 76, '#ebfaff12', 1);
  }
  // Piso modular, trilhos e recessos técnicos laterais.
  grad(-290, 80, 1140, 420, ['#203855', '#1b304a', '#172740', '#071124']);
  for (let y = 80; y < 440; y += 16)
    for (let x = -300; x < 870; x += 28) {
      r(x, y, 28, 1, '#0f1c3389');
      r(x, y, 1, 16, '#0e1b3566');
      r(x + 1, y + 1, 27, 1, '#5581ac24');
      r(x + 1, y + 1, 1, 15, '#628aba20');
      if (!rnd(12)) r(x + 2, y + 2, 25, 14, '#77b6ff09');
      if (!rnd(6)) {
        r(x + 2, y + 2, 1, 1, '#7791ae55');
        r(x + 25, y + 13, 1, 1, '#7791ae55');
      }
      if (!rnd(50)) for (let j = 0; j < 5; j++) r(x + 9 + 2 * j, y + 6, 1, 4, '#0e1a32');
    }
  const area = (x, y, w, h, k) => {
    block(x + 1, y + 3, w, h, '#080d20aa', 6);
    block(x, y, w, h, '#3b5773', 6);
    block(x + 1, y + 1, w - 2, h - 2, noite, 5);
    block(x + 3, y + 3, w - 6, h - 6, k, 4);
    r(x + 9, y + 5, w - 18, 1, '#8598c534');
    r(x + 9, y + h - 6, w - 18, 1, '#8598c534');
    for (let j = 7; j < h - 6; j += 3) r(x + 5, y + j, w - 10, 1, '#0f163b35');
  };
  // Tapetes, estações e corredores da sala de convivência.
  if (piso === 0) {
    area(30, 89, 103, 68, '#35316b');
    area(427, 89, 103, 68, '#582d55');
    area(20, 175, 86, 57, '#512a5f');
    area(452, 173, 88, 58, '#244859');
    area(129, 171, 78, 53, '#4d3650');
    area(232, 172, 96, 56, '#5c2948');
    area(353, 171, 78, 53, '#145050');
    area(38, 251, 140, 58, '#14434f');
    area(212, 251, 136, 58, '#452f5b');
    area(382, 251, 140, 58, '#1d4067');
    for (const n of equipe)
      if (!n.mesa) {
        const { x, y, cor } = n;
        block(x - 14, y - 5, 28, 10, '#0c1b3499', 4);
        block(x - 13, y - 4, 26, 7, '#293f5980', 3);
        r(x - 8, y + 3, 16, 1, cor + '77');
        r(x - 8, y - 3, 16, 1, '#5081a582');
      }
    for (const [x, y, w, h, k] of [
      [66, 106, 100, 62, '#3cdffd'],
      [246, 184, 102, 54, '#b96fff'],
      [377, 176, 119, 48, '#23e3c7'],
      [389, 276, 130, 77, '#357ddb'],
      [49, 239, 116, 69, '#ba52ed'],
    ])
      glow(x, y, w, h, k, 0.16);
    // Emblema iluminado no corredor do posto de arbitragem.
    for (const sg of [-1, 1]) {
      l(280 + sg * 12, 121, 280 + sg * 31, 131, '#567ea580');
      l(280 + sg * 12, 157, 280 + sg * 31, 147, '#567ea580');
      r(280 + sg * 31, 131, 1, 17, '#46678f80');
      for (let j = 0; j < 3; j++) r(280 + sg * (32 + j * 4), 138, 2, 3, '#668fc365');
    }
    glow(280, 139, 35, 19, '#42dbe6', 0.12);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 5; i++) if (glifos.G[j][i] === '1') r(269 + 4 * i + j, 131 + j * 2, 4, 2, '#82e9ef5e');
    // Sinalização de piso e dutos.
    for (const [x, y, j, v] of [
      [110, 165, 32, 1],
      [237, 163, 55, 1],
      [302, 175, 25, 1],
      [247, 125, 40, 1],
      [433, 182, 36, 1],
      [138, 238, 35, 1],
      [380, 239, 26, 1],
      [292, 164, 28, 1],
    ]) {
      r(x, y, j, 1, '#6584ab6b');
      r(x, y, 6, 1, '#90a7b7');
      r(x + j - 6, y, 6, 1, '#90a7b7');
    }
    for (const [x, y] of [
      [260, 154],
      [323, 238],
      [97, 239],
      [459, 240],
      [305, 153],
    ])
      for (let j = 0; j < 3; j++) {
        l(x + j * 5, y - 2, x + j * 5 + 2, y, '#75dae398');
        l(x + j * 5 + 2, y, x + j * 5, y + 2, '#75dae398');
      }
  } else {
    const tom = ['', '#7a2366', '#8f395f', '#186863', '#24449e'][piso];
    r(-290, 0, 1140, 322, tom + '44');
    glow(277, 122, 275, 152, piso === 1 ? '#7438c7' : '#3da6ed', 0.28);
    if (piso === 1) {
      area(21, 84, 151, 82, '#402553');
      area(186, 83, 188, 86, '#473357');
      area(376, 85, 162, 76, '#613453');
      area(22, 224, 152, 82, '#253c62');
      area(186, 227, 181, 85, '#482a49');
      area(373, 222, 167, 87, '#214952');
      for (let q of [204, 330]) {
        r(q, 186, 30, 1, '#c590e7');
        r(q + 10, 189, 10, 1, '#916bab');
      }
    } else {
      for (const n of postos.filter((n) => n.andar === piso)) area(n.x - lado - 40, n.y - 16, 80, 47, tom);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) r(33 + i * 66, 151 + j * 56, 32, 1, '#76bee873');
    }
  }
  for (let x = -269; x < 850; x += 97) {
    r(x - 3, 0, 10, 82, '#090f23');
    r(x, 0, 2, 82, '#304366');
    r(x + 3, 0, 1, 82, '#1d3155');
    r(x, 16, 1, 32, '#92dafe');
    r(x + 6, 56, 1, 15, '#e388a6');
  }
  // Teto recortado, contraluz, vigas e luzes de serviço.
  for (let x = -300; x < 820; x += 140) {
    block(x, -28, 142, 43, '#060e22', 9);
    block(x + 4, -33, 134, 45, '#273957', 7);
    r(x + 12, 4, 116, 2, '#435875');
    r(x + 12, 8, 116, 3, '#132341');
    r(x + 30, 10, 80, 3, '#4371a1');
    r(x + 33, 11, 74, 2, '#9bf9ff');
    glow(x + 70, 13, 61, 13, '#66b5fe', 0.45);
    for (let j = 0; j < 4; j++) r(x + 14 + j * 3, 7, 1, 4, '#080d22');
  }
  r(-290, 71, 1140, 13, '#0c1227');
  r(-290, 72, 1140, 3, '#355077');
  r(-290, 78, 1140, 1, '#6393bc');
  for (let x = -290; x < 843; x += 37) {
    r(x, 73, 26, 1, '#a2ddee');
    r(x + 2, 80, 31, 4, '#263b57');
    r(x + 12, 81, 11, 1, '#5382a0');
    r(x, 84, 37, 4, '#131c3491');
  }
  block(208, 4, 110, 25, noite, 5);
  block(209, 5, 108, 22, '#395571', 4);
  block(211, 6, 104, 20, '#121d37', 4);
  glow(262, 16, 58, 16, '#288ed6', 0.42);
  logo(229, 10, '#0e78bf', 2);
  logo(229, 9, '#b1fff4', 2);
  for (const x of [216, 306]) for (let y = 0; y < 3; y++) r(x, 11 + y * 4, 4, 2, y === 1 ? aqua : '#487688');
  // Torres de computação em ambos os flancos. Ficam atrás dos painéis em telas largas.
  for (const x of [-199, -77, 566, 687]) {
    for (let q = 0; q < 4; q++) {
      const y = 98 + q * 61;
      block(x - 5, y - 7, 73, 60, '#0a142d', 3);
      r(x - 3, y - 5, 68, 55, '#334868');
      r(x, y - 2, 63, 51, '#131f39');
      for (let j = 0; j < 6; j++) {
        r(x + 4, y + 1 + j * 8, 55, 7, '#081328');
        r(x + 6, y + 2 + j * 8, 48, 2, '#283f60');
        for (let a = 1; a < 10; a++)
          r(x + 5 + a * 4, y + 5 + j * 8, 2, 1, [aqua, '#5675b2', '#a65fbe', '#42718a'][rnd(4)]);
        r(x + 53, y + 4 + j * 8, 3, 2, q % 2 ? oro : aqua);
      }
    }
  }
  for (let x of [2, 548, -114, 662]) {
    block(x - 4, 0, 20, 326, '#0a1326');
    r(x, 0, 12, 323, '#243656');
    for (let y = 0; y < 308; y += 46) {
      block(x + 1, y + 2, 10, 42, '#425775', 2);
      r(x + 3, y + 2, 6, 40, '#172947');
      r(x + 4, y + 5, 2, 27, '#65d8fc');
      r(x + 6, y + 5, 1, 27, '#b4feff');
      glow(x + 4, y + 12, 12, 32, '#209ceb', 0.28);
      for (let q = 0; q < 3; q++) r(x + 4, y + 33 + q * 3, 4, 1, '#48729a');
    }
  }
  for (let x = -290; x < 850; x += 64) {
    block(x, 322, 65, 19, '#081227');
    block(x + 2, 322, 60, 7, '#344b68', 2);
    r(x + 5, 323, 54, 1, '#7d9fbc');
    r(x + 9, 327, 46, 2, '#0c1832');
    r(x + 16, 328, 32, 1, aqua);
    r(x + 3, 332, 56, 6, '#1c2a41');
    for (let j = 0; j < 7; j++) r(x + 21 + j * 3, 333, 1, 4, '#080f27');
  }
  grad(-290, 339, 1140, 118, ['#101932', '#060c19']);
  // Baia de escuta, projetor de áudio e consoles.
  for (const n of equipe)
    if (n.mesa) {
      const { y, cor } = n,
        x = n.x - lado;
      block(x - 12, y - 17, 24, 18, '#090e20', 4);
      block(x - 10, y - 16, 20, 15, '#324569', 3);
      r(x - 8, y - 14, 16, 1, cor);
      r(x - 11, y - 2, 22, 3, '#14263d');
      r(x - 9, y, 18, 2, '#081327');
    }
}
export function decoracao(c, img, piso = 0, equipe = padrao) {
  const { r, l, glow, block, grad, ring } = lapis(c),
    { item } = setSprite(c, img);
  function rack(x, y, k) {
    block(x - 17, y - 43, 34, 44, noite, 3);
    r(x - 15, y - 41, 30, 2, '#5676a1');
    for (let j = 0; j < 6; j++) {
      let t = y - 38 + j * 6;
      r(x - 14, t, 28, 5, '#263954');
      r(x - 12, t + 1, 15, 2, '#101629');
      r(x + 6, t + 1, 3, 2, j % 2 ? k : oro);
      r(x + 10, t + 1, 2, 2, k);
      r(x - 11, t + 1, 2, 1, k);
    }
    r(x - 16, y - 40, 1, 37, k);
    glow(x, y - 15, 22, 26, k, 0.1);
  }
  function mesa(n) {
    const { x, y, cor: k, mesa: m } = n;
    let w = m === 'judge' ? 31 : 26;
    const t = y + 1;
    block(x - w, t + 5, w * 2, 20, '#08142a', 3);
    block(x - w + 1, t + 3, w * 2 - 2, 17, '#374c74', 3);
    r(x - w + 3, t + 13, w * 2 - 6, 10, '#19263f');
    r(x - w + 4, t + 14, w * 2 - 8, 2, k);
    r(x - w + 6, t + 17, w * 2 - 12, 5, '#243753');
    r(x - w + 9, t + 20, 9, 1, '#49618b');
    r(x + w - 15, t + 19, 7, 1, k);
    block(x - w, t, w * 2, 13, '#0a1429', 3);
    block(x - w + 1, t + 1, w * 2 - 2, 10, '#68849e', 2);
    r(x - w + 4, t + 2, w * 2 - 8, 8, '#405a79');
    r(x - w + 3, t + 10, w * 2 - 6, 1, '#91afc5');
    if (m === 'judge' || m === 'film') {
      r(x - w + 2, t + 2, w * 2 - 4, 8, '#8e574c');
      r(x - w + 3, t + 3, w * 2 - 6, 1, '#c08052');
      r(x - w + 4, t + 13, w * 2 - 8, 1, oro);
    }
    const u = x + (n.indice % 2 ? -6 : 5);
    // Notebook aberto, teclado e marca de estado na tampa.
    block(u - 10, t - 7, 20, 14, noite, 2);
    r(u - 9, t - 6, 18, 11, '#253959');
    r(u - 8, t - 5, 16, 1, '#6588ad');
    r(u - 7, t + 2, 14, 2, '#172944');
    r(u - 2, t - 2, 5, 2, k);
    r(u - 1, t - 3, 3, 4, k);
    r(u - 10, t + 6, 21, 1, '#6b8aae');
    r(u - 11, t + 7, 22, 1, '#1a2e4a');
    const q = x + (n.indice % 2 ? 16 : -16);
    if (m === 'judge') {
      r(q - 3, t - 2, 9, 3, oro);
      r(q, t, 2, 7, '#8f4939');
      r(q - 2, t + 6, 7, 1, oro);
    } else if (m === 'map' || m === 'gen') {
      item('pot', q, t + 9, 0.83);
    } else if (m === 'film' || m === 'text') {
      r(q - 5, t + 1, 9, 6, '#acc8e3');
      r(q - 5, t + 2, 9, 1, k);
      r(q - 4, t + 4, 7, 1, '#6d80ad');
    } else {
      r(q - 2, t, 6, 6, '#15223d');
      r(q - 1, t + 1, 4, 5, '#ccdfeb');
      r(q - 1, t + 1, 4, 1, '#865149');
      r(q + 3, t + 2, 2, 2, '#bddbee');
    }
    glow(u, t - 3, 18, 11, k, 0.21);
    glow(x, t + 16, w + 2, 7, k, 0.14);
  }
  function obj([k, x, y]) {
    if (k === 'server') rack(x, y, x > 250 ? '#bf99ff' : aqua);
    else if (k === 'speaker' || k === 'generator') {
      const h = k === 'speaker' ? 24 : 32;
      block(x - 10, y - h, 20, h, '#0a1024', 2);
      r(x - 8, y - h + 2, 16, h - 3, '#3b4e73');
      for (let j = 0; j < 2; j++) {
        let t = y - 6 - j * (h / 2);
        ring(x - 1, t, 6, 5, noite, 2);
        ring(x, t, 3, 3, k === 'speaker' ? '#ff9fb5' : oro);
        r(x - 1, t - 1, 3, 3, noite);
      }
    } else if (k === 'mic') {
      r(x - 5, y - 2, 11, 2, '#080f1b');
      r(x - 1, y - 19, 2, 18, '#6c8aae');
      r(x - 3, y - 24, 6, 12, noite);
      r(x - 2, y - 23, 4, 8, '#8ba7d2');
      r(x - 2, y - 16, 4, 1, '#f98894');
    } else if (k === 'plant') item('ficus', x, y, 1);
    else item(k, x, y, k === 'palm' ? 1.22 : k === 'sofa' ? 1.12 : 1);
  }
  // Os móveis e os robôs são ordenados juntos em cada quadro.
  const sets = [
    ...(piso ? [] : objetosFixos).map((a) => ({ y: a[2], draw: () => obj(a) })),
    ...equipe.filter((n) => n.mesa).map((n) => ({ y: n.y + 22, draw: () => mesa(n) })),
  ];
  return sets;
}
