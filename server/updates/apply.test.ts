import { describe, expect, it } from 'vitest';
import type { UpdateStatus } from '../../shared/types';
import { setQuiet } from '../log';
import { RESTART_EXIT_CODE, samePath, tailOutput, UpdateApplier, type DistBackup, type RunResult, type UpdateApplierOptions } from './apply';

setQuiet(true);

const ROOT = process.platform === 'win32' ? 'C:\\mundo' : '/home/ana/mundo';
const GIT_ROOT = process.platform === 'win32' ? 'C:/mundo' : '/home/ana/mundo';
const OLD = 'a'.repeat(40);
const NEW = 'b'.repeat(40);
const AVAILABLE: UpdateStatus = { state: 'ok', repo: 'Naoriky-VFX/worldofrobots', latest: '1.1.0', available: true };

interface Scenario {
  toplevel?: RunResult;
  origin?: string;
  branch?: string | null;
  status?: string;
  fetch?: number;
  tag?: string | null;
  /** O branch já contém a release. */
  contains?: boolean;
  /** O branch tem commits que a release não tem. */
  diverged?: boolean;
  lockChanged?: boolean;
  ci?: RunResult[];
  build?: RunResult;
  reset?: number;
}

/** git e npm falsos: respondem conforme o cenário e anotam cada chamada. */
function fakeRun(sc: Scenario) {
  const calls: string[] = [];
  const ci = [...(sc.ci ?? [])];
  const ok = (out = ''): RunResult => ({ code: 0, out });
  const run = async (cmd: 'git' | 'npm', args: string[]): Promise<RunResult> => {
    const line = `${cmd} ${args.join(' ')}`;
    calls.push(line);
    if (cmd === 'npm') {
      if (args[0] === 'ci') return ci.shift() ?? ok();
      return sc.build ?? ok('vite build ok');
    }
    const [a, b] = args;
    if (a === 'rev-parse' && b === '--show-toplevel') return sc.toplevel ?? ok(`${GIT_ROOT}\n`);
    if (a === 'remote') return ok(`${sc.origin ?? 'https://github.com/Naoriky-VFX/worldofrobots.git'}\n`);
    if (a === 'symbolic-ref') return sc.branch === null ? { code: 1, out: '' } : ok(`${sc.branch ?? 'main'}\n`);
    if (a === '--no-optional-locks' && b === 'status') return ok(sc.status ?? '');
    if (a === 'rev-parse' && b === 'HEAD') return ok(`${OLD}\n`);
    if (a === 'fetch') return { code: sc.fetch ?? 0, out: sc.fetch ? 'fatal: unable to access' : '' };
    if (a === 'rev-parse' && b === '--verify') {
      const want = sc.tag === undefined ? 'refs/tags/v1.1.0^{commit}' : sc.tag;
      return want && args[3] === want ? ok(`${NEW}\n`) : { code: 1, out: '' };
    }
    if (a === 'merge-base') {
      if (args[2] === NEW) return { code: sc.contains ? 0 : 1, out: '' }; // release dentro do HEAD?
      return { code: sc.diverged ? 1 : 0, out: '' }; // HEAD dentro da release?
    }
    if (a === 'diff') return { code: sc.lockChanged ? 1 : 0, out: '' };
    if (a === 'merge') return ok('Fast-forward');
    if (a === 'reset') return { code: sc.reset ?? 0, out: '' };
    return { code: 1, out: `inesperado: ${line}` };
  };
  return { run, calls };
}

function fakeDist() {
  const calls: string[] = [];
  const dist: DistBackup = { save: () => void calls.push('save'), restore: () => void calls.push('restore'), drop: () => void calls.push('drop') };
  return { dist, calls };
}

function make(sc: Scenario, patch: Partial<UpdateApplierOptions> = {}) {
  const git = fakeRun(sc);
  const d = fakeDist();
  const exits: number[] = [];
  const applier = new UpdateApplier({
    root: ROOT,
    repo: 'Naoriky-VFX/worldofrobots',
    inDocker: false,
    dev: false,
    status: () => AVAILABLE,
    supervised: true,
    exit: (c) => void exits.push(c),
    run: git.run,
    dist: d.dist,
    now: () => 1_000,
    later: (fn) => fn(),
    platform: 'linux',
    ...patch,
  });
  return { applier, calls: git.calls, dist: d.calls, exits };
}

async function runJob(m: ReturnType<typeof make>) {
  const r = m.applier.start();
  expect('job' in r).toBe(true);
  await m.applier.idle();
  return (await m.applier.info()).job!;
}

const stepStates = (job: { steps: { id: string; state: string }[] }) => Object.fromEntries(job.steps.map((s) => [s.id, s.state]));

