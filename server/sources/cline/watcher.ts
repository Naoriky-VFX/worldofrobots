// (Mundo dos Robôs) Vigias da família Cline, sem configurar nada:
//   - Cline (extensão e CLI, versão 4+): ~/.cline/data/db/sessions.db (tabela sessions: pasta, modelo, status,
//     subagente, caminho das mensagens) + <sessão>.messages.json (mensagens no formato do Claude, blocos tool_use);
//   - Roo Code (e o Cline antigo, que grava igual): <globalStorage>/<extensão>/tasks/<id>/ui_messages.json +
//     history_item.json (pasta e título).
// Lê só sessões e mensagens: nunca secrets.json, globalState.json nem nada de conta. Cada sessão mexida há pouco vira
// `start` na sala da pasta; cada ferramenta nova, `activity` no formato do Claude Code; fim de tarefa ou arquivo
// parado por `paradoMs`, `idle`.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tr } from '../../../shared/i18n';
import { errMsg, log } from '../../log';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';

/** Nome de ferramenta de qualquer agente da família Cline -> nome do Claude Code (pelo sentido do nome). */
export function nomeClaude(nome: string): string {
  const n = nome.toLowerCase().replace(/[^a-z]/g, '');
  if (/websearch|searchweb/.test(n)) return 'WebSearch';
  if (/browser|webfetch|webextract|fetchurl/.test(n)) return 'WebFetch';
  if (/command|exec|terminal|shell|bash|runcmd|runcode/.test(n)) return 'Bash';
  if (/^(read|view|open)|readfile|readfiles/.test(n)) return 'Read';
  if (/newfile|createfile|writeto|write/.test(n)) return 'Write';
  if (/edit|diff|replace|patch|insert|apply|editor/.test(n)) return 'Edit';
  if (/search|grep|find|codebase/.test(n)) return 'Grep';
  if (/list|glob/.test(n)) return 'Glob';
  if (/browser|fetch|web|url/.test(n)) return 'WebFetch';
  if (/subagent|newtask|spawn|delegate/.test(n)) return 'Agent';
  if (/question|followup|clarify|^ask/.test(n)) return 'AskUserQuestion';
  return nome;
}

/** Entrada da ferramenta com os campos que o descritivo do Claude Code lê (command, file_path, pattern, url). */
export function entradaClaude(input: Record<string, unknown>): Record<string, unknown> {
  const o = { ...input };
  const primeiro = (v: unknown) => (Array.isArray(v) ? v.find((x) => typeof x === 'string') : typeof v === 'string' ? v : undefined);
  if (o.command === undefined) {
    const c = primeiro(o.commands);
    if (c) o.command = Array.isArray(o.commands) && o.commands.length > 1 ? `${c} (+${o.commands.length - 1})` : c;
  }
  if (o.file_path === undefined) {
    const f = primeiro(o.path) ?? primeiro(o.filePath) ?? primeiro(o.file_paths) ?? primeiro(o.paths) ?? primeiro(o.files);
    if (f) o.file_path = f;
  }
  if (o.pattern === undefined && typeof o.regex === 'string') o.pattern = o.regex;
  if (o.pattern === undefined && typeof o.query === 'string') o.pattern = o.query;
  return o;
}

export interface ClineWatcherBase {
  live: ExternalLive;
  now?: () => number;
  intervaloMs?: number;
  paradoMs?: number;
  janelaMs?: number;
}

export interface Estado {
  cwd: string;
  /** Data do arquivo de mensagens já lido. */
  mtime: number;
  /** Instante da última mensagem já mostrada. */
  ts: number;
  trabalhando: boolean;
  visto: number;
}

