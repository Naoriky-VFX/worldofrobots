// (Mundo dos Robôs) Vigia do OpenCode pelo banco local, sem servidor e sem configurar nada: o app, o CLI e a extensão
// do VS Code gravam tudo em ~/.local/share/opencode/opencode.db (ou OPENCODE_DATA_DIR / HABBLAUD_OPENCODE_DB).
// A cada `intervaloMs` lê SÓ as tabelas session_v2 (sessões) e session_part (ferramentas) — nunca as de conta,
// credencial ou segredo do mesmo banco — e manda pela fonte de agentes externos (sources/external/):
//   - sessão mexida há pouco: `start` na sala da pasta dela (subagente = sessão com parent_id);
//   - ferramenta nova: `activity` no formato do Claude Code (describeOpenCodeTool), o mesmo texto da fonte ao vivo;
//   - sessão parada por `paradoMs`: `idle`.
// Com HABBLAUD_OPENCODE_URL (a fonte ao vivo de sources/opencode/source.ts) este vigia não liga, para não duplicar.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tr } from '../../../shared/i18n';
import { errMsg, log } from '../../log';
import type { AbrirBanco } from '../antigravity/reader';
import type { ExternalEvent, ExternalLive } from '../external/source';
import { describeOpenCodeTool } from './activity';

export const OC_TOOL = 'opencode';
const OC_LABEL = 'OpenCode';

/** O banco do OpenCode desta máquina, se existir. */
export function bancoOpenCode(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [
    env.HABBLAUD_OPENCODE_DB,
    env.OPENCODE_DATA_DIR && join(env.OPENCODE_DATA_DIR, 'opencode.db'),
    env.XDG_DATA_HOME && join(env.XDG_DATA_HOME, 'opencode', 'opencode.db'),
    join(home, '.local', 'share', 'opencode', 'opencode.db'),
  ];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

interface LinhaSessao {
  id: string;
  parent_id: string | null;
  directory: string | null;
  title: string | null;
  model: unknown;
  time_updated: number;
}

interface LinhaParte {
  session_id: string;
  time_created: number;
  data: string;
}

interface Estado {
  cwd: string;
  atualizada: number;
  trabalhando: boolean;
}

/** Nome do modelo da coluna `model` (texto ou JSON com id/modelID). */
export function modeloDe(v: unknown): string | undefined {
  if (typeof v !== 'string' || !v.trim()) return undefined;
  const t = v.trim();
  if (t.startsWith('{')) {
    try {
      const o = JSON.parse(t) as Record<string, unknown>;
      const id = o.modelID ?? o.id ?? o.model;
      return typeof id === 'string' ? id.slice(0, 60) : undefined;
    } catch {
      return undefined;
    }
  }
  return t.slice(0, 60);
}

/** Ferramenta de uma parte `tool` do banco: nome e entrada no formato do Claude Code. */
export function ferramentaDaParte(data: string): { toolName: string; input: Record<string, unknown> } | undefined {
  let o: { name?: unknown; tool?: unknown; state?: { input?: unknown } };
  try {
    o = JSON.parse(data);
  } catch {
    return undefined;
  }
  const nome = typeof o.name === 'string' ? o.name : typeof o.tool === 'string' ? o.tool : undefined;
  if (!nome) return undefined;
  const bruto = o.state?.input && typeof o.state.input === 'object' ? (o.state.input as Record<string, unknown>) : {};
  // O OpenCode usa `path` (versão nova) ou filePath; o descritivo do Claude Code lê file_path.
  const caminho = typeof bruto.filePath === 'string' ? bruto.filePath : typeof bruto.path === 'string' ? bruto.path : undefined;
  const input = bruto.file_path === undefined && caminho ? { ...bruto, file_path: caminho } : bruto;
  const { tool } = describeOpenCodeTool(nome, input);
  return { toolName: tool, input };
}

export interface OpenCodeDbWatcherOptions {
  live: ExternalLive;
  arquivo: string;
  abrir: AbrirBanco;
  now?: () => number;
  intervaloMs?: number;
  paradoMs?: number;
  janelaMs?: number;
}

export class OpenCodeDbWatcher {
  private readonly sessoes = new Map<string, Estado>();
  /** Instante da última parte de ferramenta já mostrada (ms). */
  private desde: number | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private readonly now: () => number;
  private readonly paradoMs: number;
  private readonly janelaMs: number;

  constructor(private readonly opts: OpenCodeDbWatcherOptions) {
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
      log.warnOnce('opencode-db', tr('OpenCode: não deu para ler o banco local ({0}).', [errMsg(err)]));
    }
  }

  /** Uma varredura (os testes chamam direto). */
  varrer(): void {
    const agora = this.now();
    const db = this.opts.abrir(this.opts.arquivo);
    try {
      const sessoes = db
        .prepare('SELECT id, parent_id, directory, title, model, time_updated FROM session_v2 WHERE time_updated > ? AND time_archived IS NULL')
        .all(agora - this.janelaMs) as unknown as LinhaSessao[];
      for (const s of sessoes) {
        if (typeof s.id !== 'string' || typeof s.directory !== 'string' || !s.directory) continue;
        const e = this.sessoes.get(s.id);
        if (!e) {
          const titulo = s.parent_id ? tr('Subagente do OpenCode') : s.title?.trim() || OC_LABEL;
          if (!this.enviar({ ...this.base(s.id, s.directory), event: 'start', title: titulo, model: modeloDe(s.model) })) continue;
          this.sessoes.set(s.id, { cwd: s.directory, atualizada: Number(s.time_updated), trabalhando: false });
        } else e.atualizada = Number(s.time_updated);
      }
      // Primeira varredura: só o que aconteceu agora há pouco (não repete o histórico).
      const desde = this.desde ?? agora - this.paradoMs;
      const partes = db
        .prepare("SELECT session_id, time_created, data FROM session_part WHERE type = 'tool' AND time_created > ? ORDER BY time_created LIMIT 200")
        .all(desde) as unknown as LinhaParte[];
      let ultimo = desde;
      for (const p of partes) {
        ultimo = Math.max(ultimo, Number(p.time_created));
        const e = this.sessoes.get(p.session_id);
        const f = e && ferramentaDaParte(p.data);
        if (!e || !f) continue;
        this.enviar({ ...this.base(p.session_id, e.cwd), event: 'activity', toolName: f.toolName, input: f.input });
        e.trabalhando = true;
      }
      this.desde = ultimo;
      for (const [id, e] of this.sessoes) {
        if (e.trabalhando && agora - e.atualizada > this.paradoMs) {
          this.enviar({ ...this.base(id, e.cwd), event: 'idle' });
          e.trabalhando = false;
        }
        if (agora - e.atualizada > this.janelaMs) this.sessoes.delete(id);
      }
    } finally {
      db.close();
    }
  }

  private base(session: string, cwd: string): Pick<ExternalEvent, 'tool' | 'toolLabel' | 'session' | 'cwd'> {
    return { tool: OC_TOOL, toolLabel: OC_LABEL, session, cwd };
  }

  private enviar(ev: ExternalEvent): boolean {
    const r = this.opts.live.applyEvent(ev);
    if (!r.ok) log.warn(tr('OpenCode: evento recusado ({0}).', [r.error]));
    return r.ok;
  }
}
