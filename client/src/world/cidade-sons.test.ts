import { describe, expect, it } from 'vitest';
import type { AgentInfo, OfficeSnapshot } from '../../../shared/types';
import { SonsDaCidade, digitando, type AmbienteCidade } from './cidade-sons';
import { ritmoDaCidade } from './cidade-viva';

const T0 = 1_000_000;
const agente = (id: string, extra: Partial<AgentInfo> = {}): AgentInfo => ({ id, status: 'working', ...extra }) as AgentInfo;
const atv = (kind: string, at = T0) => ({ id: kind, kind, icon: '', text: '', at }) as AgentInfo['activity'];
const estado = (...ids: string[]) => ({ agents: ids.map((id) => agente(id)), rooms: [] }) as unknown as OfficeSnapshot;
const fixo = () => 0.5;

describe('digitando (Teclado na cidade)', () => {
  it('escrever, editar e rodar contam; ler e pensar não', () => {
    for (const k of ['edit', 'write', 'run', 'test', 'git']) expect(digitando(agente('a', { activity: atv(k) }), T0 + 1_000)).toBe(true);
    for (const k of ['read', 'think', 'search', 'respond']) expect(digitando(agente('a', { activity: atv(k) }), T0 + 1_000)).toBe(false);
  });
  it('só agente trabalhando e com atividade recente', () => {
    expect(digitando(agente('a', { status: 'idle', activity: atv('edit') }), T0)).toBe(false);
    expect(digitando(agente('a', { status: 'shell', activity: atv('run') }), T0)).toBe(true);
    expect(digitando(agente('a', { activity: atv('edit') }), T0 + 60_000)).toBe(false);
  });
});

describe('SonsDaCidade', () => {
  it('chegadas: o primeiro estado só registra; quem entra ou sai dá um "ding"', () => {
    const s = new SonsDaCidade(fixo);
    expect(s.chegadas(estado('a'))).toEqual([]);
    expect(s.chegadas(estado('a'))).toEqual([]);
    expect(s.chegadas(estado('a', 'b')).map((c) => c.kind)).toEqual(['elevator']);
    expect(s.chegadas(estado('b')).map((c) => c.kind)).toEqual(['elevator']);
  });

  it('teclado: rajada com alguém digitando, depois espera o intervalo', () => {
    const s = new SonsDaCidade(fixo);
    const lista = [agente('a', { activity: atv('edit') })];
    expect(s.teclado([agente('b', { activity: atv('read') })], T0)).toBeNull();
    const c = s.teclado(lista, T0);
    expect(c?.kind).toBe('keys');
    expect(c?.count).toBeGreaterThan(1);
    expect(s.teclado(lista, T0 + 100)).toBeNull();
    expect(s.teclado(lista, T0 + 5_000)?.kind).toBe('keys');
  });

  it('rua: carro de vez em quando, só com a aba visível e sem economia de energia', () => {
    const s = new SonsDaCidade(fixo);
    const vis = { visivel: true, economia: false };
    expect(s.ambiente(T0, null, vis)).toEqual([]);
    expect(s.ambiente(T0 + 10_000, null, vis).map((c) => c.kind)).toEqual(['car']);
    expect(s.ambiente(T0 + 11_000, null, vis)).toEqual([]);
    expect(s.ambiente(T0 + 40_000, null, { visivel: true, economia: true })).toEqual([]);
    expect(s.ambiente(T0 + 80_000, null, { visivel: false, economia: false })).toEqual([]);
    expect(s.ambiente(T0 + 90_000, null, vis).map((c) => c.kind)).toEqual(['car']);
  });

  it('rodas: pingue-pongue no ritmo da bolinha e fliperama quando há jogo à vista', () => {
    const s = new SonsDaCidade(fixo);
    const vis = { visivel: true, economia: false };
    const amb: AmbienteCidade = { pingue: true, fliperama: 1, portas: 0 };
    const tipos = (t: number) => s.ambiente(t, amb, vis).map((c) => c.kind).filter((k) => k !== 'car');
    expect(tipos(T0)).toEqual(['arcade']);
    expect(tipos(T0 + 600)).toEqual(['table']);
    expect(tipos(T0 + 1_200)).toEqual(['pingpong']);
    expect(new SonsDaCidade(fixo).ambiente(T0, { pingue: false, fliperama: 0, portas: 0 }, vis)).toEqual([]);
  });

  it('a porta do carro de quem chega bate quando a contagem da ponte sobe', () => {
    const s = new SonsDaCidade(fixo);
    const vis = { visivel: true, economia: true };
    expect(s.ambiente(T0, { pingue: false, fliperama: 0, portas: 2 }, vis)).toEqual([]);
    expect(s.ambiente(T0 + 250, { pingue: false, fliperama: 0, portas: 3 }, vis).map((c) => c.kind)).toEqual(['door']);
    expect(s.ambiente(T0 + 500, { pingue: false, fliperama: 0, portas: 3 }, vis)).toEqual([]);
  });
});

describe('ritmoDaCidade (Movimento dos robôs)', () => {
  it('Calmo, Normal e Agitado passam direto; o resto cai no normal', () => {
    expect(ritmoDaCidade('calm')).toBe('calm');
    expect(ritmoDaCidade('lively')).toBe('lively');
    expect(ritmoDaCidade('normal')).toBe('normal');
    expect(ritmoDaCidade(undefined)).toBe('normal');
  });
});
