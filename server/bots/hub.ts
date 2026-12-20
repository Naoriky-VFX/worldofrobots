// (Mundo dos Robôs) Central dos bots de IA conectados. Cada bot vira uma família: um prédio (uma sala com o id
// "bot:<bot>") com um robô por parte do bot, e um botão na barra (OfficeSnapshot.familias).
//
// O bot conversa com a central por duas mensagens (protocolo em docs/CONECTOR-DE-BOTS.md):
//   olá      apresenta o bot e a turma. Repetida de tempos em tempos, é também o sinal de vida.
//   evento   uma parte do bot começou a trabalhar, parou ou deu erro, com um rótulo curto e genérico
//            ("pesquisou"). NUNCA o conteúdo da conversa.
// Sem olá nem evento por `ttlMs`, o bot está desligado: os robôs saem, o prédio some e o botão fica cinza.
// Um robô "trabalhando" volta a ficar parado sozinho depois de `trabalhoMs` sem eventos, porque os bots mandam o
// começo de cada passo, mas nem sempre o fim.
import type { AgentInfo, AgentStatus, FamiliaInfo } from '../../shared/types';
import { FAMILIA_BSPA, idDoRobo, salaDoBot, type BotEventoNome, type ObjetoRoboId } from '../../shared/bots';
import { maskSecrets, truncate } from '../../shared/activity';
import { uniqueName } from '../../shared/names';
import type { Office } from '../model/office';
import { KIND_ICONS } from '../sources/external/source';

export interface RoboDef {
  /** Slug da parte do bot (único no bot). */
  id: string;
  nome: string;
  look: 'f' | 'm';
  /** O que a parte faz ("Percepção", "Analista de crédito"). */
  funcao: string;
  /** Cor do robô; ausente = a cor do bot. */
  cor?: string;
  objeto?: ObjetoRoboId;
}

export interface BotOla {
  bot: string;
  nome: string;
  cor: string;
  robos: RoboDef[];
  /** 'dono' = só o dono vê (bot de cliente). Padrão 'dono': quem quiser aparecer para visitantes pede. */
  visivel?: 'publico' | 'dono';
}

export interface BotEvento {
  bot: string;
  robo: string;
  evento: BotEventoNome;
  /** Rótulo curto e genérico do que foi feito ("pesquisou"). */
  rotulo?: string;
}

export type BotResultado = { ok: true } | { ok: false; erro: string };

/** O que as rotas e os adaptadores precisam da central. */
export interface BotsLive {
  ola(o: BotOla): BotResultado;
  evento(e: BotEvento): BotResultado;
}

export const BOT_TTL_MS = 3 * 60_000;
export const TRABALHO_MS = 20_000;
const SWEEP_MS = 5_000;
const ROTULO_MAX = 40;
const COR_BSPA = '#F2A65A';
const NOME_BSPA = 'Robôs BSPA';

interface RoboEstado {
  def: RoboDef;
  /** Id do agente no escritório. */
  id: string;
  /** Nome em uso (o do bot ou, se outro robô já o usa, "Nome 2"). */
  nome: string;
  /** Até quando conta como trabalhando sem novo evento. */
  ate: number;
  seq: number;
}

interface BotEstado {
  bot: string;
  nome: string;
  cor: string;
  visivel: 'publico' | 'dono';
  ligado: boolean;
  ultimoSinal: number;
  robos: Map<string, RoboEstado>;
}

export interface BotsHubOptions {
  office: Office;
  ttlMs?: number;
  trabalhoMs?: number;
  now?: () => number;
  /** Varredura automática (desligada nos testes, que chamam sweep()). */
  sweep?: boolean;
}

