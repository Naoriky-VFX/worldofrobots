// (Mundo dos Robôs) Vigia do GitHub Copilot (CLI e o agente do VS Code, "vscode-agent-host"): cada sessão fica em
// ~/.copilot/session-state/<uuid>/ com workspace.yaml (pasta e nome) e events.jsonl, que só cresce:
//   session.start (pasta, modelo) · session.model_change · assistant.turn_start · tool.execution_start (nome e
//   argumentos) · assistant.turn_end · abort · session.shutdown.
// A cada volta lê só o pedaço novo do events.jsonl e manda pela fonte externa. Não lê config.json nem logs.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { VigiaCline, type ClineWatcherBase, type Estado } from '../cline/watcher';

/** Pasta das sessões do Copilot desta máquina, se existir. */
export function pastaCopilot(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [env.HABBLAUD_COPILOT_DIR, env.COPILOT_HOME && join(env.COPILOT_HOME, 'session-state'), join(home, '.copilot', 'session-state')];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

/** Campo simples (`chave: valor`) do workspace.yaml. */
export function campoYaml(texto: string, chave: string): string | undefined {
  const m = new RegExp(`^${chave}:[ \\t]*(.*)$`, 'm').exec(texto);
  const v = m?.[1]?.trim().replace(/^(['"])(.*)\1$/, '$2');
  return v || undefined;
}

/** Modelo sem o caminho do provedor ("gemini/Google/models/gemini-3.8-flash" -> "gemini-3.8-flash"). */
export function modeloCopilot(v: unknown): string | undefined {
  if (typeof v !== 'string' || !v.trim() || v === 'auto') return undefined;
  return v.split('/').pop()!.slice(0, 60);
}

interface Evento {
  type?: string;
  timestamp?: string;
  data?: {
    selectedModel?: string;
    newModel?: string;
    context?: { cwd?: string };
    toolName?: string;
    arguments?: unknown;
  };
}

type Passo = { tipo: 'tool'; t: number; nome: string; input: Record<string, unknown> } | { tipo: 'inicio' | 'fim' | 'saiu'; t: number };

interface EstadoCopilot extends Estado {
  /** Quantos bytes do events.jsonl já foram lidos. */
  pos: number;
}

export class CopilotWatcher extends VigiaCline {
  /** Sessões já encerradas quando foram vistas (id -> data do arquivo): não relê enquanto não mudarem. */
  private readonly encerradas = new Map<string, number>();

  constructor(private readonly opts: ClineWatcherBase & { pasta: string }) {
    super(opts, 'copilot', 'GitHub Copilot');
  }

  varrer(): void {
    const agora = this.now();
    for (const d of readdirSync(this.opts.pasta, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const dir = join(this.opts.pasta, d.name);
      const arquivo = join(dir, 'events.jsonl');
      let st: { mtimeMs: number; size: number };
      try {
        st = statSync(arquivo);
      } catch {
        continue;
      }
      if (agora - st.mtimeMs > this.janelaMs) continue;
      let e = this.sessoes.get(d.name) as EstadoCopilot | undefined;
      if (e && e.mtime === st.mtimeMs && e.pos === st.size) continue;
      if (!e && this.encerradas.get(d.name) === st.mtimeMs) continue;
      const novo = !e;
      const { texto, pos } = lerDesde(arquivo, e?.pos ?? 0);
      let modelo: string | undefined;
      let cwd: string | undefined;
      const passos: Passo[] = [];
      for (const l of texto.split('\n')) {
        if (!l.trim()) continue;
        let o: Evento;
        try {
          o = JSON.parse(l);
        } catch {
          continue;
        }
        const t = Date.parse(o.timestamp ?? '') || 0;
        if (o.type === 'session.start') {
          cwd = o.data?.context?.cwd ?? cwd;
          modelo = modeloCopilot(o.data?.selectedModel) ?? modelo;
        } else if (o.type === 'session.model_change') modelo = modeloCopilot(o.data?.newModel) ?? modelo;
        else if (o.type === 'tool.execution_start' && typeof o.data?.toolName === 'string') {
          const a = o.data.arguments;
          passos.push({ tipo: 'tool', t, nome: o.data.toolName, input: a && typeof a === 'object' ? (a as Record<string, unknown>) : {} });
        } else if (o.type === 'assistant.turn_start') passos.push({ tipo: 'inicio', t });
        else if (o.type === 'assistant.turn_end' || o.type === 'abort') passos.push({ tipo: 'fim', t });
        else if (o.type === 'session.shutdown') passos.push({ tipo: 'saiu', t });
      }
      let lista = passos;
      if (novo) {
        // Primeira vez: só se a sessão ainda está aberta, e do histórico só o turno em andamento.
        if (passos.at(-1)?.tipo === 'saiu') {
          this.encerradas.set(d.name, st.mtimeMs);
          continue;
        }
        let yaml = '';
        try {
          yaml = readFileSync(join(dir, 'workspace.yaml'), 'utf8');
        } catch {
          /* sem workspace.yaml: fica com o do session.start */
        }
        cwd = campoYaml(yaml, 'cwd') ?? cwd;
        if (!cwd) continue;
        const criado = this.entrar(d.name, cwd, campoYaml(yaml, 'name')?.slice(0, 120) || this.label, modelo);
        if (!criado) continue;
        e = Object.assign(criado, { pos: 0 });
        this.sessoes.set(d.name, e);
        const fim = passos.findLastIndex((p) => p.tipo === 'fim' || p.tipo === 'saiu');
        lista = passos.slice(fim + 1).filter((p) => agora - p.t <= this.paradoMs);
      }
      e = e!;
      e.pos = pos;
      e.mtime = st.mtimeMs;
      e.visto = agora;
      for (const p of lista) {
        if (p.tipo === 'tool') this.ferramenta(d.name, e, p.nome, p.input);
        else if (p.tipo === 'inicio') this.pensando(d.name, e);
        else if (p.tipo === 'fim') this.parar(d.name, e);
        else {
          this.sair(d.name, e);
          this.sessoes.delete(d.name);
          break;
        }
      }
    }
    this.arrumar(agora);
  }
}

/** Lê o arquivo a partir de `pos`, só até a última linha completa. */
function lerDesde(arquivo: string, pos: number): { texto: string; pos: number } {
  const fd = openSync(arquivo, 'r');
  try {
    const tam = statSync(arquivo).size;
    if (tam < pos) pos = 0; // arquivo recriado
    const buf = Buffer.alloc(tam - pos);
    const lidos = readSync(fd, buf, 0, buf.length, pos);
    const fimLinha = buf.lastIndexOf(0x0a, lidos - 1);
    if (fimLinha < 0) return { texto: '', pos };
    return { texto: buf.subarray(0, fimLinha + 1).toString('utf8'), pos: pos + fimLinha + 1 };
  } finally {
    closeSync(fd);
  }
}
