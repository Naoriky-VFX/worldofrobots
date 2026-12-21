// (Mundo dos Robôs) Leitor das conversas do Antigravity (IDE e CLI do Google).
//
// Cada conversa é um banco SQLite em ~/.gemini/antigravity/conversations/<id>.db (ou antigravity-cli/). Os campos
// vêm em protobuf sem esquema público, então aqui só tiramos o que dá para reconhecer com segurança, SEM abrir o
// texto da conversa:
//   - a pasta do projeto: o primeiro `file:///` de trajectory_metadata_blob (a pasta aberta no Antigravity);
//   - a conversa-mãe: um subagente (ex.: o navegador) guarda no blob o id da conversa que o chamou;
//   - as ferramentas: passos com step_type 132 trazem o nome da ferramenta e o "toolSummary" que o próprio
//     Antigravity escreve para mostrar na tela ("Contar registros nas tabelas").
// O banco é aberto só para leitura e fechado em seguida.

/** Passo de chamada de ferramenta no banco do Antigravity. */
export const PASSO_FERRAMENTA = 132;

export interface FerramentaAgy {
  idx: number;
  /** Nome da ferramenta (run_command, view_file, mcp_chrome_devtools_take_snapshot...). */
  nome: string;
  /** Resumo que o Antigravity mostra na tela, quando houver. */
  resumo?: string;
}

export interface ConversaAgy {
  id: string;
  /** Pasta do projeto; ausente = conversa sem pasta (não entra no mapa). */
  cwd?: string;
  /** Id da conversa que chamou este subagente; ausente = conversa principal. */
  mae?: string;
  /** Maior idx de passo já gravado (-1 sem passos). */
  ultimoIdx: number;
  /** Ferramentas com idx maior que `desdeIdx`, em ordem. */
  ferramentas: FerramentaAgy[];
}

/** O mínimo do `DatabaseSync` de node:sqlite que o leitor usa (os testes podem trocar). */
export interface BancoSoLeitura {
  prepare(sql: string): { get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[] };
  close(): void;
}
export type AbrirBanco = (arquivo: string) => BancoSoLeitura;

const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

function buf(v: unknown): Buffer | undefined {
  if (v instanceof Uint8Array) return Buffer.from(v.buffer, v.byteOffset, v.byteLength);
  return undefined;
}

/** `file:///d:/PASTA%20X` -> `D:\PASTA X` (Windows) ou `/home/x` (Unix). */
export function pastaDoUri(uri: string): string | undefined {
  if (!uri.startsWith('file:///')) return undefined;
  let p: string;
  try {
    p = decodeURIComponent(uri.slice('file:///'.length));
  } catch {
    return undefined;
  }
  p = p.replace(/\/+$/, '');
  if (/^[A-Za-z]:(\/|$)/.test(p)) return (p.charAt(0).toUpperCase() + p.slice(1)).replace(/\//g, '\\') || undefined;
  return '/' + p;
}

/** A pasta do projeto: o primeiro `file:///` do blob de metadados. */
export function pastaDoBlob(blob: Buffer): string | undefined {
  const m = /file:\/\/\/[^\x00-\x20"<>]+/.exec(blob.toString('latin1'));
  return m ? pastaDoUri(m[0]) : undefined;
}

/** A conversa-mãe: um id de conversa no blob que não é o próprio e que existe na pasta. */
export function maeDoBlob(blob: Buffer, proprio: string, existe: (id: string) => boolean): string | undefined {
  for (const id of new Set(blob.toString('latin1').match(UUID_RE) ?? [])) if (id !== proprio && existe(id)) return id;
  return undefined;
}

/** Nome e resumo de uma chamada de ferramenta, tirados dos metadados do passo. */
export function ferramentaDoPasso(meta: Buffer): { nome: string; resumo?: string } | undefined {
  const s = meta.toString('utf8');
  const n = /call_\d+[\s\S]{1,3}?([a-z][a-z0-9_]{2,63})/.exec(s);
  if (!n) return undefined;
  const out: { nome: string; resumo?: string } = { nome: n[1] };
  const r = /"toolSummary":"((?:[^"\\]|\\.){1,300})"/.exec(s);
  if (r) {
    try {
      const txt = String(JSON.parse(`"${r[1]}"`)).trim();
      if (txt) out.resumo = txt;
    } catch {
      /* resumo malformado: fica só o nome */
    }
  }
  return out;
}

/** Lê uma conversa. `existe` diz se um id é de outra conversa da mesma pasta (para achar a mãe). */
export function lerConversa(abrir: AbrirBanco, arquivo: string, id: string, desdeIdx: number, existe: (id: string) => boolean): ConversaAgy {
  const db = abrir(arquivo);
  try {
    const out: ConversaAgy = { id, ultimoIdx: -1, ferramentas: [] };
    const meta = buf((db.prepare('SELECT data FROM trajectory_metadata_blob LIMIT 1').get() as { data?: unknown } | undefined)?.data);
    if (meta) {
      out.cwd = pastaDoBlob(meta);
      out.mae = maeDoBlob(meta, id, existe);
    }
    const max = (db.prepare('SELECT MAX(idx) AS m FROM steps').get() as { m?: unknown } | undefined)?.m;
    if (typeof max === 'number') out.ultimoIdx = max;
    else if (typeof max === 'bigint') out.ultimoIdx = Number(max);
    const linhas = db.prepare('SELECT idx, metadata FROM steps WHERE step_type = ? AND idx > ? ORDER BY idx').all(PASSO_FERRAMENTA, desdeIdx) as Array<{ idx: unknown; metadata: unknown }>;
    for (const l of linhas) {
      const m = buf(l.metadata);
      const f = m && ferramentaDoPasso(m);
      if (f) out.ferramentas.push({ idx: Number(l.idx), ...f });
    }
    return out;
  } finally {
    db.close();
  }
}
