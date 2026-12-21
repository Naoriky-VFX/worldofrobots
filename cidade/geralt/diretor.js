import { criarCadastro } from './cadastro.js';
import { baralho } from './jokenpo.js';
import { navegar, posicao, comprimento } from './rotas.js';

import { criarLazer } from './social.js';
const valido = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 160;
const direcao = (x, alvo) => (alvo > x ? 'right' : 'left');
export function diretor({
  aoAnimar,
  agora = () => Date.now(),
  cadastro = criarCadastro(),
  amigo = null,
  aberto = false,
} = {}) {
  const { equipe, porId } = cadastro,
    caminhos = navegar(cadastro, aberto),
    { rota } = caminhos;
  let tempo = 0,
    mov = null,
    pausa = false,
    ambiente = true,
    reduzido = false,
    fechado = false,
    resumidas = 0;
  if (amigo) porId.set(amigo.id, amigo);
  const sala = criarLazer(cadastro, caminhos, amigo);
  const partir = baralho([
    'Pausa no jogo! Vou falar com @.',
    'Chegou uma tarefa! Vou avisar @.',
    'Guarda meu lugar? Preciso achar @.',
    'Já volto! Tem um recado pra @.',
    'Hora do trabalho. Vou até @!',
    'Segura aí, @ tá me esperando.',
  ]);
  const recado = baralho([
    '@, chamaram a gente! Pode assumir?',
    'Ô @, chegou um pedido pra você!',
    '@, tem gente esperando a sua ajuda.',
    'Tá comigo, @? Trouxe um recado!',
    '@, preciso de uma força aqui!',
  ]);
  const enviar = baralho([
    '@, trouxe a próxima tarefa.',
    'Aqui está, @. Confere pra mim?',
    '@, agora é com você!',
    'Tudo pronto, @. Pode seguir!',
    '@, dá uma olhada nesse pedido?',
  ]);
  const confirmar = baralho([
    'Recebi! Deixa comigo.',
    'Pode contar comigo. Já vou cuidar disso!',
    'Valeu por avisar! Tô indo.',
    'Recebido. Agora é minha vez!',
    'Fechou! Vou começar agora.',
  ]);
  const livres = () => {
    const s = new Set(inativos);
    for (const q of [...fila, mov])
      if (q) {
        s.add(q.de);
        s.add(q.ate);
      }
    return s;
  };
  function tarefa(e, t, aviso) {
    if (!novo(JSON.stringify([aviso ? 'chamada' : 'entrega', e.id_execucao, t.id_transferencia])))
      return 'duplicado';
    acesos.set(t.origem, tempo);
    acesos.set(t.destino, tempo);
    if (reduzido || fila.length >= 4) {
      resumidas++;
      return 'resumido';
    }
    fila.push({
      de: t.origem,
      ate: t.destino,
      aviso,
      motivo: t.motivo === 'autorizacao' ? 'autorizacao' : null,
      expira: agora() + 45000,
    });
    return aviso ? 'aviso' : 'entrega';
  }
  function despacho(job) {
    const destino = porId.get(job.ate);
    const alvo = sala.segurar(job.ate);
    let caminho = sala.rotaPara(job.de, alvo, true);
    let retorno = caminho && caminhos.ligar(porId.get(job.de), caminho.at(-1));
    if (!caminho || !retorno) {
      sala.soltar(job.ate);
      const casa = porId.get(job.ate);
      caminho = sala.rotaPara(job.de, casa, true);
      retorno = caminho && caminhos.ligar(porId.get(job.de), caminho.at(-1));
      if (!caminho || !retorno) {
        resumidas++;
        return;
      }
      job.alvo = casa;
    } else job.alvo = alvo;
    sala.tirar(job.de);
    const msg = job.motivo === 'autorizacao' ? 'Preciso da autorização de @. Já volto!' : partir();
    const texto =
      job.motivo === 'autorizacao' ? '@, pode autorizar esta pesquisa?' : job.aviso ? recado() : enviar();
    mov = {
      ...job,
      caminho,
      retorno: retorno.slice().reverse(),
      pos: { ...caminho[0], dir: 'down' },
      texto: texto.replace('@', () => destino.nome),
      resposta: confirmar(),
    };
    sala.anunciar(
      job.de,
      msg.replace('@', () => destino.nome),
      2080,
    );
    fase('levantar');
  }
  function falaTrabalho() {
    if (!amigo || !mov || !['conversa', 'recebeu'].includes(mov.fase)) return null;
    const fala = mov.fase === 'conversa';
    return {
      id: fala ? mov.de : mov.ate,
      texto: fala ? mov.texto : mov.resposta,
      inicio: mov.inicio,
      fim: mov.inicio + 2270,
      area: 'chamado',
    };
  }
  const acesos = new Map(),
    inativos = new Set(),
    fila = [],
    vistos = new Set();
  function novo(k) {
    if (vistos.has(k)) return false;
    vistos.add(k);
    if (vistos.size > 1600) vistos.delete(vistos.values().next().value);
    return true;
  }
  function acender(id, silencio = false) {
    if (id === 'geralt') return false;
    if (fechado || pausa || !porId.has(id) || inativos.has(id)) return false;
    sala.chamar(id, true, null, null, silencio);
    acesos.set(id, tempo);
    return true;
  }
  // "passo" só informa sucessão cronológica. Não permite uma caminhada.
  function passo(de, ate) {
    return acender(ate === undefined ? de : ate);
  }
  function evento(e) {
    if (
      fechado ||
      !e ||
      typeof e !== 'object' ||
      !porId.has(e.no) ||
      e.no === 'geralt' ||
      e.historico ||
      e.inicial ||
      e.loteInicial ||
      e.erro ||
      e.falha ||
      e.tipo === '_erro'
    )
      return 'ignorado';
    if (
      valido(e.id_evento) &&
      valido(e.id_execucao) &&
      !novo(JSON.stringify(['evento', e.id_execucao, e.id_evento]))
    )
      return 'duplicado';
    if (pausa || inativos.has(e.no)) return 'ignorado';
    if (e.tipo === 'chamar_geralt') {
      if (!amigo || !valido(e.id_evento) || !valido(e.id_execucao)) return 'ignorado';
      return tarefa(e, { origem: amigo.id, destino: e.no, id_transferencia: e.id_evento }, true);
    }
    const t = e.transferencia;
    if (
      !valido(e.id_execucao) ||
      !valido(e.id_evento) ||
      !t ||
      !valido(t.id_transferencia) ||
      t.estado !== 'recebida' ||
      !porId.has(t.origem) ||
      t.origem === 'geralt' ||
      inativos.has(t.origem) ||
      t.destino !== e.no ||
      t.origem === t.destino
    ) {
      acender(e.no);
      return 'local';
    }
    if (amigo) return tarefa(e, t, false);
    if (!novo(JSON.stringify(['entrega', e.id_execucao, t.id_transferencia]))) return 'duplicado';
    acender(e.no, true);
    sala.chamar(t.origem, true, t.destino, t.motivo === 'autorizacao' ? 'autorizacao' : null);
    acesos.set(t.origem, tempo);
    if (reduzido || fila.length >= 3) {
      resumidas++;
      return 'resumido';
    }
    const caminho = rota(t.origem, t.destino);
    if (!caminho?.length) {
      resumidas++;
      return 'resumido';
    }
    fila.push({ de: t.origem, ate: t.destino, caminho, expira: agora() + 14500 });

    return 'entrega';
  }
  function fase(n) {
    if (!mov) return;
    mov.fase = n;
    mov.inicio = tempo;
    if (mov.ate && aoAnimar) aoAnimar({ de: mov.de, ate: mov.ate, fase: n });
  }
  function comecar(job) {
    mov = { ...job, retorno: job.caminho.slice().reverse(), pos: { ...job.caminho[0], dir: 'down' } };
    if (job.ate) acender(job.de);
    fase('levantar');
  }
  function avanca(delta) {
    if (fechado || pausa) return;
    const incremento = Math.max(0, Math.min(120, delta));
    tempo += incremento;
    if (reduzido) return;
    while (fila.length && fila[0].expira < agora()) {
      fila.shift();
      resumidas++;
    }
    const ocupados = new Set(inativos);
    for (const q of [...fila, mov])
      if (q) {
        ocupados.add(q.de);
        ocupados.add(q.ate);
      }
    sala.avancar(tempo, incremento, ambiente, ocupados, inativos, (id) => acesos.set(id, tempo), mov?.pos);
    if (!mov && fila.length) {
      if (amigo) despacho(fila.shift());
      else if (!sala.fora(fila[0].de) && !sala.fora(fila[0].ate)) comecar(fila.shift());
    }
    if (!mov) return;
    const dt = tempo - mov.inicio;
    if (mov.fase === 'levantar' && dt > (amigo ? 410 : 260)) fase('ida');
    else if (mov.fase === 'ida' || mov.fase === 'volta') {
      const volta = mov.fase === 'volta',
        caminho = volta ? mov.retorno : mov.caminho;
      const rapidez = amigo
        ? Math.max(
            comprimento(caminho) / (volta ? 5400 : 7800),
            volta ? (aberto ? 0.29 : 0.182) : mov.aviso ? (aberto ? 0.34 : 0.215) : aberto ? 0.216 : 0.14,
          )
        : volta
          ? 0.165
          : 0.119;
      mov.pos = posicao(caminho, dt * rapidez);
      if (mov.pos.fim && (volta || !amigo || sala.parado(mov.ate))) fase(volta ? 'sentar' : 'conversa');
    } else if (mov.fase === 'conversa' && dt > (amigo ? 2250 : 1130)) fase('pacote');
    else if (mov.fase === 'pacote' && dt > 1120) {
      if (amigo) acesos.set(mov.ate, tempo);
      else acender(mov.ate);
      fase('recebeu');
    } else if (mov.fase === 'recebeu' && dt > (amigo ? 2250 : 1150)) {
      if (amigo) sala.soltar(mov.ate);
      fase('volta');
    } else if (mov.fase === 'sentar' && dt > 240) {
      fase('fim');
      mov = null;
    }
  }
  function ativo(id) {
    return acesos.has(id) ? Math.min(1, Math.max(0, 1 - (tempo - acesos.get(id)) / 1850)) : 0;
  }
  function pessoa(n) {
    n = porId.get(n.id) ?? n;
    const t = reduzido ? 0 : tempo + n.indice * 783,
      intervalo = t % 9600;
    const alerta = ativo(n.id),
      inativo = inativos.has(n.id);
    let andar = n.andar,
      portal = 1,
      x = n.x,
      y = n.y,
      dir = 'down',
      pose = n.mesa ? (intervalo > 6700 ? 'sit' : 'type') : 'stand',
      vel = 560;
    if (n.mesa && pose === 'type') vel = 145;
    if (!n.mesa) {
      const v = {
        memoria: 'read',
        emocoes: 'laugh',
        iniciativa: 'stretch',
        licoes: 'read',
        saida: 'talk',
        regras: 'read',
        reflexao: 'raise_hand',
      }[n.id];
      if (v && intervalo < (n.id === 'memoria' ? 7600 : 2250)) pose = v;
      if (intervalo > 8530 && n.id !== 'memoria' && n.id !== 'saida') dir = n.x > 280 ? 'left' : 'right';
    }
    if (alerta > 0) {
      dir = 'down';
      pose = n.mesa
        ? 'type'
        : n.id === 'memoria' || n.id === 'licoes'
          ? 'read'
          : n.id === 'saida'
            ? 'talk'
            : 'raise_hand';
      vel = n.mesa ? 118 : 245;
    }
    if (inativo) {
      pose = n.mesa ? 'sit' : 'stand';
      dir = 'down';
    }
    const conversa = mov && ['conversa', 'pacote', 'recebeu'].includes(mov.fase);
    const social = !inativo && sala.pessoa(n.id);
    if (social && !(amigo && conversa && mov.ate === n.id))
      ({ x, y, dir, pose, vel, andar = n.andar, portal = 1 } = social);
    else if (mov?.de === n.id) {
      x = mov.pos.x;
      andar = mov.pos.andar;
      portal = mov.pos.portal ?? 1;
      y = mov.pos.y;
      pose = 'stand';
      dir = 'down';
      if (mov.fase === 'ida' || mov.fase === 'volta') {
        pose = mov.aviso && mov.fase === 'ida' ? 'run' : 'walk';
        dir = mov.pos.dir;
        vel = pose === 'run' ? 76 : 123;
      } else if (conversa) {
        dir = direcao(x, mov.alvo?.x ?? porId.get(mov.ate).x);
        pose = mov.fase === 'conversa' ? 'talk' : mov.fase === 'pacote' ? 'use' : 'stand';
        vel = 178;
      }
    } else if (mov?.ate === n.id && conversa) {
      if (mov.alvo) ({ x, y, andar } = mov.alvo);
      dir = direcao(x, mov.pos.x);
      vel = 184;
      pose = mov.fase === 'recebeu' ? 'talk' : mov.fase === 'pacote' ? 'use' : 'stand';
      if (mov.fase === 'recebeu' && tempo - mov.inicio < 430)
        y -= Math.sin((Math.PI * (tempo - mov.inicio)) / 430) * 2;
    }
    const frame = reduzido || inativo ? 0 : Math.floor(t / vel);
    return { n, x, y, dir, pose, frame, inativo, alerta, andar, portal, fantasia: sala.traje(n.id) };
  }
  function atualizar(dados) {
    const nos = Array.isArray(dados) ? dados : dados?.nos;
    if (!Array.isArray(nos)) return;
    const resultado = cadastro.sincronizar(nos);
    for (const n of nos)
      if (n && n.id !== 'geralt' && porId.has(n.id)) {
        if (n.ligado === false) inativos.add(n.id);
        else if (n.ligado === true) inativos.delete(n.id);
      }
    if (mov && (inativos.has(mov.de) || inativos.has(mov.ate))) {
      if (amigo) sala.soltar(mov.ate);
      mov = null;
    }
    for (let i = fila.length - 1; i >= 0; i--)
      if (inativos.has(fila[i].de) || inativos.has(fila[i].ate)) fila.splice(i, 1);
    for (const id of inativos) acesos.delete(id);
    return resultado;
  }
  function limpar() {
    mov = null;
    fila.length = 0;
    acesos.clear();
    vistos.clear();
    sala.limpar();
  }
  return {
    avanca,
    pessoa,
    passo,
    acender,
    evento,
    atualizar,
    limpar,
    pausar(v) {
      pausa = !!v;
    },
    focarLazer: sala.focar,
    desafiar: (a, b) => !fechado && !pausa && ambiente && !reduzido && sala.desafiar(livres(), a, b),
    brincar: (id, k, parceiro) =>
      !fechado && !pausa && ambiente && !reduzido && sala.brincar(id, k, livres(), parceiro),
    ver: sala.ver,
    vestir: (id, num) => !fechado && !pausa && ambiente && !reduzido && !inativos.has(id) && sala.vestir(id, num),
    girar(v) {
      ambiente = !!v;
    },
    reduzir(v) {
      reduzido = !!v;
      if (v) {
        sala.limpar();
        mov = null;
        fila.length = 0;
      }
    },
    destruir() {
      fechado = true;
      limpar();
    },
    estado: () => ({
      ...sala.estado(),
      aberto,
      ...(falaTrabalho() ? { fala: falaTrabalho() } : {}),
      quantidade: equipe.length,
      origem: mov?.de || fila[0]?.de || null,
      pausado: pausa,
      ambiente,
      reduzido,
      resumidas,
      pendentes: fila.length,
      tempo,
      destruido: fechado,
      movimento: mov
        ? {
            de: mov.de,
            alvo: mov.alvo && { x: mov.alvo.x, y: mov.alvo.y, andar: mov.alvo.andar },
            aviso: !!mov.aviso,
            ate: mov.ate,
            fase: mov.fase,
            andar: mov.pos.andar,
            dt: tempo - mov.inicio,
            x: mov.pos.x,
            y: mov.pos.y,
          }
        : null,
    }),
  };
}
