// (Mundo dos Robôs) Cidade Viva como mapa do aplicativo: a cidade do GPT (cidade/, montada em /cidade/*.html) num
// iframe da mesma origem, no lugar do canvas do escritório. Cumpre o contrato do mundo (world/api.ts), então os
// painéis do aplicativo (cartão do agente, lista, atividade, contas) continuam iguais por cima da cidade.
//
// A cidade lê o mesmo OfficeStore (CidadeRobos.ligar) e fala com o aplicativo pela ponte (cidade/src/15-z-ponte.js):
// clique num robô de agente -> onSelect; select/focusAgent -> câmera da cidade segue o agente.
import type { OfficeSnapshot } from '../../../shared/types';
import type { OfficeStore } from '../net/store';
import { visualDoAgente } from '../../../shared/visual-agentes';
import { getLocale } from '../../../shared/i18n';
import { DEFAULT_WORLD_OPTIONS, seasonalThemeFor, type CoreLayout, type Selection, type SoundCue, type ViewInsets, type WorldApi, type WorldOptions } from './api';
import { SonsDaCidade, type AmbienteCidade } from './cidade-sons';

/** Versão da Cidade Viva (cidade/src/15-viewer.js, CidadeRobos.versao) mais a da ponte. */
export const VERSAO_CIDADE = '4.0.0-4';

export type TemaCidade = 'cidade-2d' | 'cidade-cartoon' | 'cidade-3d';
export const TEMAS_CIDADE: readonly TemaCidade[] = ['cidade-2d', 'cidade-cartoon', 'cidade-3d'];

/** Página de cada tema (client/public/cidade/, gerada por cidade/montar-app.cjs). */
export function paginaDoTema(tema: TemaCidade): string {
  const arquivo = tema === 'cidade-3d' ? 'Cidade-Viva-3D.html' : tema === 'cidade-cartoon' ? 'Cidade-Viva-2D-Cartoon-HD.html' : 'Cidade-Viva-2D.html';
  // `v` muda a cada versão da cidade: o navegador não reaproveita uma página antiga (ou bloqueada) do cache.
  // `lang`: a cidade mostra placas, botões e nomes no idioma do app (cidade/src/00-idioma.js).
  return `/cidade/${arquivo}?embed=1&v=${VERSAO_CIDADE}&lang=${encodeURIComponent(getLocale())}`;
}

/** O que a cidade expõe (window.CidadeRobos e window.CidadePonte dentro do iframe). */
interface CidadeRobos {
  ligar(store: { snapshot: OfficeSnapshot | null; on(e: 'snapshot', cb: (s: OfficeSnapshot) => void): () => void }): unknown;
  /** Iluminação: 0 = dia, 1 = entardecer, 2 = noite. */
  luz?(n: 0 | 1 | 2): boolean;
}

/** Quadros por segundo da cidade com a "Economia de energia" ligada (acima de ~11,5 o relógio da cidade não atrasa). */
export const QUADROS_ECONOMIA_CIDADE = 12;
/** Renovação sozinha do mapa: confere a versão a cada minuto, renova depois de 3 h aberto, só sem mexer há 1 min. */
export const CONFERIR_CIDADE_MS = 60_000;
export const RENOVAR_CIDADE_MS = 3 * 60 * 60_000;
export const CALMO_CIDADE_MS = 60_000;

/**
 * Luz da cidade para o "Ciclo dia/noite" das Configurações: sempre dia, sempre noite ou, no automático, pela hora
 * local (as mesmas faixas do céu do escritório, em world/render/daylight.ts).
 */
export function luzDaCidade(modo: 'auto' | 'day' | 'night', data: Date): 0 | 1 | 2 {
  if (modo === 'day') return 0;
  if (modo === 'night') return 2;
  const h = data.getHours() + data.getMinutes() / 60;
  if (h >= 7.25 && h < 17.25) return 0;
  if ((h >= 5.5 && h < 7.25) || (h >= 17.25 && h < 19.25)) return 1;
  return 2;
}
/** Ritmo dos passeios da cidade para o "Movimento dos robôs" (valor desconhecido cai no normal). */
export function ritmoDaCidade(l: WorldOptions['liveliness'] | undefined): 'calm' | 'normal' | 'lively' {
  return l === 'calm' || l === 'lively' ? l : 'normal';
}

