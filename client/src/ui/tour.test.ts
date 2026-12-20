// (Mundo dos Robôs) Fila do Tour: só a família escolhida, quem trabalha primeiro, sem subagentes nem quem saiu.
import { describe, expect, it } from 'vitest';
import type { AgentInfo } from '../../../shared/types';
import { canEditCharacter } from './character-model';
import { canDismiss } from './dismiss';
import { filaDoTour, proximoDoTour } from './tour';

function agent(p: Partial<AgentInfo> & Pick<AgentInfo, 'id'>): AgentInfo {
  return {
    kind: 'main',
    name: p.id,
    look: 'm',
    role: 'Agente principal',
    sessionId: `s-${p.id}`,
    account: '.claude',
    roomId: 'r',
    status: 'idle',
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

const agents = [
  agent({ id: 'ana', startedAt: 1 }),
  agent({ id: 'bia', startedAt: 2, status: 'working' }),
  agent({ id: 'sub', kind: 'sub', parentId: 'bia', status: 'working' }),
  agent({ id: 'saiu', status: 'offline' }),
  agent({ id: 'bot:geralt:pesquisa', familia: 'geralt', startedAt: 3 }),
  agent({ id: 'bot:geralt:memoria', familia: 'geralt', startedAt: 4, status: 'working' }),
];

describe('tour', () => {
  it('no Mundo passa por todos; quem trabalha vem primeiro', () => {
    expect(filaDoTour(agents, 'mundo').map((a) => a.id)).toEqual(['bia', 'bot:geralt:memoria', 'ana', 'bot:geralt:pesquisa']);
  });

  it('com uma família escolhida, só ela', () => {
    expect(filaDoTour(agents, 'geralt').map((a) => a.id)).toEqual(['bot:geralt:memoria', 'bot:geralt:pesquisa']);
    expect(filaDoTour(agents, 'bspa').map((a) => a.id)).toEqual(['bia', 'ana']);
  });

  it('o próximo dá a volta e começa do primeiro quando o atual saiu', () => {
    const fila = filaDoTour(agents, 'bspa');
    expect(proximoDoTour(fila, null)?.id).toBe('bia');
    expect(proximoDoTour(fila, 'bia')?.id).toBe('ana');
    expect(proximoDoTour(fila, 'ana')?.id).toBe('bia');
    expect(proximoDoTour(fila, 'sumiu')?.id).toBe('bia');
    expect(proximoDoTour([], null)).toBeUndefined();
  });
});

describe('robô de bot no cartão', () => {
  const gate = { live: true, terminal: true, local: true, replaying: false, mock: false };
  it('não se edita a aparência nem se dispensa', () => {
    expect(canEditCharacter(agents[4], gate)).toBe(false);
    expect(canDismiss(agents[4], new Set())).toBe(false);
    expect(canDismiss(agents[0], new Set())).toBe(true);
  });
});
