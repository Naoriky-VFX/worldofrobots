// (Mundo dos Robôs) Antigravity: leitura das conversas (SQLite) e eventos para a fonte externa.
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { ferramentaDoPasso, lerConversa, pastaDoUri, type AbrirBanco } from './reader';
import { AntigravityWatcher, tipoDaFerramenta } from './watcher';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = await import('node:sqlite');
const abrir: AbrirBanco = (f) => new DatabaseSync(f, { readOnly: true });

const MAE = '8fe60ecf-5480-4bf3-8fd8-7bf985fb674c';
const FILHO = 'db74e08c-d5ae-4f8c-97f4-f78be86fd7b3';
const URI = 'file:///d:/PROJETOS%20DE%20PROGRAMA%C3%87%C3%83O/LINKS-NAORIKY';

/** Metadados de um passo de ferramenta no formato visto no Antigravity: call id, tamanho, nome, JSON. */
function passo(nome: string, resumo: string): Buffer {
  const json = JSON.stringify({ toolSummary: resumo });
  return Buffer.concat([Buffer.from('\x0a\x18call_709922859315041981\x12'), Buffer.from([nome.length]), Buffer.from(nome), Buffer.from('\x1a)'), Buffer.from(json), Buffer.from(':\x00\x01')]);
}

let pastas: string[] = [];
afterEach(() => {
  for (const p of pastas) rmSync(p, { recursive: true, force: true });
  pastas = [];
});

function criar(pasta: string, id: string, meta: Buffer, passos: Array<[number, number, Buffer]>): string {
  const f = join(pasta, `${id}.db`);
  const db = new DatabaseSync(f);
  db.exec('CREATE TABLE trajectory_metadata_blob (id text, data blob); CREATE TABLE steps (idx integer, step_type integer, metadata blob)');
  db.prepare('INSERT INTO trajectory_metadata_blob VALUES (?, ?)').run('main', meta);
  for (const [idx, tipo, m] of passos) db.prepare('INSERT INTO steps VALUES (?, ?, ?)').run(idx, tipo, m);
  db.close();
  return f;
}

function addPasso(f: string, idx: number, m: Buffer): void {
  const db = new DatabaseSync(f);
  db.prepare('INSERT INTO steps VALUES (?, 132, ?)').run(idx, m);
  db.close();
}

describe('leitor do Antigravity', () => {
  it('converte o file:/// em pasta do Windows e do Unix', () => {
    expect(pastaDoUri(URI)).toBe('D:\\PROJETOS DE PROGRAMAÇÃO\\LINKS-NAORIKY');
    expect(pastaDoUri('file:///home/ana/proj/')).toBe('/home/ana/proj');
    expect(pastaDoUri('https://x')).toBeUndefined();
  });

  it('acha nome e resumo da ferramenta', () => {
    expect(ferramentaDoPasso(passo('run_command', 'Contar tabelas'))).toEqual({ nome: 'run_command', resumo: 'Contar tabelas' });
    expect(tipoDaFerramenta('run_command')).toBe('run');
    expect(tipoDaFerramenta('mcp_chrome_devtools_take_snapshot')).toBe('browser');
    expect(tipoDaFerramenta('view_file')).toBe('read');
  });

  it('lê pasta, mãe e ferramentas a partir de um idx', () => {
    const p = mkdtempSync(join(tmpdir(), 'agy-'));
    pastas.push(p);
    criar(p, MAE, Buffer.from(`\x12>${URI}\x1a`), []);
    const f = criar(p, FILHO, Buffer.from(`\x12>${URI}\x22$${MAE}`), [
      [0, 101, Buffer.from('x')],
      [1, 132, passo('view_file', 'Ler arquivo')],
      [2, 132, passo('run_command', 'Rodar testes')],
    ]);
    const c = lerConversa(abrir, f, FILHO, 1, (id) => id === MAE);
    expect(c.cwd).toBe('D:\\PROJETOS DE PROGRAMAÇÃO\\LINKS-NAORIKY');
    expect(c.mae).toBe(MAE);
    expect(c.ultimoIdx).toBe(2);
    expect(c.ferramentas.map((x) => x.resumo)).toEqual(['Rodar testes']);
  });
});

