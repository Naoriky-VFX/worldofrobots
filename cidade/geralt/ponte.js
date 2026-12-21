// Ponto de integração proposto para telaMapa. Não sobrescreve o mapa.js em uso.
// A tela hospedeira continua dona do GET, do POST, da seleção e dos painéis.
import { mapaAberto } from './versao.js';
import { criar } from './escritorio.js';

const ativo = new WeakMap();
export function medirLaterais(ret, paineis) {
  let esq = 0,
    dir = 0;
  for (const p of paineis) {
    if (
      p.width <= 0 ||
      p.height <= 0 ||
      p.bottom <= ret.top ||
      p.top >= ret.bottom ||
      p.right <= ret.left ||
      p.left >= ret.right
    )
      continue;
    const meio = (ret.left + ret.right) / 2;
    if (p.right <= meio) esq = Math.max(esq, p.right - ret.left + 12);
    else if (p.left >= meio) dir = Math.max(dir, ret.right - p.left + 12);
  }
  return { esq: Math.ceil(esq), dir: Math.ceil(dir) };
}
export async function montarNoMapa(
  palco,
  {
    nos = [],
    perfis = [],
    paineis = [],
    aoSelecionar,
    signal,
    modoNomes = 'foco',
    acompanhar = true,
    aberto = mapaAberto,
    aoGeralt,
    aoAnimar,
    aoPraca,
    reduzirMovimento,
  } = {},
) {
  if (!palco?.appendChild) throw Error('O palco do Geralt está ausente.');
  if (signal?.aborted) return null;
  ativo.get(palco)?.();
  const raiz = document.createElement('div');
  raiz.dataset.geraltPalco = '';
  raiz.style.cssText =
    'display:block;isolation:isolate;position:relative;height:100%;width:100%;overflow:hidden;background:#091125';
  const shadow = raiz.attachShadow({ mode: 'open' }),
    caixa = document.createElement('div');
  caixa.style.cssText = 'position:absolute;inset:0;overflow:hidden';
  shadow.append(caixa);
  palco.appendChild(raiz);
  let morto = false,
    obs,
    app;
  function medir() {
    if (morto) return;
    const ret = raiz.getBoundingClientRect();
    const visiveis = paineis.filter((p) => p?.isConnected && getComputedStyle(p).visibility !== 'hidden');
    const { esq, dir } = medirLaterais(
      ret,
      visiveis.map((p) => p.getBoundingClientRect()),
    );
    caixa.style.left = esq + 'px';
    caixa.style.right = dir + 'px';
  }
  function destruir() {
    if (morto) return;
    morto = true;
    obs?.disconnect();
    signal?.removeEventListener('abort', destruir);
    window.removeEventListener('resize', medir);
    palco.removeEventListener('geralt:neural', notificar);
    app?.destruir();
    raiz.remove();
    if (ativo.get(palco) === destruir) ativo.delete(palco);
  }
  let escutar = null;
  function notificar(e) {
    if (e.target === palco && e.detail) escutar?.(e.detail);
  }
  ativo.set(palco, destruir);
  try {
    signal?.addEventListener('abort', destruir, { once: true });
    medir();
    window.addEventListener('resize', medir);
    if (typeof ResizeObserver === 'function') {
      obs = new ResizeObserver(medir);
      obs.observe(raiz);
      for (const p of paineis) if (p?.nodeType === 1) obs.observe(p);
    }
    app = criar(caixa, {
      perfis,
      nos,
      aberto,
      aoAnimar,
      aoPraca,
      aoSelecionar: (id) => (id === 'geralt' ? aoGeralt?.() : aoSelecionar?.(id)),
      modoNomes,
      acompanhar,
      reduzirMovimento,
    });
    if (!(await app.pronto) || morto) return null;
    // Não aceitar mensagens, trechos das conversas ou nomes de chats como origem da relação.
    function receber(e, { inicial = false, historico = false } = {}) {
      if (morto || inicial || historico || !e) return 'ignorado';
      return app.evento({
        no: e.no,
        id_execucao: e.id_execucao,
        id_evento: e.id_evento,
        transferencia: e.transferencia,
        historico: e.historico,
        inicial: e.inicial,
        loteInicial: e.loteInicial,
        erro: e.erro,
        falha: e.falha,
        tipo: e.tipo,
      });
    }
    escutar = receber;
    palco.addEventListener('geralt:neural', notificar);
    return {
      desafiar: app.desafiar,
      assistir: app.assistir,
      brincar: app.brincar,
      chamarGeralt: (no, id_execucao, id_evento) => receber({ no, id_execucao, id_evento, tipo: 'chamar_geralt' }),
      passo: app.passo,
      acender: app.acender,
      selecionar: app.selecionar,
      centralizar: app.centralizar,
      visitar: app.visitar,
      abrirPiso: app.abrirPiso,
      verPostos: app.verPostos,
      tour: app.tour,
      cadastrar: app.cadastrar,
      perfis: app.perfis,
      vestir: app.vestir,
      nomes: app.nomes,
      girar: app.girar,
      atualizar: app.atualizar,
      destruir,
      receber,
      limpar: app.limpar,
      pausar: app.pausar,
      estado: app.estado,
      ampliar: app.ampliar,
      acompanhar: app.acompanhar,
      medir,
    };
  } catch (err) {
    destruir();
    throw err;
  }
}
