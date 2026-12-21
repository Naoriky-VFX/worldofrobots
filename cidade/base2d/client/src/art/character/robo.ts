// Carcaças das duas famílias. O posicionamento e a animação pertencem ao rig em render.ts.
import { hash32 } from '../../../../shared/hash';
import type { Appearance, ObjetoRobo, Pose } from '../api';
import { luminance, mix, ramp, type Ramp } from '../core/color';
import type { PixelBuf } from '../core/pixbuf';
import type { HeadView } from './hair';
import { asObjeto, objetoRobo } from './objetos';

const EQUIPES = ['#F2A65A', '#5FD3B0', '#A98BFF', '#9DB3C6', '#4FA3FF'];
const VIDRO = '#101932';
const TINTA = '#0B102B';
const BRANCO = '#F3FFFF';
const MENTA = '#61F9DD';
const OURO = '#FFE57F';
const BOCA = '#FF719C';
const GELO = '#ACECFF';

interface Postura {
  view: HeadView;
  lean: number;
  ub: number;
  hd: number;
  eyes: 'open' | 'closed' | 'half' | 'happy';
  mouth: 'none' | 'open' | 'wide' | 'frown';
}

interface Modelo {
  equipe: number;
  objeto: ObjetoRobo;
  pequeno: boolean;
  casco: Ramp;
  sombra: string;
  meio: string;
  luz: string;
  borda: string;
  led: string;
  detalhe: number;
}

export function modelo(a: Appearance): Modelo {
  const bot = a.familia === 'bot';
  const id = a.bspa ?? 0;
  const equipe = bot ? -1 : (EQUIPES[id] ? id : 0);
  const objeto = bot ? asObjeto(a.objeto) : 'nenhum';
  const hex = bot && a.botCor && /^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(a.botCor)
    ? a.botCor : (EQUIPES[id] ?? EQUIPES[0]);
  // Só partes do sorteio existente. Mesma identidade no retrato e no sprite de corpo inteiro.
  const detalhe = hash32([a.accessory, a.hairStyle, a.topStyle, a.lanyard, a.topAccent, a.hair, a.eyes].join('|'));
  // Nas cores muito escuras, usamos aço azulado nas facetas laterais. A área plana mantém o hex.
  const escuro = luminance(hex) < 0.18;
  const led = bot ? mix([MENTA, GELO, '#FFC6DF', OURO][detalhe & 3], hex, 0.16)
    : [MENTA, MENTA, '#F9B9FF', OURO, '#70D9FF'][equipe];
  return {
    equipe, objeto, pequeno: equipe === 3, casco: ramp(hex, 0.1), detalhe, led,
    // A mistura garante contraste também para bots brancos e pretos.
    sombra: mix(hex, escuro ? '#54759A' : TINTA, 0.52),
    meio: escuro ? mix(hex, '#92ADDB', 0.50) : mix(hex, TINTA, 0.23),
    luz: mix(hex, BRANCO, 0.48), borda: mix(hex, BRANCO, 0.80),
  };
}

function chanfrado(b: PixelBuf, x: number, y: number, w: number, h: number, c: string): void {
  b.rect(x + 1, y, w - 2, h, c);
  b.rect(x, y + 1, w, h - 2, c);
}

