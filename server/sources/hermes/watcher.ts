// (Mundo dos Robôs) Vigia do Hermes (agente da Nous Research: CLI, app e gateway): tudo fica no banco
// %LOCALAPPDATA%\hermes\state.db (ou ~/.hermes/state.db, ou HERMES_HOME). Lê SÓ duas tabelas:
//   - sessions: pasta (cwd), modelo, título, sessão-mãe (subagente), início, fim e última atividade (em segundos);
//   - messages: chamadas de ferramenta do assistente (tool_calls no formato da OpenAI) e as falas do usuário.
// Nunca abre .env, auth.json nem as outras tabelas. Sessão aberta e mexida há pouco: `start`; ferramenta nova:
// `activity`; resposta final: `idle`; sessão encerrada (ended_at): `end`.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { tr } from '../../../shared/i18n';
import type { AbrirBanco } from '../antigravity/reader';
import { VigiaCline, type ClineWatcherBase, type Estado } from '../cline/watcher';

/** Banco do Hermes desta máquina, se existir. */
export function bancoHermes(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [
    env.HABBLAUD_HERMES_DB,
    env.HERMES_HOME && join(env.HERMES_HOME, 'state.db'),
    env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'hermes', 'state.db'),
    join(home, '.hermes', 'state.db'),
  ];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

interface LinhaSessao {
  id: string;
  model: string | null;
  parent_session_id: string | null;
  cwd: string | null;
  title: string | null;
  ended_at: number | null;
  last_activity_at: number | null;
  started_at: number | null;
}

interface LinhaMensagem {
  session_id: string;
  role: string | null;
  tool_calls: string | null;
  finish_reason: string | null;
  timestamp: number;
}

/** Chamadas de ferramenta de uma mensagem do assistente (formato da OpenAI). */
export function chamadasHermes(json: string | null): Array<{ nome: string; input: Record<string, unknown> }> {
  if (!json?.trim()) return [];
  let lista: unknown;
  try {
    lista = JSON.parse(json);
  } catch {
    return [];
  }
  const saida: Array<{ nome: string; input: Record<string, unknown> }> = [];
  for (const c of Array.isArray(lista) ? lista : []) {
    const f = (c as { function?: { name?: unknown; arguments?: unknown } })?.function;
    if (typeof f?.name !== 'string') continue;
    let input: Record<string, unknown> = {};
    if (typeof f.arguments === 'string') {
      try {
        const o = JSON.parse(f.arguments);
        if (o && typeof o === 'object') input = o as Record<string, unknown>;
      } catch {
        /* argumentos cortados */
      }
    } else if (f.arguments && typeof f.arguments === 'object') input = f.arguments as Record<string, unknown>;
    if (input.command === undefined && typeof input.code === 'string') input = { ...input, command: input.code.split('\n')[0] };
    saida.push({ nome: f.name, input });
  }
  return saida;
}

export class HermesWatcher extends VigiaCline {
  /** Última mensagem já mostrada (segundos, como no banco). */
  private desde: number | null = null;

  constructor(private readonly opts: ClineWatcherBase & { arquivo: string; abrir: AbrirBanco }) {
    super(opts, 'hermes', 'Hermes');
  }

  varrer(): void {
    const agora = this.now();
    const seg = agora / 1000;
    const db = this.opts.abrir(this.opts.arquivo);
    let sessoes: LinhaSessao[];
    let msgs: LinhaMensagem[];
    const desde = this.desde ?? seg - this.paradoMs / 1000;
    try {
      sessoes = db
        .prepare(
          'SELECT id, model, parent_session_id, cwd, title, ended_at, last_activity_at, started_at FROM sessions ' +
            'WHERE COALESCE(hidden, 0) = 0 AND COALESCE(archived, 0) = 0 AND MAX(COALESCE(last_activity_at, 0), COALESCE(started_at, 0), COALESCE(ended_at, 0)) > ?',
        )
        .all(seg - this.janelaMs / 1000) as unknown as LinhaSessao[];
      msgs = db
        .prepare('SELECT session_id, role, tool_calls, finish_reason, timestamp FROM messages WHERE timestamp > ? ORDER BY timestamp LIMIT 300')
        .all(desde) as unknown as LinhaMensagem[];
    } finally {
      db.close();
    }
    const fim = new Map<string, Estado>();
    for (const s of sessoes) {
      if (typeof s.id !== 'string') continue;
      let e = this.sessoes.get(s.id);
      if (s.ended_at) {
        if (e) fim.set(s.id, e);
        continue;
      }
      if (!e) {
        if (!s.cwd) continue;
        const titulo = s.parent_session_id ? tr('Subagente do {0}', [this.label]) : s.title?.trim().slice(0, 120) || this.label;
        e = this.entrar(s.id, s.cwd, titulo, s.model ?? undefined);
        if (!e) continue;
      }
      e.visto = agora;
      e.mtime = Math.max(e.mtime, Number(s.last_activity_at ?? s.started_at ?? 0) * 1000);
    }
    let ultimo = desde;
    for (const m of msgs) {
      ultimo = Math.max(ultimo, Number(m.timestamp));
      const e = this.sessoes.get(m.session_id);
      if (!e) continue;
      e.mtime = Math.max(e.mtime, Number(m.timestamp) * 1000);
      if (m.role === 'user') this.pensando(m.session_id, e);
      else if (m.role === 'assistant') {
        const chamadas = chamadasHermes(m.tool_calls);
        for (const c of chamadas) this.ferramenta(m.session_id, e, c.nome, c.input);
        if (!chamadas.length && m.finish_reason === 'stop') this.parar(m.session_id, e);
      }
    }
    this.desde = ultimo;
    for (const [id, e] of fim) {
      this.sair(id, e);
      this.sessoes.delete(id);
    }
    this.arrumar(agora);
  }
}
