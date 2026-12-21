// Pequena máquina de estados independente do tráfego do painel.
const sortear = (a) => a[Math.floor(Math.random() * a.length)];
export const maos = ['Pedra', 'Papel', 'Tesoura'];
export function resultado(a, b) {
  return a === b ? -1 : (a - b + 3) % 3 === 1 ? 0 : 1;
}
const frases = [
  ['Valendo o último pão de queijo?', 'Se eu ganhar, quero a parte crocante.'],
  ['Bora tirar a sorte?', 'Opa! Minha mão tá calibrada.'],
  ['Quem perder busca o controle!', 'Fechou. Já vai levantando.'],
  ['Preparou sua melhor jogada?', 'Treinei na hora do intervalo!'],
  ['Uma rodada antes da próxima missão?', 'Vem! Hoje eu tô impossível.'],
  ['Vai de pedra de novo?', 'Aí já é espionagem!'],
  ['Quem ganhar escolhe a série!', 'Então adeus, episódio repetido!'],
  ['Vou tentar ler sua mente.', 'Vish. Só tem música de elevador.'],
  ['Bora? Sem espiar pelo reflexo!', 'Eu? Imagina!'],
  ['Preparou o discurso de vitória?', 'Tô ensaiando desde ontem.'],
  ['Se eu ganhar, você dança comigo.', 'Ué, daí nós dois ganhamos!'],
  ['Meu plano é não ter plano.', 'Nossa, que coincidência!'],
];
const zoeiras = [
  ['Foi mal, meu talento escapou!', 'Guarda um pouco pra próxima.'],
  ['Aula grátis! Quer outra?', 'Quero. Tava só aquecendo.'],
  ['Essa doeu até no Wi-Fi!', 'Pera que eu vou reiniciar a sorte.'],
  ['Pode aplaudir, eu deixo!', 'Tô aplaudindo por dentro.'],
  ['Teu plano B era me deixar ganhar?', 'Era. Deu certinho.'],
  ['Vai querer um replay em câmera lenta?', 'Apaga essa gravação, por favor!'],
  ['Vou emoldurar essa vitória!', 'Bota a data. Vai ser a última!'],
  ['Muito obrigado pela colaboração!', 'Disponha. Acabou a promoção!'],
  ['Devo essa vitória ao meu café.', 'Então compartilha a receita!'],
  ['Quer que eu jogue de olhos fechados?', 'Na próxima, usa a outra mão!'],
  ['Alguém viu pra onde foi tua sorte?', 'Foi buscar um lanche e já volta.'],
  ['A dancinha faz parte do pacote!', 'Tá bom, essa eu vou copiar.'],
];
const empates = [
  'Pensamos igual! De novo?',
  'Até a nossa sorte empatou!',
  'Cópia perfeita. Vai mais uma!',
  'Mesma mão! Desempate já!',
];
const queixas = [
  'Cadê o botão de revanche?',
  'Meu cooler pediu socorro!',
  'Calma… respira… respira…',
  'Foi por um pixel!',
];
export function baralho(cartas) {
  let pilha = [],
    ultima;
  return () => {
    if (!pilha.length) {
      pilha = cartas.slice();
      for (let i = pilha.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pilha[i], pilha[j]] = [pilha[j], pilha[i]];
      }
      if (pilha.length > 1 && pilha.at(-1) === ultima) pilha.reverse();
    }
    return (ultima = pilha.pop());
  };
}
export function torneio() {
  const abrir = baralho(frases),
    brincar = baralho(zoeiras),
    igual = baralho(empates);
  const passos = baralho(['pulo', 'danca']);
  const ultimaVez = new Map();
  let rodada = 0;
  function escolher(ids) {
    // Quem esperou mais rodadas volta ao sorteio antes dos que acabaram de jogar.
    const lista = ids
      .map((id) => ({ id, vez: ultimaVez.get(id) ?? 0, ordem: Math.random() }))
      .sort((a, b) => a.vez - b.vez || a.ordem - b.ordem);
    return lista.slice(0, 2).map((v) => v.id);
  }
  function iniciar(ids, manual) {
    rodada++;
    for (const id of ids) ultimaVez.set(id, rodada);
    return { ids, manual, fase: 'caminho', inicio: 0, rodada: 0, convite: abrir(), ganhou: null, gestos: null };
  }
  function avancar(j, t, prontos) {
    const fase = (fase) => Object.assign(j, { fase, inicio: t });
    const dt = t - j.inicio;
    if (j.fase === 'caminho' && prontos) fase('convite');
    else if (j.fase === 'convite' && dt >= 3400) {
      fase('contagem');
      j.rodada++;
    } else if (j.fase === 'contagem' && dt >= 1440) {
      const a = sortear([0, 1, 2]),
        b = sortear(j.rodada >= 3 ? [0, 1, 2].filter((x) => x !== a) : [0, 1, 2]);
      j.gestos = [a, b];
      const v = resultado(a, b);
      j.ganhou = v === -1 ? null : j.ids[v];
      j.perdeu = v === -1 ? null : j.ids[1 - v];
      fase('revela');
    } else if (j.fase === 'revela' && dt >= 1800) {
      if (!j.ganhou) {
        j.empate = igual();
        fase('empate');
      } else {
        j.falas = brincar();
        j.reacao = 'raiva';
        j.passo = passos();
        j.queixa = sortear(queixas);
        fase('festa');
      }
    } else if (j.fase === 'empate' && dt >= 1750) {
      j.gestos = null;
      j.rodada++;
      fase('contagem');
    } else if (j.fase === 'festa' && dt >= 6400) return false;
    return true;
  }
  function fala(j, t) {
    const dt = t - j.inicio;
    const dizer = (id, texto, a, b) => ({ id, texto, inicio: j.inicio + a, fim: j.inicio + b, area: 'jokenpo' });
    if (j.fase === 'convite')
      return dt < 1700 ? dizer(j.ids[0], j.convite[0], 0, 1700) : dizer(j.ids[1], j.convite[1], 1700, 3400);
    if (j.fase === 'empate') return dizer(j.ids[0], j.empate, 0, 1750);
    if (j.fase === 'festa')
      return dt < 2200
        ? dizer(j.ganhou, j.falas[0], 0, 2200)
        : dt < 4500
          ? dizer(j.perdeu, j.falas[1], 2200, 4500)
          : dizer(j.perdeu, j.queixa, 4500, 6400);
    return null;
  }
  return { escolher, iniciar, avancar, fala };
}
export function gesto(j, id, t) {
  const dt = t - j.inicio,
    dir = j.ids[0] === id ? 'right' : 'left';
  const s = { dir, pose: 'talk', vel: 163, dx: 0, dy: 0 };
  if (j.fase === 'contagem' || j.fase === 'revela')
    return {
      ...s,
      pose: 'rps',
      vel: 120,
      dy: j.fase === 'contagem' ? Math.round(Math.sin((dt * Math.PI) / 240) * 2) : 0,
    };
  if (j.fase === 'festa') {
    if (j.ganhou === id) {
      const dança = j.passo === 'danca',
        passo = Math.floor(dt / 215) % 8;
      s.pose = dança
        ? ['cheer', 'stretch', 'cheer', 'laugh', 'walk', 'raise_hand', 'cheer', 'talk'][passo]
        : 'cheer';
      s.dir = dança ? ['down', dir, 'down', 'down', dir, 'up', 'down', dir][passo] : 'down';
      s.dx = dança ? Math.round(5 * Math.sin(dt / 162)) : 0;
      const u = (dt % 555) / 555;
      s.dy = -Math.round(4 * u * (1 - u) * (dança ? 6 : 14));
      s.vel = 116;
    } else {
      s.dir = 'down';
      s.pose = j.reacao === 'raiva' && dt % 940 < 400 ? 'raise_hand' : 'sulk';
      s.dx = j.reacao === 'raiva' ? Math.round(1.45 * Math.sin(dt / 31)) : 0;
      s.dy = j.reacao === 'triste' ? 2 : 0;
    }
  }
  return s;
}