function identificar(b: PixelBuf, m: Modelo, x: number, y: number, perfil: boolean): void {
  const { casco, luz, sombra, borda, detalhe, equipe, objeto } = m;
  const cx = x - (perfil ? 1 : 0);
  // Estrela, testeira, cristal em suspensão, antena curta e duas hastes.
  if (equipe === 0) {
    b.rect(cx, y - 2, 1, 3, sombra);
    b.stamp(['...o...', '..owo..', 'oowwwoo', '.owwoo.', '..ooo..', '.o...o.'], cx - 3, Math.max(0, y - 6), { o: OURO, w: BRANCO });
  } else if (equipe === 1) {
    chanfrado(b, x - 6, y - 1, 12, 4, TINTA);
    b.rect(x - 5, y, 10, 2, sombra);
    b.rect(x - 5, y, 10, 1, luz);
    b.rect(x - 4, y + 1, perfil ? 4 : 8, 1, MENTA);
    b.rect(x - 3, y + 1, 2, 1, BRANCO);
  } else if (equipe === 2) {
    b.stamp(['..w..', '.wgc.', 'wgccc', '.ccs.', '..s..'], cx - 2, Math.max(0, y - 6), { w: BRANCO, g: MENTA, c: luz, s: '#EC78DE' });
    b.rect(cx - 2, y + 1, 5, 1, borda);
  } else if (equipe === 3) {
    b.rect(cx - 1, y - 3, 2, 4, sombra);
    chanfrado(b, cx - 2, y - 5, 4, 3, MENTA);
    b.rect(cx - 1, y - 5, 2, 1, BRANCO);
  } else if (equipe === 4) {
    for (const u of [cx - 4, cx + 3]) {
      b.rect(u, y - 4, 2, 5, sombra);
      b.rect(u, y - 4, 1, 4, casco.base);
      b.rect(u, y - 5, 2, 2, GELO);
      b.set(u, y - 5, BRANCO);
    }
  } else if (objeto === 'antena') {
    objetoRobo(b, cx - 3, Math.max(0, y - 5), objeto);
  } else if (objeto === 'lupa') {
    const aba = (detalhe >> 5) & 1;
    b.rect(x - 5, y - 2, 10, 4, aba ? '#DD9160' : '#E8AE62');
    b.rect(x - 4, y - 2, 8, 1, '#FFDA93');
    b.rect(x - 6, y, 12, 1, aba ? '#82424F' : '#78453A');
    b.rect(x - (perfil ? 9 : 7), y + 1, 14, 1, '#FFCC84');
    if (aba) b.rect(cx + 2, y - 4, 2, 3, MENTA);
  } else if (objeto === 'livro' || objeto === 'lousa') {
    b.rect(x - 5, y - 1, 10, 3, casco.base);
    b.rect(x - 3, y - 2, 6, 1, luz);
    b.rect(x - 1, y - 2, 1, 4, sombra);
    b.rect(x - 7, y + 2, 14, 1, '#95443C');
  } else if (objeto === 'coracao') {
    for (const u of [x - 6, x + 3]) {
      chanfrado(b, u, y - 2, 4, 4, luz);
      b.rect(u + 1, y - 1, 2, 2, BOCA);
      b.set(u + 1, y - 2, BRANCO);
    }
  } else if (objeto === 'lua') {
    b.rect(cx - 1, y - 1, 6, 3, casco.base);
    b.rect(cx + 2, y - 3, 4, 3, luz);
    chanfrado(b, cx + 5, y - 4, 3, 3, OURO);
  } else if (objeto === 'claquete' || objeto === 'carimbo') {
    b.rect(x - 5, y - 2, 10, 3, VIDRO);
    b.rect(x - 4, y - 1, 8, 1, luz);
    b.rect(x - 7, y + 1, 14, 1, TINTA);
  } else if (objeto === 'microfone' || objeto === 'fone' || objeto === 'cartoes') {
    b.rect(x - 5, y - 1, 10, 2, luz);
    b.rect(x - 8, y + 3, 2, 5, borda);
    b.rect(x + 6, y + 3, 2, 5, luz);
    if (objeto !== 'cartoes') b.rect(x - 8, y + 9, 5, 1, '#A9BCD8');
  } else {
    for (let j = 0; j < 2; j++) {
      const u = cx - 4 + j * 4;
      b.rect(u, y - 2 + j, 2, 3, casco.base);
      b.rect(u, y - 2 + j, 2, 1, borda);
    }
  }
}

