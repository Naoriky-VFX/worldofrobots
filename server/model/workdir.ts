// (Mundo dos Robôs) Sala = pasta do projeto onde o subagente trabalha de verdade.
//
// O subagente nasce na sala de quem o criou. Pelos caminhos que ele usa nas ferramentas (file_path de Read/Edit/Write,
// path de Glob/Grep, caminhos absolutos e "cd" no Bash/PowerShell) dá para saber em qual projeto ele está mexendo.
// O projeto é o primeiro nível abaixo da pasta-mãe dos projetos, e a pasta-mãe é a mãe do cwd da sessão:
//   cwd da sessão  D:\Projetos\BOT        -> pasta-mãe D:\Projetos
//   caminho usado  D:\Projetos\API\src\x  -> projeto   D:\Projetos\API
// Nada de caminho fixo: funciona no Windows, no Linux e no Git Bash (/d/...), com maiúsculas, barras e acentos diferentes.
// A escolha é pela maioria dos últimos caminhos, com folga (histerese) para não pular de sala a cada arquivo.

/** Caminhos lembrados por agente (os mais recentes). */
export const WORKDIR_WINDOW = 12;
/** Votos mínimos para sair da sala de quem o criou. */
export const WORKDIR_FIRST = 2;
/** Votos mínimos para trocar de uma sala já escolhida para outra... */
export const WORKDIR_SWITCH = 4;
/** ...e a folga sobre a sala atual. */
export const WORKDIR_MARGIN = 2;

/** Pastas que não são projeto (temporárias, do sistema, de backup, dos próprios agentes). */
const NOT_PROJECT = /^(?:te?mp|scratchpad|appdata|node_modules|\$recycle\.bin|windows|program files(?: \(x86\))?|programdata|system volume information|\.(?:claude|codex|cache|config|local|npm|git|vscode)[^/]*|backups?(?:[ _-].*)?|bkp)$/i;