export class BotsHub implements BotsLive {
  /** Na ordem em que chegaram: é a ordem dos botões. */
  private readonly bots = new Map<string, BotEstado>();
  private readonly now: () => number;
  private readonly ttlMs: number;
  private readonly trabalhoMs: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly opts: BotsHubOptions) {
    this.now = opts.now ?? Date.now;
    this.ttlMs = opts.ttlMs ?? BOT_TTL_MS;
    this.trabalhoMs = opts.trabalhoMs ?? TRABALHO_MS;
  }

  start(): void {
    if (this.opts.sweep === false || this.timer) return;
    this.timer = setInterval(() => this.sweep(), SWEEP_MS);
    this.timer.unref?.();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  ola(o: BotOla): BotResultado {
    const now = this.now();
    const office = this.opts.office;
    let b = this.bots.get(o.bot);
    if (!b) {
      b = { bot: o.bot, nome: o.nome, cor: o.cor, visivel: o.visivel ?? 'dono', ligado: false, ultimoSinal: now, robos: new Map() };
      this.bots.set(o.bot, b);
    }
    // Voltou depois de desligar: os robôs que ainda saíam do prédio (período de graça) voltam ao trabalho.
    const religou = !b.ligado;
    b.nome = o.nome;
    b.cor = o.cor;
    b.visivel = o.visivel ?? 'dono';
    b.ultimoSinal = now;
    b.ligado = true;
    const sala = salaDoBot(o.bot);
    office.setRoomFamilia(sala, o.bot, o.nome);
    const novos = new Set(o.robos.map((r) => r.id));
    // Partes que o bot não tem mais saem do prédio.
    for (const [id, r] of [...b.robos]) {
      if (novos.has(id)) continue;
      office.closeMain(r.id);
      b.robos.delete(id);
    }
    for (const def of o.robos) {
      const atual = b.robos.get(def.id);
      if (atual && office.has(atual.id) && !religou) {
        atual.def = def;
        continue;
      }
      const id = idDoRobo(o.bot, def.id);
      // O mesmo robô mantém o nome; um novo pega o do bot ou, se outro robô já o usa, "Nome 2".
      const nome = atual && atual.def.nome === def.nome ? atual.nome : uniqueName(def.nome, this.nomesEmUso(id));
      b.robos.set(def.id, { def, id, nome, ate: 0, seq: atual?.seq ?? 0 });
      office.addMain({
        id,
        provider: 'external',
        account: sala,
        sessionId: id,
        cwd: sala,
        role: def.funcao,
        startedAt: now,
        status: 'idle',
        pessoa: { name: nome, look: def.look },
        familia: o.bot,
        funcao: def.funcao,
        objeto: def.objeto ?? 'nenhum',
        botCor: def.cor ?? o.cor,
      });
    }
    return { ok: true };
  }

  evento(e: BotEvento): BotResultado {
    const b = this.bots.get(e.bot);
    if (!b || !b.ligado) return { ok: false, erro: `o bot ${e.bot} ainda não mandou o olá` };
    const r = b.robos.get(e.robo);
    if (!r) return { ok: false, erro: `o bot ${e.bot} não tem o robô ${e.robo}` };
    const now = this.now();
    b.ultimoSinal = now;
    const office = this.opts.office;
    const rotulo = e.rotulo?.trim() ? truncate(maskSecrets(e.rotulo.trim()), ROTULO_MAX) : undefined;
    if (e.evento === 'trabalhando') {
      r.ate = now + this.trabalhoMs;
      this.status(r, 'working');
      if (rotulo) office.addActivity(r.id, { id: this.atividadeId(r, now), at: now, kind: 'other', icon: KIND_ICONS.other, text: rotulo }, true);
    } else if (e.evento === 'erro') {
      r.ate = 0;
      office.addActivity(r.id, { id: this.atividadeId(r, now), at: now, kind: 'error', icon: KIND_ICONS.error, text: rotulo ?? 'deu erro' }, true);
      this.status(r, 'idle');
    } else {
      r.ate = 0;
      this.status(r, 'idle');
    }
    return { ok: true };
  }

  /** Robôs sem evento há `trabalhoMs` voltam a ficar parados; bots sem sinal há `ttlMs` desligam. */
  sweep(): void {
    const now = this.now();
    for (const b of this.bots.values()) {
      if (!b.ligado) continue;
      if (now - b.ultimoSinal > this.ttlMs) {
        this.desligar(b);
        continue;
      }
      for (const r of b.robos.values()) {
        if (r.ate && now >= r.ate) {
          r.ate = 0;
          this.status(r, 'idle');
        }
      }
    }
  }

  /** Nomes de todos os robôs de bot conhecidos (inclusive de bots desligados): nunca vão para um agente do BSPA. */
  reservedNames(): string[] {
    const out: string[] = [];
    for (const b of this.bots.values()) for (const r of b.robos.values()) out.push(r.nome);
    return out;
  }

  /** As famílias para o snapshot: o BSPA primeiro, depois os bots na ordem em que chegaram. */
  familias(agents: readonly AgentInfo[]): FamiliaInfo[] {
    const ativo = (a: AgentInfo) => a.status !== 'offline' && a.status !== 'done';
    const bspa = agents.filter((a) => !a.familia && ativo(a));
    const out: FamiliaInfo[] = [
      {
        id: FAMILIA_BSPA,
        nome: NOME_BSPA,
        cor: COR_BSPA,
        tipo: 'bspa',
        ligado: true,
        robos: bspa.length,
        trabalhando: bspa.filter((a) => a.status === 'working').length,
        visivel: 'publico',
      },
    ];
    for (const b of this.bots.values()) {
      const meus = agents.filter((a) => a.familia === b.bot && ativo(a));
      const f: FamiliaInfo = {
        id: b.bot,
        nome: b.nome,
        cor: b.cor,
        tipo: 'bot',
        ligado: b.ligado,
        robos: meus.length,
        trabalhando: meus.filter((a) => a.status === 'working').length,
        visivel: b.visivel,
      };
      if (b.ligado) f.roomId = salaDoBot(b.bot);
      out.push(f);
    }
    return out;
  }

  private desligar(b: BotEstado): void {
    b.ligado = false;
    for (const r of b.robos.values()) {
      r.ate = 0;
      this.opts.office.closeMain(r.id);
    }
  }

  private status(r: RoboEstado, s: AgentStatus): void {
    if (this.opts.office.get(r.id)?.status === s) return;
    this.opts.office.setStatus(r.id, s);
  }

  private nomesEmUso(exceto: string): Set<string> {
    const used = new Set<string>();
    for (const a of this.opts.office.list()) if (a.id !== exceto) used.add(a.name);
    return used;
  }

  private atividadeId(r: RoboEstado, now: number): string {
    return `${r.id}#${now.toString(36)}-${(r.seq++).toString(36)}`;
  }
}
