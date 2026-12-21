// Poses e acessórios são dirigidos pelo mesmo tempo local de cada estação.
export function acaoNoSetor(k, i, t, voz, dupla) {
  const tempo = t + i * 337,
    tempoF = tempo % 7500,
    lado = i ? 'left' : 'right';
  const tocar = (pose, vel = 175, dir = null, dy = 0) => ({ pose, vel, dir, dy });
  if (voz && dupla && !['banda', 'karaoke', 'podcast'].includes(k)) return tocar('talk', 154, lado);
  switch (k) {
    case 'banda':
      return tocar(i ? 'use' : 'play', i ? 111 : 136, 'down', -Math.abs(Math.sin(t / 182)) * 1.7);
    case 'karaoke':
      return tocar(
        voz ? 'talk' : tempoF > 5570 ? 'raise_hand' : tempoF > 4250 ? 'cheer' : 'talk',
        147,
        tempoF > 6450 && dupla ? lado : 'down',
        -Math.abs(Math.sin(tempo / 330)) * 2,
      );
    case 'cinema':
      return tocar(tempoF > 6360 ? 'drink' : tempoF > 5400 ? 'laugh' : 'sit', 292, tempoF > 5400 ? lado : 'up');
    case 'podcast':
      return tocar(
        voz || !dupla || Math.floor(t / 2650) % 2 === i ? 'talk' : tempoF < 1200 ? 'laugh' : 'sit',
        164,
        lado,
      );
    case 'quimica':
      return tocar(t % 5000 > 4200 ? 'cheer' : tempoF < 1400 ? 'read' : 'use', 174);
    case 'montagem':
      return tocar(t % 7000 > 5400 ? 'cheer' : 'use', 131, lado);
    case 'invencao':
      return tocar(t % 6100 > 4800 ? 'raise_hand' : tempoF > 5400 ? 'read' : 'type', 134, lado);
    case 'drone':
      return tocar(tempoF > 6500 ? 'cheer' : 'game', 135);
    case 'telescopio':
      return tocar(tempoF > 5650 ? 'read' : 'use', 304, tempoF > 5650 ? 'down' : i ? 'right' : 'left');
    case 'planetario':
      return tocar(tempoF > 3600 ? 'raise_hand' : 'stand', 289, lado);
    case 'missao':
      return tocar(tempoF > 6400 ? 'raise_hand' : 'type', 150, 'up');
    case 'mirante':
      return tocar(
        tempoF > 5200 ? 'sleep' : tempoF < 1400 ? 'drink' : 'sit',
        421,
        tempoF < 5200 && dupla ? lado : 'down',
      );
    default:
      return tocar('stand');
  }
}
