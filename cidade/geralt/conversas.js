import { convitesNovos, falasNovas } from './falas-setores.js';
// Vida da sala. Relógio visual local, sem ler mensagens ou emitir eventos do bot.

const falas = {
  ...falasNovas,
  arcade: [
    ['Bora disputar uma?', 'Bora! Quem perder pega café.', 'Então já vai passando o meu!'],
    ['Você viu meu recorde?', 'Vi. Durou uns dez segundos!', 'Ah, quero revanche!'],
    ['Chega aí, tem ficha sobrando!', 'Vale apertar tudo de uma vez?', 'É a minha estratégia!'],
    ['Me ensina esse combo?', 'Duas pra frente e o azul!', 'Caramba, deu certo!'],
    ['Agora vai, tô na última fase!', 'Olha o bônus lá em cima!', 'Boa! Salvou minha ficha.'],
  ],
  console: [
    ['Pega o outro controle!', 'Bora! Eu vou de carro azul.', 'Sem cortar caminho, hein?'],
    ['Valendo uma pizza?', 'Fechou! Larguei na frente.', 'Espera a próxima curva!'],
    ['Você treinou escondido?', 'Só umas quarenta voltas.', 'Ah, tá explicado!'],
    ['Olha a curva, olha a curva!', 'Fui parar no estacionamento.', 'Pelo menos achou vaga!'],
    ['Joga em dupla comigo?', 'Sim! Eu cuido do turbo.', 'Aperta agora!'],
  ],
  serie: [
    ['Só mais um episódio?', 'Foi o que você disse ontem.', 'Esse aqui tem só vinte minutos!'],
    ['Aposto que o piloto volta.', 'Sem spoiler, por favor!', 'Tá bom, passa a pipoca.'],
    ['Esse planeta é igual ao nosso!', 'Só falta uma boa padaria.', 'E um café bem forte.'],
    ['Cadê a nave que tava aqui?', 'Volta dez segundos aí.', 'Olha, atrás da lua!'],
    ['Você pulou a abertura?', 'Jamais! É a melhor música.', 'Então aumenta o som!'],
  ],
  treino: [
    ['Bora fazer mais uma série?', 'Só se você contar direito.', 'Um, dois… perdi a conta!'],
    ['Tá leve esse peso?', 'Tava, até a terceira vez.', 'Respira, falta só uma!'],
    ['Minha bateria tá em 2%!', 'A minha tá na força de vontade.', 'Depois a gente recarrega.'],
    ['Hoje é dia de perna?', 'De perna e de parafuso!', 'Capricha nesse alongamento.'],
  ],
  sinuca: [
    ['A vermelha lá no canto!', 'Quero ver essa tacada.', 'Caiu! Pode conferir.'],
    ['Vai de tabela?', 'Vou. Confia na geometria!', 'Acho que ela faltou hoje.'],
    ['Quem perder arruma a mesa.', 'Então me passa o giz!', 'Opa, agora é sério.'],
    ['Essa eu deixei pra você.', 'Encostada na borda assim?', 'É pra dar emoção!'],
  ],
  cartas: [
    ['Baixei um dragão de gelo!', 'Opa, tenho um escudo de fogo.', 'Bem que eu desconfiei!'],
    ['Passo a vez. Vai lá!', 'Compro uma carta… opa!', 'Não gostei desse sorriso.'],
    ['Me empresta seu baralho?', 'Vai usar meus truques contra mim?', 'Só os melhores!'],
    ['Ainda tem mana?', 'Guardei duas pra essa jogada.', 'Lá vem o raio de novo!'],
    ['Uma carta e eu viro esse jogo.', 'Então compra de olhos fechados!', 'Veio a fênix!'],
  ],
  tenis: [
    ['Quem fizer onze ganha!', 'Fechado. Saque é meu!', 'Manda que eu devolvo!'],
    ['E esse efeito todo?', 'Aprendi vendo você jogar.', 'Ensinei bem demais!'],
    ['Tá contando os pontos?', 'Depois do empate, me perdi.', 'Próximo ponto decide!'],
    ['Bora bater o recorde de trocas?', 'Já foram vinte e três!', 'Segura mais essa!'],
    ['Vale se bater na rede?', 'Se passar, vale!', 'Então toma essa!'],
  ],
  pula: [
    ['Aposto que alcanço aquela luz!', 'Se encostar, troca a lâmpada!', 'Tá cobrando manutenção agora?'],
    ['No três a gente pula junto!', 'Um, dois… cadê você?', 'Eu me empolguei no dois!'],
    ['Dá pra ver a cidade lá de cima!', 'Avistou a minha bateria?', 'Tá no bolso da sua fantasia!'],
    ['Cê viu a altura desse pulo?', 'Vi até a sola da sua bota!', 'Preciso de um pouso elegante.'],
    ['Bora tentar em câmera lenta?', 'Tá, mas como eu paro no ar?', 'Ainda tô pensando nisso.'],
    ['Já pulou de olhos fechados?', 'Fechei o visor e me perdi.', 'Abre antes de descer!'],
  ],
  ritmo: [
    ['Segue as setas azuis!', 'Eu tava seguindo as rosas!', 'A gente inventou um passo!'],
    ['Quem errar escolhe a próxima.', 'Errei de propósito, viu?', 'Sei… vai escolher qual?'],
    ['Esquerda, direita, pula!', 'Minha esquerda ou a sua?', 'Agora já foi!'],
    ['Acertei o refrão inteiro!', 'Bora tentar no difícil?', 'Só depois de uma água.'],
    ['Como é que faz esse giro?', 'Solta os braços e vem!', 'Agora pegou!'],
    ['Deu empate de novo!', 'Melhor de três?', 'Bora! Agora sem olhar pro lado.'],
  ],
  golfe: [
    ['Silêncio. Tacada de mestre.', 'Opa, quase acertou o vaso!', 'Fazia parte do plano.'],
    ['Se cair de primeira, vale café?', 'Só se for bem forte.', 'Então já pode coar!'],
    ['Dá licença pro juiz jogar?', 'Só se prometer não pedir revisão!', 'Prometo tentar.'],
    ['De onde vem esse vento?', 'Do ar-condicionado, eu acho.', 'Explica muita coisa!'],
    ['Reparou na curva do gramado?', 'Eu tô de olho é no laguinho.', 'A bola também, pelo visto.'],
    ['Acho que já peguei o jeito!', 'Menos força, mais carinho.', 'Era isso que faltava!'],
  ],
  poker: [
    ['Mesa cheia! Quem distribui?', 'Eu corto o baralho.', 'Eu dou as cartas!', 'E eu trouxe os petiscos.'],
    ['Esse visor entrega seu jogo.', 'Meu visor nem piscou!', 'É justamente por isso!', 'Aí complicou…'],
    ['Par de damas. E aí?', 'Vou conferir minhas cartas.', 'Essa pausa toda é blefe.', 'Quero ver na mesa!'],
    ['Todo mundo com duas cartas?', 'Eu contei três aqui!', 'Essa é a do cardápio.', 'Então já pede uma pizza!'],
    ['O combinado era cara de pôquer!', 'Mas olha essa fantasia!', 'Impossível não rir.', 'Vou virar de costas.'],
    ['Tô sentindo que vem um ás.', 'De onde vem tanta certeza?', 'Do otimismo mesmo.', 'Então manda um pra mim!'],
  ],
  closet: [
    ['Essa capa ficou boa em mim?', 'Dá uma voltinha pra eu ver!', 'Gostei, vou usar na pista.'],
    ['Você viu as orelhinhas?', 'Vi! Tem uma de urso também.', 'Bora formar uma dupla?'],
    ['Quem escolheu essas cores?', 'Foi o pessoal da discoteca!', 'Agora tudo faz sentido.'],
    ['Já decidiu qual vai usar?', 'Tô entre magia e aventura.', 'Vai de magia hoje!'],
    ['Olha o detalhe da gola!', 'Parece roupa de festival.', 'Pronto, agora falta a música.'],
  ],
  pista: [
    ['Bora dançar uma comigo?', 'Topo! Começa com o passinho.', 'Agora acompanha o giro!'],
    ['Quem pediu essa música?', 'Fui eu! É a nossa cara.', 'Aumenta esse grave!'],
    ['Essa luz combinou com você!', 'Viu como muda no refrão?', 'Até meu visor entrou no ritmo.'],
    ['Me ensina essa sequência?', 'Dois pra cá, um pra lá!', 'Opa, agora eu aprendi!'],
    ['Você sempre dança assim?', 'Só quando ninguém tá olhando.', 'Vou fingir que nem vi!'],
    ['Olha o brilho do globo!', 'É a minha deixa pro giro.', 'Essa eu vou copiar!'],
  ],
};
const convites = {
  ...convitesNovos,
  pula: 'Quem pula comigo?',
  ritmo: 'Falta alguém no outro tapete!',
  golfe: 'Bora treinar uma tacada?',
  poker: 'Tem lugar na mesa! Quem vem?',
  closet: 'Bora escolher um figurino?',
  pista: 'Quem vem pra pista?',
  arcade: 'Bora disputar uma partida?',
  console: 'Tem um controle livre aqui!',
  serie: 'Tem lugar no sofá!',
  treino: 'Alguém treina comigo?',
  sinuca: 'Bora pra sinuca?',
  cartas: 'Quem vem pro duelo?',
  tenis: 'Bora bater uma bolinha?',
};
const marcas = {
  Sociável: 'Vem cá!',
  Estratégico: 'Já sei!',
  Curioso: 'Olha só!',
  Brincalhão: 'Ih, rapaz!',
  Tranquilo: 'Na boa…',
  Competitivo: 'Valendo!',
  Gentil: 'Por favorzinho!',
  Criativo: 'Tive uma ideia!',
};
export function repertorio() {
  const sacos = new Map(),
    ultimo = new Map();
  function tirar(chave, opcoes) {
    let deck = sacos.get(chave);
    if (!deck?.length) {
      deck = opcoes.map((_, i) => i);
      for (let i = deck.length - 1; i; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck.at(-1) === ultimo.get(chave) && deck.length > 1) deck.unshift(deck.pop());
      sacos.set(chave, deck);
    }
    const i = deck.pop();
    ultimo.set(chave, i);
    return opcoes[i];
  }
  function montar(k, pessoas, traje) {
    const n = pessoas[0],
      par = pessoas[1];
    if (traje && par) {
      const assunto = traje.nome;
      const [a, b, c] = tirar('elogio', [
        ['Amei essa fantasia de ', 'Valeu! A sua vez é a próxima.', 'Vou lá pegar uma também!'],
        ['Que capricho nesse look de ', 'E ainda dá pra dançar com ele!', 'Então bora pra pista!'],
        ['Essa de ', 'Gostou? Foi escolha surpresa!', 'Vou experimentar uma daqui a pouco.'],
        ['Você arrasou de ', 'Até o visor tá combinando!', 'Já quero uma foto nossa!'],
        ['Ficou demais esse traje de ', 'Me ajuda a escolher o próximo?', 'Pega o de dinossauro!'],
        ['Olha quem veio de ', 'Eu ia escolher outra, acredita?', 'Acertou em cheio!'],
      ]);
      return [a + assunto + (a === 'Essa de ' ? ' ficou perfeita!' : '!'), b, c];
    }
    if (!par)
      return [
        tirar('convite' + k, [
          convites[k],
          convites[k] + ' Bora lá!',
          'Pessoal! ' + convites[k],
          'Ei, turma! ' + convites[k],
        ]),
      ];
    const dialogo = [...tirar(k, falas[k])];
    if (dialogo[0].length < 33 && Math.random() < 0.5)
      dialogo[0] =
        tirar('marca', ['Ei, ' + par.nome + '!', marcas[n.perfil] || 'Opa!', par.nome + '!', 'Pera aí!']) +
        ' ' +
        dialogo[0];
    if (dialogo[1]?.length < 27 && Math.random() < 0.28)
      dialogo[1] = n.nome + ', ' + dialogo[1][0].toLocaleLowerCase('pt-BR') + dialogo[1].slice(1);
    return dialogo;
  }
  function despedida(dest, motivo, amigo) {
    if (!dest)
      return tirar('local', [
        'Opa, chegou um pedido! Já volto.',
        'Pausa aí, me chamaram!',
        'Vou atender uma mensagem. Guarda meu lugar!',
        'Chegou serviço! Depois a gente continua.',
        'Minha vez de trabalhar. Até já!',
        'Vou ali no meu posto e já volto.',
      ]);
    const juiz = /^ju[ií]z/i.test(dest.funcao);
    const nome = juiz ? (dest.pronome === 'Ela' ? 'a juíza ' : 'o juiz ') + dest.nome : dest.nome;
    const de = juiz ? 'd' + nome : 'de ' + nome;
    const a =
      motivo === 'autorizacao'
        ? tirar('pedido', [
            'Vou pedir autorização para ' + nome + '.',
            'Preciso do aval ' + de + '. Já volto!',
            'Chegou serviço! Vou falar com ' + nome + ' sobre a autorização.',
            'Pausa aí! Vou pedir autorização para ' + nome + '.',
          ])
        : tirar('entrega', [
            'Tenho serviço! Vou falar com ' + nome + '.',
            'Vou levar uma tarefa para ' + nome + '.',
            'Me chamaram! Vou passar isso para ' + nome + '.',
            'Vou encontrar ' + nome + '. Já volto!',
            'Preciso entregar um trabalho para ' + nome + '.',
          ]);
    return amigo && a.length < 42 ? amigo.nome + ', ' + a[0].toLocaleLowerCase('pt-BR') + a.slice(1) : a;
  }
  const volta = () =>
    tirar('resposta', [
      'Vai lá, guardo seu lugar!',
      'Pode ir! A gente espera.',
      'Até já! Boa sorte.',
      'Deixa comigo!',
      'Quando voltar, quero revanche!',
      'Fechou. Depois me chama!',
    ]);
  return { montar, despedida, volta };
}
