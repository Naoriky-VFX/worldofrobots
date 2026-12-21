// (Mundo dos Robôs) Hermes: sessions + messages do state.db viram eventos da fonte externa.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { HermesWatcher, chamadasHermes } from './watcher';

const { DatabaseSync } = await import('node:sqlite');
const abrir: AbrirBanco = (f) => new DatabaseSync(f, { readOnly: true });
const CWD = 'D:\\PROJETOS DE PROGRAMAÇÃO\\RAKA FISIO';
let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

function vivo(): { live: ExternalLive; eventos: ExternalEvent[] } {
  const eventos: ExternalEvent[] = [];
  return { eventos, live: { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive };
}
const chamada = (name: string, args: object) => JSON.stringify([{ id: 'c', type: 'function', function: { name, arguments: JSON.stringify(args) } }]);

describe('Hermes', () => {
  it('lê as chamadas no formato da OpenAI', () => {
    expect(chamadasHermes(chamada('terminal', { command: 'dir' }))).toEqual([{ nome: 'terminal', input: { command: 'dir' } }]);
    expect(chamadasHermes(chamada('execute_code', { code: 'print(1)\nprint(2)' }))[0].input.command).toBe('print(1)');
    expect(chamadasHermes('[quebrado')).toEqual([]);
  });

  it('entra, trabalha, para na resposta final e sai quando a sessão é encerrada', () => {
    const p = mkdtempSync(join(tmpdir(), 'hermes-'));
    pastas.push(p);
    const f = join(p, 'state.db');
    const db = new DatabaseSync(f);
    db.exec(
      'CREATE TABLE sessions (id text, model text, parent_session_id text, cwd text, title text, started_at real, ended_at real, last_activity_at real, hidden integer, archived integer);' +
        'CREATE TABLE messages (session_id text, role text, content text, tool_calls text, finish_reason text, timestamp real);',
    );
    let agora = 1_795_840_400_000;
    const s = agora / 1000;
    db.prepare('INSERT INTO sessions VALUES (?, ?, NULL, ?, ?, ?, NULL, ?, 0, 0)').run('local-1', 'claude-coreana', CWD, 'Bora codar juntos', s - 60, s - 2);
    db.prepare('INSERT INTO sessions VALUES (?, ?, NULL, ?, ?, ?, ?, ?, 0, 0)').run('local-velha', 'x', CWD, 'velha', s - 99999, s - 99000, s - 99000);
    db.prepare('INSERT INTO messages VALUES (?, ?, ?, NULL, NULL, ?)').run('local-1', 'user', 'oi', s - 3);
    db.prepare('INSERT INTO messages VALUES (?, ?, NULL, ?, NULL, ?)').run('local-1', 'assistant', chamada('terminal', { command: 'npm test' }), s - 2);
    db.close();
    const { live, eventos } = vivo();
    const w = new HermesWatcher({ live, arquivo: f, abrir, now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.title ?? e.toolName ?? e.text, e.model])).toEqual([
      ['start', 'Bora codar juntos', 'claude-coreana'],
      ['activity', 'Pensando', undefined],
      ['activity', 'Bash', undefined],
    ]);
    expect(eventos.every((e) => e.tool === 'hermes' && e.cwd === CWD)).toBe(true);

    eventos.length = 0;
    agora += 4000;
    const db2 = new DatabaseSync(f);
    db2.prepare('INSERT INTO messages VALUES (?, ?, ?, NULL, ?, ?)').run('local-1', 'assistant', 'pronto', 'stop', agora / 1000 - 1);
    db2.close();
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['idle']);

    eventos.length = 0;
    agora += 4000;
    const db3 = new DatabaseSync(f);
    db3.prepare('UPDATE sessions SET ended_at = ? WHERE id = ?').run(agora / 1000, 'local-1');
    db3.close();
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['end']);
  });
});