describe('UpdateApplier: o botão aparece?', () => {
  it('clone limpo do nosso repositório: sim', async () => {
    expect(await make({}).applier.info()).toEqual({ supported: true, job: undefined });
  });

  it('não é clone git (ou git ausente), outra pasta, outro origin: some, com o motivo', async () => {
    expect(await make({ toplevel: { code: 128, out: 'fatal: not a git repository' } }).applier.info()).toMatchObject({ supported: false, reason: expect.stringMatching(/não é um clone git/) });
    expect(await make({ toplevel: { code: 0, out: '/home/ana\n' } }).applier.info()).toMatchObject({ supported: false });
    expect(await make({ origin: 'https://github.com/outra/pessoa.git' }).applier.info()).toMatchObject({ supported: false, reason: expect.stringMatching(/origin/) });
    const noGit = make({});
    const broken = new UpdateApplier({ ...(noGit.applier as unknown as { opts: UpdateApplierOptions }).opts, run: async () => Promise.reject(new Error('ENOENT')) });
    expect(await broken.info()).toMatchObject({ supported: false });
  });

  it('Docker, modo dev e package.json sem repositório: some', async () => {
    expect((await make({}, { inDocker: true }).applier.info()).reason).toMatch(/Docker/);
    expect((await make({}, { dev: true }).applier.info()).reason).toMatch(/desenvolvimento/);
    expect((await make({}, { repo: undefined }).applier.info()).reason).toMatch(/package\.json/);
  });

  it('mudanças locais ou fora de um branch: aparece, mas avisa que recusaria', async () => {
    const dirty = await make({ status: ' M server/index.ts\n?? novo.txt\n' }).applier.info();
    expect(dirty.supported).toBe(true);
    expect(dirty.blocked).toMatch(/mudanças locais não commitadas \(server\/index\.ts, novo\.txt\)/);
    expect((await make({ branch: null }).applier.info()).blocked).toMatch(/branch/);
  });
});

