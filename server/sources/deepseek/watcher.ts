// (Mundo dos Robôs) Vigia do DeepSeek Harness (CLI `dsh` e app): cada sessão fica em
// ~/.dsh/sessions/<pasta>/session-<uuid>/session.v4.jsonl.zstd, um JSONL comprimido com zstd. A primeira linha
// (`session`) traz a pasta (cwd) e a profundidade de delegação (subagente); depois vêm `model/selection`,
// `session/title`, `turn/start`, `tool/call` (nome + argumentos JSON) e `turn/end`.
// Este vigia olha a data dos arquivos a cada `intervaloMs`, relê só o que mudou e manda pela fonte externa:
//   - sessão mexida há pouco: `start` na sala da pasta;  - `tool/call` novo: `activity` no formato do Claude Code;
//   - `turn/end` ou arquivo parado por `paradoMs`: `idle`.
// Não lê .credentials.yaml nem nada fora de sessions/.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tr } from '../../../shared/i18n';
import { errMsg, log } from '../../log';
import type { ExternalEvent, ExternalLive } from '../external/source';

export const DSH_TOOL = 'deepseek';
const DSH_LABEL = 'DeepSeek Harness';
const ARQUIVO = 'session.v4.jsonl.zstd';

/** Pasta das sessões do DeepSeek Harness, se existir. */
export function pastaDsh(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [env.HABBLAUD_DSH_DIR, env.DSH_HOME && join(env.DSH_HOME, 'sessions'), join(home, '.dsh', 'sessions')];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

/** Nomes do DeepSeek Harness -> nomes do Claude Code (mesmo texto e ícone no mapa). */
const NOMES: Record<string, string> = {
  pwsh: 'Bash',
  bash: 'Bash',
  shell: 'Bash',
  read: 'Read',
  read_image: 'Read',
  write: 'Write',
  edit: 'Edit',
  grep: 'Grep',
  glob: 'Glob',
  web_fetch: 'WebFetch',
  web_search: 'WebSearch',
  ask_user_question: 'AskUserQuestion',
  skill: 'Skill',
};

/** Ferramenta de uma linha `tool/call`, no formato do Claude Code. */
export function ferramentaDsh(nome: string, argumentos: unknown): { toolName: string; input: Record<string, unknown> } {
  let input: Record<string, unknown> = {};
  if (typeof argumentos === 'string') {
    try {
      const o = JSON.parse(argumentos);
      if (o && typeof o === 'object') input = o as Record<string, unknown>;
    } catch {
      /* argumentos cortados: fica só o nome */
    }
  } else if (argumentos && typeof argumentos === 'object') input = argumentos as Record<string, unknown>;
  const toolName = NOMES[nome] ?? nome;
  if (toolName === 'WebSearch' && input.query === undefined && Array.isArray(input.queries)) input = { ...input, query: input.queries.filter((q) => typeof q === 'string').join(' · ') };
  return { toolName, input };
}

interface Linha {
  type?: string;
  seq?: number;
  time?: number;
  cwd?: string;
  delegationDepth?: number;
  data?: { model?: string; title?: string; name?: string; arguments?: unknown };
}

/** O que interessa de um trecho de sessão a partir de `desdeSeq`. */
export interface LeituraDsh {
  cwd?: string;
  sub: boolean;
  titulo?: string;
  modelo?: string;
  ultimoSeq: number;
  eventos: Array<{ tipo: 'tool'; time: number; toolName: string; input: Record<string, unknown> } | { tipo: 'fim'; time: number } | { tipo: 'inicio'; time: number }>;
}

export function lerSessaoDsh(texto: string, desdeSeq: number): LeituraDsh {
  const r: LeituraDsh = { sub: false, ultimoSeq: desdeSeq, eventos: [] };
  for (const l of texto.split('\n')) {
    if (!l.trim()) continue;
    let o: Linha;
    try {
      o = JSON.parse(l);
    } catch {
      continue; // linha ainda sendo escrita
    }
    if (o.type === 'session') {
      if (typeof o.cwd === 'string') r.cwd = o.cwd;
      r.sub = Number(o.delegationDepth) > 0;
      continue;
    }
    if ((o.type === 'model/selection' || o.type === 'request/context') && typeof o.data?.model === 'string') r.modelo = o.data.model;
    if (o.type === 'session/title' && typeof o.data?.title === 'string') r.titulo = o.data.title;
    const seq = Number(o.seq);
    if (!Number.isFinite(seq) || seq <= desdeSeq) continue;
    r.ultimoSeq = Math.max(r.ultimoSeq, seq);
    const time = Number(o.time) || 0;
    if (o.type === 'tool/call' && typeof o.data?.name === 'string') r.eventos.push({ tipo: 'tool', time, ...ferramentaDsh(o.data.name, o.data.arguments) });
    else if (o.type === 'turn/end') r.eventos.push({ tipo: 'fim', time });
    else if (o.type === 'turn/start') r.eventos.push({ tipo: 'inicio', time });
  }
  return r;
}

export type Descomprimir = (b: Buffer) => Buffer;

export interface DshWatcherOptions {
  live: ExternalLive;
  pasta: string;
  descomprimir: Descomprimir;
  now?: () => number;
  intervaloMs?: number;
  paradoMs?: number;
  janelaMs?: number;
}

interface Estado {
  cwd: string;
  mtime: number;
  seq: number;
  trabalhando: boolean;
}

export class DshWatcher {
  private readonly sessoes = new Map<string, Estado>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly now: () => number;
  private readonly paradoMs: number;
  private readonly janelaMs: number;

  constructor(private readonly opts: DshWatcherOptions) {
    this.now = opts.now ?? Date.now;
    this.paradoMs = opts.paradoMs ?? 45_000;
    this.janelaMs = opts.janelaMs ?? 30 * 60_000;
  }

  start(): void {
    if (this.timer) return;
    this.varrerComCuidado();
    this.timer = setInterval(() => this.varrerComCuidado(), this.opts.intervaloMs ?? 4_000);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private varrerComCuidado(): void {
    try {
      this.varrer();
    } catch (err) {
      log.warnOnce('dsh-pasta', tr('DeepSeek Harness: não deu para ler as sessões ({0}).', [errMsg(err)]));
    }
  }

  /** Uma varredura (os testes chamam direto). */
  varrer(): void {
    const agora = this.now();
    for (const projeto of readdirSync(this.opts.pasta, { withFileTypes: true })) {
      if (!projeto.isDirectory()) continue;
      const dirProjeto = join(this.opts.pasta, projeto.name);
      for (const s of readdirSync(dirProjeto, { withFileTypes: true })) {
        if (!s.isDirectory() || !s.name.startsWith('session-')) continue;
        const arquivo = join(dirProjeto, s.name, ARQUIVO);
        let mtime: number;
        try {
          mtime = statSync(arquivo).mtimeMs;
        } catch {
          continue;
        }
        const e = this.sessoes.get(s.name);
        if (agora - mtime > this.janelaMs) {
          if (e) this.sessoes.delete(s.name);
          continue;
        }
        if (!e || mtime !== e.mtime) this.ler(s.name, arquivo, mtime, agora);
      }
    }
    for (const [id, e] of this.sessoes) {
      if (e.trabalhando && agora - e.mtime > this.paradoMs) {
        this.enviar({ ...this.base(id, e.cwd), event: 'idle' });
        e.trabalhando = false;
      }
    }
  }

  private ler(id: string, arquivo: string, mtime: number, agora: number): void {
    let texto: string;
    try {
      texto = this.opts.descomprimir(readFileSync(arquivo)).toString('utf8');
    } catch (err) {
      // Arquivo no meio de uma gravação: tenta de novo na próxima volta (mtime não avança).
      log.warnOnce(`dsh-${id}`, tr('DeepSeek Harness: não deu para ler a sessão {0} ({1}).', [id, errMsg(err)]));
      return;
    }
    let e = this.sessoes.get(id);
    const r = lerSessaoDsh(texto, e?.seq ?? -1);
    if (!e) {
      if (!r.cwd) return;
      const titulo = r.sub ? tr('Subagente do DeepSeek Harness') : r.titulo?.trim() || DSH_LABEL;
      if (!this.enviar({ ...this.base(id, r.cwd), event: 'start', title: titulo, model: r.modelo })) return;
      e = { cwd: r.cwd, mtime, seq: r.ultimoSeq, trabalhando: false };
      this.sessoes.set(id, e);
      // Primeira vez: do histórico, só o turno em andamento (o que veio depois do último fim) e só se for recente.
      const fim = r.eventos.map((ev) => ev.tipo).lastIndexOf('fim');
      r.eventos = r.eventos.slice(fim + 1).filter((ev) => agora - ev.time <= this.paradoMs);
    }
    e.mtime = mtime;
    e.seq = r.ultimoSeq;
    for (const ev of r.eventos) {
      if (ev.tipo === 'tool') {
        this.enviar({ ...this.base(id, e.cwd), event: 'activity', toolName: ev.toolName, input: ev.input });
        e.trabalhando = true;
      } else if (ev.tipo === 'fim' && e.trabalhando) {
        this.enviar({ ...this.base(id, e.cwd), event: 'idle' });
        e.trabalhando = false;
      } else if (ev.tipo === 'inicio' && !e.trabalhando) {
        this.enviar({ ...this.base(id, e.cwd), event: 'activity', kind: 'think', text: tr('Pensando') });
        e.trabalhando = true;
      }
    }
  }

  private base(session: string, cwd: string): Pick<ExternalEvent, 'tool' | 'toolLabel' | 'session' | 'cwd'> {
    return { tool: DSH_TOOL, toolLabel: DSH_LABEL, session, cwd };
  }

  private enviar(ev: ExternalEvent): boolean {
    const r = this.opts.live.applyEvent(ev);
    if (!r.ok) log.warn(tr('DeepSeek Harness: evento recusado ({0}).', [r.error]));
    return r.ok;
  }
}