describe('vigia do Antigravity', () => {
  it('entra na sala, trabalha a cada ferramenta nova e para quando o banco fica quieto', () => {
    const p = mkdtempSync(join(tmpdir(), 'agy-'));
    pastas.push(p);
    const f = criar(p, MAE, Buffer.from(`\x12>${URI}\x1a`), [[0, 132, passo('view_file', 'Ler o plano')], [1, 132, passo('run_command', 'Rodar testes')]]);
    const eventos: ExternalEvent[] = [];
    const live: ExternalLive = { applyEvent: (ev) => (eventos.push(ev), { ok: true }) };
    let agora = Date.now();
    const toca = (t: number) => utimesSync(f, t / 1000, t / 1000);
    toca(agora);
    const w = new AntigravityWatcher({ live, pastas: [p], abrir, now: () => agora, paradoMs: 45_000 });

    w.varrer();
    // Primeira vista: entra e mostra só a última ferramenta, sem repetir o histórico.
    expect(eventos.map((e) => e.event)).toEqual(['start', 'activity']);
    expect(eventos[0]).toMatchObject({ tool: 'antigravity', session: MAE, cwd: 'D:\\PROJETOS DE PROGRAMAÇÃO\\LINKS-NAORIKY', title: 'Antigravity' });
    expect(eventos[1]).toMatchObject({ kind: 'run', text: 'Rodar testes' });

    eventos.length = 0;
    addPasso(f, 2, passo('write_to_file', 'Salvar relatório'));
    agora += 5_000;
    toca(agora);
    w.varrer();
    expect(eventos).toEqual([expect.objectContaining({ event: 'activity', kind: 'write', text: 'Salvar relatório' })]);

    eventos.length = 0;
    agora += 60_000;
    w.varrer();
    expect(eventos).toEqual([expect.objectContaining({ event: 'idle', session: MAE })]);
    w.varrer();
    expect(eventos).toHaveLength(1);
  });

  it('conta o .db-wal: com o .db parado e o WAL mudando, o agente continua trabalhando', () => {
    const p = mkdtempSync(join(tmpdir(), 'agy-'));
    pastas.push(p);
    const f = criar(p, MAE, Buffer.from(`>${URI}`), [[0, 132, passo('run_command', 'Rodar testes')]]);
    let agora = Date.now();
    utimesSync(f, (agora - 10 * 60_000) / 1000, (agora - 10 * 60_000) / 1000);
    const wal = `${f}-wal`;
    writeFileSync(wal, '');
    const tocaWal = (t: number) => utimesSync(wal, t / 1000, t / 1000);
    tocaWal(agora);
    const eventos: ExternalEvent[] = [];
    const w = new AntigravityWatcher({ live: { applyEvent: (ev) => (eventos.push(ev), { ok: true }) }, pastas: [p], abrir, now: () => agora, paradoMs: 45_000 });
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['start', 'activity']);
    eventos.length = 0;
    agora += 30_000;
    tocaWal(agora);
    w.varrer();
    expect(eventos.map((e) => e.event)).not.toContain('idle');
    agora += 60_000;
    w.varrer();
    expect(eventos.map((e) => e.event)).toEqual(['idle']);
  });

  it('ignora conversas antigas e as sem pasta; subagente ganha título próprio', () => {
    const p = mkdtempSync(join(tmpdir(), 'agy-'));
    pastas.push(p);
    const agora = Date.now();
    const velha = criar(p, '11111111-1111-4111-8111-111111111111', Buffer.from(`\x12>${URI}`), []);
    utimesSync(velha, (agora - 3_600_000) / 1000, (agora - 3_600_000) / 1000);
    criar(p, '22222222-2222-4222-8222-222222222222', Buffer.from('sem pasta'), []);
    criar(p, MAE, Buffer.from(`\x12>${URI}`), []);
    criar(p, FILHO, Buffer.from(`\x12>${URI}\x22$${MAE}`), []);
    const eventos: ExternalEvent[] = [];
    const w = new AntigravityWatcher({ live: { applyEvent: (ev) => (eventos.push(ev), { ok: true }) }, pastas: [p], abrir, now: () => agora });
    w.varrer();
    expect(eventos.map((e) => [e.session, e.title])).toEqual(
      expect.arrayContaining([
        [MAE, 'Antigravity'],
        [FILHO, 'Subagente do Antigravity'],
      ]),
    );
    expect(eventos).toHaveLength(2);
  });
});
