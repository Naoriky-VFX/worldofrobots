// Salão que cresce com a equipe e Geralt sem lote (cidade/src/08-salao.js). O código da cidade é JS de navegador,
// juntado num arquivo só; aqui ele é carregado com as funções puras da planta (lotXY, de 08-city.js).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Agente = { id: string; kind: 'main' | 'sub'; parentId?: string };
type Mesa = { x: number; z: number; f: number; c: number };
type Ret = { x: number; z: number; w: number; d: number; cols: number; filas: number };
type Api = {
  salaoLotes(n: number): number;
  salaoAlocar(p: Array<{ key: string; bot: boolean; lotes: number }>, antes?: Map<string, { bot: boolean; slots: number[] }>): Map<string, number[]>;
  salaoRetangulo(pos: number[][]): Ret;
  salaoMesas(r: Ret): Mesa[];
  salaoOrdem(t: Agente[]): Agente[];
  salaoEquipes(
    salas: Map<string, unknown>,
    porSala: Map<string, Agente[]>,
    ehBot: (id: string) => boolean,
    temLugar: (a: Agente) => boolean,
  ): Array<{ id: string; bot: boolean; time: Agente[]; campus: Agente[]; semLote?: boolean }>;
  lotXY(bot: boolean, i: number): [number, number];
};

const src = (f: string) => readFileSync(join(__dirname, 'src', f), 'utf8');
const city = src('08-city.js');
const lotXY = city.slice(city.indexOf('function lotXY('), city.indexOf('function colorFor('));
const api = new Function(
  'const {sin,cos,sqrt,abs,min,max,floor,round,hypot}=Math;const lots=[];' + lotXY + src('08-salao.js') + ';return {salaoLotes,salaoAlocar,salaoRetangulo,salaoMesas,salaoOrdem,salaoEquipes,lotXY}',
)() as Api;

function equipe(n: number): Agente[] {
  const out: Agente[] = [{ id: 'main', kind: 'main' }];
  for (let i = 1; i < n; i++) out.push({ id: `s${String(i).padStart(2, '0')}`, kind: 'sub', parentId: i < 3 ? 'main' : 's01' });
  return out;
}

/** Monta o salão como a cidade monta: lotes -> retângulo -> mesas. */
function salao(n: number, outros: Array<{ key: string; bot: boolean; lotes: number }> = []) {
  const pedidos = [...outros, { key: 'p', bot: false, lotes: api.salaoLotes(n) }];
  const slots = api.salaoAlocar(pedidos).get('p')!;
  const r = api.salaoRetangulo(slots.map((s) => api.lotXY(false, s)));
  return { slots, r, mesas: api.salaoMesas(r) };
}

