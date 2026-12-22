import { describe, expect, it } from 'vitest';
import { setQuiet } from '../log';
import { NameStore } from './names';
import { Office } from './office';
import { pathsInCommand, projectOfPath, projectsParent, toolPaths, WorkdirVotes } from './workdir';

setQuiet(true);

const BASE_WIN = 'D:\\Projetos de Programação';
const CWD_WIN = `${BASE_WIN}\\BOT`;

describe('projeto do caminho (pasta-mãe = mãe do cwd da sessão)', () => {
  it('pasta-mãe: Windows, Linux, worktree e raiz do disco', () => {
    expect(projectsParent(CWD_WIN)).toBe('D:/Projetos de Programação');
    expect(projectsParent('/home/ana/code/bot')).toBe('/home/ana/code');
    expect(projectsParent(`${CWD_WIN}\\.claude\\worktrees\\x`)).toBe('D:/Projetos de Programação');
    expect(projectsParent('D:\\BOT')).toBe('D:/');
    expect(projectsParent('/')).toBeUndefined();
  });

  it('o projeto é o primeiro nível abaixo da pasta-mãe, com caixa, barras e acentos diferentes', () => {
    const parent = projectsParent(CWD_WIN)!;
    expect(projectOfPath(`${BASE_WIN}\\ESUS-ANALYTICS\\02-api\\x.py`, parent)).toBe('D:/Projetos de Programação/ESUS-ANALYTICS');
    expect(projectOfPath('d:/projetos de programação/PROJETO BSPA/README.md', parent)).toBe('D:/Projetos de Programação/PROJETO BSPA');
    expect(projectOfPath('/d/Projetos de Programação/API/src', parent)).toBe('D:/Projetos de Programação/API');
    // acento decomposto (NFD) e composto (NFC) são a mesma pasta
    expect(projectOfPath('D:/Projetos de Programac\u0327a\u0303o/API/x', parent)).toBe('D:/Projetos de Programação/API');
    expect(projectOfPath('/home/ana/code/api/src/a.ts', '/home/ana/code')).toBe('/home/ana/code/api');
  });

  it('não conta: fora da pasta-mãe, a própria pasta-mãe, relativo, temp, scratchpad, AppData, ~/.claude, backups', () => {
    const parent = projectsParent(CWD_WIN)!;
    expect(projectOfPath('C:\\Users\\ana\\AppData\\Local\\Temp\\claude\\scratchpad\\a.txt', parent)).toBeUndefined();
    expect(projectOfPath(BASE_WIN, parent)).toBeUndefined();
    expect(projectOfPath('src/a.ts', parent)).toBeUndefined();
    expect(projectOfPath(`${BASE_WIN}\\BACKUPS\\bot-2026\\a.ts`, parent)).toBeUndefined();
    expect(projectOfPath(`${BASE_WIN}\\temp\\a.ts`, parent)).toBeUndefined();
    expect(projectOfPath(`${BASE_WIN}\\API\\node_modules\\x\\a.js`, parent)).toBeUndefined();
    expect(projectOfPath('/home/ana/.claude/projects/x/a.jsonl', '/home/ana')).toBeUndefined();
  });

  it('caminhos das ferramentas: file_path, path e os absolutos do Bash/PowerShell (com aspas e cd)', () => {
    expect(toolPaths('Read', { file_path: 'D:\\P\\A\\x.ts' })).toEqual(['D:\\P\\A\\x.ts']);
    expect(toolPaths('Grep', { pattern: 'x', path: '/home/a/p' })).toEqual(['/home/a/p']);
    expect(toolPaths('Grep', { pattern: 'x' })).toEqual([]);
    expect(toolPaths('Bash', { command: 'cd "/d/Meus Projetos/API" && npm test' })).toEqual(['/d/Meus Projetos/API']);
    expect(pathsInCommand("ls -la D:\\P\\A\\src; cat 'C:/x y/z.txt' | head --file=/etc/hosts")).toEqual(['C:/x y/z.txt', 'D:\\P\\A\\src', '/etc/hosts']);
    expect(toolPaths('WebFetch', { url: 'https://x' })).toEqual([]);
  });
});

describe('maioria recente com histerese', () => {
  it('precisa de 2 votos para sair da sala de quem criou; troca só com folga', () => {
    const v = new WorkdirVotes();
    expect(v.add(['A'])).toBe(false);
    expect(v.add(['A'])).toBe(true);
    expect(v.current).toBe('A');
    // um arquivo de outro projeto não faz pular
    expect(v.add(['B', 'B', 'B'])).toBe(false);
    expect(v.current).toBe('A');
    expect(v.add(['B', 'B'])).toBe(true);
    expect(v.current).toBe('B');
  });

  it('o mesmo projeto escrito com caixa diferente conta junto', () => {
    const v = new WorkdirVotes();
    v.add(['D:/P/Api', 'd:/p/API']);
    expect(v.current?.toLowerCase()).toBe('d:/p/api');
  });
});

