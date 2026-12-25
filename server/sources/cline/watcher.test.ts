// (Mundo dos Robôs) Família Cline: Cline 4+ (sessions.db + messages.json) e Roo Code (tasks/<id>/ui_messages.json).
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { ClineWatcher, TarefasWatcher, entradaClaude, nomeClaude } from './watcher';

const { DatabaseSync } = await import('node:sqlite');
const abrir: AbrirBanco = (f) => new DatabaseSync(f, { readOnly: true });
const CWD = 'c:\\Users\\fulano\\Desktop\\GERENCIADOR';

let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});
const temp = (n: string) => {
  const p = mkdtempSync(join(tmpdir(), n));
  pastas.push(p);
  return p;
};
const tocar = (f: string, ms: number) => utimesSync(f, ms / 1000, ms / 1000);

function vivo(): { live: ExternalLive; eventos: ExternalEvent[] } {
  const eventos: ExternalEvent[] = [];
  return { eventos, live: { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive };
}

describe('nomes da família Cline', () => {
  it('viram os do Claude Code', () => {
    expect(['run_commands', 'execute_command', 'readFile', 'read_files', 'editedExistingFile', 'appliedDiff', 'newFileCreated', 'write_to_file', 'searchFiles', 'listFilesTopLevel', 'browser_action', 'askFollowupQuestion', 'newTask', 'use_mcp_tool'].map(nomeClaude)).toEqual(
      ['Bash', 'Bash', 'Read', 'Read', 'Edit', 'Edit', 'Write', 'Write', 'Grep', 'Glob', 'WebFetch', 'AskUserQuestion', 'Agent', 'use_mcp_tool'],
    );
    expect(['terminal', 'execute_code', 'web_search', 'browser_exec', 'web_extract', 'write_file', 'read_file', 'patch', 'clarify'].map(nomeClaude)).toEqual(
      ['Bash', 'Bash', 'WebSearch', 'WebFetch', 'WebFetch', 'Write', 'Read', 'Edit', 'AskUserQuestion'],
    );
    expect(entradaClaude({ commands: ['dir', 'npm test'] }).command).toBe('dir (+1)');
    expect(entradaClaude({ path: 'src/a.ts' }).file_path).toBe('src/a.ts');
    expect(entradaClaude({ regex: 'todo' }).pattern).toBe('todo');
  });
});

describe('vigia do Cline 4+', () => {
  it('entra pela tabela sessions, mostra cada tool_use novo e para quando o status sai de running', () => {
    const p = temp('cline-');
    const msgs = join(p, 's1.messages.json');
    const banco = join(p, 'sessions.db');
    const db = new DatabaseSync(banco);
    db.exec('CREATE TABLE sessions (session_id text, status text, model text, cwd text, is_subagent integer, prompt text, metadata_json text, messages_path text, updated_at text)');
    let agora = Date.parse('2026-12-21T20:00:00Z');
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)').run('s1', 'running', 'gemini-3.8-flash', CWD, 'Crie o app', '{"title":"Gerenciador de downloads"}', msgs, new Date(agora - 1000).toISOString());
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?, 0, ?, NULL, NULL, ?)').run('velha', 'completed', 'x', CWD, 'antiga', '2026-10-01T00:00:00Z');
    db.close();
    const escrever = (lista: object[]) => {
      writeFileSync(msgs, JSON.stringify({ version: 1, messages: lista }));
      tocar(msgs, agora);
    };
    const m1 = { role: 'user', ts: agora - 3000, content: [{ type: 'text', text: 'oi' }] };
    const m2 = { role: 'assistant', ts: agora - 2000, content: [{ type: 'tool_use', name: 'run_commands', input: { commands: ['dir'] } }] };
    escrever([m1, m2]);
    const { live, eventos } = vivo();
    const w = new ClineWatcher({ live, arquivo: banco, abrir, now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.title ?? e.toolName ?? e.text, e.model])).toEqual([
      ['start', 'Gerenciador de downloads', 'gemini-3.8-flash'],
      ['activity', 'Pensando', undefined],
      ['activity', 'Bash', undefined],
    ]);
    expect((eventos[2].input as { command?: string }).command).toBe('dir');

    eventos.length = 0;
    agora += 4000;
    escrever([m1, m2, { role: 'assistant', ts: agora - 500, content: [{ type: 'tool_use', name: 'editor', input: { path: 'app.py' } }] }]);
    w.varrer();
    expect(eventos.map((e) => [e.event, e.toolName])).toEqual([['activity', 'Edit']]);

    eventos.length = 0;
    const db2 = new DatabaseSync(banco);
    db2.prepare("UPDATE sessions SET status = 'completed', updated_at = ? WHERE session_id = 's1'").run(new Date(agora).toISOString());
    db2.close();
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['idle']);
  });
});

describe('vigia do Roo Code (tarefas no formato clássico)', () => {
  it('lê a pasta do history_item e as ferramentas do ui_messages', () => {
    const p = temp('roo-');
    let agora = 1_800_000_000_000;
    const dir = join(p, '01a18631');
    mkdirSync(dir);
    writeFileSync(join(dir, 'history_item.json'), JSON.stringify({ id: '01a18631', task: 'criar um html de cadastro', workspace: CWD }));
    const ui = join(dir, 'ui_messages.json');
    const base = [
      { ts: agora - 9_000_000, type: 'say', say: 'text', text: 'velho' },
      { ts: agora - 3000, type: 'say', say: 'api_req_started', text: '{}' },
      { ts: agora - 2000, type: 'ask', ask: 'tool', text: JSON.stringify({ tool: 'readFile', path: 'index.html' }) },
    ];
    writeFileSync(ui, JSON.stringify(base));
    tocar(ui, agora - 2000);
    mkdirSync(join(p, 'sem-historico'));
    writeFileSync(join(p, 'sem-historico', 'ui_messages.json'), '[]');
    const { live, eventos } = vivo();
    const w = new TarefasWatcher({ live, pasta: p, tool: 'roo', label: 'Roo Code', now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.title ?? e.toolName ?? e.text, e.cwd])).toEqual([
      ['start', 'criar um html de cadastro', CWD],
      ['activity', 'Pensando', CWD],
      ['activity', 'Read', CWD],
    ]);
    expect(eventos.every((e) => e.tool === 'roo' && e.toolLabel === 'Roo Code')).toBe(true);

    eventos.length = 0;
    agora += 4000;
    writeFileSync(ui, JSON.stringify([...base, { ts: agora - 900, type: 'ask', ask: 'command', text: 'npm test' }, { ts: agora - 500, type: 'ask', ask: 'completion_result', text: '' }]));
    tocar(ui, agora - 500);
    w.varrer();
    expect(eventos.map((e) => [e.event, e.toolName])).toEqual([
      ['activity', 'Bash'],
      ['idle', undefined],
    ]);
  });
});