/** Layout das salas na cidade (o mesmo "Layout do escritório" das Configurações); valor desconhecido cai no Completo. */
export function layoutDaCidade(l: WorldOptions['coreLayout'] | undefined): CoreLayout {
  return l === 'compact' || l === 'individual' ? l : 'full';
}
/**
 * Leva o layout à ponte só quando muda (a ponte rearruma os prédios na hora). Devolve o layout aplicado agora, ou o
 * anterior se a ponte ainda não existe ou não entende `layout` (cidade carregando ou página antiga).
 */
export function aplicarLayoutNaPonte(ponte: { layout?(modo: CoreLayout): boolean } | undefined, quer: CoreLayout, aplicado: CoreLayout | null): CoreLayout | null {
  if (quer === aplicado || !ponte?.layout) return aplicado;
  try {
    return ponte.layout(quer) ? quer : aplicado;
  } catch {
    return aplicado;
  }
}

/** Intervalo (ms) em que o adaptador olha o teclado e o ambiente para os sons. */
const TIQUE_SONS_MS = 250;

interface CidadePonte {
  aoSelecionar(cb: ((id: string | null) => void) | null): void;
  seguirAgente(id: string): boolean;
  soltar(): void;
  zoom(f: number): void;
  visaoGeral(): void;
  nomes(v: boolean): void;
  margens(m: Partial<ViewInsets>): void;
  temAgente(id: string): boolean;
  /** (ponte nova) Chegada de carro do agente novo. */
  chegadaDeCarro?(v: boolean): void;
  /** (ponte nova) Velocidade e pausas dos passeios. */
  ritmo?(nivel: 'calm' | 'normal' | 'lively'): boolean;
  /** (ponte nova) O que está à vista, para os sons das rodas e da rua. */
  ambiente?(): AmbienteCidade;
  /** (ponte nova) Decoração de época (cidade/src/15-z-epoca.js). */
  epoca?(nome?: 'nenhum' | 'natal' | 'halloween'): unknown;
  /** (ponte nova) Idioma da cidade (recarrega a página dela). */
  idioma?(codigo?: string): unknown;
  /** (ponte nova) Layout das salas: rearruma os prédios de projeto na hora (cidade/src/15-z-ponte.js). */
  layout?(modo: CoreLayout): boolean;
}
interface JanelaCidade extends Window {
  CidadeRobos?: CidadeRobos;
  CidadePonte?: CidadePonte;
}

/** O snapshot que a cidade enxerga: sem os agentes dispensados nesta página (como o escritório faz com
 *  setDismissed) e com a cor e a cabeça dos agentes que têm visual próprio (shared/visual-agentes.ts): `botCor` vira a
 *  cor do robô na cidade e `equipe`, a cabeça. */
export function semDispensados(s: OfficeSnapshot | null, fora: ReadonlySet<string>): OfficeSnapshot | null {
  if (!s) return s;
  const agents: Array<OfficeSnapshot['agents'][number] & { equipe?: number }> = [];
  for (const a of s.agents) {
    if (fora.has(a.id)) continue;
    const v = a.familia && a.familia !== 'bspa' ? undefined : visualDoAgente(a);
    agents.push(v ? { ...a, botCor: v.cor ?? a.botCor, equipe: v.equipe } : a);
  }
  return { ...s, agents };
}

