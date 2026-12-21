// A malha de cada sala continua em coordenadas de 4 px. A rua é um
// corredor contínuo. Suas coordenadas globais usam o identificador -1.
export const largura = 1992,
  altura = (anexos = false) => (anexos ? 1400 : 988);
export const alas = [
  [1, 1, 'Central', '#64f7db'],
  [0, 1, 'Clube', '#dea2ff'],
  [0, 0, 'Estúdio', '#fe94b6'],
  [1, 0, 'Laboratório', '#4ff5ce'],
  [2, 0, 'Observatório', '#88c9ff'],
  [2, 1, 'Praça do Jokenpô', '#ffca62'],
  [0, 2, 'Estúdio  •  Postos', '#fe94b6'],
  [1, 2, 'Laboratório  •  Postos', '#4ff5ce'],
  [2, 2, 'Observatório  •  Postos', '#88c9ff'],
].map(([col, linha, nome, cor], i) => ({
  i,
  col,
  linha,
  nome,
  cor,
  x: 84 + col * 632,
  y: 60 + linha * 412,
  offset: i >= 6 ? 560 : 0,
  andar: i >= 6 ? i - 4 : i,
}));
export const ala = (p) => (p.andar < 0 ? -1 : p.andar + (p.x > 560 ? 4 : 0));
export function projetar(p) {
  const a = alas[ala(p)];
  return a ? { ...p, x: p.x + a.x - a.offset, y: p.y + a.y } : { ...p };
}
export const porta = (a, lado) => ({ x: (lado < 0 ? 16 : 544) + a.offset, y: 192, andar: a.andar });
const corredor = (a, lado) => ({ x: a.x + (lado < 0 ? -36 : 596), y: a.y + 192, andar: -1 });
const ext = (p) => ({ ...projetar(p), andar: -1 });
export function travessia(a, b) {
  const A = alas[ala(a)],
    B = alas[ala(b)];
  const rotas = [];
  for (const l of [-1, 1])
    for (const r of [-1, 1]) {
      const x = porta(A, l),
        y = porta(B, r),
        p = corredor(A, l),
        q = corredor(B, r);
      const via = [ext(x), p];
      if (p.x !== q.x) {
        const centro = A.linha === B.linha ? (A.linha === 0 ? 434 : A.y - 38) : Math.min(A.y, B.y) + 374;
        via.push({ ...p, y: centro }, { ...q, y: centro });
      }
      via.push(q, ext(y));
      const custo =
        Math.hypot(x.x - a.x, x.y - a.y) +
        Math.hypot(y.x - b.x, y.y - b.y) +
        via.slice(1).reduce((v, e, i) => v + Math.hypot(e.x - via[i].x, e.y - via[i].y), 0);
      rotas.push({ x, y, via, custo });
    }
  return rotas.sort((p, q) => p.custo - q.custo);
}
export function arena(aberto) {
  const andar = aberto ? 5 : 1,
    y = aberto ? 208 : 200;
  return {
    id: 'jokenpo',
    nome: 'Jokenpô',
    andar,
    x: 280,
    y,
    lugares: [
      { andar, x: 240, y, dir: 'right' },
      { andar, x: 320, y, dir: 'left' },
    ],
  };
}