/** O que é comum aos vigias de sessões (família Cline, Copilot): relógio, estados, envio e o "parou" por tempo. */
export abstract class VigiaCline {
  protected readonly sessoes = new Map<string, Estado>();
  protected readonly now: () => number;
  protected readonly paradoMs: number;
  protected readonly janelaMs: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    protected readonly base: ClineWatcherBase,
    private readonly tool: string,
    protected readonly label: string,
  ) {
    this.now = base.now ?? Date.now;
    this.paradoMs = base.paradoMs ?? 45_000;
    this.janelaMs = base.janelaMs ?? 30 * 60_000;
  }

  start(): void {
    if (this.timer) return;
    this.varrerComCuidado();
    this.timer = setInterval(() => this.varrerComCuidado(), this.base.intervaloMs ?? 4_000);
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
      log.warnOnce(`${this.tool}-varrer`, tr('{0}: não deu para ler as sessões ({1}).', [this.label, errMsg(err)]));
    }
  }

  abstract varrer(): void;

  /** Primeira vez que a sessão aparece: entra na sala. */
  protected entrar(id: string, cwd: string, titulo: string, modelo?: string): Estado | undefined {
    if (!this.enviar({ ...this.ids(id, cwd), event: 'start', title: titulo, model: modelo })) return undefined;
    const e: Estado = { cwd, mtime: 0, ts: this.now() - this.paradoMs, trabalhando: false, visto: this.now() };
    this.sessoes.set(id, e);
    return e;
  }

  protected ferramenta(id: string, e: Estado, nome: string, input: Record<string, unknown>): void {
    this.enviar({ ...this.ids(id, e.cwd), event: 'activity', toolName: nomeClaude(nome), input: entradaClaude(input) });
    e.trabalhando = true;
  }

  protected pensando(id: string, e: Estado): void {
    if (e.trabalhando) return;
    this.enviar({ ...this.ids(id, e.cwd), event: 'activity', kind: 'think', text: tr('Pensando') });
    e.trabalhando = true;
  }

  protected parar(id: string, e: Estado): void {
    if (!e.trabalhando) return;
    this.enviar({ ...this.ids(id, e.cwd), event: 'idle' });
    e.trabalhando = false;
  }

  /** A sessão acabou: o robô sai do mundo. */
  protected sair(id: string, e: Estado): void {
    this.enviar({ ...this.ids(id, e.cwd), event: 'end' });
    e.trabalhando = false;
  }

  /** Sessões quietas por `paradoMs` param; fora da janela, são esquecidas. */
  protected arrumar(agora: number): void {
    for (const [id, e] of this.sessoes) {
      if (agora - e.mtime > this.paradoMs) this.parar(id, e);
      if (agora - Math.max(e.mtime, e.visto) > this.janelaMs) this.sessoes.delete(id);
    }
  }

  private ids(session: string, cwd: string): Pick<ExternalEvent, 'tool' | 'toolLabel' | 'session' | 'cwd'> {
    return { tool: this.tool, toolLabel: this.label, session, cwd };
  }

  private enviar(ev: ExternalEvent): boolean {
    const r = this.base.live.applyEvent(ev);
    if (!r.ok) log.warn(tr('{0}: evento recusado ({1}).', [this.label, r.error]));
    return r.ok;
  }
}

function lerJson(arquivo: string): unknown {
  return JSON.parse(readFileSync(arquivo, 'utf8'));
}

// ---------------------------------------------------------------- Cline 4+ (~/.cline/data)

