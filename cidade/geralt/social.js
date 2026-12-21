import { campeonato } from './partidas.js';
import { torneio, gesto } from './jokenpo.js';
import { arena } from './planta.js';
import { acaoNoSetor } from './gestos.js';
import { atividades as areas, predio } from './equipe.js';
import { posicao, comprimento } from './rotas.js';
import { fantasias } from './figurinos.js';
import { repertorio } from './conversas.js';
const oposta = { up: 'down', down: 'up', left: 'right', right: 'left' };
const escolha = (a) => a[Math.floor(Math.random() * a.length)];
const andando = (q) => q.fase !== 'lazer';
export function criarLazer({ equipe: baseEquipe, porId }, { passeio, entreLocais, partir, aberto }, amigo = null) {
  const equipe = amigo ? [...baseEquipe, amigo] : baseEquipe;
  const torneios = campeonato(),
    jogo = torneio(),
    pista = arena(aberto);
  let partida = null,
    proximaPartida = 19000;
  const participante = (id) => !!partida?.ids.includes(id);
  function encerrar() {
    if (!partida) return;
    const ids = partida.ids;
    partida = null;
    proximaPartida = t + 17000 + Math.random() * 17500;
    for (const id of ids) {
      const q = festas.get(id);
      if (q?.z === pista) chamar(id, false);
    }
  }
  function tirar(id) {
    if (participante(id)) encerrar();
    if (fala?.id === id) fala = null;
    if (dialogo?.ids.includes(id)) dialogo = null;
    convites.delete(id);
    festas.delete(id);
  }
  function rotaPara(id, p, entrega = false) {
    return partir(id, festas.get(id), p, entrega);
  }
  function direcionar(id, b, caminho) {
    tirar(id);
    ir(id, b);
    const q = festas.get(id);
    q.base = q.caminho;
    q.len = comprimento(caminho);
    q.caminho = caminho;
    q.vel = aberto ? 0.275 : 0.155;
    q.antes = 0;
    q.dirigido = true;
    pausaAte.delete(id);
  }
  function brincar(id, k, ocupados, parceiro) {
    if (parceiro) {
      const area = areas.find((a) => a.id === k);
      if (!area || !amigo || id === parceiro) return false;
      const impedido = (id) =>
        !porId.has(id) ||
        ocupados.has(id) ||
        festas.get(id)?.retido ||
        festas.get(id)?.prioridade ||
        pedidos.has(id) ||
        retirar.has(id) ||
        (k === 'closet' && roupas.has(id));
      if ([id, parceiro].some(impedido)) return false;
      const banco = bancos.filter((b) => b.z.id === k);
      const ids = [id, parceiro];
      if (k === 'poker') {
        for (const n of [...pessoas(k), ...equipe])
          if (!ids.includes(n.id) && !impedido(n.id) && ids.length < 4) ids.push(n.id);
        if (ids.length !== 4) return false;
      }
      const caminhos = ids.map((v, i) => rotaPara(v, banco[i].p));
      if (caminhos.some((c) => !c)) return false;
      const liberar = pessoas(k).filter((q) => !ids.includes(q.id) && q.i < ids.length);
      if (liberar.some((q) => impedido(q.id))) return false;
      for (const q of liberar) chamar(q.id, false);
      ids.forEach((v, i) => direcionar(v, banco[i], caminhos[i]));
      for (const v of ids) festas.get(v).grupo = ids;
      return true;
    }
    if (
      !amigo ||
      !porId.has(id) ||
      ocupados.has(id) ||
      festas.get(id)?.prioridade ||
      pedidos.has(id) ||
      retirar.has(id)
    )
      return false;
    if (festas.get(id)?.z.id === k && festas.get(id)?.fase !== 'voltando') return true;
    const lugar = bancos.filter(
      (b) => b.z.id === k && !lista().some((q) => q.id !== id && q.z === b.z && q.i === b.i),
    );
    if (!lugar.length || (k === 'closet' && roupas.has(id))) return false;
    const b = escolha(lugar);
    const caminho = rotaPara(id, b.p);
    if (!caminho || !passeio(id, b.p.x, b.p.y, b.p.andar)) return false;
    direcionar(id, b, caminho);
    return true;
  }
  function desafiar(ocupados, a, b, manual = true) {
    if (!amigo) return false;
    if (partida) return false;
    const disponiveis = equipe
      .filter(
        (n) =>
          !ocupados.has(n.id) &&
          !festas.get(n.id)?.prioridade &&
          !pedidos.has(n.id) &&
          !retirar.has(n.id) &&
          (!manual
            ? !(pausaAte.get(n.id) > t) &&
              !festas.get(n.id)?.dirigido &&
              (!foco || festas.get(n.id)?.z.id !== foco) &&
              !torneios.de(n.id)
            : true),
      )
      .map((n) => n.id);
    if (disponiveis.length < 2) return false;
    const ids =
      a && b ? [a, b] : a ? [a, escolha(disponiveis.filter((v) => v !== a))] : jogo.escolher(disponiveis);
    if (ids[0] === ids[1] || !ids.every((v) => disponiveis.includes(v))) return false;
    const caminhos = ids.map((id, i) => rotaPara(id, pista.lugares[i]));
    if (caminhos.some((c) => !c)) return false;
    ids.forEach((id, i) => direcionar(id, { z: pista, i, p: pista.lugares[i] }, caminhos[i]));
    partida = jogo.iniciar(ids, manual);
    partida.andar = pista.andar;
    return true;
  }
  function segurar(id) {
    if (participante(id)) encerrar();
    convites.delete(id);
    const q = festas.get(id);
    if (q && q.fase === 'lazer') {
      q.retido = true;
      return q.p;
    }
    if (q) chamar(id, true, null, null, true);
    return porId.get(id);
  }
  function soltar(id) {
    const q = festas.get(id);
    if (q) q.retido = false;
    chamar(id, true, null, null, true);
  }
  const voz = repertorio(),
    festas = new Map(),
    pausaAte = new Map(),
    anterior = new Map(),
    ultimaVez = new Map(),
    roupas = new Map(),
    pedidos = new Map(),
    retirar = new Set(),
    usadas = new Set(),
    relogios = {};
  const convites = new Map(),
    historico = new Map(),
    ultimasSalas = new Map();
  const recordar = (id, z) => {
    historico.set(id, [z.andar, ...(historico.get(id) || []).filter((a) => a !== z.andar)].slice(0, 4));
    ultimasSalas.set(z.id, t);
  };
  const bancos = areas.flatMap((z) => z.lugares.map((p, i) => ({ z, i, p })));
  let t = 0,
    proximo = 0,
    inicio = true,
    foco = null,
    fala = null,
    dialogo = null,
    falarEm = 0,
    ultimaArea = null,
    piso = 2,
    proximaMesa = 0,
    resposta = null,
    elogio = null;
  const lista = () => Array.from(festas.values());
  const juntos = (id) =>
    lista()
      .filter((q) => q.z.id === id && !andando(q))
      .sort((a, b) => a.chegada - b.chegada);
  const pessoas = (z) => lista().filter((q) => q.z.id === z && q.fase !== 'voltando');
  function limpar() {
    for (const a of [
      festas,
      pausaAte,
      anterior,
      ultimaVez,
      roupas,
      pedidos,
      retirar,
      usadas,
      convites,
      historico,
      ultimasSalas,
    ])
      a.clear();
    torneios.limpar();
    partida = null;
    proximaPartida = 19000;
    inicio = true;
    dialogo = fala = foco = ultimaArea = elogio = resposta = null;
    proximo = proximaMesa = falarEm = 0;
    for (const z of areas) relogios[z.id] = 0;
  }
  limpar();
  function dizer(id, texto, duracao, area) {
    fala = { id, texto, inicio: t, fim: t + duracao, area };
    falarEm = t + duracao + 180;
  }
  function vestir(id, num) {
    if (!porId.has(id) || !(num === null || (Number.isInteger(num) && fantasias[num]))) return false;
    if (festas.get(id)?.retido || participante(id)) return false;
    if (num === null) {
      pedidos.delete(id);
      if (roupas.has(id)) retirar.add(id);
      else return false;
    } else {
      if (
        [...roupas].some(([i, q]) => i !== id && q.numero === num) ||
        [...pedidos].some(([i, v]) => i !== id && v === num)
      )
        return false;
      pedidos.set(id, num);
      retirar.delete(id);
    }
    const v = festas.get(id);
    if (v && !v.prioridade && v.z.id !== 'closet') chamar(id, false);
    else if (v?.fase === 'lazer' && v.z.id === 'closet') {
      v.trocou = false;
      v.chegada = t;
      v.ate = t + 5200;
    }
    proximo = 0;
    return true;
  }
  function trocar(q) {
    if (q.trocou || t - q.chegada < 1150) return;
    q.trocou = true;
    const id = q.id;
    if (retirar.has(id)) {
      roupas.delete(id);
      retirar.delete(id);
      q.ate = t + 1350;
      return;
    }
    if (roupas.has(id) && !pedidos.has(id)) return;
    const reservadas = new Set([...roupas.values()].map((r) => r.numero).concat([...pedidos.values()]));
    let op = fantasias.filter((f) => !reservadas.has(f.id) && !usadas.has(f.id));
    if (!op.length) {
      usadas.clear();
      op = fantasias.filter((f) => !reservadas.has(f.id));
    }
    const abertura = t < 3200 ? op.filter((f) => (id === 'emocoes' ? f.tipo === 9 : f.tipo < 9)) : [];
    const numero = pedidos.get(id) ?? escolha(abertura.length ? abertura : op)?.id;
    if (numero == null) return;
    usadas.add(numero);
    pedidos.delete(id);
    roupas.set(id, { numero, desde: t, ate: t + 300000 + Math.floor(Math.random() * 60001) });
    elogio = id;
    q.ate = Math.max(q.ate > t + 16000 ? t + 16000 : 0, t + 8600);
    if (fala?.area !== 'chamado' && (!foco || foco === 'closet') && piso === 1 && !dialogo) falarEm = t + 180;
  }
  function ir(id, b, pronto = false) {
    const caminho = passeio(id, b.p.x, b.p.y, b.p.andar);
    if (!caminho?.length) return false;
    const len = comprimento(caminho);
    const q = {
      ...b,
      id,
      caminho,
      len,
      dist: pronto ? len : 0,
      fase: pronto ? 'lazer' : 'indo',
      chegada: t,
      ate: t + 12000 + Math.random() * 13000,
      vel: (aberto ? 0.178 : 0.087) + Math.random() * 0.028,
      prioridade: false,
    };
    festas.set(id, q);
    recordar(id, b.z);
    anterior.set(id, b.z.id);
    ultimaVez.set(id, t);
    return true;
  }
  function chamar(id, trabalho = true, destino = null, motivo = null, silencio = false) {
    if (participante(id)) encerrar();
    if (festas.get(id)?.retido) return;
    const q = festas.get(id);
    if (trabalho) {
      convites.delete(id);
      pausaAte.set(id, t + 6600);
    }
    if (!q && trabalho && destino && !silencio) {
      const msg = voz.despedida(porId.get(destino), motivo, null);
      dizer(id, msg, 2700, 'chamado');
      dialogo = null;
      resposta = null;
    }
    if (!q || (q.prioridade && !destino)) return;
    const parado = !andando(q) || q.antes > t;
    // Uma visita iniciada fora do posto tem uma rota independente de volta.
    if (q.dirigido && q.base && andando(q) && q.fase === 'indo') {
      const retorno = partir(id, q, q.p);
      if (retorno?.length) {
        const via = q.base.concat(retorno.slice(0, -1).reverse());
        q.caminho = via;
        q.dist = q.len = comprimento(via);
        q.base = null;
        q.dirigido = false;
      }
    }
    if (andando(q) && q.base && q.fase === 'indo' && q.dist > q.len - comprimento(q.base) * 0.25) {
      // Perto do destino, siga até o corredor novo e volte por ele.
      const resto = q.caminho.slice().reverse();
      q.dist = comprimento(q.base) + (q.len - q.dist);
      q.caminho = q.base.concat(resto.slice(1));
      q.len = comprimento(q.caminho);
      q.base = null;
    }
    if (!andando(q) && q.z.id === 'pula') {
      const h = pessoa(id);
      q.pouso = { inicio: t, x: h.x, y: h.y };
    }
    if (dialogo?.ids.includes(id)) {
      dialogo = null;
      if (fala?.area !== 'chamado') fala = null;
      falarEm = t + 500;
    }
    if (fala?.id === id && !trabalho) fala = null;
    if (trabalho && !silencio && (destino || (!q.prioridade && fala?.area !== 'chamado'))) {
      const amigo = juntos(q.z.id).find((a) => a.id !== id);
      const texto = voz.despedida(porId.get(destino), motivo, porId.get(amigo?.id));
      const dur = Math.max(2250, Math.min(3500, 1250 + texto.length * 34));
      dizer(id, texto, dur, 'chamado');
      dialogo = null;
      q.antes = parado ? t + dur - 300 : 0;
      resposta = amigo && parado ? { id: amigo.id, area: q.z.id, em: t + dur } : null;
    }
    q.fase = 'voltando';
    q.prioridade = trabalho;
  }
  function escolher(b, ocupados, pronto, fixo) {
    const disp = equipe.filter(
      (n) =>
        !ocupados.has(n.id) &&
        !festas.has(n.id) &&
        (pausaAte.get(n.id) || 0) <= t &&
        !pedidos.has(n.id) &&
        !retirar.has(n.id) &&
        (b.z.id !== 'closet' || !roupas.has(n.id)),
    );
    const k = b.z.id,
      pares = pessoas(k);
    const ordem = disp
      .map((n) => {
        const juiz = /^juiz/i.test(n.funcao);
        const distante = Math.hypot(n.x - b.p.x, n.y - b.p.y);
        const peso =
          (n.id === fixo ? -3000 : 0) +
          (pronto && n.mesa ? 50 : 0) +
          distante * 0.045 +
          (historico.get(n.id)?.includes(b.z.andar) ? 100 : 0) +
          Math.random() * 155 +
          (anterior.get(n.id) === k ? 140 : 0) +
          (ultimaVez.has(n.id) ? (ultimaVez.get(n.id) - t) / 140 : -1250 - t / 140) +
          (k === 'golfe' && juiz ? -200 : 0) +
          (k === 'pista' && pares.some((q) => porId.get(q.id).pronome === n.pronome) ? 100 : 0);
        return { id: n.id, peso };
      })
      .sort((a, b) => a.peso - b.peso);
    return ordem.some((o) => ir(o.id, b, pronto));
  }
  // Aumente também o fluxo de caminhantes à medida que entram novos nódulos.
  const fluxo = () => Math.max(6, Math.ceil(equipe.length * 0.21));
  function entrar(ocupados) {
    const vaga = (b) => !lista().some((q) => q.z === b.z && q.i === b.i);
    if (inicio) {
      inicio = false;
      for (const [k, i, id] of [
        ...(amigo ? [[aberto ? 'console' : 'banda', aberto ? 0 : 1, 'geralt']] : []),
        ['poker', 0, 'pesquisa'],
        ['golfe', 0, 'horadrim'],
        ['closet', 0, 'emocoes'],
        ['closet', 2, 'geracao'],
        ['banda', 0, 'entrada'],
        ...(!amigo || aberto ? [['banda', 1, 'interpretacao']] : [['console', 0, 'interpretacao']]),
        ['montagem', 0, 'conversa'],
        ['montagem', 1, 'regras'],
        ['planetario', 0, 'memoria'],
        ['planetario', 1, 'reflexao'],
        ['poker', 1],
        ['poker', 2],
        ['poker', 3],
        ['arcade', 0],
      ]) {
        const b = bancos.find((b) => b.z.id === k && b.i === i);
        escolher(b, ocupados, true, id);
      }
      proximaMesa = t + 45000;
      proximo = t + 360;
      if (!foco && !fala) falarEm = t + 1400;
    }
    if (t < proximo) return;
    proximo = t + (410 + Math.random() * 280) * Math.max(0.4, 19 / equipe.length);
    const livres = bancos.filter(vaga);
    const visitas = lista().filter((q) => q.fase !== 'voltando');
    for (const [id, b] of convites) {
      if (ocupados.has(id) || !vaga(b) || retirar.has(id) || pedidos.has(id)) {
        convites.delete(id);
        continue;
      }
      if (!festas.has(id) && !(pausaAte.get(id) > t)) {
        convites.delete(id);
        if (ir(id, b)) {
          festas.get(id).vel = 0.128;
          continue;
        }
      }
    }
    const agendados = [...retirar, ...pedidos.keys()];
    const provador = livres.find((b) => b.z.id === 'closet');
    if (provador) {
      const quem = agendados.find((id) => !ocupados.has(id) && !festas.has(id) && !(pausaAte.get(id) > t));
      if (quem && ir(quem, provador)) return;
    }
    if (convites.size || visitas.length !== lista().filter((q) => q.fase !== 'voltando').length) return;
    if (!foco && t < 2000 && equipe.length === 15 && visitas.length === 14) {
      const b = livres.find((b) => b.z.id === 'podcast');
      if (b) escolher(b, ocupados, false);
      return;
    }
    const mesa = livres.filter((b) => b.z.id === 'poker');
    if (t > proximaMesa && juntos('poker').length === 4) proximaMesa = t + 47000 + Math.random() * 19000;
    let alvo =
      foco && livres.some((b) => b.z.id === foco)
        ? foco
        : !foco && t > proximaMesa && mesa.length
          ? 'poker'
          : null;
    const especiais = livres.filter((b) => b.z.id === alvo);
    const base = Math.min(equipe.length, Math.round(equipe.length * 0.8) + 1, 46);
    const mais = especiais.length > 0;
    if (mais && visitas.length >= equipe.length - ocupados.size && lista().filter(andando).length < fluxo()) {
      const liberar = visitas.find(
        (q) =>
          q.fase === 'lazer' &&
          q.z.id !== alvo &&
          q.z.id !== 'closet' &&
          !q.retido &&
          !participante(q.id) &&
          !q.dirigido &&
          !q.prioridade &&
          !dialogo?.ids.includes(q.id),
      );
      if (liberar) chamar(liberar.id, false);
    }
    if (
      visitas.length >= (mais ? equipe.length : base) ||
      lista().filter(andando).length >= fluxo() + (mais ? 3 : 0)
    )
      return;
    const jogos = livres.filter((b) => b.z.id !== 'closet' || (pessoas('closet').length < 2 && roupas.size < 5));
    const b = especiais[0] || sortear(jogos);
    if (b) escolher(b, ocupados, false);
  }
  // A distribuição depende da ocupação e da memória de passeios, sem exigir
  // que o visitante esteja com o andar aberto. Lugares em trânsito já contam.
  function sortear(livres, viajante = null) {
    if (!livres.length) return null;
    const ativos = lista().filter((q) => q !== viajante && q.fase !== 'voltando');
    const total = predio.map((_, i) => ativos.filter((q) => q.z.andar === i).length);
    const vistos = historico.get(viajante?.id) || [];
    const salas = [...new Set(livres.map((b) => b.z))];
    const melhor = salas
      .map((z) => {
        const n = ativos.filter((q) => q.z === z).length;
        const v = vistos.indexOf(z.andar);
        const espera = (t - (ultimasSalas.get(z.id) ?? -65000)) / 1000;
        const peso =
          (total[z.andar] === 0 ? 115 : total[z.andar] === 1 ? 40 : 0) +
          (n === 1 ? 38 : 0) +
          (z.andar === piso ? 12 : 0) +
          Math.min(60, espera * 0.65) +
          Math.random() * 56 -
          8 * total[z.andar] +
          (viajante ? (v === -1 ? 82 : -24 + v * 6) : 0) -
          (z.id === 'poker' && !n && t < proximaMesa ? 95 : 0) +
          (z.id === 'golfe' && /^ju[ií]z/i.test(porId.get(viajante?.id)?.funcao || '') ? 36 : 0);
        return { z, peso };
      })
      .sort((a, b) => b.peso - a.peso)[0].z;
    return escolha(livres.filter((b) => b.z === melhor));
  }
  // O visitante pode seguir para outra ala sem fazer uma escala no posto.
  // Durante a travessia o trecho de retorno já existe para uma convocação.
  function continuar(q, ocupados) {
    if (
      q.saltos >= 2 ||
      ocupados.has(q.id) ||
      convites.has(q.id) ||
      q.z.id === 'pula' ||
      pedidos.has(q.id) ||
      retirar.has(q.id) ||
      q.z.id === foco ||
      (t > proximaMesa && pessoas('poker').length < 4) ||
      Math.random() > (equipe.length > 30 ? 0.37 : 0.74)
    )
      return false;
    const op = bancos.filter(
      (b) =>
        b.z !== q.z &&
        b.z.id !== 'poker' &&
        !(b.z.id === 'closet' && (roupas.has(q.id) || roupas.size >= 5 || pessoas('closet').length >= 2)) &&
        !lista().some((u) => u.z === b.z && u.i === b.i) &&
        ![...convites.values()].includes(b),
    );
    const b = sortear(op, q);
    if (!b) return false;
    const trecho = entreLocais(q.p, b.p),
      base = passeio(q.id, b.p.x, b.p.y, b.p.andar);
    if (!trecho?.length || !base?.length) return false;
    if (dialogo?.ids.includes(q.id)) dialogo = null;
    if (fala?.id === q.id) fala = null;
    q.dist = q.len;
    q.caminho = q.caminho.concat(trecho.slice(1));
    q.len = comprimento(q.caminho);
    q.base = base;
    q.veio = q.z.id;
    Object.assign(q, b, { fase: 'indo', trocou: false, espera: 0, antes: 0, saltos: (q.saltos || 0) + 1 });
    recordar(q.id, b.z);
    anterior.set(q.id, b.z.id);
    ultimaVez.set(q.id, t);
    return true;
  }
  function conversar() {
    if (fala && fala.fim <= t) fala = null;
    if (t < falarEm) return;
    if (resposta && resposta.em <= t) {
      const a = resposta;
      resposta = null;
      if (festas.get(a.id)?.fase === 'lazer') {
        dizer(a.id, voz.volta(), 2100, a.area);
        return;
      }
    }
    if (dialogo && dialogo.ids.some((id) => festas.get(id)?.fase !== 'lazer')) dialogo = null;
    if (!dialogo) {
      const ativos = areas.filter(
        (z) => (aberto || z.andar === piso) && juntos(z.id).length > 0 && !juntos(z.id).some((q) => q.retido),
      );
      const duplas = ativos.filter((z) => juntos(z.id).length > 1);
      const eligiveis = duplas.length ? duplas : ativos;
      const novos = eligiveis.filter((z) => z.id !== ultimaArea);
      const alvo = festas.get(elogio);
      const k =
        foco ||
        (alvo && alvo.fase === 'lazer' && alvo.z.andar === piso && juntos(alvo.z.id).length > 1
          ? alvo.z.id
          : escolha(novos.length ? novos : eligiveis)?.id);
      if (!k) return;
      let grupo = juntos(k);
      if (
        grupo.some((q) => q.retido) ||
        !grupo.length ||
        (grupo.length === 1 && k === ultimaArea && t - falarEm < 5800)
      )
        return;
      const fantasiado =
        grupo.find((q) => q.id === elogio && roupas.has(q.id)) ||
        grupo.find((q) => roupas.has(q.id) && Math.random() < 0.13);
      if (Math.random() < 0.48) grupo.reverse();
      let fantasia;
      if (fantasiado && grupo.length > 1) {
        grupo = [grupo.find((q) => q !== fantasiado), fantasiado];
        fantasia = fantasias[roupas.get(fantasiado.id).numero];
        if (fantasiado.id === elogio) elogio = null;
      }
      const linhas = voz.montar(
        k,
        grupo.map((q) => porId.get(q.id)),
        fantasia,
      );
      const ids = grupo.map((q) => q.id);
      for (const q of grupo)
        q.ate = Math.min(q.chegada + (k === 'closet' ? 16000 : 34000), Math.max(q.ate, t + linhas.length * 2950));
      dialogo = { k, linhas, ids, vez: 0 };
      ultimaArea = k;
    }
    const { k, linhas, ids, vez } = dialogo;
    dizer(ids[vez % ids.length], linhas[vez], Math.min(3650, 1680 + linhas[vez].length * 36), k);
    if (++dialogo.vez === linhas.length) {
      dialogo = null;
      falarEm += 940;
    }
  }
  function avancar(tempo, dt, ligado, ocupados, inativos, finaliza, entrega) {
    t = tempo;
    if (amigo && equipe.length !== baseEquipe.length + 1) equipe.splice(0, equipe.length, ...baseEquipe, amigo);
    if (partida && (!ligado || partida.ids.some((id) => ocupados.has(id)))) encerrar();
    if (ligado && amigo && !partida && t > proximaPartida && !entrega) {
      if (!desafiar(ocupados, null, null, false)) proximaPartida = t + 2300;
    }
    for (const id of inativos) {
      festas.delete(id);
      pedidos.delete(id);
      retirar.delete(id);
      roupas.delete(id);
      if (fala?.id === id) fala = null;
    }
    if (!ligado) {
      convites.clear();
      dialogo = fala = resposta = null;
      for (const id of festas.keys()) chamar(id, false);
    }
    if (ligado) {
      for (const [id, item] of roupas) if (t >= item.ate && !pedidos.has(id)) retirar.add(id);
      for (const id of [...retirar, ...pedidos.keys()])
        if (festas.get(id)?.z.id !== 'closet' && !ocupados.has(id) && festas.has(id)) chamar(id, false);
      entrar(ocupados);
    }
    const visitas = lista().sort(
      (a, b) =>
        Number(b.prioridade) - Number(a.prioridade) || Number(a.fase === 'indo') - Number(b.fase === 'indo'),
    );
    const movendo = visitas.filter(andando);
    let saindo = false;
    for (const q of visitas) {
      if (q.fase === 'lazer') {
        if (q.retido || participante(q.id) || (ligado && torneios.de(q.id))) continue;
        if (q.grupo && q.grupo.some((v) => festas.get(v)?.z === q.z && festas.get(v)?.fase === 'indo'))
          q.ate = Math.max(q.ate, t + 15200);
        if (q.z.id === 'closet') trocar(q);
        if (
          q.ate <= t &&
          !(q.z.id === foco && convites.size) &&
          !saindo &&
          (movendo.length < fluxo() || q.z.id === 'closet')
        ) {
          if (!ligado || !continuar(q, ocupados)) chamar(q.id, false);
          saindo = true;
        }
        continue;
      }
      if (q.antes > t || (q.pouso && t - q.pouso.inicio < 200)) continue;
      const volta = q.fase === 'voltando',
        d = Math.min(
          q.len,
          Math.max(
            0,
            q.dist + dt * (volta ? (q.prioridade ? (aberto ? -0.31 : -0.16) : aberto ? -0.192 : -0.111) : q.vel),
          ),
        );
      const pt = posicao(q.caminho, d);
      const proximo = (o) => o.andar === pt.andar && Math.abs(o.x - pt.x) < 17 && Math.abs(o.y - pt.y) < 9;
      const ceder =
        (!q.prioridade && entrega && proximo(entrega)) ||
        movendo.some(
          (u) =>
            u !== q &&
            ((u.prioridade && !q.prioridade) || (u.prioridade === q.prioridade && u.id < q.id)) &&
            proximo(posicao(u.caminho, u.dist)),
        );
      if (ceder && (q.espera || 0) < 350) {
        q.espera = (q.espera || 0) + dt;
        continue;
      }
      q.espera = 0;
      q.dist = d;
      if (volta && d === 0) {
        festas.delete(q.id);
        if (q.prioridade) {
          pausaAte.set(q.id, t + 5500);
          finaliza(q.id);
        } else
          pausaAte.set(
            q.id,
            t + (pedidos.has(q.id) || retirar.has(q.id) || convites.has(q.id) ? 0 : 1600 + Math.random() * 1200),
          );
      } else if (!volta && d === q.len) {
        if (q.base) {
          q.caminho = q.base;
          q.base = null;
          q.dist = q.len = comprimento(q.caminho);
        }
        q.fase = 'lazer';
        q.dirigido = false;
        q.chegada = t;
        q.ate = t + (q.z.id === 'closet' ? 7400 : 14000 + Math.random() * 12500);
        const grupo = juntos(q.z.id);
        if (grupo.length === q.z.lugares.length) for (const u of grupo) u.ate = Math.max(u.ate, t + 11500);
        if (q.z.id === foco && grupo.length === 2 && !dialogo) falarEm = Math.min(falarEm, t + 530);
      }
    }
    for (const z of areas) {
      if (amigo) torneios.atualizar(z, juntos(z.id), t);
      const n = juntos(z.id).length;
      if (n >= (['tenis', 'sinuca', 'cartas'].includes(z.id) ? 2 : z.id === 'poker' ? 4 : 1)) relogios[z.id] += dt;
    }
    if (
      partida &&
      !jogo.avancar(
        partida,
        t,
        partida.ids.every((id) => festas.get(id)?.fase === 'lazer'),
      )
    )
      encerrar();
    if (ligado) conversar();
  }
  function pessoa(id) {
    const q = festas.get(id);
    if (!q) return null;
    const k = q.z.id,
      s = q.i,
      a = relogios[k],
      lado = s ? 'left' : 'right';
    if (andando(q)) {
      if (q.pouso && t - q.pouso.inicio < 200) {
        const v = Math.min(1, (t - q.pouso.inicio) / 200);
        return {
          ...q.p,
          x: q.pouso.x + (q.p.x - q.pouso.x) * v,
          y: q.pouso.y + (q.p.y - q.pouso.y) * v,
          pose: 'raise_hand',
          vel: 150,
        };
      }
      if (q.antes > t) return { ...q.p, dir: q.i % 2 ? 'left' : 'right', pose: 'talk', vel: 167 };
      const b = posicao(q.caminho, q.dist);
      if (q.fase === 'voltando') b.dir = oposta[b.dir];
      return { ...b, pose: q.espera ? 'stand' : q.prioridade ? 'run' : 'walk', vel: q.prioridade ? 86 : 119 };
    }
    if (q.retido) return { ...q.p, pose: 'stand', dir: 'down', vel: 288 };
    if (participante(id)) {
      const g = gesto(partida, id, t);
      return {
        ...q.p,
        ...g,
        x: q.p.x + g.dx,
        y: q.p.y + g.dy,
        pose: partida.fase === 'caminho' ? 'wait' : g.pose,
      };
    }
    const festa = torneios.de(id);
    if (festa && festa.area === k) {
      const g = gesto(festa, id, t);
      return { ...q.p, ...g, x: q.p.x + g.dx, y: q.p.y + g.dy };
    }
    const dois = juntos(k).length === 2;
    let { x, y, dir } = q.p,
      pose = 'stand',
      vel = 230;
    const falaAqui = fala?.id === id;
    const fase = (a + s * 300) % 6500;
    if (k === 'arcade') {
      pose = 'use';
      vel = 138;
      if (fase > 5050) {
        dir = lado;
        pose = 'cheer';
      }
    }
    if (k === 'console') {
      y += 4;
      pose = 'game';
      vel = 141;
      if (fase > 2800) dir = lado;
      if (fase > 5780) {
        dir = 'down';
        pose = 'cheer';
      }
    }
    if (k === 'serie') {
      y += 4;
      pose = fase > 4950 ? 'drink' : 'sit';
      if (fase > 4650) dir = lado;
    }
    if (k === 'treino') {
      pose = s ? 'run' : fase > 5200 ? 'stretch' : 'raise_hand';
      dir = s ? 'left' : 'down';
      vel = s ? 103 : 343;
    }
    if (k === 'sinuca') pose = dois && Math.floor(a / 3600) % 2 === s ? 'use' : 'stand';
    if (k === 'cartas') {
      pose = dois && Math.floor(a / 2150) % 2 === s ? 'use' : 'read';
      vel = 340;
    }
    if (k === 'tenis' && dois) {
      const u = (a / 805 + s) % 2;
      y += Math.sin(a / 410 + s * 2) * 2;
      pose = u < 0.22 || u > 1.77 ? 'play' : 'stand';
      vel = 115;
    }
    if (falaAqui && ['arcade', 'console', 'serie', 'treino'].includes(k)) {
      dir = dois ? lado : 'down';
      pose = k === 'console' ? 'game' : k === 'serie' ? 'sit' : 'talk';
    }
    if (dois && !falaAqui && fase > 5950 && k === 'cartas') pose = 'laugh';
    if (k === 'pula') {
      const f = ((a + s * 530) % 1370) / 1370;
      const h = f < 0.81 ? 4 * (f / 0.81) * (1 - f / 0.81) : -0.09 * Math.sin((Math.PI * (f - 0.81)) / 0.19);
      y -= h * (s ? 46 : 39);
      x += Math.sin(6.283 * f + s) * 3;
      pose = h > 0.6 ? 'cheer' : h > 0.18 ? 'raise_hand' : 'sit';
      vel = 170;
    }
    if (k === 'poker') {
      const q = Math.floor(a / 1310) % 4;
      pose = q === s ? 'use' : 'sit';
      vel = 215;
      if (falaAqui) pose = 'talk';
    }
    if (k === 'golfe') {
      const vez = juntos(k).length === 1 || Math.floor(a / 3900) % 2 === s;
      pose = vez && a % 3900 < 1740 ? 'use' : vez && a % 3900 > 3040 ? 'cheer' : 'stand';
      vel = 270;
    }
    if (k === 'pista' || k === 'ritmo') {
      const passo = (a + (k === 'ritmo' ? 0 : s * 185)) / 360;
      const meio = Math.sin(passo * Math.PI),
        beat = Math.floor(passo) % 8;
      const ritmo = k === 'ritmo';
      x += (ritmo ? 7 : 5) * meio;
      y -= Math.abs(Math.sin(passo * Math.PI * 2)) * (beat === 6 ? 6 : 2);
      dir = ritmo
        ? beat === 3
          ? 'up'
          : beat === 4
            ? 'right'
            : 'down'
        : ['down', s % 2 ? 'left' : 'right', 'down', 'left', 'up', 'right', 'down', s % 2 ? 'left' : 'right'][
            beat
          ];
      pose = ['walk', 'raise_hand', 'stretch', 'run', 'walk', 'cheer', 'cheer', 'talk'][beat];
      vel = 105;
      if (falaAqui) {
        dir = s % 2 ? 'left' : 'right';
        pose = 'talk';
      }
    }
    if (k === 'closet') {
      dir = q.trocou ? 'down' : 'up';
      pose = q.trocou && t - q.chegada < 3000 ? 'cheer' : falaAqui ? 'talk' : 'use';
    }
    if (q.z.andar >= 2) {
      const gesto = acaoNoSetor(k, s, a, falaAqui, dois);
      dir = gesto.dir || dir;
      pose = gesto.pose;
      vel = gesto.vel;
      y += gesto.dy || 0;
    }
    return { x, y, dir, pose, vel, andar: q.z.andar };
  }
  return {
    avancar,
    desafiar,
    brincar,
    rotaPara,
    segurar,
    soltar,
    tirar,
    parado: (id) => !festas.has(id) || festas.get(id).retido,
    ocupado: (id) => !!festas.get(id)?.prioridade,
    anunciar: (id, texto, dur) => {
      dialogo = null;
      dizer(id, texto, dur, 'chamado');
    },
    limpar,
    chamar,
    pessoa,
    vestir,
    fora: (id) => festas.has(id),
    traje: (id) => fantasias[roupas.get(id)?.numero],
    ver(i) {
      if (i === piso) return;
      piso = i;
      dialogo = null;
      if (fala?.area !== 'chamado') {
        fala = null;
        falarEm = 0;
      }
    },
    focar(k) {
      foco = k || null;
      proximo = 0;
      dialogo = null;
      ultimaArea = null;
      if (fala?.area !== 'chamado') {
        fala = null;
        falarEm = t + 80;
      }
      if (k) piso = areas.find((z) => z.id === k)?.andar ?? piso;
      convites.clear();
      for (const q of festas.values()) if (q.z.id === k) q.ate = Math.max(q.ate, t + 18800);
      if (k && !inicio) {
        const livres = bancos.filter((b) => b.z.id === k && !lista().some((q) => q.z === b.z && q.i === b.i));
        const habilitados = equipe.filter(
          (n) =>
            festas.get(n.id)?.z.id !== k &&
            !festas.get(n.id)?.retido &&
            !festas.get(n.id)?.dirigido &&
            !participante(n.id) &&
            !festas.get(n.id)?.prioridade &&
            !pedidos.has(n.id) &&
            !retirar.has(n.id) &&
            !(pausaAte.get(n.id) > t) &&
            (k !== 'closet' || !roupas.has(n.id)),
        );
        for (const b of livres) {
          const preco = (n) =>
            (festas.has(n.id) ? festas.get(n.id).dist + 200 : 0) +
            (k === 'golfe' && /^juiz/i.test(n.funcao) ? -500 : 0) +
            Math.abs(n.x - b.p.x) * 0.35;
          habilitados.sort((a, b) => preco(a) - preco(b));
          const n = habilitados.shift();
          if (!n) break;
          convites.set(n.id, b);
          if (festas.has(n.id)) chamar(n.id, false);
        }
      }
    },
    estado: () => ({
      lazer: lista().map((q) => ({
        id: q.id,
        area: q.z.id,
        andar: q.z.andar,
        veioDe: q.veio || null,
        lugar: q.i,
        fase: q.fase,
        chamado: q.prioridade,
        troca: q.z.id === 'closet' && q.trocou ? t - q.chegada : null,
      })),
      duelo: partida ? { ...partida, ids: [...partida.ids], dt: t - partida.inicio } : null,
      partidas: torneios.lista(t),
      fala:
        fala?.area === 'chamado'
          ? { ...fala }
          : partida && partida.fase !== 'caminho' && (partida.manual || !foco) && (aberto || piso === 1)
            ? jogo.fala(partida, t)
            : torneios.fala(t, foco, piso, aberto) || (fala && { ...fala }),
      jogos: { ...relogios },
      focoLazer: foco,
      figurinos: [...roupas].map(([id, v]) => ({ id, ...v, devolvendo: retirar.has(id) })),
      reservas: [...pedidos].map(([id, numero]) => ({ id, numero })),
    }),
  };
}
