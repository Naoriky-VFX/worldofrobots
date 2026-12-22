// (Mundo dos Robôs) Adaptador do Geralt: traz a turma do cérebro dele para o mundo SEM mudar nada no bot.
// Lê só o servidor público do Geralt (cerebro_publico.py, porta 8765), que já entrega tudo anônimo: qual parte
// trabalhou e um rótulo genérico ("pesquisou"), nunca o texto, a intenção ou o grupo. Daí fala com a central como
// qualquer bot (olá + eventos).
//
//   GET  <url>/p/robos/mapa?horas=1       as partes (id, nome, cor, ligado): vira o olá, a cada `olaMs`
//   POST <url>/p/robos/ao_vivo {cursor}   o que aconteceu desde o último cursor: vira os eventos, a cada `intervaloMs`
//
// Fora do ar: o adaptador para de mandar o olá e a central desliga o Geralt depois do prazo (botão cinza).
import type { ObjetoRoboId } from '../../shared/bots';
import { errMsg, log } from '../log';
import type { BotOla, BotsLive, RoboDef } from './hub';

export const GERALT = 'geralt';
export const GERALT_URL = 'http://127.0.0.1:8765';
const COR_GERALT = '#66f9da';

/** A turma do Geralt (os nomes e as cores moram no site dele, static/admin/robos/estudio/equipe.js). */
export const TURMA_GERALT: Readonly<Record<string, { nome: string; look: 'f' | 'm'; cor: string; objeto: ObjetoRoboId }>> = {
  entrada: { nome: 'Theo', look: 'm', cor: '#00cfea', objeto: 'antena' },
  interpretacao: { nome: 'Rafael Lucas', look: 'm', cor: '#397cff', objeto: 'cartoes' },
  cena: { nome: 'Leandro', look: 'm', cor: '#cd8856', objeto: 'claquete' },
  iniciativa: { nome: 'Bianca', look: 'f', cor: '#9edd21', objeto: 'seta' },
  conversa: { nome: 'Elias', look: 'm', cor: '#ac65ff', objeto: 'balao' },
  emocoes: { nome: 'Raka Docinho', look: 'f', cor: '#ff459b', objeto: 'coracao' },
  memoria: { nome: 'Bigode', look: 'm', cor: '#ffca05', objeto: 'livro' },
  pesquisa: { nome: 'Med', look: 'm', cor: '#24df7c', objeto: 'lupa' },
  horadrim: { nome: 'Wagner', look: 'm', cor: '#ff3b51', objeto: 'carimbo' },
  licoes: { nome: 'Cecília', look: 'f', cor: '#eaf5ff', objeto: 'lousa' },
  geracao: { nome: 'Alice', look: 'f', cor: '#ff821d', objeto: 'cubo_luz' },
  revisor: { nome: 'Joaquim', look: 'm', cor: '#0debbb', objeto: 'prancheta' },
  saida: { nome: 'Efenex', look: 'm', cor: '#ff9380', objeto: 'microfone' },
  reflexao: { nome: 'Yuri', look: 'm', cor: '#858dfb', objeto: 'lua' },
  regras: { nome: 'Naoriky', look: 'm', cor: '#9cb8d3', objeto: 'fichario' },
  etnografia: { nome: 'Heitor', look: 'm', cor: '#d97706', objeto: 'lupa' },
  aprender: { nome: 'Caio', look: 'm', cor: '#14b8a6', objeto: 'caderninho' },
};

interface NoMapa {
  id?: unknown;
  nome?: unknown;
  ligado?: unknown;
  robo?: { nome?: unknown; cor?: unknown } | null;
}

interface EventoAoVivo {
  no?: unknown;
  o_que?: unknown;
  fim?: unknown;
}

