// (Mundo dos Robôs) Quem vê o quê de fora: o interruptor "visitantes veem" de cada família e os links pessoais.
// Gravado em <dataDir>/compartilhamento.json (só neste computador; o arquivo fica com permissão só do dono).
//
// - Família: sem escolha do dono, vale o que o bot pediu no olá (`visivel`); o BSPA começa público, como o site de hoje.
// - Link pessoal: um código aleatório (144 bits) com o nome de quem recebe e as famílias que ele vê. Quem abre o link vê
//   SÓ essas famílias (nem as públicas). Cancelar o link corta na hora (a página dele fica vazia).
import { randomBytes } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { FamiliaInfo } from '../../shared/types';
import { errMsg, log } from '../log';

export interface Convite {
  token: string;
  /** Para quem é o link (só o dono vê; ex.: "Arthur"). */
  nome: string;
  familias: string[];
  criadoEm: number;
}

interface Dados {
  /** id da família -> visitantes veem (true) ou não (false). Ausente = o padrão da família. */
  familias: Record<string, boolean>;
  convites: Convite[];
}

export const MAX_CONVITES = 50;
const TOKEN_RE = /^[A-Za-z0-9_-]{24}$/;

export class Compartilhamento {
  private dados: Dados = { familias: {}, convites: [] };
  private readonly cbs = new Set<() => void>();

  constructor(
    private readonly arquivo: string | null,
    private readonly now: () => number = Date.now,
  ) {
    if (arquivo && existsSync(arquivo)) {
      try {
        const raw = JSON.parse(readFileSync(arquivo, 'utf8')) as Partial<Dados>;
        const familias: Record<string, boolean> = {};
        for (const [k, v] of Object.entries(raw.familias ?? {})) if (typeof v === 'boolean') familias[k] = v;
        const convites = (raw.convites ?? []).filter(
          (c): c is Convite => !!c && TOKEN_RE.test(c.token) && typeof c.nome === 'string' && Array.isArray(c.familias),
        );
        this.dados = { familias, convites: convites.slice(0, MAX_CONVITES) };
      } catch (err) {
        log.warn(`Mundo dos Robôs: não deu para ler ${arquivo} (${errMsg(err)}); começando sem links pessoais.`);
      }
    }
  }

  /** Avisado quando o dono muda algo (o snapshot é refeito e as páginas abertas recebem a mudança). */
  onChange(cb: () => void): () => void {
    this.cbs.add(cb);
    return () => void this.cbs.delete(cb);
  }

  /** Visibilidade valendo agora: a escolha do dono, ou o que a família pediu. */
  visivel(f: Pick<FamiliaInfo, 'id' | 'visivel'>): 'publico' | 'dono' {
    const escolha = this.dados.familias[f.id];
    if (escolha === undefined) return f.visivel;
    return escolha ? 'publico' : 'dono';
  }

  /** Liga ou desliga "visitantes veem" de uma família. */
  setFamilia(id: string, publico: boolean): void {
    if (this.dados.familias[id] === publico) return;
    this.dados.familias[id] = publico;
    this.salvar();
  }

  criarConvite(nome: string, familias: readonly string[]): Convite {
    if (this.dados.convites.length >= MAX_CONVITES) throw new Error(`no máximo ${MAX_CONVITES} links pessoais`);
    const c: Convite = { token: randomBytes(18).toString('base64url'), nome, familias: [...new Set(familias)], criadoEm: this.now() };
    this.dados.convites.push(c);
    this.salvar();
    return c;
  }

  /** Cancela um link. Falso se ele não existia. */
  revogar(token: string): boolean {
    const antes = this.dados.convites.length;
    this.dados.convites = this.dados.convites.filter((c) => c.token !== token);
    if (this.dados.convites.length === antes) return false;
    this.salvar();
    return true;
  }

  convite(token: string | null | undefined): Convite | undefined {
    if (!token || !TOKEN_RE.test(token)) return undefined;
    return this.dados.convites.find((c) => c.token === token);
  }

  convites(): readonly Convite[] {
    return this.dados.convites;
  }

  private salvar(): void {
    if (this.arquivo) {
      try {
        mkdirSync(dirname(this.arquivo), { recursive: true });
        const tmp = `${this.arquivo}.tmp`;
        writeFileSync(tmp, JSON.stringify(this.dados, null, 2), { mode: 0o600 });
        renameSync(tmp, this.arquivo);
        try {
          chmodSync(this.arquivo, 0o600);
        } catch {
          // Windows: a permissão do arquivo segue a da pasta de dados
        }
      } catch (err) {
        log.warn(`Mundo dos Robôs: não deu para gravar ${this.arquivo} (${errMsg(err)}).`);
      }
    }
    for (const cb of this.cbs) cb();
  }
}
