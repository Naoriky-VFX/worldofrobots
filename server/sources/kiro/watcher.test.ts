// (Mundo dos Robôs) Kiro CLI: conversations_v2 do data.sqlite3 vira presença na sala da pasta.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { KiroWatcher, emMs } from './watcher';

const { DatabaseSync } = await import('node:sqlite');
const abrir: AbrirBanco = (f) => new DatabaseSync(f, { readOnly: true });
const CWD = 'D:\PROJETOS DE PROGRAMAÇÃO\RAFA PROJETO';
let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

describe('Kiro CLI', () => {
  it('entra na sala da pasta, trabalha enquanto a conversa muda e para quando fica quieta', () => {
    expect(emMs(1_795_840_000)).toBe(1_795_840_000_000);
    const p = mkdtempSync(join(tmpdir(), 'kiro-'));
    pastas.push(p);
    const f = join(p, 'data.sqlite3');
    const db = new DatabaseSync(f);
    db.exec('CREATE TABLE conversations_v2 (key text, conversation_id text, value text, created_at integer, updated_at integer); CREATE TABLE auth_kv (key text, value text)');
    let agora = 1_800_000_000_000;
    db.prepare('INSERT INTO conversations_v2 VALUES (?, ?, ?, ?, ?)').run(CWD, 'conv-1', '{}', agora - 9000, agora - 1000);
    db.prepare('INSERT INTO conversations_v2 VALUES (?, ?, ?, ?, ?)').run(CWD, 'velha', '{}', 1, 2);
    db.close();
    const eventos: ExternalEvent[] = [];
    const live = { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive;
    const w = new KiroWatcher({ live, arquivo: f, abrir, now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.session, e.title ?? e.text, e.cwd])).toEqual([
      ['start', 'conv-1', 'Kiro', CWD],
      ['activity', 'conv-1', 'Pensando', CWD],
    ]);
    eventos.length = 0;
    agora += 60_000;
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['idle']);
    eventos.length = 0;
    const db2 = new DatabaseSync(f);
    db2.prepare('UPDATE conversations_v2 SET updated_at = ? WHERE conversation_id = ?').run(agora - 500, 'conv-1');
    db2.close();
    w.varrer();
    expect(eventos.map((e) => [e.event, e.text])).toEqual([['activity', 'Pensando']]);
  });
});