describe('UpdateApplier: atualizar', () => {
  it('caminho feliz sob serviço: fetch, fast-forward até a tag, build e sai com o código de reinício', async () => {
    const m = make({});
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'restarting', target: '1.1.0', restart: 'auto' });
    expect(stepStates(job)).toEqual({ check: 'done', fetch: 'done', merge: 'done', deps: 'skipped', build: 'done', restart: 'running' });
    expect(m.calls).toContain('git fetch --tags --no-recurse-submodules origin');
    expect(m.calls).toContain(`git merge --ff-only ${NEW}`);
    expect(m.calls).toContain('npm run build');
    expect(m.calls.some((c) => c.startsWith('npm ci'))).toBe(false);
    expect(m.calls.some((c) => c.startsWith('git pull') || c.startsWith('git checkout'))).toBe(false);
    expect(m.dist).toEqual(['save', 'drop']);
    expect(m.exits).toEqual([RESTART_EXIT_CODE]);
  });

  it('package-lock.json mudou: roda npm ci antes do build', async () => {
    const m = make({ lockChanged: true });
    await runJob(m);
    const ci = m.calls.findIndex((c) => c.startsWith('npm ci'));
    expect(ci).toBeGreaterThan(m.calls.indexOf(`git merge --ff-only ${NEW}`));
    expect(ci).toBeLessThan(m.calls.indexOf('npm run build'));
  });

  it('Windows com package-lock.json mudado: recusa antes do merge, sem mexer em nada', async () => {
    const m = make({ lockChanged: true }, { platform: 'win32' });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'failed', error: 'Esta versão traz dependências novas. No Windows, pare o Mundo dos Robôs e rode: git pull && npm ci && npm run build' });
    expect(m.calls.some((c) => c.startsWith('git merge ') || c.startsWith('git reset') || c.startsWith('npm'))).toBe(false);
    expect(m.dist).toEqual([]);
    // Sem mudança no lock, o Windows segue o fluxo normal.
    expect((await runJob(make({}, { platform: 'win32' }))).state).toBe('restarting');
  });

  it('tag sem o "v" também vale', async () => {
    const job = await runJob(make({ tag: 'refs/tags/1.1.0^{commit}' }));
    expect(job.state).toBe('restarting');
  });

  it('sem serviço que religa: não se encerra e pede o reinício', async () => {
    const m = make({}, { supervised: false });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'done', restart: 'manual', message: 'reinicie o Mundo dos Robôs para terminar' });
    expect(stepStates(job).restart).toBe('skipped');
    expect(m.exits).toEqual([]);
  });

  it('mudanças locais: recusa sem tocar em nada', async () => {
    const m = make({ status: ' M package.json\n' });
    const job = await runJob(m);
    expect(job.state).toBe('failed');
    expect(job.error).toMatch(/mudanças locais não commitadas/);
    expect(stepStates(job).check).toBe('failed');
    expect(m.calls.some((c) => c.startsWith('git fetch') || c.startsWith('git merge ') || c.startsWith('npm'))).toBe(false);
  });

  it('branch com commits que a release não tem: recusa antes do merge', async () => {
    const m = make({ diverged: true });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'failed', error: expect.stringMatching(/commits que a v1\.1\.0 não tem/) });
    expect(m.calls.some((c) => c.startsWith('git merge --ff-only'))).toBe(false);
  });

  it('o branch já contém a release: nada a fazer', async () => {
    const m = make({ contains: true });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'done', message: expect.stringMatching(/já contém a v1\.1\.0/) });
    expect(m.calls.some((c) => c.startsWith('npm'))).toBe(false);
    expect(m.exits).toEqual([]);
  });

  it('fetch falhou ou tag que não existe: erro legível', async () => {
    const off = await runJob(make({ fetch: 128 }));
    expect(off).toMatchObject({ state: 'failed', error: expect.stringMatching(/git fetch falhou/), output: 'fatal: unable to access' });
    expect(stepStates(off).fetch).toBe('failed');
    expect((await runJob(make({ tag: null }))).error).toMatch(/tag v1\.1\.0 não foi encontrada/);
  });

  it('build falhou: volta o código e o dist/, não reinicia, mostra o fim da saída', async () => {
    const m = make({ build: { code: 1, out: 'linha 1\nerror TS2304: Cannot find name x\n' } });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'failed', rolledBack: true, output: 'linha 1\nerror TS2304: Cannot find name x' });
    expect(job.error).toMatch(/o build falhou/);
    expect(stepStates(job)).toMatchObject({ build: 'failed', restart: 'pending' });
    expect(m.calls).toContain(`git reset --keep ${OLD}`);
    expect(m.calls.some((c) => c.startsWith('npm ci'))).toBe(false);
    expect(m.dist).toEqual(['save', 'restore', 'drop']);
    expect(m.exits).toEqual([]);
  });

  it('npm ci falhou: volta o código e roda o npm ci de novo com o lock antigo', async () => {
    const m = make({ lockChanged: true, ci: [{ code: 1, out: 'EPERM' }, { code: 0, out: '' }] });
    const job = await runJob(m);
    expect(job).toMatchObject({ state: 'failed', rolledBack: true });
    expect(stepStates(job).deps).toBe('failed');
    expect(m.calls.filter((c) => c.startsWith('npm ci'))).toHaveLength(2);
    expect(m.calls).not.toContain('npm run build');
  });

  it('desfazer também falhou: diz o comando que resolve', async () => {
    const job = await runJob(make({ build: { code: 1, out: 'x' }, reset: 1 }));
    expect(job.rolledBack).toBe(false);
    expect(job.rollbackProblems?.[0]).toMatch(/git reset --keep aaaaaaaaaaaa/);
  });

  it('recusas: sem versão nova, já atualizando, Docker', async () => {
    expect(make({}, { status: () => ({ ...AVAILABLE, available: false }) }).applier.start()).toMatchObject({ status: 400, error: expect.stringMatching(/não há versão nova/) });
    const m = make({});
    let release!: () => void;
    const slow = new UpdateApplier({
      ...(m.applier as unknown as { opts: UpdateApplierOptions }).opts,
      run: async (cmd, args) => {
        if (cmd === 'npm') await new Promise<void>((r) => (release = r));
        return fakeRun({}).run(cmd, args);
      },
    });
    expect('job' in slow.start()).toBe(true);
    expect(slow.start()).toMatchObject({ status: 409 });
    await new Promise((r) => setTimeout(r, 0));
    release?.();
    await slow.idle();
    expect(make({}, { inDocker: true }).applier.start()).toMatchObject({ status: 400 });
  });
});

describe('auxiliares', () => {
  it('samePath: barras e maiúsculas do Windows', () => {
    expect(samePath('D:/Projetos/Mundo', 'd:\\projetos\\mundo\\', 'win32')).toBe(true);
    expect(samePath('/a/b', '/a/b/', 'linux')).toBe(true);
    expect(samePath('/a/B', '/a/b', 'linux')).toBe(false);
  });

  it('tailOutput: últimas 20 linhas, sem linhas vazias', () => {
    const out = Array.from({ length: 30 }, (_, i) => `l${i}`).join('\r\n');
    const tail = tailOutput(`${out}\n\n`).split('\n');
    expect(tail).toHaveLength(20);
    expect(tail[0]).toBe('l10');
    expect(tail.at(-1)).toBe('l29');
  });
});
