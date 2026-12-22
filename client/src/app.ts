// O app do cliente: store (dados) -> mundo (canvas) -> UI (painéis). Carregado por main.ts depois do dicionário do
// idioma ativo, porque vários módulos chamam tr() ao carregar.
import { loadAccess } from './net/access';
import { OfficeStore } from './net/store';
import { createWorld, type WorldApi } from './world';
import { createCidadeViva } from './world/cidade-viva';
import { FOCO_KEY } from './ui/visual';
import { createUI } from './ui';
import { loadPrefs, migrateLegacyKeys, safeLocalStorage, savePrefs, VISUAIS_MAPA, type VisualMapa } from './ui/prefs';
import { setCoreLayout } from './world/constants';
import { getLocale, tr } from '../../shared/i18n';

export function start(): void {
  // Antes de tudo: o mundo (carteiras) e a UI (preferências) leem o localStorage ao serem criados.
  migrateLegacyKeys(safeLocalStorage());
  // O formato do núcleo define a coluna de cada sala: fica fixo até recarregar a página.
  const prefs = loadPrefs(safeLocalStorage());
  // (Mundo dos Robôs) `?visual=cidade-cartoon` (ou cidade-2d, cidade-3d, escritorio) abre já no tema e guarda a escolha.
  const visualPedido = new URLSearchParams(location.search).get('visual');
  if (visualPedido && (VISUAIS_MAPA as readonly string[]).includes(visualPedido) && visualPedido !== prefs.visual) {
    prefs.visual = visualPedido as VisualMapa;
    savePrefs(safeLocalStorage(), prefs);
  }
  setCoreLayout(prefs.coreLayout);

  // Idioma escolhido (shared/i18n): leitores de tela e o corretor do navegador seguem o atributo lang.
  document.documentElement.lang = getLocale();
  document.querySelector('meta[name="description"]')?.setAttribute(
    'content',
    tr('Escritório virtual em pixel art que mostra, em tempo real, o que seus agentes do Claude Code estão fazendo.'),
  );

  const params = new URLSearchParams(location.search);
  const store = new OfficeStore({ mock: params.has('mock') });
  const worldCanvas = document.getElementById('world') as HTMLCanvasElement;
  const uiRoot = document.getElementById('ui') as HTMLElement;
  // (Mundo dos Robôs) Visual do mapa: o escritório antigo (canvas) ou um tema da Cidade Viva (iframe no lugar dele).
  const world: WorldApi = prefs.visual === 'escritorio' ? createWorld(worldCanvas, store) : createCidadeViva(worldCanvas, store, prefs.visual);
  if (prefs.visual !== 'escritorio') document.documentElement.classList.add('mapa-cidade', `mapa-${prefs.visual}`);
  focoDepoisDeTrocar(world, store);
  createUI(uiRoot, store, world);
  // O que esta página pode fazer (porta local ou remota com login) chega antes do primeiro snapshot (ou desiste em
  // poucos segundos e fica a regra de antes).
  if (store.mock) store.connect();
  else {
    void loadAccess().finally(() => store.connect());
    // Reconexão (servidor reiniciado, celular de volta do bloqueio): o acesso pode ter mudado, e o login pode ter
    // vencido (loadAccess leva à tela de entrada).
    let opened = false;
    store.on('connection', (state) => {
      if (state === 'open') {
        if (opened) void loadAccess();
        opened = true;
      } else if (state === 'closed' && opened) void loadAccess();
    });
  }

  // Facilita a depuração pelo console do navegador.
  Object.assign(window, { mundo: { store, world } });
}

/** Depois de trocar o visual (ui/visual.ts), volta a seguir o agente que estava em foco, quando ele aparecer. */
function focoDepoisDeTrocar(world: WorldApi, store: OfficeStore): void {
  let id: string | null = null;
  try {
    id = sessionStorage.getItem(FOCO_KEY);
    sessionStorage.removeItem(FOCO_KEY);
  } catch {
    return;
  }
  if (!id) return;
  const alvo = id;
  const off = store.on('snapshot', (s) => {
    if (!s.agents.some((a) => a.id === alvo)) return;
    off();
    world.select({ type: 'agent', id: alvo }, { focus: true });
  });
}
