// (Mundo dos Robôs) Vigia do Antigravity: põe no escritório as conversas abertas do Antigravity, sem hook e sem
// mexer no Antigravity. A cada `intervaloMs` olha as pastas de conversas; o banco que mudou é lido (reader.ts) e
// vira eventos da fonte de agentes externos (sources/external/), a mesma porta de qualquer ferramenta:
//   - conversa nova com pasta de projeto: `start` (o robô chega na sala do projeto);
//   - ferramenta nova: `activity` com o resumo que o Antigravity mostra (o robô trabalha);
//   - banco parado por `paradoMs`: `idle` (o robô vai passear).
// A conversa some sozinha pelo prazo da fonte externa (HABBLAUD_EXTERNAL_TTL). Subagentes (o navegador) entram como
// robôs próprios, com o título "Subagente do Antigravity".
//
// Pastas: ~/.gemini/antigravity/conversations e ~/.gemini/antigravity-cli/conversations, ou HABBLAUD_ANTIGRAVITY_DIRS
// (separadas por `;` no Windows e `:` nos outros). HABBLAUD_ANTIGRAVITY=0 desliga.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import type { ActivityKind } from '../../../shared/types';
import { tr } from '../../../shared/i18n';
import { errMsg, log } from '../../log';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { lerConversa, type AbrirBanco, type ConversaAgy } from './reader';

export const AGY_TOOL = 'antigravity';
const AGY_LABEL = 'Antigravity';
const ID_RE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.db$/;

/** Pastas de conversas do Antigravity desta máquina (as que existem). */
export function pastasAntigravity(env: NodeJS.ProcessEnv, home: string): string[] {
  const dadas = env.HABBLAUD_ANTIGRAVITY_DIRS?.split(delimiter).map((s) => s.trim()).filter(Boolean);
  const lista = dadas?.length
    ? dadas
    : [join(home, '.gemini', 'antigravity', 'conversations'), join(home, '.gemini', 'antigravity-cli', 'conversations')];
  return lista.filter((p) => existsSync(p));
}

/** Tipo de atividade pelo nome da ferramenta do Antigravity. */
export function tipoDaFerramenta(nome: string): ActivityKind {
  const n = nome.toLowerCase();
  if (/browser|chrome|devtools|webview|page|screenshot/.test(n)) return 'browser';
  if (/command|terminal|shell/.test(n)) return 'run';
  if (/grep|search|find|codebase/.test(n)) return 'search';
  if (/read_url|web|fetch|url/.test(n)) return 'web';
  if (/write|create_file/.test(n)) return 'write';
  if (/replace|edit|patch/.test(n)) return 'edit';
  if (/view|read|list_dir|list/.test(n)) return 'read';
  if (/message|notify/.test(n)) return 'communicate';
  if (/subagent|invoke/.test(n)) return 'delegate';
  if (/^mcp_/.test(n)) return 'mcp';
  return 'other';
}

interface Estado {
  mtime: number;
  ultimoIdx: number;
  /** Já mandou `start` (tem pasta). */
  entrou: boolean;
  trabalhando: boolean;
  cwd?: string;
}

export interface AntigravityWatcherOptions {
  live: ExternalLive;
  pastas: string[];
  abrir: AbrirBanco;
  now?: () => number;
  /** Intervalo da varredura (padrão 4 s). */
  intervaloMs?: number;
  /** Sem mudança no banco por esse tempo, o robô para de trabalhar (padrão 45 s). */
  paradoMs?: number;
  /** Só conversas mexidas nessa janela entram (padrão 30 min, o prazo da fonte externa). */
  janelaMs?: number;
}

export class AntigravityWatcher {
  private readonly estados = new Map<string, Estado>();
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly now: () => number;
  private readonly paradoMs: number;
  private readonly janelaMs: number;

  constructor(private readonly opts: AntigravityWatcherOptions) {
    this.now = opts.now ?? Date.now;
    this.paradoMs = opts.paradoMs ?? 45_000;
    this.janelaMs = opts.janelaMs ?? 30 * 60_000;
  }

