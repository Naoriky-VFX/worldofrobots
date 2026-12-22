// (Mundo dos Robôs) Cor e cabeça dos agentes dos detectores, no escritório e na Cidade Viva.
import { describe, expect, it } from 'vitest';
import type { AgentInfo, OfficeSnapshot } from './types';
import { VISUAL_AGENTES, visualDoAgente } from './visual-agentes';
import { corDoRobo, robotLook, team } from '../client/src/world/sim/bspa';
import { semDispensados } from '../client/src/world/cidade-viva';

const agente = (account: string, extra: Partial<AgentInfo> = {}) => ({ id: account + '-1', account, kind: 'main', ...extra }) as unknown as AgentInfo;

describe('visual dos agentes', () => {
  it('cada ferramenta nova tem cor própria, diferente das 5 equipes e entre si', () => {
    const cores = Object.values(VISUAL_AGENTES).map((v) => v.cor.toLowerCase());
    const antigas = ['#f2a65a', '#5fd3b0', '#a98bff', '#9db3c6', '#4fa3ff'];
    expect(new Set([...cores, ...antigas]).size).toBe(cores.length + antigas.length);
  });

  it('acha pela conta e dá a cabeça pequena ao subagente, na cor do agente', () => {
    expect(visualDoAgente({ account: 'deepseek' })).toEqual({ equipe: 1, cor: '#5B6CFF' });
    expect(visualDoAgente({ account: 'hermes', kind: 'sub' })).toEqual({ equipe: 3, cor: '#E5484D' });
    expect(visualDoAgente({ account: 'claude-b' })).toBeUndefined();
  });

  it('o escritório usa a cor e a cabeça, e os antigos ficam iguais', () => {
    expect([team(agente('kilo')), corDoRobo(agente('kilo'))]).toEqual([4, '#F5D547']);
    expect(robotLook({} as never, agente('copilot'))).toMatchObject({ bspa: 1, botCor: '#A3E635' });
    expect(robotLook({ botCor: '#123456' } as never, agente('claude-b')).botCor).toBeUndefined();
    expect(team(agente('antigravity'))).toBe(2);
  });

  it('a cidade recebe botCor e equipe; bots e agentes antigos passam sem mudar', () => {
    const bot = agente('geralt', { familia: 'geralt', botCor: '#111111' } as Partial<AgentInfo>);
    const s = { rooms: [], agents: [agente('roo'), agente('claude-b'), bot] } as unknown as OfficeSnapshot;
    const r = semDispensados(s, new Set())!.agents as Array<AgentInfo & { equipe?: number }>;
    expect([r[0].botCor, r[0].equipe]).toEqual(['#FF6FB5', 2]);
    expect(r[1]).toBe(s.agents[1]);
    expect(r[2]).toBe(bot);
  });
});
