// (Mundo dos Robôs) Filtro de família da barra do topo: lista lateral, contadores e quem vê cada botão.
import { describe, expect, it } from 'vitest';
import { familiaDe, naFamilia } from '../../../shared/bots';
import type { AgentInfo, FamiliaInfo, RoomInfo } from '../../../shared/types';
import { familiasVisiveis } from './familias';
import { computeCounters, groupRooms, roleLabel } from './model';
import { sanitizePrefs } from './prefs';

function agent(p: Partial<AgentInfo> & Pick<AgentInfo, 'id' | 'roomId'>): AgentInfo {
  return {
    kind: 'main',
    name: p.id,
    look: 'm',
    role: 'Agente principal',
    sessionId: `s-${p.id}`,
    account: '.claude',
    status: 'working',
    recent: [],
    tasks: [],
    startedAt: 0,
    lastEventAt: 0,
    statusSince: 0,
    stats: { toolCalls: 0, tokensIn: 0, tokensOut: 0, subagents: 0 },
    seed: 1,
    ...p,
  };
}

const rooms: RoomInfo[] = [
  { id: '/proj/loja', name: 'loja', path: '/proj/loja', slot: 0, seed: 0, createdAt: 0 },
  { id: 'bot:geralt', name: 'Geralt', path: 'bot:geralt', slot: 1, seed: 1, createdAt: 0, familia: 'geralt' },
];
const agents = [
  agent({ id: 'ana', roomId: '/proj/loja' }),
  agent({ id: 'bot:geralt:pesquisa', roomId: 'bot:geralt', familia: 'geralt', funcao: 'Pesquisa', account: 'bot:geralt', status: 'idle' }),
  agent({ id: 'bot:geralt:memoria', roomId: 'bot:geralt', familia: 'geralt', funcao: 'Memória', account: 'bot:geralt' }),
];
const snap = { rooms, agents, accounts: [] };

const fam = (id: string, visivel: FamiliaInfo['visivel']): FamiliaInfo => ({
  id,
  nome: id,
  cor: '#123456',
  tipo: id === 'bspa' ? 'bspa' : 'bot',
  ligado: true,
  robos: 1,
  trabalhando: 0,
  visivel,
});

describe('família', () => {
  it('sem família é BSPA; "mundo" e ausente deixam passar todas', () => {
    expect(familiaDe({})).toBe('bspa');
    expect(familiaDe({ familia: 'geralt' })).toBe('geralt');
    expect(naFamilia({ familia: 'geralt' }, 'mundo')).toBe(true);
    expect(naFamilia({ familia: 'geralt' }, undefined)).toBe(true);
    expect(naFamilia({}, 'geralt')).toBe(false);
  });

  it('a lista lateral mostra só as salas da família escolhida', () => {
    expect(groupRooms(snap, { query: '', hiddenAccounts: new Set(), familia: 'mundo' }).map((g) => g.room.id)).toEqual(['/proj/loja', 'bot:geralt']);
    expect(groupRooms(snap, { query: '', hiddenAccounts: new Set(), familia: 'geralt' }).map((g) => g.room.id)).toEqual(['bot:geralt']);
    expect(groupRooms(snap, { query: '', hiddenAccounts: new Set(), familia: 'bspa' }).map((g) => g.room.id)).toEqual(['/proj/loja']);
  });

  it('os contadores contam só a família escolhida', () => {
    expect(computeCounters(snap, 0)).toMatchObject({ rooms: 2, agents: 3, working: 2 });
    expect(computeCounters(snap, 0, 'geralt')).toMatchObject({ rooms: 1, agents: 2, working: 1 });
    expect(computeCounters(snap, 0, 'bspa')).toMatchObject({ rooms: 1, agents: 1, working: 1 });
  });

  it('robô de bot mostra a função no lugar do papel', () => {
    expect(roleLabel(agents[1])).toBe('Pesquisa');
    expect(roleLabel(agents[0])).toBe('Agente principal');
  });

  it('visitante não vê as famílias só do dono', () => {
    const lista = [fam('bspa', 'publico'), fam('geralt', 'publico'), fam('financeiro', 'dono')];
    expect(familiasVisiveis(lista, true).map((f) => f.id)).toEqual(['bspa', 'geralt', 'financeiro']);
    expect(familiasVisiveis(lista, false).map((f) => f.id)).toEqual(['bspa', 'geralt']);
  });

  it('a escolha fica guardada; valor estranho volta para o Mundo', () => {
    expect(sanitizePrefs({}).familia).toBe('mundo');
    expect(sanitizePrefs({ familia: 'geralt' }).familia).toBe('geralt');
    expect(sanitizePrefs({ familia: '<script>' }).familia).toBe('mundo');
  });
});
