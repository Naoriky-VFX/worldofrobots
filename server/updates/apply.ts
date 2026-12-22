// "Atualizar agora" (Configurações › Sobre): leva esta pasta à release mais nova do GitHub, refaz o build e reinicia.
//
// Passos (um por vez; o estado vai para GET /api/updates/apply, que a página lê enquanto o botão trabalha):
//   1. check   a pasta é um clone git do nosso repositório (o do package.json), num branch, sem mudanças locais;
//   2. fetch   git fetch --tags origin e acha o commit da tag da release (vX.Y.Z);
//   3. merge   git merge --ff-only <commit da tag>: avança o branch atual até a release, sem criar commit e sem sair do
//              branch. Mais seguro que `git pull` (que pegaria commits ainda não publicados do main) e que `git checkout
//              <tag>` (que deixaria a pasta "solta", fora do branch, e quebraria o próximo git pull). Se o branch local tem
//              commits que a release não tem, o fast-forward é impossível: recusa e não mexe em nada;
//   4. deps    npm ci, só se o package-lock.json mudou entre o commit atual e o da release (no Windows, com o lock
//              mudado, recusa antes do merge: o npm ci com o servidor ligado pode travar num arquivo nativo em uso);
//   5. build   npm run build;
//   6. restart sob um serviço que religa (HABBLAUD_RESTART_ON_EXIT=1, gravado pela unit do systemd), encerra com o código
//              RESTART_EXIT_CODE e o serviço sobe a versão nova; sem serviço, não se encerra: pede para reiniciar à mão.
//
// Build que falha: o servidor em uso continua o mesmo (o código dele já está na memória). Antes do build o dist/ é
// copiado para <dataDir>/update-backup/; se npm ci ou o build falharem, o código volta ao commit anterior (git reset
// --keep, que nunca apaga mudança local), as dependências voltam (npm ci de novo, se tinham mudado) e o dist/ volta da
// cópia. Assim, um reinício depois da falha sobe a mesma versão de antes. (Montar o build numa pasta temporária exigiria
// mudar os scripts de build; a cópia de 13 MB do dist/ dá o mesmo resultado sem mexer neles.)
//
// Os testes injetam `run` (git e npm) e `dist` (a cópia): nada roda de verdade.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { UpdateApplyInfo, UpdateApplyJob, UpdateApplyStepId, UpdateStatus } from '../../shared/types';
import { errMsg, log } from '../log';
import { tr } from '../../shared/i18n';
import { parseGithubRepo, parseVersion } from './checker';

/** Código de saída do "reinicie com a versão nova" (EX_TEMPFAIL): a unit do systemd religa em qualquer código ≠ 0. */
export const RESTART_EXIT_CODE = 75;
/** Tempo para a página ver "Reiniciando…" antes de o processo sair. */
export const RESTART_DELAY_MS = 1_500;
/** Quantas linhas finais da saída do comando que falhou vão para a tela. */
const OUTPUT_LINES = 20;
const OUTPUT_MAX = 3_000;

const TIMEOUTS = { git: 120_000, ci: 15 * 60_000, build: 15 * 60_000 };

export interface RunResult {
  /** Código de saída (null: morto por tempo esgotado ou sinal). */
  code: number | null;
  /** stdout e stderr juntos. */
  out: string;
}

export type Runner = (cmd: 'git' | 'npm', args: string[], opts: { cwd: string; timeoutMs: number }) => Promise<RunResult>;

export interface DistBackup {
  /** Copia o dist/ atual (sem dist/, nada a guardar). */
  save(): void;
  /** Põe de volta a cópia. */
  restore(): void;
  /** Apaga a cópia. */
  drop(): void;
}