describe('salão que cresce com a equipe', () => {
  it('lotes: até 6 = 1; acima, filas inteiras de 2 lotes', () => {
    expect([1, 6, 7, 12, 13, 18, 24, 25, 30, 36].map(api.salaoLotes)).toEqual([1, 1, 2, 2, 4, 4, 4, 6, 6, 6]);
  });

  it('12 agentes = 2 lotes lado a lado; 24 = bloco de 2x2; sempre um salão só', () => {
    const a = salao(12);
    expect(a.slots).toEqual([0, 1]);
    expect([a.r.cols, a.r.filas]).toEqual([2, 1]);
    const b = salao(24);
    expect(b.slots).toEqual([0, 1, 2, 3]);
    expect([b.r.cols, b.r.filas]).toEqual([2, 2]);
  });

  it('1, 8, 18 e 30 agentes: todo mundo tem mesa, sem mesa repetida', () => {
    for (const n of [1, 8, 18, 30]) {
      const { mesas } = salao(n);
      expect(mesas.length).toBeGreaterThanOrEqual(n);
      const lugares = new Set(mesas.slice(0, n).map((m) => `${m.x.toFixed(2)},${m.z.toFixed(2)}`));
      expect(lugares.size).toBe(n);
    }
  });

  it('30 agentes não cabem na área da frente (2 filas): vão para a área seguinte, num bloco só de 3 filas encostadas', () => {
    const { slots, r } = salao(30);
    expect(slots).toEqual([4, 5, 6, 7, 8, 9]);
    expect([r.cols, r.filas]).toEqual([2, 3]);
  });

  it('as mesas ficam dentro do salão; o coordenador na fila da frente, no meio', () => {
    const { r, mesas } = salao(18);
    for (const m of mesas) {
      expect(Math.abs(m.x - r.x)).toBeLessThan(r.w / 2);
      expect(Math.abs(m.z - r.z)).toBeLessThan(r.d / 2);
    }
    expect(mesas[0].f).toBe(0);
    expect([2, 3]).toContain(mesas[0].c);
    // um lote: a mesa do meio da frente, como antes
    const um = salao(3).mesas[0];
    expect([um.f, um.c]).toEqual([0, 1]);
  });

  it('quem não mudou de tamanho fica no lugar; quem cresce tenta crescer no lugar; quem encolhe libera os lotes', () => {
    const antes = new Map([
      ['a', { bot: false, slots: [0] }],
      ['b', { bot: false, slots: [2] }],
    ]);
    const cresce = api.salaoAlocar([{ key: 'a', bot: false, lotes: 1 }, { key: 'b', bot: false, lotes: 2 }], antes);
    expect(cresce.get('a')).toEqual([0]);
    expect(cresce.get('b')).toEqual([2, 3]);
    const encolhe = api.salaoAlocar([{ key: 'a', bot: false, lotes: 1 }, { key: 'b', bot: false, lotes: 1 }], new Map([...antes, ['b', { bot: false, slots: [2, 3] }]]));
    expect(encolhe.get('b')).toEqual([2]);
  });

  it('ordem: o principal (coordenador) primeiro, depois os ajudantes de cada um', () => {
    const t = api.salaoOrdem([
      { id: 'z2', kind: 'sub', parentId: 'c' },
      { id: 'c', kind: 'sub', parentId: 'fora' },
      { id: 'z1', kind: 'sub', parentId: 'c' },
      { id: 'q', kind: 'sub', parentId: 'fora' },
    ]);
    expect(t.map((a) => a.id)).toEqual(['c', 'z1', 'z2', 'q']);
    expect(api.salaoOrdem(equipe(4)).map((a) => a.id)[0]).toBe('main');
  });
});

describe('Geralt sem lote e lote vazio sem nome', () => {
  const geralt: Agente[] = Array.from({ length: 17 }, (_, i) => ({ id: `bot:geralt:n${i}`, kind: 'main' }));
  const salas = new Map<string, unknown>([
    ['bot:geralt', { name: 'Geralt' }],
    ['D:\\P\\A', { name: 'A' }],
    ['D:\\P\\vazia', { name: 'vazia' }],
  ]);
  const porSala = new Map<string, Agente[]>([
    ['bot:geralt', geralt],
    ['D:\\P\\A', equipe(8)],
  ]);
  const eq = api.salaoEquipes(salas, porSala, (id) => id.startsWith('bot:'), (a) => a.id.startsWith('bot:geralt:'));

  it('quem tem lugar no prédio próprio não ganha lote: nada de "Geralt", "Geralt · 2", "Geralt · 3"', () => {
    const g = eq.find((e) => e.id === 'bot:geralt')!;
    expect(g.semLote).toBe(true);
    expect(g.time).toEqual([]);
    expect(g.campus.length).toBe(17);
    expect(eq.filter((e) => !e.semLote).map((e) => e.id)).toEqual(['D:\\P\\A']);
  });

  it('sala sem ninguém não ocupa lote (o lote fica livre e sem nome)', () => {
    expect(eq.some((e) => e.id === 'D:\\P\\vazia')).toBe(false);
  });
});
