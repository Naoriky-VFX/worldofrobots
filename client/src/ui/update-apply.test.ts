import { describe, expect, it } from 'vitest';
import type { UpdateApplyJob } from '../../../shared/types';
import { applySummary, parseApplyInfo, shouldPoll, stepLines } from './update-apply';

const job = (patch: Partial<UpdateApplyJob> = {}): UpdateApplyJob => ({
  state: 'running',
  target: '1.1.0',
  startedAt: 1,
  steps: [
    { id: 'check', state: 'done' },
    { id: 'fetch', state: 'running' },
    { id: 'merge', state: 'pending' },
    { id: 'deps', state: 'pending' },
    { id: 'build', state: 'pending' },
    { id: 'restart', state: 'pending' },
  ],
  ...patch,
});

describe('stepLines', () => {
  it('um texto e uma marca por passo, na ordem', () => {
    const lines = stepLines(job());
    expect(lines.map((l) => l.id)).toEqual(['check', 'fetch', 'merge', 'deps', 'build', 'restart']);
    expect(lines.map((l) => l.mark)).toEqual(['✓', '…', '·', '·', '·', '·']);
    expect(lines[4].text).toBe('Montar a versão nova (npm run build)');
  });
});

describe('applySummary', () => {
  it('andamento, reinício automático e manual', () => {
    expect(applySummary(job())).toEqual({ tone: 'pending', text: 'Atualizando para a v1.1.0…' });
    expect(applySummary(job({ state: 'restarting', restart: 'auto' })).text).toMatch(/Reiniciando: a página recarrega sozinha/);
    expect(applySummary(job({ state: 'done', restart: 'manual' }))).toEqual({ tone: 'new', text: 'Versão v1.1.0 pronta. Reinicie o Mundo dos Robôs para terminar.' });
    expect(applySummary(job({ state: 'done', message: 'o código desta pasta já contém a v1.1.0; nada foi alterado' })).text).toBe(
      'Nada a fazer: o código desta pasta já contém a v1.1.0; nada foi alterado.',
    );
    expect(applySummary(job({ state: 'done', restart: 'auto' })).text).toBe('Atualização concluída.');
  });

  it('falha: o motivo e se voltou tudo', () => {
    expect(applySummary(job({ state: 'failed', error: 'o build falhou', rolledBack: true }))).toEqual({
      tone: 'warn',
      text: 'A atualização não foi feita: o build falhou. Nada mudou: o Mundo dos Robôs segue na versão de antes.',
    });
    expect(applySummary(job({ state: 'failed', error: 'x', rolledBack: false, rollbackProblems: ['rode: npm ci'] })).text).toBe(
      'A atualização não foi feita: x. Não deu para desfazer tudo: rode: npm ci.',
    );
  });
});

describe('shouldPoll', () => {
  it('só enquanto trabalha ou reinicia', () => {
    expect(shouldPoll(job())).toBe(true);
    expect(shouldPoll(job({ state: 'restarting' }))).toBe(true);
    expect(shouldPoll(job({ state: 'done' }))).toBe(false);
    expect(shouldPoll(job({ state: 'failed' }))).toBe(false);
    expect(shouldPoll(undefined)).toBe(false);
  });
});

describe('parseApplyInfo', () => {
  it('aceita a resposta do servidor e descarta o que não conhece', () => {
    const info = parseApplyInfo({ supported: true, blocked: 'mudanças locais', job: { ...job(), steps: [{ id: 'check', state: 'done' }, { id: 'hack', state: 'done' }], output: 42 } });
    expect(info).toMatchObject({ supported: true, blocked: 'mudanças locais', job: { state: 'running', target: '1.1.0', steps: [{ id: 'check', state: 'done' }], output: undefined } });
    expect(parseApplyInfo({ supported: false, reason: 'não é clone git' })).toEqual({ supported: false, reason: 'não é clone git', blocked: undefined, job: undefined });
    expect(parseApplyInfo({ supported: true, job: { state: 'explodiu', target: '1', steps: [] } })?.job).toBeUndefined();
    expect(parseApplyInfo(null)).toBeNull();
    expect(parseApplyInfo({ error: 'rota desconhecida' })).toBeNull();
  });
});
