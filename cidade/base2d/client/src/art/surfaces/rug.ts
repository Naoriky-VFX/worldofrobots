// Tapete de trama curta, viés duplo e cantoneiras de fio metálico.
import { mix, shade } from '../core/color';
import { PixelBuf } from '../core/pixbuf';

export function renderRug(w: number, h: number, color: string, seed: number): PixelBuf {
  const b = new PixelBuf(w, h);
  const kind = Math.abs(Math.floor(seed)) % 4;
  const campo = mix(color, '#182344', 0.46);
  const costura = mix(campo, '#C2DCEE', 0.18);
  const vies = mix(campo, '#D7E9FF', 0.36);
  const brilho = mix(color, ['#A4FFED', '#FFCE93', '#A4EFFF', '#FFBBE5'][kind], 0.82);
  const sombra = shade(campo, -0.09);
  const relevo = shade(campo, 0.03);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = Math.min(x, w - x - 1), dy = Math.min(y, h - y - 1);
      if (dx + dy < 2) continue;
      const d = Math.min(dx, dy);
      if (d < 3) {
        b.set(x, y, d === 0 ? sombra : d === 2 ? vies : campo);
        continue;
      }
      const a = x % 8, z = y % 8;
      let ponto: boolean;
      switch (kind) {
        case 0: ponto = Math.abs(a - 4) + Math.abs(z - 4) === 4 && a % 2 === 0; break;
        case 1: ponto = (x + (z < 4 ? z : 8 - z)) % 12 === 0; break;
        case 2: ponto = (x + y * 3) % 11 === 0 && (y & 1) === 0; break;
        default: ponto = (z === 0 && a === 0) || (z === 4 && a === 4);
      }
      b.set(x, y, ponto ? costura : ((x + y) % 5 === 0 ? relevo : campo));
    }
  }
  if (w >= 14 && h >= 14) {
    for (const x of [3, w - 4]) for (const y of [3, h - 4]) {
      b.hline(x - 2, x + 2, y, brilho);
      b.vline(x, y - 2, y + 2, brilho);
      b.set(x, y, '#E7FFFF');
    }
  }
  if (w >= 36 && h >= 14) {
    for (let i = -6; i <= 6; i += 3) {
      const x = Math.floor(w / 2) + i;
      for (const y of [2, h - 3]) {
        b.set(x - 1, y + 1, costura);
        b.set(x, y, brilho);
        b.set(x + 1, y - 1, vies);
      }
    }
  }
  return b;
}