describe('sala do subagente = pasta do projeto onde trabalha', () => {
  function office() {
    const o = new Office({
      names: new NameStore(null),
      version: 't',
      startedAt: 1_000_000,
      accounts: () => [],
      sources: () => [],
      accountName: () => undefined,
      now: () => 1_000_000,
    });
    o.addMain({ id: 'acc:1', account: 'acc', sessionId: 's1', cwd: CWD_WIN, role: 'x', startedAt: 1_000_000, status: 'working' });
    const sub = (id: string, parentId = 'acc:1') => o.addSub({ id, parentId, sessionId: 's1', role: 'Subagente', background: true, startedAt: 1_000_000 });
    const rooms = () => o.commit().snapshot.rooms.map((r) => r.name).sort();
    return { o, sub, rooms };
  }

  it('coordenador e ajudante de 2º nível vão para a sala do projeto; o principal fica na dele', () => {
    const { o, sub, rooms } = office();
    sub('s1:coord');
    sub('s1:ajud', 's1:coord');
    expect(o.get('s1:coord')!.roomId).toBe(CWD_WIN);
    o.noteWorkPaths('s1:coord', [`${BASE_WIN}\\ESUS-ANALYTICS\\CLAUDE.md`, `${BASE_WIN}\\ESUS-ANALYTICS\\docs\\a.md`], CWD_WIN);
    expect(o.get('s1:coord')!.roomId).toBe(`${BASE_WIN}\\ESUS-ANALYTICS`);
    // o ajudante sem caminho próprio vai junto com quem o criou
    expect(o.get('s1:ajud')!.roomId).toBe(`${BASE_WIN}\\ESUS-ANALYTICS`);
    expect(o.get('acc:1')!.roomId).toBe(CWD_WIN);
    expect(rooms()).toEqual(['BOT', 'ESUS-ANALYTICS']);
    // ajudante com projeto próprio vai para a sala dele
    o.noteWorkPaths('s1:ajud', ['/d/Projetos de Programação/PROJETO BSPA/a', '/d/Projetos de Programação/PROJETO BSPA/b'], CWD_WIN);
    expect(o.get('s1:ajud')!.roomId).toBe(`${BASE_WIN}\\PROJETO BSPA`);
  });

  it('reaproveita a sala que já existe para a mesma pasta (caixa/barras diferentes)', () => {
    const { o, sub } = office();
    o.addMain({ id: 'acc:2', account: 'acc', sessionId: 's2', cwd: `${BASE_WIN}\\Api`, role: 'x', startedAt: 1_000_000, status: 'working' });
    sub('s1:x');
    o.noteWorkPaths('s1:x', ['d:/projetos de programação/API/a.ts', 'd:/projetos de programação/api/b.ts'], CWD_WIN);
    expect(o.get('s1:x')!.roomId).toBe(`${BASE_WIN}\\Api`);
  });

  it('sem caminho de projeto (temp, relativo, outra pasta-mãe) fica na sala de quem criou', () => {
    const { o, sub } = office();
    sub('s1:y');
    o.noteWorkPaths('s1:y', ['C:\\Users\\ana\\AppData\\Local\\Temp\\a', 'src/x.ts', 'E:\\outro\\lugar\\x'], CWD_WIN);
    expect(o.get('s1:y')!.roomId).toBe(CWD_WIN);
  });

  it('o principal nunca muda pela regra (só subagentes)', () => {
    const { o } = office();
    o.noteWorkPaths('acc:1', [`${BASE_WIN}\\API\\a`, `${BASE_WIN}\\API\\b`], CWD_WIN);
    expect(o.get('acc:1')!.roomId).toBe(CWD_WIN);
  });
});

describe('nome fixo do dono (apelidos.json, fora do GitHub)', () => {
  it('a sessão listada ganha o nome fixo, também gravado no names.json', async () => {
    const { mkdtempSync, writeFileSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const dir = mkdtempSync(join(tmpdir(), 'apelidos-'));
    writeFileSync(join(dir, 'apelidos.json'), JSON.stringify({ sessoes: { s1: 'Claudinho', s2: { nome: 'Ana', look: 'f' } } }));
    const names = new NameStore(join(dir, 'names.json'));
    names.load();
    const o = new Office({ names, version: 't', startedAt: 0, accounts: () => [], sources: () => [], accountName: () => undefined, now: () => 0 });
    o.addMain({ id: 'acc:1', account: 'acc', sessionId: 's1', cwd: '/p/a', role: 'x', startedAt: 0, status: 'working' });
    o.addMain({ id: 'acc:2', account: 'acc', sessionId: 's2', cwd: '/p/a', role: 'x', startedAt: 0, status: 'working' });
    expect([o.get('acc:1')!.name, o.get('acc:1')!.look]).toEqual(['Claudinho', 'm']);
    expect([o.get('acc:2')!.name, o.get('acc:2')!.look]).toEqual(['Ana', 'f']);
    expect(names.get('s1')?.name).toBe('Claudinho');
  });
});
