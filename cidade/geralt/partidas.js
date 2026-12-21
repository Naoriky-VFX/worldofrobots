import { baralho } from './jokenpo.js';
// Desafios locais, sem apostas e sem relação com o processamento neural.
export const provas = {
  pula: ['Salto mais alto', 'Quase bati no teto!'],
  ritmo: ['Duelo de passos', 'Essa até o chão sentiu!'],
  golfe: ['Tacadas de precisão', 'Caiu de primeira!'],
  poker: ['Melhor mão', 'Ainda bem que é só ficha de brinquedo!'],
  pista: ['Batalha de dança', 'Aprendi esse passinho hoje!'],
  arcade: ['Recorde do fliperama', 'Coloca meu nome lá em cima!'],
  console: ['Duelo no console', 'Guarda esse replay!'],
  treino: ['Circuito da academia', 'Sobrou bateria pra mais uma!'],
  sinuca: ['Sinuca', 'Até a última caiu!'],
  cartas: ['Duelo de cartas', 'Minha carta surpresa funcionou!'],
  tenis: ['Pingue-pongue', 'Viu o efeito na bolinha?'],
  banda: ['Desafio de ritmo', 'Acertei até o solo!'],
  karaoke: ['Batalha de vozes', 'Vou ter que dar bis!'],
  drone: ['Corrida de drones', 'Passei pelo último arco!'],
  missao: ['Corrida espacial', 'Cheguei antes da luz!'],
};
export function campeonato() {
  const rounds = new Map(),
    passos = baralho(['danca', 'pulo']);
  const vencedor = baralho([
    'Essa foi por um fio!',
    'Hoje o troféu é meu!',
    'Quer uma dica ou uma revanche?',
    'Cadê aquela marra toda?',
    'Eu disse que tinha treinado!',
    'Foi uma honra ganhar de você!',
    'Posso comemorar ou tá cedo?',
    'Que sufoco! Mais uma?',
  ]);
  const perdedor = baralho([
    'Chama o cooler, eu tô fervendo!',
    'Foi lag! Foi lag, eu juro.',
    'Aff! Eu tava tão perto!',
    'A próxima é minha, anota aí!',
    'Meu orgulho pediu assistência.',
    'Que raiva! Eu ia ganhar essa.',
    'Meu processador tá fritando!',
    'Quem botou no modo difícil?',
    'Respira… só mais uma.',
    'Empresta um pouquinho da sua sorte!',
  ]);
  function atualizar(z, lista, t) {
    if (!provas[z.id]) return;
    const grupo = lista.filter((u) => !u.retido).sort((a, b) => a.i - b.i);
    const ids = grupo.map((q) => q.id);
    let j = rounds.get(z.id);
    if (j && (!j.ids.every((id) => ids.includes(id)) || (j.fase === 'fim' && j.ids.length !== ids.length))) {
      rounds.delete(z.id);
      j = null;
    }
    if (ids.length < (z.id === 'poker' ? 4 : 2)) return;
    if (!j) {
      j = {
        ids,
        area: z.id,
        andar: z.andar,
        fase: 'jogando',
        inicio: t,
        pontos: ids.map(() => 0),
        proximo: t + 560,
      };
      rounds.set(z.id, j);
      for (const q of grupo) q.ate = Math.max(q.ate, t + 14500);
    }
    if (j.fase === 'jogando' && t >= j.proximo) {
      const i = Math.floor(Math.random() * j.ids.length);
      j.pontos[i]++;
      j.proximo = t + 580;
      if (j.pontos[i] >= 3) {
        j.fase = 'festa';
        j.inicio = t;
        j.ganhou = j.ids[i];
        j.perdedores = j.ids.filter((id) => id !== j.ganhou);
        j.perdeu = j.perdedores[Math.floor(Math.random() * j.perdedores.length)];
        j.passo = passos();
        j.reacao = 'raiva';
        j.falas = [Math.random() < 0.5 ? provas[z.id][1] : vencedor(), perdedor()];
        for (const q of grupo) if (j.ids.includes(q.id)) q.ate = Math.max(q.ate, t + 6200);
      }
    } else if (j.fase === 'festa' && t - j.inicio > 5700) j.fase = 'fim';
    else if (j.fase === 'fim' && t - j.inicio > 11800) rounds.delete(z.id);
  }
  function fala(t, foco, piso, aberto) {
    const op = [...rounds.values()].filter(
      (j) => j.fase === 'festa' && (!foco || j.area === foco) && (aberto || j.andar === piso),
    );
    const j = op.sort((a, b) => a.inicio - b.inicio)[0];
    if (!j) return null;
    const f = t - j.inicio < 2820 ? 0 : 1;
    return {
      id: f ? j.perdeu : j.ganhou,
      texto: j.falas[f],
      inicio: j.inicio + f * 2820,
      fim: j.inicio + (f + 1) * 2820,
      area: j.area,
    };
  }
  return {
    atualizar,
    fala,
    limpar: () => rounds.clear(),
    de: (id) => [...rounds.values()].find((j) => j.fase === 'festa' && j.ids.includes(id)),
    lista: (t) =>
      [...rounds.values()]
        .filter((j) => j.fase !== 'fim')
        .map((j) => ({ ...j, ids: [...j.ids], pontos: [...j.pontos], dt: t - j.inicio })),
  };
}