export interface UpdateApplierOptions {
  /** Pasta do Mundo dos Robôs (a do package.json). */
  root: string;
  /** "dono/nome" do package.json. */
  repo?: string;
  inDocker: boolean;
  /** npm run dev: o tsx watch já recarrega sozinho e não há dist/. */
  dev: boolean;
  /** Estado da verificação de versão nova (de onde sai a versão alvo). */
  status: () => UpdateStatus;
  /** Há um serviço que religa o processo quando ele sai (HABBLAUD_RESTART_ON_EXIT=1). */
  supervised: boolean;
  /** Encerra o servidor com o código dado (index.ts: o mesmo shutdown do Ctrl+C). */
  exit: (code: number) => void;
  run?: Runner;
  /** Sistema (os testes trocam); padrão process.platform. */
  platform?: NodeJS.Platform;
  /** Onde fica a cópia do dist/ durante a atualização (index.ts: <dataDir>/update-backup/dist). */
  backupDir?: string;
  dist?: DistBackup;
  now?: () => number;
  /** Agenda o reinício (os testes chamam na hora). */
  later?: (fn: () => void, ms: number) => void;
}

const STEPS: UpdateApplyStepId[] = ['check', 'fetch', 'merge', 'deps', 'build', 'restart'];

/** Falha que já tem texto para a tela. */
class StepError extends Error {
  constructor(
    message: string,
    readonly output?: string,
  ) {
    super(message);
  }
}

/** As últimas linhas de uma saída de comando, curtas o bastante para a tela. */
export function tailOutput(out: string): string {
  const lines = out.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const tail = lines.slice(-OUTPUT_LINES).join('\n');
  return tail.length > OUTPUT_MAX ? `…${tail.slice(-OUTPUT_MAX)}` : tail;
}

