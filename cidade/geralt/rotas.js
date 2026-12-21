import {
  postos,
  objetosFixos,
  atividades,
  obstaculos,
  paredesClube,
  acesso,
  volumes,
  volumesLocais,
} from './equipe.js';
import { ala, travessia } from './planta.js';
import { criarCadastro } from './cadastro.js';
// Cada planta reserva de antemão os postos de toda a sua capacidade.
// A adição de um nó não invalida uma caminhada que já está ocorrendo.
export const col = 281,
  N = col * 85,
  idx = (p) => (p.x + p.y * col) / 4;
const passos = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
const grades = new Map(),
  cache = new Map();
function mapa(a, meta) {
  const andar = a.andar || 0;
  const k = [andar, a.x, a.y, meta?.x, meta?.y].join('/');
  if (grades.has(k)) return grades.get(k);
  const g = new Uint8Array(N).fill(1);
  const limite = andar >= 2 && andar !== 5 ? 1104 : 544;
  for (let y = 92; y <= 316; y += 4) for (let x = 16; x <= limite; x += 4) g[(x + y * col) / 4] = 0;
  function caixa(x, y, w, h) {
    for (let j = Math.max(92, Math.ceil((y - h) / 4) * 4); j <= Math.min(y + h, 316); j += 4)
      for (let i = Math.max(16, Math.ceil((x - w) / 4) * 4); i <= Math.min(x + w, limite); i += 4)
        g[(i + j * col) / 4] = 1;
  }
  if (!andar) for (const [, x, y, w, h] of objetosFixos) caixa(x, y - h / 2, w + 12, h / 2 + 5);
  for (const b of andar === 0
    ? obstaculos
    : andar === 1
      ? paredesClube
      : andar === 5
        ? [
            [280, 112, 188, 13],
            [280, 290, 108, 18],
          ]
        : [...volumes, ...volumesLocais[andar]])
    caixa(...b);
  for (const z of atividades)
    if (z.andar === andar)
      for (const p of z.lugares)
        if ((meta?.x !== p.x || meta?.y !== p.y) && (a.x !== p.x || a.y !== p.y)) caixa(p.x, p.y, 18, 10);
  for (const n of postos)
    if (n.andar === andar) {
      if (a.x !== n.x || a.y !== n.y) caixa(n.x, n.y, 19, 11);
      if (n.mesa) caixa(n.x, n.y + 16, n.mesa === 'judge' ? 45 : 39, 11);
    }
  if (grades.size > 220) grades.clear();
  grades.set(k, g);
  return g;
}
function local(a, b, posto) {
  const andar = a.andar || 0,
    k = [andar, a.x, a.y, b.x, b.y, posto].join('|');
  if (cache.has(k)) return cache.get(k);
  const g = mapa(a, posto ? null : b);
  const dest = posto
    ? [-36, 36, -32, 32, -28, 28, -40, 40].flatMap((dx) => [0, -4, 4].map((dy) => ({ x: b.x + dx, y: b.y + dy })))
    : [b];
  const fins = new Set(
    dest
      .filter(
        (p) =>
          p.x >= 16 &&
          p.x <= (andar >= 2 && andar !== 5 ? 1104 : 544) &&
          p.y >= 92 &&
          p.y <= 316 &&
          p.x % 4 === 0 &&
          p.y % 4 === 0 &&
          !g[idx(p)],
      )
      .map(idx),
  );
  if (!fins.size || g[idx(a)]) return null;
  const fila = new Int16Array(N),
    pai = new Int16Array(N).fill(-1);
  const inicio = idx(a);
  fila[0] = inicio;
  pai[inicio] = inicio;
  for (let i = 0, j = 1; i < j; i++) {
    const v = fila[i];
    if (fins.has(v)) {
      const rev = [];
      for (let u = v; ; u = pai[u]) {
        rev.push({ x: (u % col) * 4, y: Math.floor(u / col) * 4, andar });
        if (u === inicio) break;
      }
      const r = rev
        .reverse()
        .filter(
          (p, m, t) =>
            !m || m === t.length - 1 || t[m - 1].x + t[m + 1].x !== 2 * p.x || t[m - 1].y + t[m + 1].y !== 2 * p.y,
        );
      cache.set(k, r);
      return r;
    }
    for (const [dx, dy] of passos) {
      const w = v + dx + dy * col;
      if (g[w] || pai[w] !== -1 || (dx && dy && (g[v + dx] || g[v + dy * col]))) continue;
      pai[w] = v;
      fila[j++] = w;
    }
  }
  return null;
}
function ir(a, b, posto, aberto) {
  if (!a || !b || a === b) return null;
  if (aberto && ala(a) !== ala(b)) {
    for (const { x, y, via } of travessia(a, b)) {
      const ida = local(a, x, false),
        fim = local(y, b, posto);
      if (ida && fim) return [...ida, ...via, ...fim];
    }
    return null;
  }
  if (a.andar === b.andar) return local(a, b, posto);
  const ida = local(a, acesso(a), false),
    fim = local(acesso(b), b, posto);
  return ida && fim ? [...ida, ...fim] : null;
}
export function navegar({ porId }, aberto = false) {
  const ligar = (a, b, posto = false) => ir(a, b, posto, aberto);
  // Replanejar a partir do pé no chão. Se o chamado pegou alguém
  // num corredor, considerar suas duas pontas, sem teleportar ao posto.
  function partir(id, q, meta, posto = false) {
    if (!q) return ligar(porId.get(id), meta, posto);
    if (q.fase === 'lazer') return ligar({ ...q.p }, meta, posto);
    const via = q.caminho;
    let s = 0,
      i = 0;
    for (; i < via.length - 1; i++) {
      const d = trecho(via[i], via[i + 1]);
      if (s + d > q.dist) break;
      s += d;
    }
    const p = posicao(via, q.dist);
    if (p.portal == null && p.andar >= 0) {
      const snap = { ...p, x: Math.round(p.x / 4) * 4, y: Math.round(p.y / 4) * 4 };
      const rota = ligar(snap, meta, posto);
      if (rota) return [p, ...rota];
    }
    const op = [];
    const conexao = (k, pre) => {
      const z = ligar(via[k], meta, posto);
      if (z) op.push([p, ...pre, ...z]);
    };
    let u = i,
      v = i + 1;
    while (u >= 0 && via[u].andar === -1) u--;
    while (v < via.length && via[v].andar === -1) v++;
    if (u >= 0) conexao(u, via.slice(u + 1, i + 1).reverse());
    if (v < via.length) conexao(v, via.slice(i + 1, v));
    return op.sort((a, b) => comprimento(a) - comprimento(b))[0] || null;
  }
  return {
    ligar,
    partir,
    aberto,
    rota: (de, ate) => ligar(porId.get(de), porId.get(ate), true),
    entreLocais: (a, b) => ligar(a, b, false),
    passeio: (id, x, y, andar = 0) => ligar(porId.get(id), { x, y, andar }, false),
    grade: (de, meta) => mapa(porId.get(de), meta),
    livre: (id, x, y) => !mapa(porId.get(id))[(x + y * col) / 4],
  };
}
export const { rota, passeio, grade, livre } = navegar(criarCadastro());
const trecho = (a, b) =>
  a.andar === b.andar ? Math.hypot(b.x - a.x, b.y - a.y) : a.andar === -1 || b.andar === -1 ? 0 : 46;
export const comprimento = (r) => r.slice(1).reduce((v, p, i) => v + trecho(r[i], p), 0);
export function posicao(caminho, dist) {
  for (let i = 1; i < caminho.length; i++) {
    const a = caminho[i - 1],
      b = caminho[i],
      dx = b.x - a.x,
      dy = b.y - a.y,
      d = trecho(a, b);
    if (dist < d) {
      if (a.andar !== b.andar)
        return { ...(dist < d / 2 ? a : b), portal: Math.abs(1 - (2 * dist) / d), dir: 'down', fim: false };
      return {
        x: a.x + (dx * dist) / d,
        y: a.y + (dy * dist) / d,
        andar: a.andar,
        dir: Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down',
        fim: false,
      };
    }
    dist -= d;
  }
  return { ...caminho.at(-1), fim: true, dir: 'down' };
}
