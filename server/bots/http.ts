// (Mundo dos Robôs) Rotas do conector de bots. Como os eventos externos, só valem vindos do próprio computador (a trava
// é conferida em http/app.ts) e o guard (http/guard.ts) já exigiu JSON. Protocolo: docs/CONECTOR-DE-BOTS.md.
//
//   POST /api/bots/ola     {bot, nome, cor, robos: [{id, nome, look?, funcao, cor?, objeto?}], visivel?}
//   POST /api/bots/evento  {bot, robo, evento: 'trabalhando'|'parado'|'erro', rotulo?}
//   200 {ok: true} | 400 {error} | 404 {error} (conector desligado)
import type { IncomingMessage, ServerResponse } from 'node:http';
import { BOT_EVENTOS, COR_RE, OBJETOS_ROBO, SLUG_RE, type BotEventoNome, type ObjetoRoboId } from '../../shared/bots';
import { HttpError, readJson, sendJson } from '../http/app';
import type { BotEvento, BotOla, BotsLive, RoboDef } from './hub';

type Rec = Record<string, unknown>;

export const MAX_ROBOS = 40;

function rec(v: unknown): Rec | undefined {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : undefined;
}

function texto(r: Rec, key: string, max: number, obrigatorio: true): string;
function texto(r: Rec, key: string, max: number, obrigatorio?: false): string | undefined;
function texto(r: Rec, key: string, max: number, obrigatorio = false): string | undefined {
  const v = r[key];
  if (v === undefined || v === null) {
    if (obrigatorio) throw new HttpError(400, `${key} é obrigatório`);
    return undefined;
  }
  if (typeof v !== 'string') throw new HttpError(400, `${key} precisa ser texto`);
  const s = v.trim();
  if (s.length > max) throw new HttpError(400, `${key} passa de ${max} caracteres`);
  if (!s && obrigatorio) throw new HttpError(400, `${key} é obrigatório`);
  return s || undefined;
}

function slug(r: Rec, key: string): string {
  const s = texto(r, key, 32, true).toLowerCase();
  if (!SLUG_RE.test(s)) throw new HttpError(400, `${key} precisa ser um nome curto com letras minúsculas, números e hífen (ex.: geralt)`);
  return s;
}

function cor(r: Rec, key: string, obrigatorio: boolean): string | undefined {
  const c = obrigatorio ? texto(r, key, 7, true) : texto(r, key, 7);
  if (c === undefined) return undefined;
  if (!COR_RE.test(c)) throw new HttpError(400, `${key} precisa ser uma cor em hex (ex.: #22d3ee)`);
  return c.toLowerCase();
}

/** Valida o corpo de POST /api/bots/ola. */
export function parseOla(raw: unknown): BotOla {
  const r = rec(raw);
  if (!r) throw new HttpError(400, 'esperado um objeto JSON com bot, nome, cor e robos');
  const bot = slug(r, 'bot');
  if (bot === 'bspa') throw new HttpError(400, 'bspa é a família dos agentes de programação: escolha outro nome de bot');
  const out: BotOla = { bot, nome: texto(r, 'nome', 30, true), cor: cor(r, 'cor', true)!, robos: [] };
  const visivel = r.visivel;
  if (visivel !== undefined) {
    if (visivel !== 'publico' && visivel !== 'dono') throw new HttpError(400, "visivel precisa ser 'publico' ou 'dono'");
    out.visivel = visivel;
  }
  if (!Array.isArray(r.robos) || r.robos.length === 0) throw new HttpError(400, 'robos precisa ser uma lista com pelo menos um robô');
  if (r.robos.length > MAX_ROBOS) throw new HttpError(400, `no máximo ${MAX_ROBOS} robôs por bot`);
  const ids = new Set<string>();
  for (const item of r.robos) {
    const x = rec(item);
    if (!x) throw new HttpError(400, 'cada robô precisa ser um objeto');
    const id = slug(x, 'id');
    if (ids.has(id)) throw new HttpError(400, `robô repetido: ${id}`);
    ids.add(id);
    const look = x.look ?? 'm';
    if (look !== 'f' && look !== 'm') throw new HttpError(400, "look precisa ser 'f' ou 'm'");
    const def: RoboDef = { id, nome: texto(x, 'nome', 24, true), look, funcao: texto(x, 'funcao', 40, true) };
    const c = cor(x, 'cor', false);
    if (c) def.cor = c;
    const objeto = texto(x, 'objeto', 20);
    if (objeto) {
      if (!(OBJETOS_ROBO as readonly string[]).includes(objeto)) throw new HttpError(400, `objeto desconhecido: ${objeto} (veja a lista em docs/CONECTOR-DE-BOTS.md)`);
      def.objeto = objeto as ObjetoRoboId;
    }
    out.robos.push(def);
  }
  return out;
}

/** Valida o corpo de POST /api/bots/evento. */
export function parseEvento(raw: unknown): BotEvento {
  const r = rec(raw);
  if (!r) throw new HttpError(400, 'esperado um objeto JSON com bot, robo e evento');
  const evento = texto(r, 'evento', 20, true);
  if (!(BOT_EVENTOS as readonly string[]).includes(evento)) throw new HttpError(400, `evento precisa ser um destes: ${BOT_EVENTOS.join(', ')}`);
  const out: BotEvento = { bot: slug(r, 'bot'), robo: slug(r, 'robo'), evento: evento as BotEventoNome };
  const rotulo = texto(r, 'rotulo', 80);
  if (rotulo) out.rotulo = rotulo;
  return out;
}

/** Trata POST /api/bots/ola e /api/bots/evento (método e trava já conferidos). */
export async function handleBots(req: IncomingMessage, res: ServerResponse, path: string, live: BotsLive | undefined): Promise<void> {
  const body = await readJson(req);
  const ola = path === '/api/bots/ola' ? parseOla(body) : undefined;
  const evento = ola ? undefined : parseEvento(body);
  if (!live) {
    sendJson(res, 404, { error: 'conector de bots desligado' });
    return;
  }
  const result = ola ? live.ola(ola) : live.evento(evento!);
  if (result.ok) sendJson(res, 200, { ok: true });
  else sendJson(res, 400, { error: result.erro });
}
