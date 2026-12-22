// (Mundo dos Robôs) Botões de família no canto direito da barra do topo: [Mundo] [Agentes de IA] [Geralt] [bot novo…].
// Vêm de OfficeSnapshot.familias: um bot que se conecta ganha o botão sozinho e já entra no Mundo. Escolher uma família
// filtra a lista lateral, o feed e os contadores e leva a câmera até o prédio dela; "Mundo" mostra todas.
// Bot desligado: botão cinza (continua clicável). Família só do dono (visivel: 'dono') não aparece para visitantes.
import { FAMILIA_MUNDO } from '../../../shared/bots';
import type { FamiliaInfo } from '../../../shared/types';
import { access } from '../net/access';
import type { UiComponent, UiContext } from './context';
import { h, setHidden } from './dom';
import { tr } from '../../../shared/i18n';

/** Bots com botão próprio; os outros vão para o "Mais bots". */
export const MAX_BOTOES_BOT = 3;

/** As famílias que esta página mostra (as só do dono ficam de fora para visitantes). */
export function familiasVisiveis(familias: readonly FamiliaInfo[] | undefined, local: boolean): FamiliaInfo[] {
  return (familias ?? []).filter((f) => local || f.visivel === 'publico');
}

function dica(f: FamiliaInfo): string {
  if (!f.ligado) return tr('{0}: desligado agora', [f.nome]);
  const quem = f.robos === 1 ? tr('1 robô') : tr('{0} robôs', [f.robos]);
  return f.trabalhando ? tr('{0}: {1}, {2} trabalhando', [f.nome, quem, f.trabalhando]) : tr('{0}: {1}, todos livres', [f.nome, quem]);
}

export class FamilySwitcher implements UiComponent {
  readonly el: HTMLElement;
  private key = '';

  constructor(private ctx: UiContext) {
    this.el = h('div', { class: 'ui-btn-group ui-familias', role: 'group', hidden: true, attrs: { 'aria-label': tr('Famílias de robôs') } });
  }

  render(): void {
    const local = access().local;
    const lista = familiasVisiveis(this.ctx.store.snapshot?.familias, local);
    const atual = this.ctx.prefs.familia;
    // A família escolhida sumiu (ou é só do dono e a página é de visitante): volta para o Mundo.
    if (atual !== FAMILIA_MUNDO && this.ctx.store.snapshot && !lista.some((f) => f.id === atual)) {
      this.ctx.updatePrefs({ familia: FAMILIA_MUNDO });
      return;
    }
    setHidden(this.el, lista.length < 2);
    const key = JSON.stringify([atual, lista.map((f) => [f.id, f.nome, f.cor, f.ligado, f.robos, f.trabalhando])]);
    if (key === this.key) return;
    this.key = key;

    const bspa = lista.filter((f) => f.tipo === 'bspa');
    const bots = lista.filter((f) => f.tipo === 'bot');
    const comBotao = bots.slice(0, MAX_BOTOES_BOT);
    const resto = bots.slice(MAX_BOTOES_BOT);
    // A família escolhida fica sempre com botão, mesmo se seria do "Mais bots".
    const escolhidaNoResto = resto.find((f) => f.id === atual);
    if (escolhidaNoResto) comBotao[comBotao.length - 1] = escolhidaNoResto;
    const noMenu = bots.filter((f) => !comBotao.includes(f));

    const total = lista.reduce((n, f) => n + (f.ligado ? f.trabalhando : 0), 0);
    const robos = lista.reduce((n, f) => n + (f.ligado ? f.robos : 0), 0);
    const mundo = this.botao(FAMILIA_MUNDO, tr('Mundo'), undefined, total ? tr('Todas as famílias: {0} trabalhando', [total]) : tr('Todas as famílias juntas'), true, robos, total);
    const filhos: HTMLElement[] = [mundo, ...[...bspa, ...comBotao].map((f) => this.botao(f.id, f.nome, f.cor, dica(f), f.ligado, f.ligado ? f.robos : 0, f.ligado ? f.trabalhando : 0))];

    if (noMenu.length) {
      const sel = h('select', {
        class: 'ui-familias__mais',
        title: tr('Outros bots'),
        attrs: { 'aria-label': tr('Mais bots') },
        on: { change: () => sel.value && this.escolher(sel.value) },
      });
      sel.append(h('option', { text: tr('Mais bots ({0})', [noMenu.length]), attrs: { value: '' } }));
      for (const f of noMenu) sel.append(h('option', { text: f.ligado ? f.nome : tr('{0} (desligado)', [f.nome]), attrs: { value: f.id } }));
      filhos.push(sel);
    }
    // Celular: uma caixa de escolha só, com todas as famílias (os botões não cabem na barra).
    const celular = h('select', {
      class: 'ui-familias__celular',
      title: tr('Famílias de robôs'),
      attrs: { 'aria-label': tr('Famílias de robôs') },
      on: { change: () => this.escolher(celular.value) },
    });
    for (const [id, nome, n] of [[FAMILIA_MUNDO, tr('Mundo'), robos] as const, ...[...bspa, ...bots].map((f) => [f.id, f.ligado ? f.nome : tr('{0} (desligado)', [f.nome]), f.ligado ? f.robos : 0] as const)]) {
      const opt = h('option', { text: n ? `${nome} (${n})` : nome, attrs: { value: id } });
      if (id === atual) opt.selected = true;
      celular.append(opt);
    }
    filhos.push(celular);
    this.el.replaceChildren(...filhos);
  }

  private botao(id: string, nome: string, cor: string | undefined, titulo: string, ligado: boolean, robos: number, trabalhando: number): HTMLButtonElement {
    const ativo = this.ctx.prefs.familia === id;
    const b = h(
      'button',
      {
        class: `ui-familia${ligado ? '' : ' is-off'}${ativo ? ' is-active' : ''}`,
        type: 'button',
        title: titulo,
        ...(cor ? { style: `--familia-cor:${cor}` } : {}),
        attrs: { 'aria-pressed': String(ativo), 'data-familia': id },
        on: { click: () => this.escolher(id) },
      },
      ...(cor ? [h('span', { class: 'ui-familia__dot', attrs: { 'aria-hidden': 'true' } })] : []),
      h('span', { class: 'ui-familia__nome', text: nome }),
      // Quantos robôs; o ponto aceso diz que alguém está trabalhando.
      ...(robos ? [h('span', { class: `ui-familia__n${trabalhando ? ' is-working' : ''}`, text: String(robos), attrs: { 'aria-hidden': 'true' } })] : []),
    );
    return b;
  }

  private escolher(id: string): void {
    this.ctx.updatePrefs({ familia: id });
    if (id === FAMILIA_MUNDO) {
      this.ctx.camera('overview');
      this.ctx.announce(tr('Mostrando o mundo todo'));
      return;
    }
    const f = this.ctx.store.snapshot?.familias?.find((x) => x.id === id);
    const sala = this.ctx.store.snapshot?.rooms.find((r) => (r.familia ?? 'bspa') === id)?.id ?? f?.roomId;
    if (sala) this.ctx.world.focusRoom(sala);
    this.ctx.announce(tr('Mostrando só {0}', [f?.nome ?? id]));
  }
}