  start(): void {
    if (this.timer) return;
    this.varrer();
    this.timer = setInterval(() => this.varrer(), this.opts.intervaloMs ?? 4_000);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Uma varredura (os testes chamam direto). */
  varrer(): void {
    const agora = this.now();
    for (const pasta of this.opts.pastas) {
      let nomes: string[];
      try {
        nomes = readdirSync(pasta);
      } catch {
        continue;
      }
      const ids = new Set(nomes.map((n) => ID_RE.exec(n)?.[1]).filter((x): x is string => !!x));
      for (const id of ids) {
        const arquivo = join(pasta, `${id}.db`);
        let mtime: number;
        try {
          mtime = statSync(arquivo).mtimeMs;
        } catch {
          continue;
        }
        // O Antigravity grava em modo WAL: enquanto trabalha, só o <id>.db-wal muda; o .db só muda quando o SQLite
        // passa o WAL para ele (minutos depois). A hora que vale é a mais nova dos dois.
        try {
          mtime = Math.max(mtime, statSync(`${arquivo}-wal`).mtimeMs);
        } catch {
          // sem WAL: vale a hora do .db
        }
        const chave = `${pasta}|${id}`;
        const e = this.estados.get(chave);
        if (!e && agora - mtime > this.janelaMs) continue;
        try {
          if (!e || e.mtime !== mtime) this.mudou(chave, arquivo, id, mtime, agora, e, (x) => ids.has(x));
          else if (e.trabalhando && agora - mtime > this.paradoMs) this.parar(id, e);
        } catch (err) {
          // Banco em gravação ou formato novo: tenta de novo na próxima varredura.
          log.warnOnce(`agy:${id}`, tr('Antigravity: não deu para ler a conversa {0} ({1}).', [id.slice(0, 8), errMsg(err)]));
        }
      }
    }
  }

  private mudou(chave: string, arquivo: string, id: string, mtime: number, agora: number, e: Estado | undefined, existe: (id: string) => boolean): void {
    const novo = !e;
    const c = lerConversa(this.opts.abrir, arquivo, id, e?.ultimoIdx ?? -1, existe);
    const est: Estado = e ?? { mtime, ultimoIdx: -1, entrou: false, trabalhando: false };
    est.mtime = mtime;
    est.ultimoIdx = Math.max(est.ultimoIdx, c.ultimoIdx);
    this.estados.set(chave, est);
    if (!c.cwd) return;
    est.cwd = c.cwd;
    const recente = agora - mtime <= this.paradoMs;
    if (!est.entrou) {
      if (!this.enviar({ ...this.base(c), event: 'start', title: this.titulo(c) })) return;
      est.entrou = true;
    }
    // Primeira vez que vemos a conversa: não repete o histórico, só a última ferramenta (se ainda está trabalhando).
    const ferramentas = novo ? (recente ? c.ferramentas.slice(-1) : []) : c.ferramentas;
    for (const f of ferramentas) {
      this.enviar({ ...this.base(c), event: 'activity', kind: tipoDaFerramenta(f.nome), text: f.resumo || f.nome, detail: f.nome });
      est.trabalhando = true;
    }
    if (est.trabalhando && !recente) this.parar(c.id, est);
  }

  private parar(id: string, e: Estado): void {
    this.enviar({ tool: AGY_TOOL, toolLabel: AGY_LABEL, session: id, cwd: e.cwd, event: 'idle' });
    e.trabalhando = false;
  }

  private base(c: ConversaAgy): Pick<ExternalEvent, 'tool' | 'toolLabel' | 'session' | 'cwd'> {
    return { tool: AGY_TOOL, toolLabel: AGY_LABEL, session: c.id, cwd: c.cwd };
  }

  private titulo(c: ConversaAgy): string {
    return c.mae ? tr('Subagente do Antigravity') : AGY_LABEL;
  }

  private enviar(ev: ExternalEvent): boolean {
    const r = this.opts.live.applyEvent(ev);
    if (!r.ok) log.warn(tr('Antigravity: evento recusado ({0}).', [r.error]));
    return r.ok;
  }
}
