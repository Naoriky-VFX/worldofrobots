// Desenho em pixels lógicos. As curvas são preenchidas por fileiras inteiras.
const { sin, cos, round, PI } = Math;
export const escuro = '#080e25',
  branco = '#f3ffff',
  ciano = '#54f8ed',
  amarelo = '#ffd47b',
  rosa = '#ff719e',
  lavanda = '#bb8cff',
  azul = '#61b9ff',
  verde = '#9bfd99';
const tipos = {
  A: '25755',
  B: '65656',
  C: '34443',
  D: '65556',
  E: '74647',
  F: '74644',
  G: '34753',
  H: '55755',
  I: '72227',
  J: '11152',
  K: '55655',
  L: '44447',
  M: '57755',
  N: '57555',
  O: '25552',
  P: '65644',
  Q: '25573',
  R: '65655',
  S: '34216',
  T: '72222',
  U: '55557',
  V: '55552',
  W: '55775',
  X: '55255',
  Y: '55222',
  Z: '71247',
  ' ': '00000',
  '-': '00700',
  0: '75557',
  1: '26227',
  2: '61247',
  3: '61216',
  4: '55711',
  5: '74617',
  6: '34757',
  7: '71122',
  8: '75757',
  9: '75711',
};
export const temas = [
  null,
  null,
  { k: '#ff81ad', f: '#ffd077', n: '#673569', base: '#321c3e', piso: ['#482d53', '#301e43', '#291c38'] },
  { k: '#5efce4', f: '#c6ff92', n: '#20757f', base: '#132d4d', piso: ['#1e4d5b', '#1c354c', '#0e213e'] },
  { k: '#a490ff', f: '#68ebff', n: '#40417f', base: '#121b40', piso: ['#282955', '#172044', '#101732'] },
];
export function arte(c, p) {
  const { r, l, ring, glow, grad, block: b } = p;
  const oval = (x, y, w, h, k) => {
    for (let j = -h; j <= h; j++) {
      const u = round(w * Math.sqrt(1 - (j * j) / (h * h)));
      r(x - u, y + j, 2 * u + 1, 1, k);
    }
  };
  function texto(t, x, y, k, s = 1) {
    x -= round(((t.length * 4 - 1) * s) / 2);
    for (let a of t) {
      let bits = tipos[a] || tipos[' '];
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 3; i++) if (+bits[j] & (4 >> i)) r(x + i * s, y + j * s, s, s, k);
      x += s * 4;
    }
  }
  function mold(x, y, w, h, k, t = '#162342') {
    b(x - 1, y + 3, w + 2, h, escuro, 4);
    b(x, y, w, h, escuro, 3);
    b(x + 1, y + 1, w - 2, h - 2, '#496389', 3);
    b(x + 2, y + 2, w - 4, h - 4, t, 2);
    r(x + 5, y + 1, w - 10, 1, k + 'a5');
    r(x + 6, y + h - 2, w - 12, 1, '#18223d');
    for (let u of [x + 3, x + w - 5]) r(u, y + h - 5, 2, 2, k);
  }
  function panel(t, x, y, k, s = 1) {
    const w = t.length * 4 * s + 14,
      h = 5 * s + 8;
    b(x - w / 2 - 1, y - 1, w + 2, h + 2, escuro);
    b(x - w / 2, y, w, h, k + 'aa');
    b(x - w / 2 + 1, y + 1, w - 2, h - 2, '#10162b');
    glow(x, y + h / 2, w * 0.62, h, k, 0.24);
    texto(t, x, y + 4, k, s);
  }
  function viga(x, y, u, v, g, k, col = '#10182b') {
    l(x - g / 2, y - g / 2, u - g / 2, v - g / 2, col, g + 2);
    l(x - g / 2 + 1, y - g / 2 + 1, u - g / 2 + 1, v - g / 2 + 1, k, g);
    l(x - g / 2 + 1, y - g / 2 + 1, u - g / 2 + 1, v - g / 2 + 1, '#ffffff77', Math.max(1, g / 4));
  }
  function banco(x, y, w, k) {
    b(x - w / 2, y - 2, w, 17, escuro, 4);
    b(x + 2 - w / 2, y, w - 4, 12, '#2f4464', 2);
    r(x - w / 2 + 6, y + 7, w - 12, 5, '#152039');
    r(x - w / 2 + 8, y + 8, w - 16, 1, k);
    r(x - w / 2 + 10, y + 10, 10, 1, '#7696ac');
    b(x - w / 2 - 1, y - 6, w + 2, 12, escuro, 3);
    b(x - w / 2, y - 5, w, 8, '#6b82a1', 3);
    r(x - w / 2 + 2, y - 4, w - 4, 6, '#384961');
    r(x - w / 2 + 4, y + 3, w - 8, 1, '#bccbee');
    glow(x, y + 7, w * 0.6, 8, k, 0.17);
  }
  function boton(x, y, k) {
    oval(x, y, 5, 5, escuro);
    oval(x, y, 4, 4, '#465678');
    oval(x, y - 1, 2, 2, k);
    r(x - 1, y - 2, 2, 1, branco);
  }
  function maceta(x, y, g = 1) {
    for (let i = 0; i < 7; i++) {
      const a = x + round(13 * g * sin(i * 4.8)),
        h = y - (15 + (i % 3) * 4) * g;
      viga(x, y - 4, a, h, 3 * g, '#236259');
      l(x, y - 6, a, h, '#62b995');
      r(a, h - 1, 2, 2, '#9df9aa');
    }
    b(x - 7, y - 8, 14, 10, escuro);
    b(x - 6, y - 7, 12, 8, '#767ca4');
    r(x - 6, y - 6, 12, 2, '#cedde9');
    r(x - 3, y - 2, 9, 2, '#304969');
  }
  function planeta(x, y, t, k, h, s = 0) {
    oval(x, y, t, t, h);
    for (let j = -t; j <= t; j++) {
      const a = round(Math.sqrt(t * t - j * j));
      const wid = round(a * 1.54);
      r(x - a, y + j, wid, 1, k);
      r(x - a, y + j, Math.max(1, round(0.44 * a)), 1, '#ffffff29');
      if (sin(j * 0.52 + s) + 0.5 * sin(j * 1.8) > 0.1) r(x - a + 1, y + j, Math.max(0, wid - 2), 1, '#130d3929');
    }
    for (let j = 0; j < 52; j++) {
      let a = PI + j / 33;
      r(x + t * cos(a), y + t * sin(a), 1, 1, '#fff9e999');
    }
  }
  function orbita(x, y, rx, ry, g, k, frente, passo = 1) {
    const n = round(PI * rx * 1.6);
    for (let i = 0; i <= n; i += passo) {
      let a = (i * PI) / n + (frente ? 0 : PI),
        dx = rx * cos(a),
        dy = ry * sin(a);
      r(x + dx * cos(g) - dy * sin(g), y + dx * sin(g) + dy * cos(g), 1, 1, k);
    }
  }
  return { ...p, b, oval, texto, mold, panel, viga, banco, boton, maceta, planeta, orbita };
}