/** Banco de sessões do Cline desta máquina, se existir. */
export function bancoCline(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [env.HABBLAUD_CLINE_DB, env.CLINE_DIR && join(env.CLINE_DIR, 'data', 'db', 'sessions.db'), join(home, '.cline', 'data', 'db', 'sessions.db')];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

interface LinhaCline {
  session_id: string;
  status: string | null;
  model: string | null;
  cwd: string | null;
  is_subagent: number | null;
  prompt: string | null;
  metadata_json: string | null;
  messages_path: string | null;
  updated_at: string | null;
}

interface MensagemCline {
  role?: string;
  ts?: number;
  content?: Array<{ type?: string; name?: string; input?: unknown }>;
}

export class ClineWatcher extends VigiaCline {
  constructor(private readonly opts: ClineWatcherBase & { arquivo: string; abrir: AbrirBanco }) {
    super(opts, 'cline', 'Cline');
  }

  varrer(): void {
    const agora = this.now();
    const db = this.opts.abrir(this.opts.arquivo);
    let linhas: LinhaCline[];
    try {
      const desde = new Date(agora - this.janelaMs).toISOString();
      linhas = db
        .prepare('SELECT session_id, status, model, cwd, is_subagent, prompt, metadata_json, messages_path, updated_at FROM sessions WHERE updated_at > ?')
        .all(desde) as unknown as LinhaCline[];
    } finally {
      db.close();
    }
    for (const s of linhas) {
      if (typeof s.session_id !== 'string' || !s.cwd) continue;
      let e = this.sessoes.get(s.session_id);
      if (!e) {
        const titulo = s.is_subagent ? tr('Subagente do {0}', [this.label]) : tituloCline(s) || this.label;
        e = this.entrar(s.session_id, s.cwd, titulo, s.model ?? undefined);
        if (!e) continue;
      }
      e.visto = agora;
      if (s.messages_path) this.lerMensagens(s.session_id, e, s.messages_path);
      if (s.status && s.status !== 'running') this.parar(s.session_id, e);
    }
    this.arrumar(agora);
  }

  private lerMensagens(id: string, e: Estado, arquivo: string): void {
    let mtime: number;
    try {
      mtime = statSync(arquivo).mtimeMs;
    } catch {
      return;
    }
    if (mtime === e.mtime) return;
    let dados: unknown;
    try {
      dados = lerJson(arquivo);
    } catch {
      return; // no meio de uma gravação: lê na próxima volta
    }
    e.mtime = mtime;
    const msgs = (Array.isArray(dados) ? dados : ((dados as { messages?: unknown }).messages ?? [])) as MensagemCline[];
    let ultimo = e.ts;
    for (const m of msgs) {
      const ts = Number(m.ts) || 0;
      if (ts <= e.ts) continue;
      ultimo = Math.max(ultimo, ts);
      if (m.role === 'user') this.pensando(id, e);
      for (const b of m.content ?? []) {
        if (b.type === 'tool_use' && typeof b.name === 'string') this.ferramenta(id, e, b.name, (b.input && typeof b.input === 'object' ? b.input : {}) as Record<string, unknown>);
      }
    }
    e.ts = ultimo;
  }
}

function tituloCline(s: LinhaCline): string | undefined {
  try {
    const t = (JSON.parse(s.metadata_json ?? '{}') as { title?: unknown }).title;
    if (typeof t === 'string' && t.trim()) return t.trim().slice(0, 120);
  } catch {
    /* sem metadados */
  }
  return s.prompt?.trim().slice(0, 120) || undefined;
}

// ---------------------------------------------------------------- Roo Code (formato clássico do Cline)

/** Pastas de tarefas dos agentes da família Cline no formato clássico (Roo Code; o Cline antigo grava igual). */
export function pastasTarefas(env: NodeJS.ProcessEnv, home: string): Array<{ pasta: string; tool: string; label: string }> {
  const appData = env.APPDATA ?? (process.platform === 'darwin' ? join(home, 'Library', 'Application Support') : join(home, '.config'));
  const saida: Array<{ pasta: string; tool: string; label: string }> = [];
  for (const editor of ['Code', 'Code - Insiders', 'Cursor', 'Windsurf', 'VSCodium']) {
    const gs = join(appData, editor, 'User', 'globalStorage');
    for (const [ext, tool, label] of [
      ['rooveterinaryinc.roo-cline', 'roo', 'Roo Code'],
      ['saoudrizwan.claude-dev', 'cline', 'Cline'],
    ] as const) {
      const pasta = join(gs, ext, 'tasks');
      if (existsSync(pasta)) saida.push({ pasta, tool, label });
    }
  }
  return saida;
}

interface MensagemUi {
  ts?: number;
  type?: string;
  ask?: string;
  say?: string;
  text?: string;
}

const FIM_UI = new Set(['completion_result', 'resume_task', 'resume_completed_task', 'api_req_failed', 'mistake_limit_reached']);

export class TarefasWatcher extends VigiaCline {
  constructor(private readonly opts: ClineWatcherBase & { pasta: string; tool: string; label: string }) {
    super(opts, opts.tool, opts.label);
  }

  varrer(): void {
    const agora = this.now();
    for (const d of readdirSync(this.opts.pasta, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const dir = join(this.opts.pasta, d.name);
      const ui = join(dir, 'ui_messages.json');
      let mtime: number;
      try {
        mtime = statSync(ui).mtimeMs;
      } catch {
        continue;
      }
      if (agora - mtime > this.janelaMs) continue;
      let e = this.sessoes.get(d.name);
      if (e && e.mtime === mtime) continue;
      if (!e) {
        const h = this.historico(dir);
        if (!h?.workspace) continue; // sem pasta (Cline antigo sem history_item.json): não dá para pôr na sala
        e = this.entrar(d.name, h.workspace, h.task?.trim().slice(0, 120) || this.label);
        if (!e) continue;
      }
      let msgs: MensagemUi[];
      try {
        msgs = lerJson(ui) as MensagemUi[];
      } catch {
        continue;
      }
      e.mtime = mtime;
      e.visto = agora;
      let ultimo = e.ts;
      for (const m of Array.isArray(msgs) ? msgs : []) {
        const ts = Number(m.ts) || 0;
        if (ts <= e.ts) continue;
        ultimo = Math.max(ultimo, ts);
        const tipo = m.ask ?? m.say;
        if (tipo === 'tool') {
          try {
            const t = JSON.parse(m.text ?? '{}') as Record<string, unknown>;
            if (typeof t.tool === 'string') this.ferramenta(d.name, e, t.tool, t);
          } catch {
            /* texto cortado */
          }
        } else if (tipo === 'command' && m.text) this.ferramenta(d.name, e, 'execute_command', { command: m.text });
        else if (tipo === 'api_req_started') this.pensando(d.name, e);
        else if (tipo && FIM_UI.has(tipo)) this.parar(d.name, e);
      }
      e.ts = ultimo;
    }
    this.arrumar(agora);
  }

  private historico(dir: string): { workspace?: string; task?: string } | undefined {
    try {
      return lerJson(join(dir, 'history_item.json')) as { workspace?: string; task?: string };
    } catch {
      return undefined;
    }
  }
}
