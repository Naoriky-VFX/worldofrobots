// (Mundo dos Robôs) Sons do ambiente quando o mapa é a Cidade Viva. O escritório tira os sons da própria simulação
// (world/sound-cues.ts); a cidade não tem elevador nem salas à vista, então aqui os mesmos sons saem do estado dos
// agentes que o aplicativo já recebe e do que a ponte da cidade conta (CidadePonte.ambiente):
//   - Teclado: rajadas de teclas enquanto algum agente escreve, edita ou roda comandos;
//   - Chegadas (a categoria "elevator"): o "ding" quando um agente entra no mapa ou sai dele;
//   - Rodas: pingue-pongue e fliperama quando há jogo à vista na cidade;
//   - Rua: carros passando de vez em quando, baixinho, e a porta do carro de quem chega.
// Só sugere os sons; quem decide se toca (preferência, volume, aba oculta) é a UI (audio/scheduler.ts).
import type { AgentInfo, OfficeSnapshot } from '../../../shared/types';
import type { SoundCue } from './api';

/** Atividades que soam como teclado: escrever, editar e rodar (terminal, testes, git). */
export const ATIVIDADES_TECLADO: ReadonlySet<string> = new Set(['edit', 'write', 'run', 'test', 'git']);
/** Atividade mais velha que isto já não conta como "digitando agora" (ms). */
export const TECLADO_RECENTE_MS = 20_000;
/** Meia ida da bolinha do pingue-pongue (ms), como no escritório. */
const PINGUE_MS = 550;

/** O que a ponte da cidade conta do que está à vista (CidadePonte.ambiente). */
export interface AmbienteCidade {
  pingue: boolean;
  fliperama: number;
  /** Quantos carros de chegada já pararam (só cresce). */
  portas: number;
}

/** O agente está escrevendo, editando ou rodando algo agora. */
export function digitando(a: AgentInfo, agora: number): boolean {
  if (a.status !== 'working' && a.status !== 'shell') return false;
  const at = a.activity;
  return !!at && ATIVIDADES_TECLADO.has(at.kind) && agora - at.at < TECLADO_RECENTE_MS;
}

export class SonsDaCidade {
  private ids: Set<string> | null = null;
  private proximoTeclado = 0;
  private proximoCarro = 0;
  private proximoFliperama = 0;
  private pingueEm = 0;
  private pingueLado = 0;
  private portas: number | null = null;

  constructor(private readonly rng: () => number = Math.random) {}

  /** Agentes que entraram ou saíram desde o último estado: um "ding" (o primeiro estado só registra quem já está). */
  chegadas(s: OfficeSnapshot): SoundCue[] {
    const agora = new Set(s.agents.map((a) => a.id));
    const antes = this.ids;
    this.ids = agora;
    if (!antes) return [];
    let entrou = 0;
    let saiu = 0;
    for (const id of agora) if (!antes.has(id)) entrou++;
    for (const id of antes) if (!agora.has(id)) saiu++;
    if (!entrou && !saiu) return [];
    return [{ kind: 'elevator', gain: entrou ? 0.8 : 0.6, pan: 0 }];
  }

  /** Rajada de teclas de vez em quando, mais frequente com mais agentes digitando. */
  teclado(agentes: readonly AgentInfo[], agora: number): SoundCue | null {
    let n = 0;
    for (const a of agentes) if (digitando(a, agora)) n++;
    if (!n || agora < this.proximoTeclado) return null;
    this.proximoTeclado = agora + (900 + this.rng() * 1800) / Math.sqrt(Math.min(n, 6));
    return { kind: 'keys', gain: Math.min(0.8, 0.45 + 0.08 * n), pan: (this.rng() - 0.5) * 0.8, count: 2 + Math.floor(this.rng() * 5) };
  }

  /**
   * Ambiente da cidade (rodas e rua). Com a aba oculta ou a Economia de energia ligada fica mudo; a porta do carro de
   * quem chega toca mesmo assim (só com a aba visível), porque avisa que alguém chegou.
   */
  ambiente(agora: number, a: AmbienteCidade | null, opts: { visivel: boolean; economia: boolean }): SoundCue[] {
    const out: SoundCue[] = [];
    if (a) {
      if (this.portas !== null && a.portas > this.portas && opts.visivel) out.push({ kind: 'door', gain: 0.55, pan: (this.rng() - 0.5) * 0.6 });
      this.portas = a.portas;
    }
    if (!opts.visivel || opts.economia) {
      // ao voltar, o ambiente recomeça com calma (nada acumulado)
      this.proximoCarro = Math.max(this.proximoCarro, agora + 3_000);
      this.pingueEm = 0;
      return out;
    }
    if (!this.proximoCarro) this.proximoCarro = agora + 2_000 + this.rng() * 4_000;
    if (agora >= this.proximoCarro) {
      this.proximoCarro = agora + 7_000 + this.rng() * 9_000;
      out.push({ kind: 'car', gain: 0.28 + this.rng() * 0.12, pan: (this.rng() - 0.5) * 1.2 });
    }
    if (a?.pingue) {
      if (!this.pingueEm) this.pingueEm = agora;
      else if (agora - this.pingueEm >= PINGUE_MS) {
        this.pingueEm = agora;
        this.pingueLado = (this.pingueLado + 1) % 2;
        out.push({ kind: this.pingueLado ? 'table' : 'pingpong', gain: 0.35, pan: this.pingueLado ? 0.15 : -0.15 });
      }
    } else this.pingueEm = 0;
    if (a && a.fliperama > 0 && agora >= this.proximoFliperama) {
      this.proximoFliperama = agora + 700 + this.rng() * 1_200;
      out.push({ kind: 'arcade', gain: 0.3, pan: (this.rng() - 0.5) * 0.8 });
    }
    return out;
  }
}
