// (Mundo dos Robôs) Escolha do visual do mapa na barra do topo: o escritório antigo ou um dos 3 temas da Cidade Viva
// (2D, Cartoon HD e 3D). A troca recarrega a página (o mapa é montado ao abrir) e volta seguindo o mesmo agente.
import type { UiComponent, UiContext } from './context';
import { h } from './dom';
import { VISUAIS_MAPA, type VisualMapa } from './prefs';
import { tr } from '../../../shared/i18n';

/** Agente em foco guardado para depois do recarregamento (só nesta aba). */
export const FOCO_KEY = 'habblaud:foco-ao-trocar-visual';

export function nomeDoVisual(v: VisualMapa): string {
  return v === 'escritorio' ? tr('Escritório clássico') : v === 'cidade-2d' ? tr('Cidade 2D') : v === 'cidade-cartoon' ? tr('Cidade Cartoon HD') : tr('Cidade 3D');
}

export class VisualSwitcher implements UiComponent {
  readonly el: HTMLSelectElement;

  constructor(private ctx: UiContext) {
    this.el = h('select', { class: 'ui-visual', title: tr('Visual do mapa'), attrs: { 'aria-label': tr('Visual do mapa') } });
    for (const v of VISUAIS_MAPA) this.el.append(h('option', { text: nomeDoVisual(v), attrs: { value: v } }));
    this.el.value = ctx.prefs.visual;
    this.el.addEventListener('change', () => {
      const v = this.el.value as VisualMapa;
      if (v === this.ctx.prefs.visual) return;
      const sel = this.ctx.world.getSelection();
      try {
        if (sel?.type === 'agent') sessionStorage.setItem(FOCO_KEY, sel.id);
        else sessionStorage.removeItem(FOCO_KEY);
      } catch {
        /* sem sessionStorage: só não volta ao mesmo agente */
      }
      this.ctx.updatePrefs({ visual: v });
      location.reload();
    });
  }

  render(): void {
    if (this.el.value !== this.ctx.prefs.visual) this.el.value = this.ctx.prefs.visual;
  }
}