function expressao(b: PixelBuf, m: Modelo, p: Postura, pose: Pose, x: number, y: number): void {
  const perfil = p.view === 'side';
  const { led, pequeno } = m;
  const feliz = p.eyes === 'happy' || (pose === 'stand' && m.objeto === 'coracao');
  const cansado = p.eyes === 'half' || p.eyes === 'closed';
  const atento = pose === 'type' || pose === 'use' || pose === 'read';
  const u = x - (perfil ? 4 : 0);
  // Arcos de riso, filetes de repouso, olhos concentrados e reflexo do visor aberto.
  for (const i of perfil ? [x - (pequeno ? 5 : 6)] : [x - 4, x + 2]) {
    if (feliz) {
      b.rect(i, y, 2, 1, BRANCO);
      b.rect(i - 1, y + 1, 1, 2, led);
      b.rect(i + 2, y + 1, 1, 2, led);
    } else if (cansado || atento) {
      b.rect(i - 1, y + 1, 4, 1, led);
      if (atento) b.rect(i, y + 2, 2, 1, BRANCO);
      if (p.eyes === 'half') b.set(i + 1, y + 2, led);
    } else {
      const h = pequeno || (pose === 'stand' && p.hd === 1) ? 3 : 4;
      b.rect(i, y, 2, h, led);
      b.rect(i, y, 2, 1, BRANCO);
      b.set(i + 1, y + h - 1, mix(led, VIDRO, 0.27));
    }
  }
  if (p.mouth === 'wide') {
    b.rect(u - 2, y + 3, 4, 1, BOCA);
    b.rect(u - 1, y + 4, 2, 1, '#FFB4A0');
  } else if (p.mouth === 'open') {
    b.rect(u - 1, y + 3, 2, 2, BOCA);
  } else if (p.mouth === 'frown') {
    b.rect(u - 1, y + 3, 2, 1, led);
    b.set(u - 2, y + 4, led);
    b.set(u + 1, y + 4, led);
  } else if (!perfil && !atento && !cansado && !pequeno) {
    b.rect(x - 1, y + 4, 2, 1, led);
    if (feliz || (m.detalhe & 2)) {
      b.set(x - 2, y + 3, led);
      b.set(x + 1, y + 3, led);
    }
  }
  if (!perfil && !pequeno && !atento) {
    b.set(x - 5, y + 4, BOCA);
    b.set(x + 4, y + 4, BOCA);
  }
}

export function cabeca(b: PixelBuf, m: Modelo, p: Postura, pose: Pose, chapeu: boolean): void {
  const { pequeno, casco, sombra, meio, luz, borda, led, detalhe } = m;
  const perfil = p.view === 'side';
  const cx = 12 + p.lean;
  const x = cx - (pequeno ? 7 : 8);
  const y = 6 + p.ub + p.hd + (pequeno ? 3 : 0);
  const w = pequeno ? 14 : 16, h = pequeno ? 11 : 13;
  chanfrado(b, x + 1, y, w - 2, h, sombra);
  chanfrado(b, x, y + 1, w, h - 2, meio);
  chanfrado(b, x + 1, y + 1, w - 2, h - 3, casco.base);
  b.rect(x + 2, y, w - 4, 1, luz);
  b.rect(x + 3, y, 4, 1, borda);
  b.rect(x + 1, y + 2, 2, 1, luz);
  b.rect(x + 1, y + 3, 1, h - 7, luz);
  b.rect(x + 3, y + h - 2, w - 6, 1, meio);
  if (!perfil) {
    for (const u of [x - 1, x + w - 1]) {
      b.rect(u, y + 4, 2, 5, sombra);
      b.rect(u, y + 5, 2, 2, led);
      b.set(u, y + 4, borda);
    }
  }
  if (p.view === 'up') {
    chanfrado(b, x + 2, y + 3, w - 4, h - 6, meio);
    b.rect(x + 3, y + 4, w - 6, 1, casco.base);
    for (let i = 0; i < (pequeno ? 1 : 2); i++) b.rect(cx - 4, y + 5 + i * 2, 6, 1, sombra);
    b.rect(cx + 3, y + 5, 1, 3, TINTA);
    b.rect(cx + 3, y + 5, 1, pose === 'type' ? 3 : 2, led);
    b.set(cx + 3, y + 5, BRANCO);
    b.rect(cx - 2, y + h - 3, 4, 1, luz);
    if (pose === 'type') {
      // LEDs de trabalho no aro. O visor fica de costas para o observador.
      b.rect(x + 1, y + 4, 1, 4, MENTA);
      b.rect(x + w - 2, y + 4, 1, 4, MENTA);
    }
  } else {
    const gx = x + (perfil ? 0 : 1), gy = y + 3;
    const gw = perfil ? 9 : w - 2, gh = pequeno ? 7 : 8;
    chanfrado(b, gx, gy, gw, gh, TINTA);
    b.rect(gx + 1, gy + 1, gw - 2, gh - 2, VIDRO);
    b.rect(gx + 1, gy + 1, gw - 2, 1, '#25365B');
    b.set(gx + 1, gy + 2, '#455A7F');
    b.set(gx + 2, gy + 1, '#66819F');
    expressao(b, m, p, pose, cx, gy + 2);
    if (perfil) {
      chanfrado(b, cx + 1, y + 4, 6, 6, sombra);
      chanfrado(b, cx + 2, y + 5, 4, 4, luz);
      b.rect(cx + 3, y + 6, 3, 3, meio);
      b.rect(cx + 3, y + 6, 2, 2, led);
      b.set(cx + 3, y + 6, BRANCO);
    }
  }
  if (!chapeu) identificar(b, m, cx, y, perfil);
  // Gravação do acabamento. Mantém a cor e a marca da equipe em qualquer distância.
  const lado = perfil || (detalhe & 8) ? x + w - 5 : x + 2;
  b.rect(lado, y + 2, 1 + ((detalhe >>> 4) % 3), 1, detalhe & 4 ? luz : meio);
}

