/* Geralt • Escritório neural. Módulo ES independente. Nenhum acesso a logs, rede de dados ou storage. */
import { mapaAberto } from './versao.js';
import { anfitriao } from './geralt.js';
import { projetar, ala, alas, largura as mundoW, altura as mundoH } from './planta.js';
import { jardim, batentes, placas } from './jardim.js';
import { efeitosDoJogo, placar } from './emocao.js';
import { lazer, balao } from './lazer.js';
import { ambiente, atividadesDoAndar } from './alas.js';
import { espacos } from './clube.js';
import { criarCadastro } from './cadastro.js';
import { atividades as areas, predio, LARGURA, ALTURA } from './equipe.js';
import { atlasURL } from './atlas.js';
import { lapis, setSprite, fundoFixo, decoracao, baseX, baseY } from './cenario.js';
import { diretor } from './diretor.js';
export { equipe } from './equipe.js';
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const claro = (k) =>
  '#' +
  k
    .slice(1)
    .match(/../g)
    .map((z) =>
      Math.round(70 + parseInt(z, 16) * 0.724)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const mint = '#66ffeb',
  branco = '#ecffff',
  gold = '#ffd683';
const nomesValidos = ['todos', 'foco', 'ocultos'];
const sin = Math.sin;
function efeitos(c, p, estado) {
  const { r, l, glow, spot, block, ring } = p,
    t = estado.reduzido ? 0 : estado.tempo;
  // Sinais externos e luz ambiente. Não representam atividade do bot.
  for (let i = 0; i < 6; i++) {
    let x = ((t / (97 + i * 31) + i * 118) % 542) + 8,
      y = 20 + i * 7;
    r(x - 8, y + 1, 7, 1, '#83ddff7a');
    r(x - 3, y, 7, 2, '#25324e');
    r(x, y + 1, 4, 1, i % 2 ? gold : mint);
    r(x - 1, y - 1, 2, 1, '#fe91ae');
  }
  for (let i = 0; i < 21; i++) {
    let x = 30 + ((i * 137) % 503),
      y = 28 + ((i * 19) % 41);
    if (sin(t / 490 + i) > 0.63) r(x, y, 1, 2, i % 2 ? '#8af7ff' : gold);
  }
  glow(443, 125, 22, 22, '#ffb469', 0.35);
  for (const x of [196, 364]) glow(x, 297, 21, 19, x === 196 ? '#f166b4' : '#ffb058', 0.18);
}
function apresentacao(c, p, b, tempo, destaque, dupla, reduzido) {
  const { r, l, glow, spot, block, ring } = p,
    { x, y, alerta, n } = b;
  const ativo = alerta > 0 && !reduzido;
  const k = n.cor;
  if (destaque || dupla || alerta) {
    glow(x, y - 17, 32, 38, k, destaque ? 0.38 : 0.3);
    ring(x, y - 1, 18, 5, claro(k));
    if (ativo) {
      const s = 1 - alerta;
      c.save();
      c.globalAlpha *= Math.min(1, alerta * 2);
      ring(x, y - 1, 18 + s * 16, 6 + s * 5, k);
      for (let j = 0; j < 9; j++) {
        const u = (s + j / 9) % 1,
          xx = x + Math.round(17 * sin(j * 5 + u * 1.5)),
          yy = y - 2 - u * 44;
        r(xx, yy, 1, j % 3 === 0 ? 3 : 1, claro(k));
      }
      c.restore();
    }
    if (ativo && alerta > 0.68) {
      const q = (1 - alerta) / 0.32;
      const h = y - 76 + Math.min(1, q * 1.6) * 35;
      glow(x, h, 8, 19, k, 0.67);
      r(x, h - 16, 1, 18, k);
      r(x - 1, h - 7, 3, 7, branco);
      spot(x, h, 7, k);
    }
  }
  if (destaque) {
    let h = y - 44 + (reduzido ? 0 : Math.floor(sin(tempo / 180) * 1.6));
    for (let i = 0; i < 4; i++) r(x - 4 + i, h + i, 9 - i * 2, 1, branco);
  }
}
function troca(c, p, m, cor, porId) {
  if (!m?.ate || !['conversa', 'pacote', 'recebeu'].includes(m.fase)) return;
  const { r, l, glow, spot, block } = p,
    d = m.alvo || porId.get(m.ate),
    x = m.x,
    y = m.y,
    sg = Math.sign(d.x - x),
    f = m.dt;
  const fala = (xx, yy, k, ok = false) => {
    block(xx - 10, yy - 56, 21, 13, '#061427', 3);
    block(xx - 9, yy - 55, 19, 11, k, 3);
    r(xx - 2, yy - 44, 3, 2, k);
    r(xx - 2, yy - 42, 1, 1, k);
    if (ok) {
      l(xx - 4, yy - 50, xx - 1, yy - 47, '#092940', 2);
      l(xx - 1, yy - 47, xx + 4, yy - 52, '#092940', 2);
    } else
      for (let j = -1; j <= 1; j++) r(xx + j * 4 - 1, yy - 50 + Math.round(sin(f / 114 + j)), 2, 2, '#101932');
  };
  if (m.fase === 'conversa') {
    fala(x, y, claro(cor));
    for (let j = 0; j < 3; j++) {
      const u = (f / 380 + j / 3) % 1;
      c.save();
      c.globalAlpha = 1 - u;
      r(x + sg * (13 + u * 9), y - 23 - u * 3, 1, 3 + 6 * u, branco);
      c.restore();
    }
  } else if (m.fase === 'recebeu') {
    fala(d.x, d.y, mint, true);
    glow(d.x, d.y - 20, 21, 23, mint, 0.24);
  } else {
    const u = clamp(f / 1080, 0, 1);
    const pt = (a) => [x + sg * 10 + (d.x - x - sg * 20) * a, y - 17 + (d.y - y) * a - 19 * sin(Math.PI * a)];
    for (let j = 1; j < 16; j++) {
      const [a, b] = pt(Math.max(0, u - j * 0.045));
      r(a, b, 2, 1, j < 8 ? branco : cor);
    }
    const [cx, cy] = pt(u);
    glow(cx, cy, 19, 19, mint, 0.98);
    for (let j = 0; j < 12; j++) {
      let a = j * 2.399 + f / 320;
      let rad = 8 + ((f / 38 + j * 3) % 10);
      r(cx + Math.cos(a) * rad, cy + sin(a) * rad, 1, 1, j % 3 ? mint : branco);
    }
    for (let j = 0; j <= 5; j++) r(cx - 5 + j, cy - Math.min(5, j), 11 - 2 * j, 1, mint);
    block(cx - 5, cy - 4, 11, 9, mint, 2);
    r(cx - 3, cy - 2, 7, 5, '#126280');
    r(cx - 2, cy - 1, 5, 3, branco);
    spot(cx, cy - 5, 5, branco);
  }
}

export function criar(palco, opcoes = {}) {
  if (!palco?.appendChild) throw Error('Informe o elemento que recebe o escritório.');
  const d = document,
    canvas = d.createElement('canvas'),
    c = canvas.getContext('2d', { alpha: false });
  if (!c) throw Error('O navegador não disponibilizou Canvas 2D.');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'group');
  canvas.setAttribute(
    'aria-label',
    'Escritório neural. Setas percorrem os robôs. Enter abre o detalhe. Home centraliza. Escape sai do foco.',
  );
  canvas.setAttribute('data-geralt-escritorio', '');
  canvas.style.cssText =
    'display:block;width:100%;height:100%;max-width:100%;touch-action:none;outline-offset:-3px;cursor:grab;';
  const cadastro = opcoes.cadastro || criarCadastro(opcoes.perfis),
    { equipe, porId } = cadastro;
  const aberto = opcoes.aberto ?? mapaAberto,
    amigo = anfitriao(aberto);
  const extra = () => equipe.length > 20;
  const alturaMapa = () => mundoH(extra());
  const mundo = (p) => (aberto ? projetar(p) : p);
  const elenco = () => [...equipe, amigo];
  let paisagem = null,
    camJogo = false,
    voo = false,
    dueloVisto = false;
  const andares = new Map(),
    imagem = new Image(),
    motor = diretor({ aoAnimar: opcoes.aoAnimar, cadastro, amigo, aberto });
  const p = lapis(c),
    { robot, item } = setSprite(c, imagem);
  const ator = efeitosDoJogo(c, imagem);
  let proximoPiso = 0;
  function tour(ligado) {
    if (ligado === undefined) return !!proximoPiso;
    proximoPiso = 0;
    const s = motor.estado();
    if (ligado && !destruido && !s.reduzido && !s.origem) {
      centralizar();
      proximoPiso = s.tempo + 12000;
    }
    return !!proximoPiso;
  }
  let piso = 2,
    locais = new Map(),
    contagens = [0, 0, 0, 0, 0];
  function planta(i = piso) {
    const piso = i;
    if (!andares.has(piso)) {
      const fundo = d.createElement('canvas');
      fundo.width = piso >= 2 ? 1700 : 1140;
      fundo.height = 550;
      const grupo = equipe.filter((n) => n.andar === piso);
      fundoFixo(fundo, imagem, piso, grupo);
      if (piso >= 2) {
        const ctx = fundo.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, baseX, baseY);
        ambiente(ctx, lapis(ctx), piso);
      }
      andares.set(piso, { fundo, mobiliario: decoracao(c, imagem, piso, grupo) });
    }
    return andares.get(piso);
  }
  function mudar(i) {
    if (i === piso || !Number.isInteger(i) || !predio[i]) return;
    piso = i;
    motor.ver(i);
    hover = null;
    opcoes.aoMudarPiso?.(i);
  }
  function abrirPiso(i) {
    if (!Number.isInteger(i) || !predio[i]) return false;
    mudar(i);
    centralizar();
    if (aberto) focarSala(i);
    return true;
  }
  function focarSala(i) {
    const a = alas[i];
    if (!a) return;
    cx = a.x + 280;
    cy = a.y + 168;
    zoom = zoomSala();
    manual = true;
    redesenhar();
  }
  function verPostos(sim = true) {
    if (piso < 2 || destruido) return false;
    centralizar();
    if (aberto) {
      if (sim && !extra()) return false;
      focarSala(sim ? piso + 4 : piso);
      return true;
    }
    cx = sim ? 840 : 280;
    redesenhar();
    return true;
  }
  let largura = 0,
    altura = 0,
    dpr = 1,
    escala = 1,
    base = 1,
    zoom = 1,
    cx = 280,
    cy = 168,
    ox = 0,
    oy = 0;
  let loop = 0,
    anterior = 0,
    destruido = false,
    carregado = false,
    visivel = true,
    sujo = true,
    ultimaPintura = 0;
  let resolver,
    manual = false,
    seguirEntrega = opcoes.acompanhar !== false,
    ultimoTempo = 0;
  let escolhido = null,
    hover = null,
    nomes = nomesValidos.includes(opcoes.modoNomes) ? opcoes.modoNomes : 'foco',
    ultimo = [],
    hitLabels = [],
    seguindo = false;
  const ponteiros = new Map(),
    clean = [],
    mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const on = (el, k, fn, opt) => {
    el.addEventListener(k, fn, opt);
    clean.push(() => el.removeEventListener(k, fn, opt));
  };
  function preferencias() {
    motor.reduzir(opcoes.reduzirMovimento ?? mql.matches);
    sujo = true;
  }
  preferencias();
  if (mql.addEventListener) on(mql, 'change', preferencias);
  function tamanho() {
    const box = canvas.getBoundingClientRect();
    largura = Math.round(box.width);
    altura = Math.round(box.height);
    if (!largura || !altura) return;
    dpr = clamp(window.devicePixelRatio || 1, 1, 2);
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    base = aberto
      ? Math.min(largura / mundoW, altura / alturaMapa())
      : Math.min(largura / LARGURA, altura / ALTURA);
    sujo = true;
  }
  const zoomSala = () => Math.min(largura / 560, altura / 336) / base;
  const zoomMax = () => (aberto ? Math.max(10, zoomSala() * 3.15) : 3);
  function camera() {
    escala = base * zoom;
    const wx = largura / escala / 2,
      hy = altura / escala / 2;
    const raio = Math.min(280, wx);
    if (aberto) {
      cx = wx >= mundoW / 2 ? mundoW / 2 : clamp(cx, wx, mundoW - wx);
      cy = hy >= alturaMapa() / 2 ? alturaMapa() / 2 : clamp(cy, hy, alturaMapa() - hy);
    } else {
      cx = clamp(cx, raio, (piso < 2 ? 560 : 1120) - raio);
      cy = hy >= 168 ? 168 : clamp(cy, hy, 336 - hy);
    }
    ox = Math.round(largura / 2 - cx * escala);
    oy = Math.round(altura / 2 - cy * escala);
  }
  function etiqueta(b, mostrarTudo) {
    const n = b.n,
      selecionado = escolhido === n.id || hover === n.id;
    const texto = largura < 570 && !selecionado && mostrarTudo ? n.nome : n.rotulo;
    const fonte = clamp(escala * 6.1, 10, 14);
    c.font = '700 ' + fonte + 'px system-ui,sans-serif';
    const larguraTexto = c.measureText(texto).width;
    if (larguraTexto + 5 > largura) return;
    let x = clamp(b.x * escala + ox, larguraTexto / 2 + 5, largura - larguraTexto / 2 - 5);
    let y = b.y * escala + oy - escala * (selecionado ? 53 : 43);
    if (
      b.x * escala + ox < 0 ||
      b.x * escala + ox > largura ||
      b.y * escala + oy < 0 ||
      b.y * escala + oy > altura + 24 * escala
    )
      return;
    const offsets = [0, -fonte * 1.41, escala * (n.mesa ? 75 : 52), -fonte * 2.76, escala * (n.mesa ? 83 : 59)];
    const colisao = (yy) =>
      hitLabels.some((h) => Math.abs(h.x - x) < (h.w + larguraTexto) / 2 + 5 && Math.abs(h.y - yy) < fonte + 4);
    let yy = offsets
      .map((delta) => y + delta)
      .find((v) => v > fonte / 2 + 3 && v < altura - fonte / 2 - 3 && !colisao(v));
    if (yy === undefined) {
      if (!selecionado && !mostrarTudo) return;
      yy = clamp(y, fonte, altura - fonte);
    }
    x = Math.round(x);
    y = Math.round(yy);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 3.5;
    c.strokeStyle = '#071021ef';
    c.strokeText(texto, x, y);
    c.fillStyle = claro(n.cor);
    c.shadowColor = n.cor;
    c.shadowBlur = selecionado ? 9 : 3;
    c.fillText(texto, x, y);
    c.shadowBlur = 0;
    hitLabels.push({ x, y, w: larguraTexto, id: n.id });
  }
  function pintar() {
    if (!largura || !altura || !carregado || destruido) return;
    const estado = motor.estado(),
      m = estado.movimento,
      dupla = m?.ate && ['pacote', 'conversa', 'recebeu'].includes(m.fase);
    if (estado.origem || estado.reduzido) proximoPiso = 0;
    if (proximoPiso && estado.tempo >= proximoPiso) {
      mudar((piso + 1) % predio.length);
      if (aberto) focarSala(piso);
      proximoPiso = estado.tempo + 12000;
    }
    const todos = elenco().map((n) => motor.pessoa(n));
    contagens = predio.map((_, i) => todos.filter((b) => b.andar === i).length);
    locais = new Map(todos.map((b) => [b.n.id, b.andar]));
    if (seguindo && escolhido) mudar(locais.get(escolhido));
    const j = estado.duelo;
    const entrega = !!estado.origem && (!m || !['sentar', 'volta'].includes(m.fase));
    if (estado.origem && seguirEntrega && !voo) {
      manual = false;
      seguindo = false;
      escolhido = null;
      camJogo = false;
      voo = true;
    }
    if (!estado.origem) voo = false;
    if (!j && dueloVisto) {
      dueloVisto = false;
      camJogo = false;
    }
    if (camJogo && j) dueloVisto = true;
    if (seguirEntrega && !manual && !seguindo && entrega) mudar(locais.get(estado.origem));
    if (camJogo && j && !manual && !entrega) mudar(j.andar);
    ultimo = aberto ? todos.map(mundo) : todos.filter((b) => b.andar === piso);
    const acompanhar = (seguirEntrega || camJogo) && !manual && !estado.reduzido && !seguindo;
    if (acompanhar) {
      const dt = Math.min(120, estado.tempo - ultimoTempo);
      const ponto = ultimo.find((v) => v.n.id === estado.origem);
      const origem = entrega ? ponto : null;
      const alvo = dupla ? ultimo.find((v) => v.n.id === m.ate) : null;
      let tx = aberto ? mundoW / 2 : piso >= 2 && ponto?.x > 560 ? 840 : 280,
        ty = aberto ? alturaMapa() / 2 : 168,
        tz = 1;
      if (origem) {
        tx = alvo ? (origem.x + alvo.x) / 2 : origem.x;
        ty = (alvo ? (origem.y + alvo.y) / 2 : origem.y) - 23;
        tz = Math.min(zoomMax(), zoomSala() * (dupla ? (largura < 530 ? 2.8 : 1.98) : aberto ? 1.16 : 1.47));
      } else if (camJogo && j) {
        const a = mundo({ x: 280, y: aberto ? 208 : 200, andar: j.andar });
        tx = a.x;
        ty = a.y - 27;
        tz = zoomSala() * (j.fase === 'caminho' ? 1.18 : largura < 530 ? 2.86 : 2.08);
      }
      const fator = 1 - Math.exp(-dt / (origem ? 150 : 265));
      zoom += (tz - zoom) * (1 - Math.exp(-dt / 315));
      cx += (tx - cx) * fator;
      cy += (ty - cy) * fator;
      if (tz === 1 && zoom < 1.004) {
        zoom = 1;
        cx = tx;
        cy = ty;
      }
    }
    ultimoTempo = estado.tempo;
    if (seguindo && escolhido) {
      let b = ultimo.find((z) => z.n.id === escolhido);
      if (b) {
        cx = b.x;
        cy = b.y - 12;
      }
    }
    camera();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#091125';
    c.fillRect(0, 0, largura, altura);
    c.translate(ox, oy);
    c.scale(escala, escala);

    function desenhar(b) {
      const { n, x, y } = b;
      const destaque = n.id === escolhido || n.id === hover;
      const destino = dupla && (n.id === m.de || n.id === m.ate);
      c.save();
      c.globalAlpha = b.inativo ? 0.48 : b.portal;
      apresentacao(c, p, b, estado.tempo, destaque, destino, estado.reduzido);
      const jogo = j?.ids.includes(n.id)
        ? j
        : estado.partidas.find((h) => h.ids.includes(n.id) && h.fase === 'festa');
      ator(b, jogo, robot);
      c.restore();
    }
    function render(i, atores, sala) {
      const { fundo, mobiliario } = planta(i);
      const setor = !sala || !sala.offset;
      c.drawImage(fundo, -baseX, -baseY);
      if (i < 2) efeitos(c, p, estado);
      const list = [
        ...mobiliario,
        ...(i >= 2 && setor ? atividadesDoAndar(c, p, estado, i, atores, item) : []),
        ...espacos(c, p, estado, i, atores, item, equipe),
        ...(i === 0 ? lazer(c, p, estado, atores, equipe) : []),
      ];
      for (const b of atores)
        if (!sala || (b.x - sala.offset > 24 && b.x - sala.offset < 536))
          list.push({ y: b.y, draw: () => desenhar(b) });
      for (const a of list.sort((a, b) => a.y - b.y)) a.draw();
      if (dupla && m.andar === i && (!sala || ala(m) === sala.i)) troca(c, p, m, porId.get(m.de).cor, porId);
    }
    if (!aberto) render(piso, ultimo);
    else {
      if (!paisagem) paisagem = jardim(imagem, extra());
      c.drawImage(paisagem.fundo, -paisagem.fora, -paisagem.fora);
      for (const a of alas.slice(0, extra() ? 9 : 6)) {
        if (
          ox + (a.x + 590) * escala < 0 ||
          ox + (a.x - 30) * escala > largura ||
          oy + (a.y + 350) * escala < 0 ||
          oy + (a.y - 50) * escala > altura
        )
          continue;
        if (a.i !== 5) {
          c.save();
          c.translate(a.x - a.offset, a.y);
          c.beginPath();
          c.rect(a.offset, 0, 560, 336);
          c.clip();
          render(
            a.andar,
            todos.filter((v) => ala(v) === a.i),
            a,
          );
          c.restore();
        }
        batentes(c, a);
      }
      for (const v of todos
        .filter((v) => v.andar < 0 || v.andar === 5 || v.x % 560 <= 24 || v.x % 560 >= 536)
        .sort((a, b) => a.y - b.y))
        desenhar(mundo(v));
      if (dupla && m.andar === 5) {
        const a = alas[5];
        c.save();
        c.translate(a.x, a.y);
        troca(c, p, m, porId.get(m.de).cor, porId);
        c.restore();
      }
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (aberto) placas(c, escala, ox, oy, largura, altura, extra());
    hitLabels = [];
    const focos = [hover, escolhido];
    for (const b of [...ultimo].sort((a, b) => Number(focos.includes(b.n.id)) - Number(focos.includes(a.n.id)))) {
      if (nomes === 'ocultos' && b.n.id !== hover) continue;
      if (dupla && (m.de === b.n.id || m.ate === b.n.id) && !focos.includes(b.n.id)) continue;
      if (nomes === 'todos' || focos.includes(b.n.id) || b.alerta > 0.15) etiqueta(b, nomes === 'todos');
    }
    if (!dupla) {
      placar(c, j, ultimo, escala, ox, oy, largura, altura);
      for (const pt of estado.partidas)
        if (
          (estado.focoLazer === pt.area || (escala > 1.5 && pt.fase === 'festa')) &&
          !j?.ids.some((v) => pt.ids.includes(v))
        )
          placar(c, pt, ultimo, escala, ox, oy, largura, altura);
    }
    balao(c, estado, ultimo, escala, ox, oy, largura, altura, nomes);
    sujo = false;
  }
  function ciclo(timestamp) {
    loop = 0;
    if (destruido || !visivel || d.hidden || !carregado) return;
    const estado = motor.estado(),
      parado = estado.pausado;
    if (sujo || (!parado && timestamp - ultimaPintura >= (estado.reduzido ? 200 : 30))) {
      const dt = anterior ? timestamp - anterior : 0;
      anterior = timestamp;
      ultimaPintura = timestamp;
      motor.avanca(dt);
      pintar();
    }
    if (!parado) loop = requestAnimationFrame(ciclo);
  }
  function redesenhar() {
    sujo = true;
    if (!loop && carregado && visivel && !d.hidden && !destruido) loop = requestAnimationFrame(ciclo);
  }
  function visibilidade() {
    if (loop) cancelAnimationFrame(loop);
    loop = anterior = 0;
    redesenhar();
  }
  const observer =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          tamanho();
          redesenhar();
        })
      : null;
  const io =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver((a) => {
          visivel = a[0].isIntersecting;
          visibilidade();
        })
      : null;
  function assistir() {
    if (destruido || !motor.estado().duelo) return false;
    centralizar();
    manual = false;
    camJogo = true;
    dueloVisto = true;
    redesenhar();
    return true;
  }
  function selecionar(id, aproximar = false) {
    proximoPiso = 0;
    if (id !== null && !porId.has(id)) return false;
    if (id !== null) {
      mudar(locais.get(id) ?? porId.get(id).andar);
      manual = true;
      if (motor.estado().focoLazer) motor.focarLazer(null);
    }
    escolhido = id;
    seguindo = !!id && aproximar;
    if (seguindo) {
      const b = mundo(motor.pessoa(porId.get(id)));
      cx = b.x;
      cy = b.y;
      zoom = Math.max(zoom, zoomSala() * 1.65);
    }
    canvas.setAttribute(
      'aria-label',
      id ? porId.get(id).rotulo : 'Escritório neural. Use as setas para escolher um robô.',
    );
    redesenhar();
    return true;
  }
  function notificar(id) {
    selecionar(id);
    opcoes.aoSelecionar?.(id);
  }
  function visitar(id) {
    const a = areas.find((z) => z.id === id);
    if (!a) {
      centralizar();
      return false;
    }
    selecionar(null);
    hover = null;
    manual = true;
    zoom = zoomSala() * (largura < 530 ? 2.75 : 2.05);
    mudar(a.andar);
    cx = mundo(a).x;
    cy = mundo(a).y - 10;
    motor.focarLazer(id);
    redesenhar();
    return true;
  }
  function centralizar() {
    motor.focarLazer(null);
    manual = true;
    camJogo = false;
    cx = aberto ? mundoW / 2 : 280;
    cy = aberto ? alturaMapa() / 2 : 168;
    zoom = 1;
    hover = null;
    selecionar(null);
  }
  function local(e) {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }
  function tocaPraca(a) {
    if (!aberto) return false;
    const sala = alas[5],
      x = (a.x - ox) / escala - sala.x,
      y = (a.y - oy) / escala - sala.y;
    return x > 154 && x < 405 && y > 16 && y < 280;
  }
  function areaEm(a) {
    const x = (a.x - ox) / escala,
      y = (a.y - oy) / escala;
    return areas.find(
      (z) =>
        (aberto || z.andar === piso) &&
        Math.abs(mundo(z).x - x) < (z.w ?? (z.y === 272 ? 37 : 46)) &&
        Math.abs(mundo(z).y - y) < (z.h ?? (z.y === 94 ? 56 : z.y === 272 ? 25 : 36)),
    );
  }
  function onde(a) {
    for (const h of hitLabels) if (Math.abs(a.x - h.x) < h.w * 0.5 + 2 && Math.abs(a.y - h.y) < 9) return h.id;
    const x = (a.x - ox) / escala,
      y = (a.y - oy) / escala;
    let hit = null,
      perto = Infinity;
    for (const b of ultimo) {
      const dist = Math.hypot(x - b.x, (y - b.y + 20) * 0.73);
      if (dist < Math.max(16, 11 / escala) && dist < perto) {
        hit = b.n.id;
        perto = dist;
      }
    }
    return hit;
  }
  function ampliar(fator, origem = { x: largura / 2, y: altura / 2 }) {
    if (!base || !Number.isFinite(fator) || fator <= 0) return;
    proximoPiso = 0;
    manual = true;
    const old = zoom;
    zoom = clamp(zoom * fator, 1, zoomMax());
    seguindo = false;
    cx += ((origem.x - largura / 2) * (1 / old - 1 / zoom)) / base;
    cy += ((origem.y - altura / 2) * (1 / old - 1 / zoom)) / base;
    camera();
    redesenhar();
  }
  const distancia = () => {
    const [a, b] = [...ponteiros.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  let pin = 0;
  on(canvas, 'pointerdown', (e) => {
    if (e.button !== 0) return;
    const a = local(e);
    ponteiros.set(e.pointerId, { ...a, sx: a.x, sy: a.y, movido: false });
    canvas.setPointerCapture?.(e.pointerId);
    if (ponteiros.size >= 2) {
      pin = distancia();
      for (let p of ponteiros.values()) p.movido = true;
    }
  });
  on(canvas, 'pointermove', (e) => {
    const a = local(e),
      q = ponteiros.get(e.pointerId);
    if (q) {
      const dx = a.x - q.x,
        dy = a.y - q.y;
      q.x = a.x;
      q.y = a.y;
      if (Math.hypot(a.x - q.sx, a.y - q.sy) > 5) q.movido = true;
      if (ponteiros.size >= 2) {
        let sep = distancia();
        if (pin) ampliar(sep / pin, a);
        pin = sep;
      } else if (q.movido) {
        proximoPiso = 0;
        manual = true;
        seguindo = false;
        cx -= dx / escala;
        cy -= dy / escala;
        hover = null;
        camera();
        redesenhar();
      }
    } else {
      const h = onde(a);
      canvas.style.cursor = h || areaEm(a) || tocaPraca(a) ? 'pointer' : 'grab';
      if (hover !== h) {
        hover = h;

        redesenhar();
      }
    }
  });
  on(canvas, 'pointerup', (e) => {
    const q = ponteiros.get(e.pointerId);
    ponteiros.delete(e.pointerId);
    if (!q || q.movido) return;
    const a = local(e),
      id = onde(a);
    if (!id) {
      if (tocaPraca(a)) {
        if (opcoes.aoPraca) opcoes.aoPraca();
        else if (!assistir() && motor.desafiar()) assistir();
        return;
      }
      const z = areaEm(a);
      if (z) {
        notificar(null);
        if (motor.estado().focoLazer === z.id) centralizar();
        else visitar(z.id);
        opcoes.aoVisitar?.(motor.estado().focoLazer);
        return;
      }
    }
    notificar(id);
  });
  for (const k of ['pointercancel', 'lostpointercapture']) on(canvas, k, (e) => ponteiros.delete(e.pointerId));
  on(canvas, 'pointerleave', () => {
    hover = null;
    redesenhar();
  });
  on(
    canvas,
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      ampliar(Math.exp(-e.deltaY * 0.0014), local(e));
    },
    { passive: false },
  );
  on(canvas, 'keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const equipe = elenco();
    const i = equipe.findIndex((n) => n.id === escolhido);
    if (['ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
      const inc = ['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : -1;
      const id =
        equipe[i === -1 ? (inc === 1 ? 0 : equipe.length - 1) : (i + equipe.length + inc) % equipe.length].id;
      selecionar(id, zoom > 1);
      opcoes.aoSelecionar?.(id);
    } else if (e.key === 'Escape') notificar(null);
    else if (e.key === 'Home') {
      centralizar();
      opcoes.aoSelecionar?.(null);
    } else if (e.key === 'Enter' && escolhido) notificar(escolhido);
    else if (['+', '='].includes(e.key)) ampliar(1.25);
    else if (e.key === '-') ampliar(0.8);
    else return;
    e.preventDefault();
  });
  on(window, 'resize', () => {
    tamanho();
    redesenhar();
  });
  on(d, 'visibilitychange', visibilidade);
  function destruir() {
    if (destruido) return;
    destruido = true;
    resolver?.(false);
    motor.destruir();
    if (loop) cancelAnimationFrame(loop);
    for (const f of clean) f();
    io?.disconnect();
    observer?.disconnect();
    ponteiros.clear();
    canvas.remove();
    canvas.width = canvas.height = 0;
    paisagem = null;
    andares.clear();
    imagem.onload = imagem.onerror = null;
  }
  motor.atualizar(opcoes.nos);
  if (aberto) {
    cx = mundoW / 2;
    cy = alturaMapa() / 2;
  }
  palco.appendChild(canvas);
  observer?.observe(palco);
  io?.observe(canvas);
  tamanho();
  const pronto = new Promise((resolve, reject) => {
    resolver = resolve;
    imagem.onload = () => {
      if (destruido) return;
      try {
        planta();
        motor.avanca(0);
        carregado = true;
        tamanho();
        pintar();
        redesenhar();
        resolve(true);
      } catch (err) {
        reject(err);
        destruir();
      }
    };
    imagem.onerror = () => {
      reject(Error('O atlas dos robôs não carregou.'));
      destruir();
    };
    imagem.src = atlasURL;
  });
  const muda =
    (metodo) =>
    (...a) => {
      if (destruido) return;
      const r = motor[metodo](...a);
      redesenhar();
      return r;
    };
  return {
    pronto,
    canvas,
    acompanhar(v) {
      seguirEntrega = !!v;
      manual = false;
      redesenhar();
    },
    evento(e) {
      if (destruido) return 'ignorado';
      const r = motor.evento(e);
      if (seguirEntrega && (r === 'aviso' || r === 'entrega')) {
        manual = false;
        seguindo = false;
        escolhido = null;
        camJogo = false;
        proximoPiso = 0;
      }
      redesenhar();
      return r;
    },
    brincar: muda('brincar'),
    desafiar(a, b) {
      if (destruido) return false;
      const ok = motor.desafiar(a, b);
      if (ok) assistir();
      return ok;
    },
    assistir,

    passo: muda('passo'),
    acender: muda('acender'),
    selecionar,
    visitar,
    centralizar,
    ampliar,
    pausar(v) {
      anterior = 0;
      motor.pausar(v);
      redesenhar();
    },
    girar: muda('girar'),
    atualizar(dados) {
      if (destruido) return;
      const r = motor.atualizar(dados);
      if (r?.novos.length) {
        andares.clear();
        paisagem = null;
        tamanho();
      }
      redesenhar();
      return r;
    },
    abrirPiso,
    verPostos,
    tour,
    vestir: muda('vestir'),
    perfis: cadastro.exportar,
    cadastrar(v, editar = false) {
      if (destruido) return;
      const n = cadastro.incluir(v, editar);
      andares.delete(n.andar);
      paisagem = null;
      tamanho();
      redesenhar();
      return { ...n };
    },
    nomes(v) {
      if (nomesValidos.includes(v)) {
        nomes = v;
        redesenhar();
      }
      return nomes;
    },
    limpar: muda('limpar'),
    destruir,
    estado: () => ({
      ...motor.estado(),
      piso,
      tour: !!proximoPiso,
      vendoDuelo: !!camJogo && !manual,
      ala: piso >= 2 && (aberto ? cy > 880 : cx > 560) ? 'postos' : 'atividades',
      posicoes: Object.fromEntries(
        ultimo.map((b) => [
          b.n.id,
          { x: b.x, y: b.y, andar: b.andar, ala: (aberto ? b.y > 880 : b.x > 560) ? 'postos' : 'atividades' },
        ]),
      ),
      contagens: [...contagens],
      locais: Object.fromEntries(locais),
      zoom,
      nomes,
      selecionado: escolhido,
      largura,
      altura,
    }),
    ponto(id) {
      const b = ultimo.find((v) => v.n.id === id);
      return b ? { x: ox + b.x * escala, y: oy + (b.y - 20) * escala } : null;
    },
  };
}