/** O olá do Geralt a partir do /p/robos/mapa: as partes ligadas, com nome, cor e objeto da turma. */
export function olaDoMapa(mapa: { nos?: NoMapa[] }): BotOla | undefined {
  const robos: RoboDef[] = [];
  for (const n of mapa.nos ?? []) {
    if (typeof n.id !== 'string' || n.ligado === false) continue;
    const t = TURMA_GERALT[n.id];
    const funcao = typeof n.nome === 'string' ? n.nome.slice(0, 40) : n.id;
    if (t) robos.push({ id: n.id, nome: t.nome, look: t.look, funcao, cor: t.cor, objeto: t.objeto });
    else if (/^[a-z0-9][a-z0-9-]{0,31}$/.test(n.id)) {
      // Parte nova que a turma ainda não conhece: entra com o nome que o Geralt der e sem objeto.
      const nome = typeof n.robo?.nome === 'string' ? n.robo.nome.slice(0, 24) : funcao.slice(0, 24);
      const cor = typeof n.robo?.cor === 'string' && /^#[0-9a-fA-F]{6}$/.test(n.robo.cor) ? n.robo.cor : undefined;
      robos.push({ id: n.id, nome, look: 'm', funcao, ...(cor ? { cor } : {}), objeto: 'nenhum' });
    }
  }
  if (!robos.length) return undefined;
  return { bot: GERALT, nome: 'Geralt', cor: COR_GERALT, robos, visivel: 'publico' };
}

export interface GeraltOptions {
  live: BotsLive;
  url?: string;
  fetch?: typeof fetch;
  intervaloMs?: number;
  olaMs?: number;
  now?: () => number;
  /** Laço automático (desligado nos testes, que chamam tick()). */
  auto?: boolean;
}

export class GeraltAdaptador {
  private cursor: unknown = undefined;
  private ultimoOla = 0;
  private conectado = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private rodando = false;
  private readonly url: string;
  private readonly fetch: typeof fetch;
  private readonly now: () => number;

  constructor(private readonly opts: GeraltOptions) {
    this.url = (opts.url ?? GERALT_URL).replace(/\/+$/, '');
    this.fetch = opts.fetch ?? fetch;
    this.now = opts.now ?? Date.now;
  }

  start(): void {
    if (this.opts.auto === false || this.timer) return;
    void this.tick();
    this.timer = setInterval(() => void this.tick(), this.opts.intervaloMs ?? 4_000);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Uma rodada: o olá (quando é hora ou ainda não conectou) e os eventos novos. Nunca lança. */
  async tick(): Promise<void> {
    if (this.rodando) return;
    this.rodando = true;
    try {
      const now = this.now();
      if (!this.conectado || now - this.ultimoOla >= (this.opts.olaMs ?? 60_000)) {
        const mapa = (await this.json(`${this.url}/p/robos/mapa?horas=1`)) as { ok?: boolean; nos?: NoMapa[] };
        const ola = mapa?.ok ? olaDoMapa(mapa) : undefined;
        if (!ola) throw new Error('mapa sem partes');
        const r = this.opts.live.ola(ola);
        if (!r.ok) throw new Error(r.erro);
        this.ultimoOla = now;
        if (!this.conectado) {
          // Conectou agora: pega só o cursor, sem despejar o que aconteceu antes no mundo.
          this.cursor = undefined;
          const primeiro = (await this.json(`${this.url}/p/robos/ao_vivo`, { ultimos: 0 })) as { cursor?: unknown };
          this.cursor = primeiro?.cursor;
          this.conectado = true;
          return;
        }
      }
      const d = (await this.json(`${this.url}/p/robos/ao_vivo`, { cursor: this.cursor, ultimos: 0 })) as { cursor?: unknown; eventos?: EventoAoVivo[] };
      if (d?.cursor) this.cursor = d.cursor;
      for (const e of d?.eventos ?? []) {
        if (typeof e.no !== 'string') continue;
        const rotulo = typeof e.o_que === 'string' ? e.o_que : undefined;
        this.opts.live.evento({ bot: GERALT, robo: e.no, evento: e.fim ? 'parado' : 'trabalhando', ...(rotulo ? { rotulo } : {}) });
      }
    } catch (err) {
      if (this.conectado) log.warnOnce(`geralt:${errMsg(err)}`, `Mundo dos Robôs: o Geralt não respondeu (${errMsg(err)}).`);
      this.conectado = false;
    } finally {
      this.rodando = false;
    }
  }

  private async json(url: string, corpo?: unknown): Promise<unknown> {
    const res = await this.fetch(url, {
      method: corpo === undefined ? 'GET' : 'POST',
      headers: corpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }
}
