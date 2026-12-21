// (Mundo dos Robôs) Vigia do Kiro CLI: as conversas ficam em data.sqlite3 (%LOCALAPPDATA%\kiro-cli no Windows,
// ~/.local/share/kiro-cli no Linux, ~/Library/Application Support/kiro-cli no Mac), tabela conversations_v2
// (key = pasta do projeto, conversation_id, updated_at). Lê SÓ essa tabela, nunca auth_kv.
// O formato do JSON de cada conversa ainda não foi visto numa sessão real desta máquina, então o vigia usa só o que
// o esquema garante: conversa mexida há pouco entra na sala da pasta e fica trabalhando enquanto é atualizada;
// parada por `paradoMs`, fica parada. As ferramentas entram quando houver uma conversa real para conferir.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { AbrirBanco } from '../antigravity/reader';
import { VigiaCline, type ClineWatcherBase } from '../cline/watcher';

/** Banco do Kiro CLI desta máquina, se existir. */
export function bancoKiro(env: NodeJS.ProcessEnv, home: string): string | undefined {
  const candidatos = [
    env.HABBLAUD_KIRO_DB,
    env.LOCALAPPDATA && join(env.LOCALAPPDATA, 'kiro-cli', 'data.sqlite3'),
    join(home, '.local', 'share', 'kiro-cli', 'data.sqlite3'),
    join(home, 'Library', 'Application Support', 'kiro-cli', 'data.sqlite3'),
  ];
  return candidatos.find((p): p is string => !!p && existsSync(p));
}

/** updated_at em ms (o banco pode guardar segundos). */
export function emMs(v: unknown): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n < 1e12 ? n * 1000 : n;
}

interface Linha {
  key: string | null;
  conversation_id: string | null;
  updated_at: number | null;
}

export class KiroWatcher extends VigiaCline {
  constructor(private readonly opts: ClineWatcherBase & { arquivo: string; abrir: AbrirBanco }) {
    super(opts, 'kiro', 'Kiro');
  }

  varrer(): void {
    const agora = this.now();
    const db = this.opts.abrir(this.opts.arquivo);
    let linhas: Linha[];
    try {
      const tem = db.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type = 'table' AND name = 'conversations_v2'").get();
      if (!tem) return;
      linhas = db.prepare('SELECT key, conversation_id, updated_at FROM conversations_v2').all() as unknown as Linha[];
    } finally {
      db.close();
    }
    for (const l of linhas) {
      const quando = emMs(l.updated_at);
      const id = l.conversation_id ?? l.key;
      if (!id || !l.key || agora - quando > this.janelaMs) continue;
      let e = this.sessoes.get(id);
      if (!e) {
        e = this.entrar(id, l.key, this.label);
        if (!e) continue;
        e.mtime = quando;
        if (agora - quando <= this.paradoMs) this.pensando(id, e);
        continue;
      }
      e.visto = agora;
      if (quando > e.mtime) {
        e.mtime = quando;
        this.pensando(id, e);
      }
    }
    this.arrumar(agora);
  }
}
