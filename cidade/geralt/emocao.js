import { icone } from './jardim.js';
import { maos } from './jokenpo.js';
import { lapis, setSprite } from './cenario.js';
const ouro = '#ffcf66',
  branco = '#fffaf5',
  cinza = '#d9edff',
  noite = '#0a1528',
  vermelho = '#ff4959';
export function efeitosDoJogo(c, img) {
  const buf = document.createElement('canvas');
  buf.width = 80;
  buf.height = 90;
  const ctx = buf.getContext('2d'),
    sprite = setSprite(ctx, img);
  const { r, block: b, glow, l } = lapis(c);
  function jogar(v, j, robot) {
    const { n, x, y, dir, pose, frame, fantasia } = v;
    const raiva = j?.fase === 'festa' && n.id !== j.ganhou && j.ids.includes(n.id) && j.reacao === 'raiva';
    if (raiva) {
      glow(x, y - 24, 27, 30, vermelho, 0.55);
      ctx.clearRect(0, 0, 80, 90);
      sprite.robot(n, 40, 78, dir, pose, frame, 2, fantasia);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = Math.sin(j.dt / 99) > 0 ? '#ff2929bb' : '#ff40259c';
      ctx.fillRect(0, 0, 80, 78);
      ctx.globalCompositeOperation = 'source-over';
      c.drawImage(buf, Math.round(x - 27), Math.round(y - 52), 54, 60);
    } else robot(n, x, y, dir, pose, frame, 1.33, fantasia);
    if (!j?.ids.includes(n.id)) return;
    const dt = j.dt,
      lado = j.ids.indexOf(n.id) === 0 ? 1 : -1;
    if (j.fase === 'revela' || j.fase === 'empate') {
      const u = x + lado * 26;
      b(u - 11, y - 35, 22, 22, noite, 5);
      b(u - 10, y - 34, 20, 20, j.ganhou === n.id ? ouro : '#325174', 5);
      icone(c, u, y - 24, j.gestos[j.ids.indexOf(n.id)]);
    }
    if (j.fase !== 'festa') return;
    if (n.id === j.ganhou) {
      for (let i = 0; i < 23; i++) {
        const d = ((i * 197 + dt) % 1440) / 1440;
        const u = x + Math.sin(i * 43.1) * (12 + 25 * d),
          v = y - 34 - 36 * 4 * d * (1 - d) + d * 30;
        r(u, v, i % 3 === 0 ? 2 : 3, i % 3 === 0 ? 4 : 2, [ouro, '#ff7797', '#5eeaff', branco][i % 4]);
      }
      const v = y - 53;
      b(x - 9, v, 18, 9, noite, 2);
      r(x - 8, v + 3, 16, 5, ouro);
      r(x - 8, v, 3, 6, ouro);
      r(x + 5, v, 3, 6, ouro);
      r(x - 2, v - 2, 4, 7, ouro);
      r(x - 1, v + 4, 2, 3, '#fa576c');
    } else if (raiva) {
      for (let i = 0; i < 8; i++) {
        const u = ((dt + i * 211) % 1070) / 1070,
          k = i % 2 ? 1 : -1;
        c.save();
        c.globalAlpha = 1 - u;
        const xx = x + k * (9 + 10 * u + 3 * Math.sin(u * 6 + i)),
          yy = y - 34 - 37 * u,
          w = 4 + u * 9;
        b(xx - w / 2, yy, w, w, '#788698', 2);
        b(xx - w / 2, yy - 2, w, w - 2, cinza, 2);
        r(xx - 1, yy, 3, 3, branco);
        c.restore();
      }
      const u = x + 8,
        v = y - 44 + Math.sin(dt / 72) * 2;
      for (const i of [-1, 1])
        for (const k of [-1, 1]) {
          l(u + 2 * i, v + 2 * k, u + 6 * i, v + 2 * k, vermelho, 2);
          l(u + 2 * i, v + 2 * k, u + 2 * i, v + 6 * k, vermelho, 2);
        }
    } else {
      for (const k of [-1, 1]) {
        const u = ((dt + (k === 1 ? 360 : 0)) % 850) / 850;
        b(x + k * 6 - 2, y - 25 + 18 * u, 4, 7, '#46c5ff', 1);
        r(x + k * 6 - 1, y - 24 + 18 * u, 1, 3, branco);
      }
      for (let i = 0; i < 4; i++) r(x - 9 + i * 5, y - 48 + (i % 2) * 3, 2, 7, '#70a7ff');
    }
  }
  return jogar;
}
export function placar(c, j, atores, escala, ox, oy, w, h) {
  if (!j || j.fase === 'caminho' || j.fase === 'convite') return;
  const par = j.ids.map((id) => atores.find((a) => a.n.id === id));
  if (par.some((a) => !a)) return;
  const x = ox + escala * (par[0].x + par[1].x) * 0.5,
    y = oy + escala * (par[0].y + par[1].y) * 0.5;
  if (x < 0 || x > w || y < 0 || y > h) return;
  const texto =
    j.fase === 'jogando'
      ? j.pontos.join('  ×  ')
      : j.fase === 'contagem'
        ? ['JO…', 'KEN…', 'PÔ!'][Math.min(2, Math.floor(j.dt / 480))]
        : j.fase === 'revela'
          ? maos[j.gestos[0]] + '  ×  ' + maos[j.gestos[1]]
          : j.fase === 'empate'
            ? 'Empatou!'
            : par.find((v) => v.n.id === j.ganhou).n.nome + ' venceu!';
  c.save();
  c.font = 'bold ' + Math.min(18, Math.max(11, escala * 5.4)) + 'px system-ui';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const tam = Math.min(w - 10, c.measureText(texto).width + 24);
  const u = Math.max(tam / 2 + 4, Math.min(w - tam / 2 - 4, x)),
    v = Math.max(15, Math.min(h - 17, y + 19 + escala * 5));
  c.beginPath();
  c.roundRect(u - tam / 2, v - 14, tam, 28, 8);
  c.fillStyle = noite;
  c.fill();
  c.lineWidth = 1.5;
  c.strokeStyle = ouro;
  c.stroke();
  c.fillStyle = ouro;
  c.fillText(texto, u, v, tam - 15);
  c.restore();
}