export function createCidadeViva(lugar: HTMLElement, store: OfficeStore, tema: TemaCidade): WorldApi {
  const frame = document.createElement('iframe');
  frame.id = 'cidade-viva';
  frame.title = 'Mundo dos Robôs';
  frame.src = paginaDoTema(tema);
  frame.setAttribute('allow', 'fullscreen');
  Object.assign(frame.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', border: '0', display: 'block' });
  lugar.replaceWith(frame);

  let options: WorldOptions = { ...DEFAULT_WORLD_OPTIONS };
  let selection: Selection = null;
  let insets: Partial<ViewInsets> = {};
  let dispensados = new Set<string>();
  let pendente: string | null = null;
  const ouvintes = new Set<(s: Selection) => void>();
  const ouvintesEstado = new Set<(s: OfficeSnapshot) => void>();
  const desligar: Array<() => void> = [];

  const ponte = (): CidadePonte | undefined => (frame.contentWindow as JanelaCidade | null)?.CidadePonte;
  const avisar = () => {
    for (const cb of ouvintes) cb(selection);
  };
  const publicar = () => {
    const s = semDispensados(store.snapshot, dispensados);
    if (s) for (const cb of ouvintesEstado) cb(s);
  };
  // O store que a cidade enxerga: o mesmo do aplicativo, sem os dispensados.
  const fonte = {
    get snapshot() {
      return semDispensados(store.snapshot, dispensados);
    },
    on(_e: 'snapshot', cb: (s: OfficeSnapshot) => void) {
      ouvintesEstado.add(cb);
      return () => ouvintesEstado.delete(cb);
    },
  };
  desligar.push(store.on('snapshot', () => publicar()));

  // Configurações que a cidade entende além dos nomes: ciclo dia/noite (luz), balões (as falas da cidade) e economia
  // de energia (quadros por segundo). Luz e falas só são reaplicadas quando a escolha muda, para não desfazer o que a
  // pessoa mexeu nos botões da própria cidade.
  const janela = () => frame.contentWindow as JanelaCidade | null;
  let luzAplicada: number | null = null;
  let falasAplicadas: boolean | null = null;
  let rafOriginal: ((cb: FrameRequestCallback) => number) | null = null;
  let ritmoAplicado: string | null = null;
  let carroAplicado: boolean | null = null;
  let layoutAplicado: CoreLayout | null = null;
  const aplicarLuz = () => {
    const luz = luzDaCidade(options.daylight ?? (options.dayNight ? 'auto' : 'day'), new Date());
    if (luz !== luzAplicada && janela()?.CidadeRobos?.luz?.(luz)) luzAplicada = luz;
  };
  const aplicarFalas = () => {
    const quer = options.bubbles !== 'none';
    if (quer === falasAplicadas) return;
    const botao = janela()?.document.getElementById('talk');
    if (!botao) return;
    if ((botao.getAttribute('aria-pressed') === 'true') !== quer) botao.click();
    falasAplicadas = quer;
  };
  // O laço da cidade chama requestAnimationFrame a cada quadro: com a economia ligada, cada pedido espera o intervalo
  // de QUADROS_ECONOMIA_CIDADE antes de ir ao navegador (com a aba oculta o navegador já para o laço sozinho).
  const aplicarEconomia = () => {
    const w = janela();
    if (!w || typeof w.requestAnimationFrame !== 'function') return;
    if (options.powerSave && !rafOriginal) {
      const original = w.requestAnimationFrame.bind(w);
      rafOriginal = original;
      let ultimo = 0;
      w.requestAnimationFrame = (cb) => {
        const espera = Math.max(0, ultimo + 1000 / QUADROS_ECONOMIA_CIDADE - w.performance.now());
        return w.setTimeout(
          () =>
            original((t) => {
              ultimo = t;
              cb(t);
            }),
          espera,
        );
      };
    } else if (!options.powerSave && rafOriginal) {
      w.requestAnimationFrame = rafOriginal;
      rafOriginal = null;
    }
  };
  // Movimento dos robôs (velocidade e pausas dos passeios) e chegada de carro: funções da ponte da cidade.
  const aplicarRitmo = () => {
    const nivel = ritmoDaCidade(options.liveliness);
    if (nivel !== ritmoAplicado && ponte()?.ritmo?.(nivel)) ritmoAplicado = nivel;
  };
  const aplicarCarro = () => {
    const quer = options.carArrivals !== false;
    const p = ponte();
    if (quer === carroAplicado || !p?.chegadaDeCarro) return;
    p.chegadaDeCarro(quer);
    carroAplicado = quer;
  };
  // Layout das salas: completo, compacto (projetos dividem prédios) ou individual (um prédio por agente principal).
  const aplicarLayout = () => {
    layoutAplicado = aplicarLayoutNaPonte(ponte(), layoutDaCidade(options.coreLayout), layoutAplicado);
  };
  // Natal / Halloween: a mesma regra do escritório (Automático segue o calendário).
  const aplicarEpoca = () => {
    const e = seasonalThemeFor(options.theme, new Date());
    try {
      ponte()?.epoca?.(e === 'christmas' ? 'natal' : e === 'halloween' ? 'halloween' : 'nenhum');
    } catch {
      // cidade ainda carregando: o load chama de novo
    }
  };
  const aplicarOpcoes = () => {
    aplicarEpoca();
    aplicarLuz();
    aplicarFalas();
    aplicarEconomia();
    aplicarRitmo();
    aplicarCarro();
    aplicarLayout();
  };
  // Sons: chegadas e saídas pelo estado; teclado e ambiente (rodas, rua) num tique curto, só com alguém ouvindo.
  const sons = new SonsDaCidade();
  const ouvintesSom = new Set<(c: SoundCue) => void>();
  const tocar = (cues: readonly SoundCue[]) => {
    for (const c of cues) for (const cb of ouvintesSom) cb(c);
  };
  if (store.snapshot) sons.chegadas(store.snapshot);
  desligar.push(store.on('snapshot', (s) => tocar(sons.chegadas(s))));
  const tiqueSons = setInterval(() => {
    if (!ouvintesSom.size) return;
    const agora = Date.now();
    const visivel = document.visibilityState !== 'hidden';
    const s = semDispensados(store.snapshot, dispensados);
    if (s && visivel) {
      const tecla = sons.teclado(s.agents, agora);
      if (tecla) tocar([tecla]);
    }
    let amb: AmbienteCidade | null = null;
    try {
      amb = ponte()?.ambiente?.() ?? null;
    } catch {
      amb = null;
    }
    tocar(sons.ambiente(agora, amb, { visivel, economia: options.powerSave === true }));
  }, TIQUE_SONS_MS);
  desligar.push(() => clearInterval(tiqueSons));

  // No automático, a luz acompanha o relógio.
  const relogio = setInterval(() => {
    aplicarLuz();
    aplicarEpoca();
  }, 60_000);
  desligar.push(() => clearInterval(relogio));

  // Renovação sozinha (dono, 22/12): com a página aberta por horas a cidade "se perdia" (robôs presos no caminho), e a
  // versão nova do mapa só entrava com F5. A cada minuto confere a etiqueta da página da cidade (ETag/Last-Modified,
  // que o servidor manda sem cache): mudou, ou a cidade está aberta há mais de RENOVAR_CIDADE_MS, recarrega só o mapa,
  // numa hora calma (aba escondida ou sem mexer há CALMO_CIDADE_MS), e volta a seguir o robô que estava seguido.
  let carregadaEm = Date.now();
  let ultimoGesto = Date.now();
  let etiqueta: string | null = null;
  let renovar = false;
  const gesto = () => {
    ultimoGesto = Date.now();
  };
  for (const ev of ['pointerdown', 'keydown', 'wheel'] as const) window.addEventListener(ev, gesto, { passive: true });
  desligar.push(() => {
    for (const ev of ['pointerdown', 'keydown', 'wheel'] as const) window.removeEventListener(ev, gesto);
  });
  const etiquetaDaCidade = async (): Promise<string | null> => {
    try {
      const r = await fetch(paginaDoTema(tema), { method: 'HEAD', cache: 'no-store' });
      return r.ok ? r.headers.get('etag') || r.headers.get('last-modified') : null;
    } catch {
      return null;
    }
  };
  const renovarCidade = () => {
    renovar = false;
    etiqueta = null;
    carregadaEm = Date.now();
    if (selection?.type === 'agent') pendente = selection.id;
    frame.src = `${paginaDoTema(tema)}&r=${Date.now()}`;
  };
  const vigiaRenovar = setInterval(() => {
    void (async () => {
      const agora = await etiquetaDaCidade();
      if (agora && etiqueta && agora !== etiqueta) renovar = true;
      if (agora && !etiqueta) etiqueta = agora;
      if (Date.now() - carregadaEm > RENOVAR_CIDADE_MS) renovar = true;
      const calmo = document.visibilityState === 'hidden' || Date.now() - ultimoGesto > CALMO_CIDADE_MS;
      if (renovar && calmo) renovarCidade();
    })();
  }, CONFERIR_CIDADE_MS);
  desligar.push(() => clearInterval(vigiaRenovar));

  const seguir = (id: string) => {
    const p = ponte();
    if (p?.seguirAgente(id)) pendente = null;
    else pendente = id; // ainda carregando ou o robô ainda não chegou: tenta no próximo estado
  };
  desligar.push(
    store.on('snapshot', () => {
      if (pendente) seguir(pendente);
    }),
  );

  frame.addEventListener('load', () => {
    const w = frame.contentWindow as JanelaCidade | null;
    if (!w?.CidadeRobos || !w.CidadePonte) return;
    // O layout vai antes do primeiro estado: os robôs já chegam nas mesas do layout escolhido.
    layoutAplicado = null;
    aplicarLayout();
    w.CidadeRobos.ligar(fonte);
    w.CidadePonte.aoSelecionar((id) => {
      const atual = selection?.type === 'agent' ? selection.id : null;
      if (id === atual) return;
      selection = id ? { type: 'agent', id } : null;
      avisar();
    });
    w.CidadePonte.margens(insets);
    w.CidadePonte.nomes(options.showNames);
    // O navegador só libera o áudio depois de um gesto, e o clique dentro da cidade (iframe) não chega à janela do
    // aplicativo: repassa o aviso para os sons (ui/sound.ts) poderem tocar também quando só se clica no mapa.
    w.addEventListener('pointerdown', () => window.dispatchEvent(new Event('pointerdown')), { passive: true });
    // Mexer no mapa (arrastar, zoom, teclado) também conta como "não é hora de renovar".
    for (const ev of ['pointermove', 'keydown', 'wheel'] as const) w.addEventListener(ev, gesto, { passive: true });
    carregadaEm = Date.now();
    void etiquetaDaCidade().then((e) => {
      if (e) etiqueta = e;
    });
    // Página (re)carregada: tudo volta ao padrão da cidade, então reaplica.
    luzAplicada = null;
    falasAplicadas = null;
    rafOriginal = null;
    ritmoAplicado = null;
    carroAplicado = null;
    aplicarOpcoes();
    if (pendente) seguir(pendente);
  });

  return {
    select(sel, opts) {
      selection = sel;
      if (sel?.type === 'agent' && (opts?.focus || options.followSelected)) seguir(sel.id);
      else if (!sel) ponte()?.soltar();
      avisar();
    },
    getSelection: () => selection,
    onSelect(cb) {
      ouvintes.add(cb);
      return () => ouvintes.delete(cb);
    },
    onHover: () => () => {},
    focusAgent: (id) => seguir(id),
    focusRoom: () => {},
    overview: () => ponte()?.visaoGeral(),
    zoomBy: (f) => ponte()?.zoom(f),
    getOptions: () => options,
    onSound(cb) {
      ouvintesSom.add(cb);
      return () => ouvintesSom.delete(cb);
    },
    setOptions(o) {
      options = { ...options, ...o };
      if (o.showNames !== undefined) ponte()?.nomes(o.showNames);
      aplicarOpcoes();
    },
    screenPositionOf: () => null,
    setViewInsets(m) {
      insets = { ...insets, ...m };
      ponte()?.margens(insets);
    },
    setDismissed(ids) {
      dispensados = new Set(ids);
      publicar();
    },
    destroy() {
      for (const d of desligar) d();
      ouvintes.clear();
      ouvintesEstado.clear();
      ouvintesSom.clear();
      frame.remove();
    },
  };
}