/** Mesmo caminho? (no Windows o git devolve D:/..., e maiúsculas não contam). */
export function samePath(a: string, b: string, platform: NodeJS.Platform = process.platform): boolean {
  const norm = (p: string) => {
    const r = resolve(p.trim()).replace(/[\\/]+$/, '');
    return platform === 'win32' ? r.replace(/\//g, '\\').toLowerCase() : r;
  };
  return norm(a) === norm(b);
}

export class UpdateApplier {
  private job: UpdateApplyJob | undefined;
  private current: Promise<void> = Promise.resolve();
  private readonly run: Runner;
  private readonly now: () => number;
  private readonly later: (fn: () => void, ms: number) => void;

  constructor(private readonly opts: UpdateApplierOptions) {
    this.run = opts.run ?? defaultRunner;
    this.now = opts.now ?? Date.now;
    this.later = opts.later ?? ((fn, ms) => void setTimeout(fn, ms));
  }

  /** Para a página: o botão pode aparecer? E o último trabalho (passos e resultado). */
  async info(): Promise<UpdateApplyInfo> {
    const job = this.job ? structuredClone(this.job) : undefined;
    const off = this.unsupported();
    if (off) return { supported: false, reason: off, job };
    // Durante a atualização não consulta o git (o git status poderia disputar o index.lock com o merge).
    if (this.running) return { supported: true, job };
    const clone = await this.inspect().then(
      (r) => r,
      (err: unknown) => ({ ok: false as const, supported: false, message: err instanceof StepError ? err.message : errMsg(err) }),
    );
    if (!clone.ok) return clone.supported ? { supported: true, blocked: clone.message, job } : { supported: false, reason: clone.message, job };
    return { supported: true, job };
  }

  get running(): boolean {
    return this.job?.state === 'running' || this.job?.state === 'restarting';
  }

  /**
   * Começa a atualização (não espera terminar). Devolve o trabalho novo, ou `error` com o motivo da recusa
   * (sem versão nova, já atualizando, instalação que o botão não sabe atualizar).
   */
  start(): { job: UpdateApplyJob } | { error: string; status: 409 | 400 } {
    if (this.running) return { error: tr('uma atualização já está em andamento'), status: 409 };
    const off = this.unsupported();
    if (off) return { error: off, status: 400 };
    const s = this.opts.status();
    const target = s.available && s.latest && parseVersion(s.latest) ? s.latest : undefined;
    if (!target) return { error: tr('não há versão nova para instalar (use "Verificar agora" antes)'), status: 400 };
    this.job = {
      state: 'running',
      target,
      startedAt: this.now(),
      steps: STEPS.map((id) => ({ id, state: 'pending' })),
    };
    const job = this.job;
    this.current = this.execute(job).catch((err: unknown) =>
      err instanceof StepError ? this.failJob(job, err.message, err.output) : this.failJob(job, errMsg(err)),
    );
    return { job: structuredClone(job) };
  }

  /** Por que o botão não serve para esta instalação (undefined: serve). */
  private unsupported(): string | undefined {
    if (this.opts.inDocker) return tr('no Docker, atualize pelo computador: git pull e npm run docker:up');
    if (this.opts.dev) return tr('em modo de desenvolvimento (npm run dev), atualize com git pull');
    if (!this.opts.repo) return tr('o package.json não aponta um repositório no GitHub');
    return undefined;
  }

  private async git(args: string[]): Promise<RunResult> {
    return this.run('git', args, { cwd: this.opts.root, timeoutMs: TIMEOUTS.git });
  }

  /**
   * Confere a pasta. `supported: false`: não é um clone do nosso repositório (o botão some); `supported: true` com
   * `ok: false`: é, mas não dá agora (mudanças locais, fora de um branch).
   */
  private async inspect(): Promise<{ ok: true; branch: string } | { ok: false; supported: boolean; message: string }> {
    const top = await this.git(['rev-parse', '--show-toplevel']).catch(() => ({ code: null, out: '' }) as RunResult);
    if (top.code !== 0 || !samePath(top.out.trim().split('\n')[0] ?? '', this.opts.root)) {
      return { ok: false, supported: false, message: tr('esta pasta não é um clone git do Mundo dos Robôs (ou o git não está instalado)') };
    }
    const origin = await this.git(['remote', 'get-url', 'origin']);
    const remote = origin.code === 0 ? parseGithubRepo(origin.out.trim()) : undefined;
    if (!remote || remote.toLowerCase() !== this.opts.repo!.toLowerCase()) {
      return { ok: false, supported: false, message: tr('o "origin" deste clone não é github.com/{0}', [this.opts.repo]) };
    }
    const head = await this.git(['symbolic-ref', '--quiet', '--short', 'HEAD']);
    const branch = head.out.trim();
    if (head.code !== 0 || !branch) {
      return { ok: false, supported: true, message: tr('a pasta não está num branch (git checkout main resolve)') };
    }
    const st = await this.git(['--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal']);
    if (st.code !== 0) return { ok: false, supported: true, message: tr('o git status falhou: {0}', [tailOutput(st.out) || String(st.code)]) };
    const changed = st.out.split('\n').map((l) => l.trimEnd()).filter(Boolean);
    if (changed.length) {
      const list = changed.slice(0, 5).map((l) => l.slice(3)).join(', ');
      const more = changed.length > 5 ? tr(' e mais {0}', [changed.length - 5]) : '';
      return {
        ok: false,
        supported: true,
        message: tr('há mudanças locais não commitadas ({0}{1}). Faça commit ou guarde-as (git stash) e tente de novo: a atualização não mexe em arquivo alterado.', [list, more]),
      };
    }
    return { ok: true, branch };
  }

  private step(job: UpdateApplyJob, id: UpdateApplyStepId, state: UpdateApplyJob['steps'][number]['state']): void {
    const s = job.steps.find((x) => x.id === id);
    if (s) s.state = state;
  }

  private async execute(job: UpdateApplyJob): Promise<void> {
    const root = this.opts.root;
    // 1. a pasta
    this.step(job, 'check', 'running');
    const clone = await this.inspect();
    if (!clone.ok) throw new StepError(clone.message);
    const old = (await this.git(['rev-parse', 'HEAD'])).out.trim();
    if (!/^[0-9a-f]{40,64}$/.test(old)) throw new StepError(tr('não deu para ler o commit atual'));
    this.step(job, 'check', 'done');

    // 2. a tag da release
    this.step(job, 'fetch', 'running');
    const fetched = await this.git(['fetch', '--tags', '--no-recurse-submodules', 'origin']);
    if (fetched.code !== 0) throw new StepError(tr('o git fetch falhou (sem internet?)'), tailOutput(fetched.out));
    let commit = '';
    for (const tag of [`v${job.target}`, job.target]) {
      const r = await this.git(['rev-parse', '--verify', '--quiet', `refs/tags/${tag}^{commit}`]);
      if (r.code === 0 && r.out.trim()) {
        commit = r.out.trim();
        break;
      }
    }
    if (!/^[0-9a-f]{40,64}$/.test(commit)) throw new StepError(tr('a tag v{0} não foi encontrada no GitHub', [job.target]));
    this.step(job, 'fetch', 'done');

    // 3. avança o branch até a release (só fast-forward)
    this.step(job, 'merge', 'running');
    if ((await this.git(['merge-base', '--is-ancestor', commit, 'HEAD'])).code === 0) {
      // O branch já contém a release (por exemplo, à frente dela): nada a instalar.
      for (const id of ['merge', 'deps', 'build', 'restart'] as const) this.step(job, id, 'skipped');
      job.state = 'done';
      job.message = tr('o código desta pasta já contém a v{0}; nada foi alterado', [job.target]);
      job.finishedAt = this.now();
      return;
    }
    if ((await this.git(['merge-base', '--is-ancestor', 'HEAD', commit])).code !== 0) {
      throw new StepError(tr('o branch {0} tem commits que a v{1} não tem: atualize à mão (git pull) para decidir o que fazer com eles', [clone.branch, job.target]));
    }
    const lockChanged = (await this.git(['diff', '--quiet', old, commit, '--', 'package-lock.json'])).code !== 0;
    // No Windows, o npm ci com o servidor ligado pode travar num arquivo nativo em uso: recusa antes de mexer em qualquer coisa.
    if (lockChanged && (this.opts.platform ?? process.platform) === 'win32') {
      throw new StepError(tr('Esta versão traz dependências novas. No Windows, pare o Mundo dos Robôs e rode: git pull && npm ci && npm run build'));
    }
    const merged = await this.git(['merge', '--ff-only', commit]);
    if (merged.code !== 0) throw new StepError(tr('o git merge --ff-only falhou'), tailOutput(merged.out));
    this.step(job, 'merge', 'done');

    // 4 e 5. dependências e build; se falhar, volta tudo como estava
    const dist = this.opts.dist ?? defaultDistBackup(join(root, 'dist'), this.opts.backupDir ?? join(tmpdir(), 'mundo-dos-robos-update-backup', 'dist'));
    try {
      dist.save();
    } catch (err) {
      await this.rollback(job, old, false, undefined);
      throw new StepError(tr('não deu para guardar uma cópia do dist/ ({0}); nada foi trocado', [errMsg(err)]));
    }
    if (lockChanged) {
      this.step(job, 'deps', 'running');
      const ci = await this.run('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { cwd: root, timeoutMs: TIMEOUTS.ci });
      if (ci.code !== 0) {
        this.step(job, 'deps', 'failed');
        await this.rollback(job, old, true, dist);
        throw new StepError(tr('o npm ci falhou; o código voltou para a versão anterior'), tailOutput(ci.out));
      }
      this.step(job, 'deps', 'done');
    } else this.step(job, 'deps', 'skipped');

    this.step(job, 'build', 'running');
    const built = await this.run('npm', ['run', 'build'], { cwd: root, timeoutMs: TIMEOUTS.build });
    if (built.code !== 0) {
      this.step(job, 'build', 'failed');
      await this.rollback(job, old, lockChanged, dist);
      throw new StepError(tr('o build falhou; o código voltou para a versão anterior e o servidor segue rodando a versão de antes'), tailOutput(built.out));
    }
    try {
      dist.drop();
    } catch (err) {
      log.warn(tr('Não deu para apagar a cópia do dist/ ({0}).', [errMsg(err)]));
    }
    this.step(job, 'build', 'done');

    // 6. reinício
    log.info(tr('⬆️  Mundo dos Robôs atualizado para a v{0} (build pronto).', [job.target]));
    if (this.opts.supervised) {
      this.step(job, 'restart', 'running');
      job.state = 'restarting';
      job.restart = 'auto';
      this.later(() => {
        log.info(tr('Reiniciando para subir a v{0}…', [job.target]));
        this.opts.exit(RESTART_EXIT_CODE);
      }, RESTART_DELAY_MS);
    } else {
      this.step(job, 'restart', 'skipped');
      job.state = 'done';
      job.restart = 'manual';
      job.message = tr('reinicie o Mundo dos Robôs para terminar');
      job.finishedAt = this.now();
    }
  }

  /** Volta o código (e as dependências e o dist/, se for o caso) ao estado de antes. Anota no trabalho o que não deu. */
  private async rollback(job: UpdateApplyJob, old: string, deps: boolean, dist: DistBackup | undefined): Promise<void> {
    const problems: string[] = [];
    const reset = await this.git(['reset', '--keep', old]);
    if (reset.code !== 0) problems.push(tr('o código não voltou (rode: git reset --keep {0})', [old.slice(0, 12)]));
    else if (deps) {
      const ci = await this.run('npm', ['ci', '--include=dev', '--no-audit', '--no-fund'], { cwd: this.opts.root, timeoutMs: TIMEOUTS.ci });
      if (ci.code !== 0) problems.push(tr('as dependências não voltaram (rode: npm ci)'));
    }
    if (dist) {
      try {
        dist.restore();
        dist.drop();
      } catch (err) {
        problems.push(tr('o dist/ não voltou ({0}; rode: npm run build)', [errMsg(err)]));
      }
    }
    job.rolledBack = problems.length === 0;
    if (problems.length) job.rollbackProblems = problems;
  }

  private failJob(job: UpdateApplyJob, message: string, output?: string): void {
    job.state = 'failed';
    job.error = message;
    if (output) job.output = output;
    job.finishedAt = this.now();
    const running = job.steps.find((s) => s.state === 'running');
    if (running) running.state = 'failed';
    log.warn(tr('Atualização para a v{0} falhou: {1}', [job.target, message]));
  }

  /** Espera o trabalho em andamento terminar (testes). */
  idle(): Promise<void> {
    return this.current;
  }
}

/** Roda git ou npm sem shell (no Windows o npm é um .cmd: precisa do shell, com argumentos fixos daqui). */
export const defaultRunner: Runner = (cmd, args, { cwd, timeoutMs }) =>
  new Promise((ok) => {
    const win = process.platform === 'win32';
    const child = spawn(cmd, args, { cwd, shell: win && cmd === 'npm', windowsHide: true, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
    let out = '';
    const add = (c: Buffer) => {
      out += c.toString('utf8');
      if (out.length > 200_000) out = out.slice(-100_000);
    };
    child.stdout?.on('data', add);
    child.stderr?.on('data', add);
    const timer = setTimeout(() => child.kill(), timeoutMs);
    child.on('error', (err) => {
      clearTimeout(timer);
      ok({ code: null, out: `${out}\n${errMsg(err)}` });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      ok({ code, out });
    });
  });

/** Cópia do dist/ em `backupDir` (fora da pasta do projeto, para não sujar o git status). */
export function defaultDistBackup(distDir: string, backupDir: string): DistBackup {
  return {
    save() {
      rmSync(backupDir, { recursive: true, force: true });
      if (existsSync(distDir)) cpSync(distDir, backupDir, { recursive: true });
    },
    restore() {
      if (!existsSync(backupDir)) return;
      rmSync(distDir, { recursive: true, force: true });
      cpSync(backupDir, distDir, { recursive: true });
    },
    drop() {
      rmSync(backupDir, { recursive: true, force: true });
    },
  };
}
