// (Mundo dos Robôs) Rotas do dono para decidir quem vê o quê (a trava "só do próprio computador" é conferida em
// http/app.ts; nunca passam pela porta pública nem pela remota).
//
//   GET  /api/publico                 famílias (com "visitantes veem"), links pessoais e o endereço público
//   POST /api/publico/familia         {id, publico: boolean}
//   POST /api/publico/convite         {nome, familias: string[]}  -> {convite, link}
//   POST /api/publico/revogar         {token}
import type { IncomingMessage, ServerResponse } from 'node:http';
import { SLUG_RE } from '../../shared/bots';
import type { FamiliaInfo } from '../../shared/types';
import { HttpError, readJson, sendJson } from '../http/app';
import type { Compartilhamento, Convite } from './store';

export interface PublicoDeps {
  store: Compartilhamento;
  /** As famílias de agora (do snapshot), já com a visibilidade valendo. */
  familias: () => readonly FamiliaInfo[];
  /** Endereço público (HABBLAUD_PUBLICO_URL ou a porta pública); ausente = porta pública desligada. */
  endereco?: string;
}

export function linkDoConvite(endereco: string | undefined, c: Pick<Convite, 'token'>): string | undefined {
  return endereco ? `${endereco}/?convite=${c.token}` : undefined;
}

function rec(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new HttpError(400, 'esperado um objeto JSON');
  return v as Record<string, unknown>;
}

export function resumo(deps: PublicoDeps) {
  return {
    portaPublica: !!deps.endereco,
    endereco: deps.endereco ?? null,
    familias: deps.familias().map((f) => ({ id: f.id, nome: f.nome, cor: f.cor, tipo: f.tipo, ligado: f.ligado, publico: f.visivel === 'publico' })),
    convites: deps.store.convites().map((c) => ({ ...c, link: linkDoConvite(deps.endereco, c) ?? null })),
  };
}

export async function handlePublico(req: IncomingMessage, res: ServerResponse, path: string, deps: PublicoDeps): Promise<void> {
  if (path === '/api/publico') {
    if (req.method !== 'GET') throw new HttpError(405, 'use GET');
    return sendJson(res, 200, resumo(deps));
  }
  if (req.method !== 'POST') throw new HttpError(405, 'use POST');
  const body = rec(await readJson(req));
  if (path === '/api/publico/familia') {
    const id = body.id;
    if (typeof id !== 'string' || !SLUG_RE.test(id)) throw new HttpError(400, 'id da família inválido');
    if (typeof body.publico !== 'boolean') throw new HttpError(400, 'publico precisa ser true ou false');
    deps.store.setFamilia(id, body.publico);
    return sendJson(res, 200, resumo(deps));
  }
  if (path === '/api/publico/convite') {
    const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
    if (!nome || nome.length > 40) throw new HttpError(400, 'diga para quem é o link (até 40 letras)');
    const familias = body.familias;
    if (!Array.isArray(familias) || !familias.length || familias.some((f) => typeof f !== 'string' || !SLUG_RE.test(f))) {
      throw new HttpError(400, 'escolha pelo menos uma família');
    }
    let convite: Convite;
    try {
      convite = deps.store.criarConvite(nome, familias as string[]);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : String(err));
    }
    return sendJson(res, 200, { convite, link: linkDoConvite(deps.endereco, convite) ?? null, ...resumo(deps) });
  }
  if (path === '/api/publico/revogar') {
    const token = body.token;
    if (typeof token !== 'string' || !deps.store.revogar(token)) throw new HttpError(404, 'link não encontrado');
    return sendJson(res, 200, resumo(deps));
  }
  throw new HttpError(404, 'rota desconhecida');
}