export function tronco(b: PixelBuf, m: Modelo, p: Postura, fase: number): void {
  const { casco, pequeno, led, borda, meio, luz, detalhe } = m;
  const x = 12 + p.lean, y = 18 + p.ub + (pequeno ? 1 : 0);
  const w = p.view === 'side' || pequeno ? 8 : 10;
  chanfrado(b, x - w / 2, y - 1, w, 8, TINTA);
  b.rect(x - w / 2 + 1, y, w - 2, 6, meio);
  b.rect(x - w / 2 + 1, y + 1, w - 3, 4, casco.base);
  b.rect(x - w / 2 + 1, y + 1, 1, 4, luz);
  if (p.view === 'side') {
    b.rect(x + 3, y, 3, 5, meio);
    b.rect(x + 3, y + 1, 2, 1, led);
    return;
  }
  if (p.view === 'up') {
    b.rect(x - 3, y + 1, 6, 5, m.sombra);
    b.rect(x - 2, y + 2, 4, 3, meio);
    b.rect(x - 2, y + 3, 4, 1, led);
    b.set(x - 2 + fase % 4, y + 3, BRANCO);
  } else {
    // Placa com micro-LEDs, distribuídos pelos campos da semente.
    b.rect(x - 3, y + 1, 6, 4, borda);
    b.rect(x - 2, y + 1, 4, 4, VIDRO);
    const luzStatus = m.equipe === 0 ? OURO : led;
    b.rect(x - 1, y + 2, 2, 2, luzStatus);
    b.set(x - 1, y + 2, BRANCO);
    for (let i = 0; i < 8; i++) {
      if (detalhe & (1 << (i + 8))) b.set(x - 2 + (i % 2) * 3, y + 1 + (i >> 1), i % 2 ? led : luz);
    }
  }
}

export function acessorio(b: PixelBuf, m: Modelo, p: Postura, pose: Pose): void {
  if (m.objeto === 'nenhum' || m.objeto === 'antena') return;
  if (pose !== 'stand' && pose !== 'walk' && pose !== 'run' && pose !== 'sit') return;
  // A garra de perfil avança até a peça. De costas a peça fica presa ao lado oposto.
  const x = p.view === 'down' ? 16 : p.view === 'side' ? 2 : 1;
  const y = Math.min(25, 19 + p.ub);
  if (p.view === 'side') {
    b.rect(7, y + 3, 5 + p.lean, 2, '#6386B1');
    b.rect(7, y + 3, 4 + p.lean, 1, '#B6DBED');
  }
  objetoRobo(b, x, y, m.objeto);
}

