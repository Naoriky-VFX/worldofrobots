// (Mundo dos Robôs) "Quem vê o mundo", nas Configurações (só o dono, no próprio computador):
// - um interruptor por família: visitantes do site público veem ou não;
// - links pessoais: um link para uma pessoa só, que mostra só a família escolhida. Dá para cancelar a qualquer hora.
// Fala com GET/POST /api/publico (server/publico/http.ts).
import { access } from '../net/access';
import type { UiContext } from './context';
import { copyText, h, iconButton, setHidden, setText, setTitle } from './dom';
import { ICONS } from './icons';
import { switchRow } from './settings';
import { tr } from '../../../shared/i18n';

interface FamiliaVis {
  id: string;
  nome: string;
  cor: string;
  tipo: 'bspa' | 'bot';
  ligado: boolean;
  publico: boolean;
}

interface ConviteVis {
  token: string;
  nome: string;
  familias: string[];
  criadoEm: number;
  link: string | null;
}

interface Resumo {
  portaPublica: boolean;
  endereco: string | null;
  familias: FamiliaVis[];
  convites: ConviteVis[];
}

async function chamar(path: string, corpo?: unknown): Promise<Resumo & { link?: string | null }> {
  const res = await fetch(path, corpo === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const data = (await res.json().catch(() => ({}))) as Resumo & { error?: string; link?: string | null };
  if (!res.ok) throw new Error(data.error || `erro ${res.status}`);
  return data;
}

export class CompartilharGroup {
  readonly el: HTMLElement;
  private readonly aviso: HTMLElement;
  private readonly familiasEl: HTMLElement;
  private readonly convitesEl: HTMLElement;
  private readonly nomeInput: HTMLInputElement;
  private readonly familiaSel: HTMLSelectElement;
  private readonly criarBtn: HTMLButtonElement;
  private readonly novo: HTMLElement;
  private readonly erro: HTMLElement;
  private dados: Resumo | null = null;
  private ocupado = false;
  /** Link que acabou de ser criado (fica à vista para copiar). */
  private ultimoLink: string | null = null;
  /** Token com o "Cancelar" já clicado uma vez (o segundo clique confirma). */
  private confirmando: string | null = null;

  constructor(private readonly ctx: UiContext) {
    this.aviso = h('p', { class: 'ui-set__hint ui-share__aviso', hidden: true });
    this.familiasEl = h('div', { class: 'ui-share__familias' });
    this.nomeInput = h('input', { class: 'ui-share__nome', attrs: { type: 'text', maxlength: 40, placeholder: tr('Para quem? (ex.: Arthur)'), 'aria-label': tr('Para quem é o link') } });
    this.familiaSel = h('select', { class: 'ui-share__familia', attrs: { 'aria-label': tr('Família que a pessoa vai ver') } });
    this.criarBtn = h('button', { class: 'ui-btn ui-btn--primary', type: 'button', text: tr('Criar link'), on: { click: () => void this.criar() } });
    this.nomeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') void this.criar();
    });
    this.novo = h('div', { class: 'ui-share__novo', hidden: true });
    this.erro = h('p', { class: 'ui-share__erro', hidden: true, role: 'alert' });
    this.convitesEl = h('ul', { class: 'ui-share__lista' });
    this.el = h(
      'div',
      { class: 'ui-set-group ui-share', hidden: true },
      h('h3', { text: tr('Quem vê o mundo') }),
      h('p', { class: 'ui-set__hint', text: tr('Ligado: quem abre o site público vê a família. Desligado: só você vê.') }),
      this.familiasEl,
      h('h4', { class: 'ui-share__sub', text: tr('Links pessoais') }),
      h('p', { class: 'ui-set__hint', text: tr('Um link para uma pessoa só. Quem abre vê apenas a família escolhida, mesmo que ela esteja desligada para o público.') }),
      h('div', { class: 'ui-share__form' }, this.nomeInput, this.familiaSel, this.criarBtn),
      this.novo,
      this.erro,
      this.convitesEl,
      this.aviso,
    );
  }

  /** Chamado quando as Configurações abrem: busca o estado atual. */
  render(): void {
    const dono = access().local && !this.ctx.store.mock;
    setHidden(this.el, !dono);
    if (dono && !this.ocupado) void this.carregar();
  }

  private async carregar(): Promise<void> {
    try {
      this.mostrar(await chamar('/api/publico'));
    } catch {
      setHidden(this.el, true);
    }
  }

  private mostrar(d: Resumo): void {
    this.dados = d;
    // Interruptores das famílias.
    this.familiasEl.replaceChildren(
      ...d.familias.map((f) => {
        const sw = switchRow(f.nome, f.publico ? tr('Visitantes veem') : tr('Só você vê'), () => void this.alternar(f));
        sw.btn.setAttribute('aria-checked', String(f.publico));
        sw.row.classList.add('ui-share__familia-row');
        sw.row.style.setProperty('--familia-cor', f.cor);
        return sw.row;
      }),
    );
    // Família do link: as dos bots primeiro (o caso comum é mostrar o bot ao cliente dele).
    const atual = this.familiaSel.value;
    const opcoes = [...d.familias].sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'bot' ? -1 : 1));
    this.familiaSel.replaceChildren(...opcoes.map((f) => h('option', { text: f.nome, attrs: { value: f.id } })));
    if (opcoes.some((f) => f.id === atual)) this.familiaSel.value = atual;
    // Links criados.
    const nomeDe = (id: string) => d.familias.find((f) => f.id === id)?.nome ?? id;
    this.convitesEl.replaceChildren(
      ...d.convites.map((c) => {
        const cancelar = h('button', {
          class: `ui-btn ui-btn--sm${this.confirmando === c.token ? ' ui-btn--danger' : ''}`,
          type: 'button',
          text: this.confirmando === c.token ? tr('Confirmar cancelamento') : tr('Cancelar link'),
          on: { click: () => void this.revogar(c.token) },
        });
        const copiar = this.botaoCopiar(c.link);
        return h(
          'li',
          { class: 'ui-share__item' },
          h('div', { class: 'ui-share__quem' }, h('strong', { text: c.nome }), h('span', { class: 'ui-set__hint', text: c.familias.map(nomeDe).join(', ') })),
          ...(copiar ? [copiar] : []),
          cancelar,
        );
      }),
    );
    setHidden(this.convitesEl, d.convites.length === 0);
    // Sem a porta dos visitantes, o link não abre de fora.
    setHidden(this.aviso, d.portaPublica);
    setText(this.aviso, tr('A porta dos visitantes está desligada (HABBLAUD_PUBLICO_PORTA): os links ficam guardados, mas só abrem com ela ligada.'));
  }

  private botaoCopiar(link: string | null): HTMLButtonElement | null {
    if (!link) return null;
    const label = tr('Copiar o link');
    const b = iconButton(ICONS.copy, label, async () => {
      const ok = await copyText(link);
      b.innerHTML = ok ? ICONS.check : ICONS.copy;
      setTitle(b, ok ? tr('Copiado!') : tr('Não foi possível copiar'));
      if (ok) this.ctx.announce(tr('Link copiado'));
      setTimeout(() => {
        b.innerHTML = ICONS.copy;
        setTitle(b, label);
      }, 1400);
    }, 'ui-icon-btn--sm');
    return b;
  }

  private async acao(fn: () => Promise<Resumo & { link?: string | null }>): Promise<(Resumo & { link?: string | null }) | undefined> {
    if (this.ocupado) return undefined;
    this.ocupado = true;
    setHidden(this.erro, true);
    try {
      const d = await fn();
      this.mostrar(d);
      return d;
    } catch (err) {
      setText(this.erro, err instanceof Error ? err.message : String(err));
      setHidden(this.erro, false);
      return undefined;
    } finally {
      this.ocupado = false;
    }
  }

  private async alternar(f: FamiliaVis): Promise<void> {
    const d = await this.acao(() => chamar('/api/publico/familia', { id: f.id, publico: !f.publico }));
    if (d) this.ctx.announce(!f.publico ? tr('{0}: visitantes veem', [f.nome]) : tr('{0}: só você vê', [f.nome]));
  }

  private async criar(): Promise<void> {
    const nome = this.nomeInput.value.trim();
    if (!nome) {
      setText(this.erro, tr('Escreva para quem é o link.'));
      setHidden(this.erro, false);
      this.nomeInput.focus();
      return;
    }
    const familia = this.familiaSel.value;
    const d = await this.acao(() => chamar('/api/publico/convite', { nome, familias: [familia] }));
    if (!d) return;
    this.nomeInput.value = '';
    this.ultimoLink = d.link ?? null;
    const copiar = this.botaoCopiar(this.ultimoLink);
    this.novo.replaceChildren(
      h('span', { class: 'ui-set__hint', text: this.ultimoLink ? tr('Link de {0} criado. Mande só para essa pessoa:', [nome]) : tr('Link de {0} criado. Ligue a porta dos visitantes para ele abrir.', [nome]) }),
      ...(this.ultimoLink ? [h('div', { class: 'ui-copy-row' }, h('code', { class: 'ui-share__link', text: this.ultimoLink }), copiar!)] : []),
    );
    setHidden(this.novo, false);
  }

  private async revogar(token: string): Promise<void> {
    if (this.confirmando !== token) {
      this.confirmando = token;
      if (this.dados) this.mostrar(this.dados);
      return;
    }
    this.confirmando = null;
    const d = await this.acao(() => chamar('/api/publico/revogar', { token }));
    if (d) {
      setHidden(this.novo, true);
      this.ctx.announce(tr('Link cancelado: quem tinha ele não vê mais nada.'));
    }
  }
}
