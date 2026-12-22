// Versão do Mundo dos Robôs: o número na barra superior, o selo "Nova versão" quando o GitHub tem uma release mais
// nova (quem consulta é o servidor, server/updates/checker.ts), o aviso único por versão e a seção "Sobre"
// das configurações (estado da verificação, "Verificar agora", novidades e como atualizar).
import type { Notice, OfficeSnapshot, UpdateApplyInfo, UpdateApplyJob, UpdateStatus } from '../../../shared/types';
import { access } from '../net/access';
import type { UiComponent, UiContext } from './context';
import { h, setAttr, setHidden, setText, setTitle, setVariant } from './dom';
import { formatDateTime, relativeTime } from './format';
import { pixelIcon } from './icons';
import { safeLocalStorage } from './prefs';
import { tr } from '../../../shared/i18n';
import { APPLY_INFO_TTL_MS, APPLY_POLL_MS, applySummary, shouldPoll, stepLines } from './update-apply';

/** Última versão nova já avisada neste navegador (o aviso sai uma vez por versão). */
export const UPDATE_SEEN_KEY = 'habblaud:update-seen';

export const VERSION_ICONS = {
  up: pixelIcon(['...##...', '..####..', '.######.', '########', '..####..', '..####..', '..####..', '..####..']),
};

/** Versão em uso e o resultado da verificação, do snapshot ao vivo (no timelapse e no ?mock=1 não há versão real). */
export function versionInfo(snap: OfficeSnapshot | null | undefined): { version: string; updates?: UpdateStatus } | null {
  const v = snap?.meta.version;
  if (!v || !/^\d+\.\d+\.\d+/.test(v)) return null;
  return { version: v, updates: snap.meta.updates };
}

