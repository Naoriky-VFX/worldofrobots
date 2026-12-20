// (Mundo dos Robôs) O que um visitante recebe: só as famílias que ele pode ver, e sem nada do dono.
//
// - Visitante comum (o site público): as famílias marcadas "visitantes veem".
// - Link pessoal: SÓ as famílias do link (nem as públicas). Link cancelado ou errado: nenhuma família.
//
// Fora as famílias, o visitante nunca recebe: caminho de pasta, e-mail e uso das contas, pedidos de permissão, perguntas
// e respostas pendentes, comandos de shell, detalhes das atividades (nomes de arquivo), ramo do git, terminais,
// fontes e avisos. É a mesma regra para o snapshot (GET) e para o fluxo ao vivo (SSE).
import { createHash } from 'node:crypto';
import { BOT_PREFIXO, familiaDe } from '../../shared/bots';
import type { AccountInfo, Activity, AgentInfo, FeedItem, OfficeSnapshot, RoomInfo, VisitaInfo } from '../../shared/types';
export type { VisitaInfo };
import type { Compartilhamento } from './store';

export interface Visao {
  /** Chave do cache do fluxo: visitantes com a mesma chave recebem o mesmo texto. */
  chave: string;
  /** Famílias que este visitante vê agora (calculado a cada snapshot: o dono pode mudar a qualquer hora). */
  familias(snap: OfficeSnapshot): ReadonlySet<string>;
  /** Para a página dizer "link de Fulano" ou "link cancelado". */
  visita(): VisitaInfo;
}


/** A visão de quem abriu a página pública, com ou sem link pessoal (`?convite=`). */
export function visaoDe(store: Compartilhamento, token: string | null): Visao {
  if (!token) {
    return {
      chave: 'publico',
      familias: (snap) => new Set((snap.familias ?? []).filter((f) => f.visivel === 'publico').map((f) => f.id)),
      visita: () => ({ tipo: 'publico' }),
    };
  }
  return {
    chave: `convite:${token}`,
    // O link é lido de novo a cada snapshot: cancelado, corta na hora.
    familias: () => new Set(store.convite(token)?.familias ?? []),
    visita: () => {
      const c = store.convite(token);
      return c ? { tipo: 'convite', nome: c.nome } : { tipo: 'convite', invalido: true };
    },
  };
}

const semDetalhe = (a: Activity): Activity => {
  const { detail: _d, questions: _q, questionsHidden: _h, ...resto } = a;
  return resto;
};

/** O id da sala de um projeto é o caminho da pasta: o visitante recebe um código estável no lugar (as salas dos bots já têm id sem pasta). */
export function salaDoVisitante(id: string): string {
  return id.startsWith(BOT_PREFIXO) ? id : `sala-${createHash('sha256').update(id).digest('base64url').slice(0, 12)}`;
}

function agenteParaVisitante(a: AgentInfo): AgentInfo {
  const {
    permission: _p,
    reply: _r,
    waitingFor: _w,
    shells: _s,
    gitBranch: _g,
    permissionMode: _m,
    canMessage: _c,
    ...resto
  } = a;
  return { ...resto, roomId: salaDoVisitante(a.roomId), activity: a.activity ? semDetalhe(a.activity) : undefined, recent: a.recent.map(semDetalhe) };
}

function contaParaVisitante(c: AccountInfo): AccountInfo {
  // Só o que desenha a bolinha da conta: nada de e-mail, pasta, plano, organização ou uso.
  return { id: c.id, short: c.short, name: c.name, color: c.color, ...(c.provider ? { provider: c.provider } : {}), configDir: '', sessions: c.sessions, usageStatus: 'disabled' };
}

function salaParaVisitante(r: RoomInfo): RoomInfo {
  return { ...r, id: salaDoVisitante(r.id), path: r.name };
}

/** O snapshot como o visitante o vê. */
export function snapshotParaVisitante(snap: OfficeSnapshot, visao: Visao): OfficeSnapshot {
  const ok = visao.familias(snap);
  const agents = snap.agents.filter((a) => ok.has(familiaDe(a))).map(agenteParaVisitante);
  const usadas = new Set(agents.map((a) => a.account));
  return {
    rev: snap.rev,
    serverTime: snap.serverTime,
    rooms: snap.rooms.filter((r) => ok.has(familiaDe(r))).map(salaParaVisitante),
    agents,
    accounts: snap.accounts.filter((c) => usadas.has(c.id)).map(contaParaVisitante),
    familias: (snap.familias ?? []).filter((f) => ok.has(f.id)),
    meta: { demo: snap.meta.demo, sources: [], startedAt: snap.meta.startedAt, version: snap.meta.version, ...(snap.meta.build ? { build: snap.meta.build } : {}) },
    visita: visao.visita(),
  };
}

/** Família do autor de um evento do feed, pelo id ("bot:<bot>:..." é de bot). */
function familiaDoEvento(f: FeedItem): string {
  return f.agentId.startsWith(BOT_PREFIXO) ? f.agentId.slice(BOT_PREFIXO.length).split(':')[0] : 'bspa';
}

/** Os eventos do feed que o visitante vê, sem os detalhes. */
export function feedParaVisitante(items: readonly FeedItem[], snap: OfficeSnapshot, visao: Visao): FeedItem[] {
  const ok = visao.familias(snap);
  return items.filter((f) => ok.has(familiaDoEvento(f))).map((f) => ({ ...f, roomId: salaDoVisitante(f.roomId), activity: semDetalhe(f.activity) }));
}
