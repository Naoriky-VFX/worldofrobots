// (Mundo dos Robôs) Controles do mapa trazidos do Geralt: Tour (a câmera passeia sozinha pelos robôs da família
// escolhida, primeiro quem está trabalhando) e Nomes (liga e desliga as etiquetas). O Tour para quando a pessoa
// clica de novo, arrasta ou dá zoom no mapa, ou escolhe um robô.
import { naFamilia } from '../../../shared/bots';
import type { AgentInfo } from '../../../shared/types';
import type { UiComponent, UiContext } from './context';
import { iconButton, setTitle } from './dom';
import { pixelIcon } from './icons';
import { TIMELAPSE_ICONS } from './timelapse-icons';
import { tr } from '../../../shared/i18n';

/** Quanto tempo a câmera fica em cada robô. */
export const TOUR_MS = 7_000;

/**
 * A fila do Tour: os robôs presentes da família, quem trabalha primeiro, cada grupo na ordem de chegada.
 * Subagentes ficam de fora (o principal já leva a câmera até a mesa).
 */
export function filaDoTour(agents: readonly AgentInfo[], familia: string | undefined): AgentInfo[] {
  const vivos = agents.filter((a) => a.kind === 'main' && a.status !== 'offline' && naFamilia(a, familia));
  const ordem = (a: AgentInfo, b: AgentInfo) => a.startedAt - b.startedAt || a.id.localeCompare(b.id);
  const trabalhando = vivos.filter((a) => a.status === 'working').sort(ordem);
  const resto = vivos.filter((a) => a.status !== 'working').sort(ordem);
  return [...trabalhando, ...resto];
}

/** O próximo da fila depois de `atual` (volta ao começo no fim; atual fora da fila = o primeiro). */
export function proximoDoTour(fila: readonly AgentInfo[], atual: string | null): AgentInfo | undefined {
  if (!fila.length) return undefined;
  const i = atual ? fila.findIndex((a) => a.id === atual) : -1;
  return fila[(i + 1) % fila.length];
}

export class MapControls implements UiComponent {
  readonly tourBtn: HTMLButtonElement;
  readonly namesBtn: HTMLButtonElement;
  private timer: ReturnType<typeof setInterval> | null = null;
  private atual: string | null = null;

  constructor(private ctx: UiContext) {
    this.tourBtn = iconButton(TIMELAPSE_ICONS.play, tr('Tour: a câmera passeia pelos robôs'), () => (this.timer ? this.parar() : this.comecar()), 'ui-btn-tour');
    this.namesBtn = iconButton(NAME_ICON, tr('Nomes'), () => ctx.updatePrefs({ showNames: !ctx.prefs.showNames }), 'ui-btn-names');
    // Mexer no mapa (arrastar, zoom) para o Tour: a pessoa assumiu a câmera.
    const assumiu = (e: Event) => {
      if (this.timer && e.target instanceof HTMLCanvasElement) this.parar();
    };
    ctx.root.addEventListener('pointerdown', assumiu, true);
    ctx.root.addEventListener('wheel', assumiu, { capture: true, passive: true });
  }

  get rodando(): boolean {
    return this.timer !== null;
  }

  private comecar(): void {
    if (!this.passo()) {
      this.ctx.announce(tr('Nenhum robô para visitar agora.'));
      return;
    }
    this.timer = setInterval(() => {
      if (!this.passo()) this.parar();
    }, TOUR_MS);
    this.ctx.announce(tr('Tour começou'));
    this.ctx.invalidate();
  }

  parar(): void {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    this.atual = null;
    this.ctx.announce(tr('Tour pausado'));
    this.ctx.invalidate();
  }

  /** Leva a câmera ao próximo robô. Falso se não há ninguém. */
  private passo(): boolean {
    const fila = filaDoTour(this.ctx.store.snapshot?.agents ?? [], this.ctx.prefs.familia);
    const prox = proximoDoTour(fila, this.atual);
    if (!prox) return false;
    this.atual = prox.id;
    this.ctx.world.focusAgent(prox.id);
    return true;
  }

  render(): void {
    const on = this.timer !== null;
    if (this.tourBtn.dataset.on !== String(on)) {
      this.tourBtn.dataset.on = String(on);
      this.tourBtn.innerHTML = on ? TIMELAPSE_ICONS.pause : TIMELAPSE_ICONS.play;
    }
    this.tourBtn.setAttribute('aria-pressed', String(on));
    setTitle(this.tourBtn, on ? tr('Pausar o tour') : tr('Tour: a câmera passeia pelos robôs, primeiro quem está trabalhando'));
    this.tourBtn.setAttribute('aria-label', on ? tr('Pausar o tour') : tr('Começar o tour'));
    const names = this.ctx.prefs.showNames;
    this.namesBtn.setAttribute('aria-pressed', String(names));
    setTitle(this.namesBtn, names ? tr('Esconder os nomes') : tr('Mostrar os nomes'));
  }
}

/** Etiqueta de nome em pixels (o mesmo estilo dos ícones da barra). */
const NAME_ICON = pixelIcon(['##########', '#........#', '#.####...#', '#.######.#', '#........#', '##########']);
