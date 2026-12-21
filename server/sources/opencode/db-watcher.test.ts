// (Mundo dos Robôs) OpenCode pelo banco local: sessões e ferramentas viram eventos da fonte externa.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { OpenCodeDbWatcher, ferramentaDaParte, modeloDe } from './db-watcher';

const { DatabaseSync } = await import('node:sqlite');
const abrir: AbrirBanco = (f) => new DatabaseSync(f, { readOnly: true });
const PASTA = 'D:\\PROJETOS DE PROGRAMAÇÃO\\PROJETO BSPA';

let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

function banco(): string {
  const p = mkdtempSync(join(tmpdir(), 'oc-'));
  pastas.push(p);
  const f = join(p, 'opencode.db');
  const db = new DatabaseSync(f);
  db.exec(
    'CREATE TABLE session_v2 (id text, parent_id text, directory text, title text, model text, time_updated integer, time_archived integer);' +
      'CREATE TABLE session_part (message_id text, session_id text, ordinal integer, type text, time_created integer, data text);' +
      'CREATE TABLE credential (id text, secret text);',
  );
  db.prepare("INSERT INTO credential VALUES ('x', 'NAO-LER')").run();
  db.close();
  return f;
}

function sessao(f: string, id: string, quando: number, mae: string | null = null): void {
  const db = new DatabaseSync(f);
  db.prepare('INSERT INTO session_v2 VALUES (?, ?, ?, ?, ?, ?, NULL)').run(id, mae, PASTA, 'Arrumar o site', '{"id":"deepseek-v4.1-flash-free","providerID":"opencode"}', quando);
  db.close();
}

function parte(f: string, sid: string, quando: number, nome: string, input: object): void {
  const db = new DatabaseSync(f);
  db.prepare("INSERT INTO session_part VALUES ('m', ?, 0, 'tool', ?, ?)").run(sid, quando, JSON.stringify({ type: 'tool', name: nome, state: { status: 'completed', input } }));
  db.prepare('UPDATE session_v2 SET time_updated = ? WHERE id = ?').run(quando, sid);
  db.close();
}

function vivo(): { live: ExternalLive; eventos: ExternalEvent[] } {
  const eventos: ExternalEvent[] = [];
  return { eventos, live: { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive };
}

describe('OpenCode pelo banco local', () => {
  it('lê o modelo e a ferramenta no formato do Claude Code', () => {
    expect(modeloDe('{"id":"deepseek-v4.1-flash-free","providerID":"opencode"}')).toBe('deepseek-v4.1-flash-free');
    expect(modeloDe('gpt-5')).toBe('gpt-5');
    expect(ferramentaDaParte(JSON.stringify({ name: 'shell', state: { input: { command: 'npm test' } } }))).toEqual({ toolName: 'Bash', input: { command: 'npm test' } });
    expect(ferramentaDaParte(JSON.stringify({ name: 'edit', state: { input: { path: 'a.ts' } } }))?.input).toMatchObject({ file_path: 'a.ts' });
    expect(ferramentaDaParte('{quebrado')).toBeUndefined();
  });

  it('entra na sala, trabalha a cada ferramenta nova e fica parado quando a sessão silencia', () => {
    const f = banco();
    let agora = 1_000_000_000;
    sessao(f, 'ses_a', agora - 5_000);
    sessao(f, 'ses_filho', agora - 5_000, 'ses_a');
    sessao(f, 'ses_velha', agora - 2 * 3_600_000);
    parte(f, 'ses_a', agora - 600_000, 'read', { path: 'velho.ts' }); // histórico: não repete
    parte(f, 'ses_a', agora - 2_000, 'read', { path: 'site.html' });
    const { live, eventos } = vivo();
    const w = new OpenCodeDbWatcher({ live, arquivo: f, abrir, now: () => agora });

    w.varrer();
    expect(eventos.filter((e) => e.event === 'start').map((e) => [e.session, e.title, e.model, e.cwd])).toEqual([
      ['ses_a', 'Arrumar o site', 'deepseek-v4.1-flash-free', PASTA],
      ['ses_filho', 'Subagente do OpenCode', 'deepseek-v4.1-flash-free', PASTA],
    ]);
    expect(eventos.filter((e) => e.event === 'activity').map((e) => [e.toolName, (e.input as { file_path?: string }).file_path])).toEqual([['Read', 'site.html']]);
    expect(eventos.every((e) => e.tool === 'opencode')).toBe(true);

    eventos.length = 0;
    agora += 4_000;
    parte(f, 'ses_a', agora - 1_000, 'shell', { command: 'npm test' });
    w.varrer();
    expect(eventos.map((e) => [e.event, e.toolName])).toEqual([['activity', 'Bash']]);

    eventos.length = 0;
    agora += 60_000;
    w.varrer();
    expect(eventos.map((e) => [e.event, e.session])).toEqual([['idle', 'ses_a']]);
    w.varrer();
    expect(eventos).toHaveLength(1);
  });

  it('serve ao Kilo Code, no esquema anterior (session/part, tipo dentro do JSON)', () => {
    const p = mkdtempSync(join(tmpdir(), 'kilo-'));
    pastas.push(p);
    const f = join(p, 'kilo.db');
    const db = new DatabaseSync(f);
    db.exec(
      'CREATE TABLE session (id text, parent_id text, directory text, title text, model text, time_updated integer, time_archived integer);' +
        'CREATE TABLE part (id text, message_id text, session_id text, time_created integer, time_updated integer, data text);',
    );
    const agora = 1_000_000_000;
    db.prepare('INSERT INTO session VALUES (?, NULL, ?, ?, NULL, ?, NULL)').run('ses_k', PASTA, 'Painel', agora - 1_000);
    db.prepare("INSERT INTO part VALUES ('p1', 'm', 'ses_k', ?, 0, ?)").run(agora - 1_000, JSON.stringify({ type: 'tool', tool: 'read', state: { input: { filePath: 'painel.html' } } }));
    db.prepare("INSERT INTO part VALUES ('p2', 'm', 'ses_k', ?, 0, ?)").run(agora - 900, JSON.stringify({ type: 'text', text: 'oi' }));
    db.close();
    const { live, eventos } = vivo();
    new OpenCodeDbWatcher({ live, arquivo: f, abrir, tool: 'kilo', label: 'Kilo Code', now: () => agora }).varrer();
    expect(eventos.map((e) => [e.tool, e.toolLabel, e.event, e.title ?? e.toolName])).toEqual([
      ['kilo', 'Kilo Code', 'start', 'Painel'],
      ['kilo', 'Kilo Code', 'activity', 'Read'],
    ]);
    expect((eventos[1].input as { file_path?: string }).file_path).toBe('painel.html');
  });
});