/** Só links do próprio GitHub viram link na página. */
export function safeGithubUrl(url: string | undefined): string | undefined {
  return url && /^https:\/\/github\.com\/[^\s"'<>]+$/.test(url) ? url : undefined;
}

export type UpdateTone = 'new' | 'ok' | 'pending' | 'warn' | 'off';

/** Linha de estado da seção "Sobre". */
export function updateStatusLine(version: string, s: UpdateStatus | undefined, now: number): { tone: UpdateTone; text: string } {
  if (!s) return { tone: 'off', text: tr('Este servidor não verifica versões novas.') };
  const checked = s.checkedAt ? ` · verificado ${relativeTime(s.checkedAt, now)}` : '';
  switch (s.state) {
    case 'off':
      return {
        tone: 'off',
        text: s.repo
          ? tr('Verificação de versão nova desligada (HABBLAUD_UPDATE_CHECK=0).')
          : tr('Verificação de versão nova desligada: o package.json não aponta um repositório no GitHub.'),
      };
    case 'pending':
      return { tone: 'pending', text: tr('Verificando se há versão nova…') };
    case 'error':
      if (s.available && s.latest) return { tone: 'new', text: tr('Nova versão disponível: v{0}. A última verificação falhou ({1}).', [s.latest, s.error ?? tr('erro')]) };
      return { tone: 'warn', text: tr('Não deu para verificar agora: {0}{1}.', [s.error ?? tr('erro desconhecido'), s.checkedAt ? tr(' · última verificação {0}', [relativeTime(s.checkedAt, now)]) : '']) };
    case 'ok':
      if (s.available && s.latest) return { tone: 'new', text: tr('Nova versão disponível: v{0}{1}.', [s.latest, s.publishedAt ? tr(', publicada em {0}', [formatDateTime(s.publishedAt)]) : '']) };
      if (!s.latest) return { tone: 'ok', text: tr('Nenhuma versão publicada no GitHub ainda{0}.', [checked]) };
      if (s.latest !== version) return { tone: 'ok', text: tr('Você está à frente da última versão publicada (v{0}){1}.', [s.latest, checked]) };
      return { tone: 'ok', text: tr('Você está na versão mais recente{0}.', [checked]) };
  }
}

/** Dica do número de versão na barra superior. */
export function versionChipTitle(version: string, s: UpdateStatus | undefined, now: number): string {
  if (s?.available && s.latest) return tr('Nova versão do Mundo dos Robôs: v{0} (você usa a v{1}). Clique para ver as novidades e como atualizar.', [s.latest, version]);
  return tr('Mundo dos Robôs v{0}. {1} Clique para ver detalhes.', [version, updateStatusLine(version, s, now).text]);
}

/** Número da versão na barra superior; vira o selo "Nova versão" quando há release mais nova. */
export class VersionChip implements UiComponent {
  readonly el: HTMLButtonElement;
  private text: HTMLElement;

  constructor(
    private ctx: UiContext,
    private settingsBtn: HTMLElement,
  ) {
    const icon = h('span', { class: 'ui-version__icon', attrs: { 'aria-hidden': 'true' } });
    icon.innerHTML = VERSION_ICONS.up;
    this.text = h('span', { class: 'ui-version__text' });
    this.el = h('button', { class: 'ui-version', type: 'button', hidden: true, on: { click: () => ctx.openAbout() } }, icon, this.text);
  }

  render(): void {
    const info = versionInfo(this.ctx.store.liveSnapshot);
    setHidden(this.el, !info);
    const fresh = !!info?.updates?.available && !!info.updates.latest;
    this.settingsBtn.classList.toggle('has-update', fresh);
    const label = fresh ? tr('Configurações (nova versão disponível)') : tr('Configurações');
    setAttr(this.settingsBtn, 'aria-label', label);
    setTitle(this.settingsBtn, label);
    if (!info) return;
    this.el.classList.toggle('is-new', fresh);
    setText(this.text, fresh ? tr('Nova versão') : `v${info.version}`);
    const title = versionChipTitle(info.version, info.updates, this.ctx.now());
    setTitle(this.el, title);
    setAttr(this.el, 'aria-label', title);
  }
}

/** Avisa (uma vez por versão, neste navegador) quando aparece uma versão nova. */
export class UpdateToaster implements UiComponent {
  constructor(
    private ctx: UiContext,
    private push: (n: Notice) => void,
  ) {}

  private shown: string | undefined;

  render(): void {
    if (this.ctx.store.connection !== 'open') return;
    const s = versionInfo(this.ctx.store.liveSnapshot)?.updates;
    if (!s?.available || !s.latest || this.shown === s.latest) return;
    this.shown = s.latest;
    const storage = safeLocalStorage();
    try {
      if (storage?.getItem(UPDATE_SEEN_KEY) === s.latest) return;
      storage?.setItem(UPDATE_SEEN_KEY, s.latest);
    } catch {
      // Sem armazenamento: avisa uma vez por página aberta.
    }
    this.push({ id: `update:${s.latest}`, level: 'success', text: tr('Nova versão do Mundo dos Robôs: v{0}. Veja as novidades e como atualizar em Configurações › Sobre.', [s.latest]), at: this.ctx.now() });
  }
}

/** Seção "Sobre" das configurações. */
export class AboutGroup {
  readonly el: HTMLElement;
  private name: HTMLElement;
  private status: HTMLElement;
  private checkBtn: HTMLButtonElement;
  private fresh: HTMLElement;
  private notes: HTMLAnchorElement;
  private repo: HTMLAnchorElement;
  private checking = false;
  private failure: string | undefined;
  // "Atualizar agora" (só o dono, pelo próprio computador; ver update-apply.ts e server/updates/apply.ts)
  private applyBtn: HTMLButtonElement;
  private applyBlocked: HTMLElement;
  private applyBox: HTMLElement;
  private applySteps: HTMLElement;
  private applyResult: HTMLElement;
  private applyOutput: HTMLElement;
  private autoHint: HTMLElement;
  private manualHint: HTMLElement;
  private applyInfo: UpdateApplyInfo | null = null;
  private applyJob: UpdateApplyJob | undefined;
  private applyInfoAt = -Infinity;
  private applyLoading = false;
  private applyStarting = false;
  private applyError: string | undefined;
  private pollTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private ctx: UiContext) {
    this.name = h('strong', { class: 'ui-about__version' });
    this.checkBtn = h('button', { class: 'ui-btn ui-btn--sm', type: 'button', text: tr('Verificar agora'), on: { click: () => void this.check() } });
    this.status = h('p', { class: 'ui-about__status', role: 'status' });
    this.notes = h('a', { class: 'ui-link-btn', attrs: { target: '_blank', rel: 'noopener noreferrer' } });
    const cmd = () => h('code', { class: 'ui-usage-setup__cmd', text: 'git pull && npm ci && npm run build' });
    this.applyBtn = h('button', { class: 'ui-btn ui-btn--sm ui-about-apply__btn', type: 'button', text: tr('Atualizar agora'), hidden: true, on: { click: () => void this.apply() } });
    this.applyBlocked = h('p', { class: 'ui-set__hint ui-about-apply__blocked', hidden: true });
    this.applySteps = h('ol', { class: 'ui-about-apply__steps' });
    this.applyResult = h('p', { class: 'ui-about__status ui-about-apply__result', role: 'status' });
    this.applyOutput = h('pre', { class: 'ui-about-apply__output', hidden: true });
    this.applyBox = h('div', { class: 'ui-about-apply', hidden: true, attrs: { 'aria-live': 'polite' } }, this.applySteps, this.applyResult, this.applyOutput);
    this.autoHint = h(
      'p',
      { class: 'ui-set__hint', hidden: true },
      tr('O botão baixa a versão nova do GitHub, monta e reinicia o Mundo dos Robôs. Se algo falhar, nada muda. À mão, na pasta do Mundo dos Robôs: '),
      cmd(),
      tr(' e reinicie.'),
    );
    this.manualHint = h(
      'p',
      { class: 'ui-set__hint' },
      tr('Para atualizar, baixe de novo do GitHub ou, na pasta do Mundo dos Robôs, rode '),
      cmd(),
      tr(' e reinicie (no Docker: '),
      h('code', { class: 'ui-usage-setup__cmd', text: 'git pull && npm run docker:up' }),
      ').',
    );
    this.fresh = h('div', { class: 'ui-about__new', hidden: true }, this.notes, this.applyBtn, this.applyBlocked, this.autoHint, this.manualHint);
    this.repo = h('a', { class: 'ui-link-btn', text: tr('Código no GitHub'), attrs: { target: '_blank', rel: 'noopener noreferrer' } });
    this.el = h(
      'div',
      { class: 'ui-set-group ui-about', attrs: { id: 'ui-about' } },
      h('h3', { text: tr('Sobre'), tabIndex: -1 }),
      h('div', { class: 'ui-about__head' }, h('span', { class: 'ui-about__name' }, 'Mundo dos Robôs ', this.name), this.checkBtn),
      this.status,
      this.fresh,
      this.applyBox,
      this.repo,
    );
  }

  render(): void {
    const info = versionInfo(this.ctx.store.liveSnapshot);
    setHidden(this.el, !info);
    if (!info) return;
    const s = info.updates;
    setText(this.name, `v${info.version}`);
    const line = this.failure ? { tone: 'warn' as const, text: this.failure } : updateStatusLine(info.version, s, this.ctx.now());
    setText(this.status, this.checking ? tr('Consultando o GitHub…') : line.text);
    setVariant(this.status, 'is-', this.checking ? 'pending' : line.tone);
    setHidden(this.checkBtn, !s || s.state === 'off');
    this.checkBtn.disabled = this.checking || this.ctx.store.connection !== 'open';

    const fresh = !!s?.available && !!s.latest;
    setHidden(this.fresh, !fresh);
    if (fresh) {
      setText(this.notes, tr('Ver o que mudou na v{0}', [s!.latest]));
      const url = safeGithubUrl(s!.url);
      setHidden(this.notes, !url);
      if (url) setAttr(this.notes, 'href', url);
    }
    this.renderApply(fresh);
    const repoUrl = s?.repo ? safeGithubUrl(`https://github.com/${s.repo}`) : undefined;
    setHidden(this.repo, !repoUrl);
    if (repoUrl) setAttr(this.repo, 'href', repoUrl);
  }

  /**
   * Botão "Atualizar agora": só para o dono, no próprio computador (o servidor confere de novo), e só quando a pasta é
   * um clone git do repositório; senão fica o "como atualizar" à mão.
   */
  private renderApply(fresh: boolean): void {
    const local = access().local && this.ctx.store.connection === 'open';
    // Só pergunta com a seção à vista (cada pergunta roda git status no servidor).
    const visible = this.el.getClientRects().length > 0;
    if (local && visible && (fresh || this.applyJob) && !this.applyLoading && this.ctx.now() - this.applyInfoAt > APPLY_INFO_TTL_MS && !this.pollTimer) {
      void this.loadApplyInfo();
    }
    const info = local ? this.applyInfo : null;
    const job = this.applyJob;
    const busy = this.applyStarting || shouldPoll(job);
    const canButton = fresh && !!info?.supported;
    setHidden(this.applyBtn, !canButton);
    this.applyBtn.disabled = busy || !!info?.blocked || this.ctx.store.connection !== 'open';
    setText(this.applyBtn, busy ? tr('Atualizando…') : tr('Atualizar agora'));
    const blocked = canButton && info?.blocked && !busy ? tr('Agora não dá: {0}', [info.blocked]) : undefined;
    setHidden(this.applyBlocked, !blocked);
    if (blocked) setText(this.applyBlocked, blocked);
    setHidden(this.autoHint, !canButton);
    setHidden(this.manualHint, canButton);

    setHidden(this.applyBox, !job && !this.applyError);
    if (!job) {
      this.applySteps.replaceChildren();
      setText(this.applyResult, this.applyError ? tr('A atualização não começou: {0}', [this.applyError]) : '');
      setVariant(this.applyResult, 'is-', 'warn');
      setHidden(this.applyOutput, true);
      return;
    }
    const lines = stepLines(job);
    const items = lines.map((l) => {
      const mark = h('span', { class: 'ui-about-apply__mark', text: l.mark, attrs: { 'aria-hidden': 'true' } });
      return h('li', { class: `ui-about-apply__step is-${l.state}` }, mark, h('span', { text: l.text }));
    });
    this.applySteps.replaceChildren(...items);
    const sum = applySummary(job);
    setText(this.applyResult, sum.text);
    setVariant(this.applyResult, 'is-', sum.tone);
    setHidden(this.applyOutput, !job.output);
    setText(this.applyOutput, job.output ?? '');
  }

  private async loadApplyInfo(): Promise<void> {
    this.applyLoading = true;
    try {
      const info = await this.ctx.store.updateApplyInfo();
      this.applyInfo = info;
      if (info?.job) this.applyJob = info.job;
    } finally {
      this.applyLoading = false;
      this.applyInfoAt = this.ctx.now();
      this.render();
    }
  }

  private async apply(): Promise<void> {
    if (this.applyStarting || shouldPoll(this.applyJob)) return;
    this.applyStarting = true;
    this.applyError = undefined;
    this.render();
    try {
      const r = await this.ctx.store.startUpdate();
      if ('job' in r) this.applyJob = r.job;
      else this.applyError = r.error;
    } finally {
      this.applyStarting = false;
      this.render();
      this.schedulePoll();
    }
  }

  /** Enquanto o servidor trabalha, pergunta o andamento a cada segundo. */
  private schedulePoll(): void {
    if (this.pollTimer || !shouldPoll(this.applyJob)) return;
    this.pollTimer = setTimeout(async () => {
      try {
        const info = await this.ctx.store.updateApplyInfo();
        if (info) {
          this.applyInfo = info;
          this.applyInfoAt = this.ctx.now();
          if (info.job) this.applyJob = info.job;
          // Sem trabalho na resposta durante o reinício: é o servidor novo, que já subiu.
          else if (this.applyJob?.state === 'restarting') {
            this.applyJob = { ...this.applyJob, state: 'done', finishedAt: this.ctx.now(), steps: this.applyJob.steps.map((st) => (st.id === 'restart' ? { ...st, state: 'done' } : st)) };
          }
        }
      } finally {
        this.pollTimer = null;
        this.render();
        this.ctx.invalidate();
        this.schedulePoll();
      }
    }, APPLY_POLL_MS);
  }

  /** Rola até a seção e a destaca por um instante (clique no número da versão). */
  highlight(): void {
    this.el.scrollIntoView({ block: 'nearest' });
    this.el.classList.remove('is-highlight');
    void this.el.offsetWidth;
    this.el.classList.add('is-highlight');
  }

  private async check(): Promise<void> {
    if (this.checking) return;
    this.checking = true;
    this.failure = undefined;
    this.render();
    try {
      if (!(await this.ctx.store.checkUpdates())) this.failure = tr('Não deu para falar com o servidor do Mundo dos Robôs.');
    } catch {
      this.failure = tr('Não deu para falar com o servidor do Mundo dos Robôs.');
    } finally {
      this.checking = false;
      this.render();
      this.ctx.invalidate();
    }
  }
}
