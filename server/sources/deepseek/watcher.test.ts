// (Mundo dos Robôs) DeepSeek Harness: sessões .jsonl.zstd viram eventos da fonte externa.
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import zlib from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { DshWatcher, ferramentaDsh, lerSessaoDsh } from './watcher';

const z = zlib as unknown as { zstdCompressSync(b: Buffer): Buffer; zstdDecompressSync(b: Buffer): Buffer };
const CWD = 'D:\\PROJETOS DE PROGRAMAÇÃO\\Naoriky API\\deepseek-harness';

let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

const l = (o: object) => JSON.stringify(o);
const cabeca = (depth = 0) => [
  l({ type: 'session', version: 4, id: 'x', cwd: CWD, delegationDepth: depth }),
  l({ type: 'model/selection', seq: 3, time: 1, data: { provider: 'deepseek-official', model: 'deepseek-flash' } }),
  l({ type: 'session/title', seq: 4, time: 1, data: { title: 'Arrumar o leitor' } }),
];
const chamada = (seq: number, time: number, name: string, args: object) => l({ type: 'tool/call', seq, time, data: { turn: 1, step: 1, callId: 'c' + seq, name, arguments: JSON.stringify(args) } });

function gravar(raiz: string, sessao: string, linhas: string[], mtime: number): void {
  const d = join(raiz, '--D-PROJETOS~0020DE~0020PROGRAMA~00C7~00C3O--', sessao);
  mkdirSync(d, { recursive: true });
  const f = join(d, 'session.v4.jsonl.zstd');
  writeFileSync(f, z.zstdCompressSync(Buffer.from(linhas.join('\n') + '\n')));
  utimesSync(f, mtime / 1000, mtime / 1000);
}

function vivo(): { live: ExternalLive; eventos: ExternalEvent[] } {
  const eventos: ExternalEvent[] = [];
  return { eventos, live: { applyEvent: (ev: ExternalEvent) => (eventos.push(ev), { ok: true }) } as unknown as ExternalLive };
}

describe('leitor do DeepSeek Harness', () => {
  it('traduz as ferramentas para o formato do Claude Code', () => {
    expect(ferramentaDsh('pwsh', '{"command":"npm test","description":"testes"}')).toEqual({ toolName: 'Bash', input: { command: 'npm test', description: 'testes' } });
    expect(ferramentaDsh('web_search', '{"queries":["diablo 4","temporada"]}').input.query).toBe('diablo 4 · temporada');
    expect(ferramentaDsh('job_kill', '{cortado').toolName).toBe('job_kill');
  });

  it('lê pasta, modelo, título e só os passos depois do seq', () => {
    const r = lerSessaoDsh([...cabeca(1), chamada(10, 5, 'read', { file_path: 'a.ts' }), chamada(12, 6, 'edit', { file_path: 'b.ts' }), l({ type: 'turn/end', seq: 13, time: 7 }), '{"meio'].join('\n'), 10);
    expect([r.cwd, r.sub, r.modelo, r.titulo, r.ultimoSeq]).toEqual([CWD, true, 'deepseek-flash', 'Arrumar o leitor', 13]);
    expect(r.eventos.map((e) => (e.tipo === 'tool' ? e.toolName : e.tipo))).toEqual(['Edit', 'fim']);
  });
});

describe('vigia do DeepSeek Harness', () => {
  it('entra na sala, trabalha a cada ferramenta, para no fim do turno e ignora sessões velhas', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'dsh-'));
    pastas.push(raiz);
    let agora = 1_800_000_000_000;
    const base = [...cabeca(), l({ type: 'turn/start', seq: 5, time: agora - 600_000 }), chamada(6, agora - 600_000, 'read', { file_path: 'velho.ts' }), chamada(7, agora - 2_000, 'pwsh', { command: 'npm test' })];
    gravar(raiz, 'session-aaa', base, agora - 2_000);
    gravar(raiz, 'session-velha', cabeca(), agora - 3 * 3_600_000);
    const { live, eventos } = vivo();
    const w = new DshWatcher({ live, pasta: raiz, descomprimir: z.zstdDecompressSync, now: () => agora });

    w.varrer();
    expect(eventos.map((e) => [e.event, e.session, e.title ?? e.toolName, e.model])).toEqual([
      ['start', 'session-aaa', 'Arrumar o leitor', 'deepseek-flash'],
      ['activity', 'session-aaa', 'Bash', undefined],
    ]);
    expect(eventos[0].cwd).toBe(CWD);
    expect(eventos.every((e) => e.tool === 'deepseek')).toBe(true);

    eventos.length = 0;
    agora += 4_000;
    gravar(raiz, 'session-aaa', [...base, chamada(8, agora - 1_000, 'edit', { file_path: 'leitor.ts' }), l({ type: 'turn/end', seq: 9, time: agora - 500 })], agora - 500);
    w.varrer();
    expect(eventos.map((e) => [e.event, e.toolName])).toEqual([
      ['activity', 'Edit'],
      ['idle', undefined],
    ]);

    eventos.length = 0;
    agora += 60_000;
    w.varrer();
    expect(eventos).toHaveLength(0); // já estava parado
  });
});