/** Texto comparável: barras "/", sem barra final, acentos na mesma forma (NFC). */
function canon(p: string): string {
  let s = p.trim().normalize('NFC').replace(/\\/g, '/');
  // Git Bash e WSL: /d/x e /mnt/d/x -> D:/x
  const bash = /^\/(?:mnt\/)?([a-zA-Z])(?=\/|$)/.exec(s);
  if (bash) s = `${bash[1].toUpperCase()}:${s.slice(bash[0].length)}`;
  s = s.replace(/^\/\/\?\//, '').replace(/^([a-z]):/, (_m, d: string) => `${d.toUpperCase()}:`);
  s = s.replace(/\/{2,}/g, '/');
  return s.length > 1 ? s.replace(/\/+$/, '') : s;
}

function segs(p: string): string[] {
  return p.split('/').filter(Boolean);
}

const key = (s: string) => s.toLowerCase();

/** O caminho é absoluto (Windows, Linux, Git Bash)? */
function absolute(p: string): boolean {
  return /^[a-zA-Z]:[\\/]/.test(p) || p.startsWith('/') || p.startsWith('\\\\');
}

/** Raiz do projeto da sessão (sem o trecho de worktree) e a pasta-mãe dos projetos. */
export function projectsParent(sessionCwd: string): string | undefined {
  const root = canon(sessionCwd).replace(/\/\.(?:claude|codex)\/worktrees\/[^/]+$/i, '');
  const s = segs(root);
  if (s.length < 2) return undefined; // cwd na raiz do disco: não há pasta-mãe útil
  const parent = root.startsWith('/') ? `/${s.slice(0, -1).join('/')}` : s.slice(0, -1).join('/');
  return /^[A-Z]:$/.test(parent) ? `${parent}/` : parent;
}

/**
 * Projeto do caminho: a pasta logo abaixo de `parent` (a pasta-mãe), com o nome escrito como no caminho.
 * undefined = fora da pasta-mãe, a própria pasta-mãe, relativo ou pasta que não é projeto.
 */
export function projectOfPath(path: string, parent: string): string | undefined {
  if (!path || !absolute(path.trim())) return undefined;
  const p = canon(path);
  const base = canon(parent);
  const ps = segs(p);
  const bs = segs(base);
  if (ps.length <= bs.length) return undefined;
  for (let i = 0; i < bs.length; i++) if (key(ps[i]) !== key(bs[i])) return undefined;
  if (p.startsWith('/') !== base.startsWith('/')) return undefined;
  if (ps.some((s) => NOT_PROJECT.test(s))) return undefined;
  const name = ps[bs.length];
  return `${base.replace(/\/$/, '')}/${name}`;
}

/** Os caminhos absolutos de um comando de shell ("cd X", argumentos, entre aspas ou não). */
export function pathsInCommand(command: string): string[] {
  const out: string[] = [];
  const text = command.slice(0, 4000);
  // Entre aspas: o caminho pode ter espaço ("D:\Meus Projetos\X").
  for (const m of text.matchAll(/"([^"\r\n]{2,400})"|'([^'\r\n]{2,400})'/g)) {
    const v = (m[1] ?? m[2]).trim();
    if (absolute(v)) out.push(v);
  }
  const bare = text.replace(/"[^"\r\n]*"|'[^'\r\n]*'/g, ' ');
  for (const tok of bare.split(/[\s;&|<>()`]+/)) {
    const v = tok.replace(/^[^A-Za-z/\\]*(?=[A-Za-z]:[\\/])/, '').replace(/^--?[\w-]+=/, '');
    if (v.length > 2 && absolute(v) && !v.startsWith('//')) out.push(v);
  }
  return out;
}

/** Caminhos que a chamada de ferramenta usa (só os absolutos importam depois). */
export function toolPaths(tool: string, input: Record<string, unknown>): string[] {
  const out: string[] = [];
  const put = (v: unknown) => {
    if (typeof v === 'string' && v.trim()) out.push(v.trim());
  };
  switch (tool) {
    case 'Read':
    case 'Edit':
    case 'MultiEdit':
    case 'Write':
    case 'NotebookEdit':
    case 'NotebookRead':
      put(input.file_path);
      put(input.notebook_path);
      put(input.path);
      break;
    case 'Glob':
    case 'Grep':
    case 'LS':
      put(input.path);
      break;
    case 'Bash':
    case 'PowerShell':
    case 'Monitor':
      if (typeof input.command === 'string') out.push(...pathsInCommand(input.command));
      break;
    default:
      break;
  }
  return out.filter(absolute);
}

/** Maioria recente com histerese. `current` = projeto escolhido agora (undefined = sala de quem o criou). */
export class WorkdirVotes {
  private recent: string[] = [];
  private names = new Map<string, string>();
  current: string | undefined;

  /** Registra os projetos vistos; devolve true se a escolha mudou. */
  add(projects: readonly string[]): boolean {
    for (const p of projects) {
      const k = key(p);
      this.names.set(k, p);
      this.recent.push(k);
    }
    if (this.recent.length > WORKDIR_WINDOW) this.recent.splice(0, this.recent.length - WORKDIR_WINDOW);
    const counts = new Map<string, number>();
    for (const k of this.recent) counts.set(k, (counts.get(k) ?? 0) + 1);
    let top: string | undefined;
    let topN = 0;
    for (const [k, n] of counts) {
      // Empate: fica o mais recente.
      if (n > topN || (n === topN && this.recent.lastIndexOf(k) > this.recent.lastIndexOf(top!))) {
        top = k;
        topN = n;
      }
    }
    if (!top) return false;
    const cur = this.current ? key(this.current) : undefined;
    if (top === cur) return false;
    const curN = cur ? counts.get(cur) ?? 0 : 0;
    const ok = cur === undefined ? topN >= WORKDIR_FIRST : topN >= WORKDIR_SWITCH && topN >= curN + WORKDIR_MARGIN;
    if (!ok) return false;
    this.current = this.names.get(top);
    return true;
  }
}
