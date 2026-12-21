import { portais, postos, anexos } from './equipe.js';
const { sin, cos, PI, floor, round } = Math,
  preto = '#090f25',
  aqua = '#66ffe1',
  gelo = '#eeffff',
  lima = '#b3fd7a',
  ouro = '#ffd073',
  rosa = '#ff689f',
  violeta = '#bc86ff',
  azul = '#60c8ff';
const cores = [rosa, azul, ouro, aqua, violeta, lima];
export function espacos(c, p, s, piso, atores, item, equipe) {
  const { r, l, block: b, grad, glow, spot, ring } = p;
  const t = s.reduzido ? 0 : s.tempo;
  const list = [],
    z = (y, draw) => list.push({ y, draw });
  const circulo = (x, y, rx, ry, k) => {
    for (let j = -ry; j <= ry; j++) {
      let w = round(rx * Math.sqrt(1 - (j * j) / ry / ry));
      r(x - w, y + j, 2 * w + 1, 1, k);
    }
  };
  const faixa = (x, y, w, h, k) => {
    b(x, y, w, h, preto, 4);
    b(x + 1, y + 1, w - 2, h - 2, k, 3);
    b(x + 2, y + 2, w - 4, h - 4, '#182642', 2);
  };
  const viajando = atores.some((v) => v.portal < 1);
  const base = ['#75e8ff', '#cfabff', '#ff9fbb', '#7bfddb', '#83bdff'][piso];
  if (!s.aberto)
    for (const a of piso >= 2 ? [portais[piso], anexos[piso]] : [portais[piso]])
      z(0, () => {
        const x = a.x,
          y = a.y;
        glow(x, y, 31, 13, base, viajando ? 0.69 : 0.28);
        ring(x, y, 21, 6, base + '74');
        for (let j = 0; j < 8; j++) {
          const m = t / 1300 + (j * PI) / 4;
          r(x + 20 * cos(m) - 1, y + 6 * sin(m), 3, 1, base);
          if (viajando) {
            const h = (t / 21 + j * 12) % 39;
            r(x + 16 * cos(j * 9), y - h, 1, 5, base);
            glow(x, y - h, 15, 7, base, 0.09);
          }
        }
      });
  if (piso >= 2) {
    for (const [i, v] of postos.entries())
      if (v.andar === piso) {
        const { x, y } = v;
        if (!equipe[i])
          z(y + 12, () => {
            b(x - 30, y - 10, 60, 26, '#09152891', 5);
            for (const u of [-1, 1])
              for (const m of [-1, 1]) {
                r(x + u * 26, y + m * 10, 1, -4 * m, base + '91');
                r(x + u * 26, y + m * 10, -6 * u, 1, base + '91');
              }
            r(x - 5, y, 10, 1, base + 'aa');
            r(x, y - 4, 1, 9, base + 'aa');
          });
        else
          z(y + 25, () => {
            r(x - 11, y + 22, 22, 1, base);
            if (sin(t / 440 + i) > 0.25) r(x + 18, y + 19, 2, 2, base);
          });
      }
    for (let j = 0; j < 3; j++) z(142 + j * 65, () => item(['ficus', 'pot', 'bonsai'][j], 1088, 142 + j * 65, 1));
    z(105, () => {
      for (let i = 0; i < 3; i++)
        item(
          ['books', 'archive', 'plant'][i] === 'plant' ? 'bonsai' : ['books', 'archive'][i],
          678 + 104 * i,
          99,
          0.7,
        );
    });
    return list;
  }
  if (!piso) return list;
  const rel = s.jogos,
    ocupados = (k) => s.lazer.filter((v) => v.area === k && v.fase === 'lazer');
  const noLocal = (k, i) => ocupados(k).some((q) => q.lugar === i);
  function caixaSom(x, y, cor) {
    b(x - 10, y - 42, 20, 44, preto, 2);
    r(x - 8, y - 40, 16, 40, '#304066');
    r(x - 7, y - 39, 14, 38, '#141834');
    for (const [u, w] of [
      [-30, 5],
      [-13, 7],
    ]) {
      circulo(x, y + u, w, w, '#030820');
      ring(x, y + u, w - 1, w - 1, cor);
      circulo(x, y + u, 2, 2, cor + 'c3');
      r(x - 1, y + u - 1, 1, 1, gelo);
    }
    r(x - 6, y - 2, 12, 1, cor);
  }
  function seta(x, y, o, k, sc = 1) {
    const linhas = ['00100', '01110', '11111', '00100', '00100'];
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 5; j++)
        if (linhas[j][i] === '1') {
          const [a, b] = [
            [i - 2, j - 2],
            [2 - j, i - 2],
            [2 - i, 2 - j],
            [j - 2, 2 - i],
          ][o];
          r(x + a * sc, y + b * sc, sc, sc, k);
        }
  }
  // Estação dupla de ritmo com setas, caixas de som e tapetes de pressão.
  z(104, () => {
    glow(96, 75, 88, 51, '#ae56ff', 0.35);
    faixa(41, 42, 112, 62, rosa);
    b(49, 39, 96, 15, preto, 4);
    b(51, 40, 92, 13, '#492762', 3);
    for (let j = 0; j < 8; j++) seta(60 + j * 10.5, 46, j % 4, cores[j % 6], 1.45);
    for (let u = 0; u < 2; u++) {
      const x = 73 + 48 * u;
      r(x - 23, 54, 45, 39, preto);
      grad(x - 21, 55, 42, 34, ['#122247', '#441c58']);
      for (let j = 0; j < 4; j++) {
        const xx = x - 16 + j * 10,
          k = cores[(j + u) % 4];
        r(xx - 4, 55, 8, 34, k + '20');
        r(xx - 4, 83, 8, 1, gelo);
        const y = 59 + ((rel.ritmo / 55 + j * 7) % 26);
        seta(xx, y, j, k);
        if (y > 80) spot(xx, 83, 6, k);
      }
      r(x - 20, 91, 41, 2, '#202857');
      r(x - 20, 91, 19 + 16 * sin(t / 700 + u), 2, u ? rosa : aqua);
    }
    for (const x of [37, 157]) caixaSom(x, 101, x === 37 ? rosa : aqua);
    r(48, 97, 98, 2, '#54366c');
    r(58, 98, 75, 1, azul);
  });
  z(4, () => {
    for (const [i, x] of [64, 132].entries()) {
      const k = i ? azul : rosa;
      b(x - 29, 115, 58, 45, preto, 5);
      b(x - 28, 116, 56, 40, k, 4);
      b(x - 27, 117, 54, 38, '#22233f', 4);
      for (let j = 0; j < 9; j++) {
        const hot = noLocal('ritmo', i) && [1, 5, 7, 3][floor(rel.ritmo / 360) % 4] === j;
        const a = x - 25 + (j % 3) * 17,
          h = 119 + floor(j / 3) * 12;
        b(a, h, 16, 11, hot ? k : '#424d75', 2);
        if (j % 2) seta(a + 7, h + 5, [1, 5, 7, 3].indexOf(j), hot ? gelo : k, 1.4);
        if (hot) glow(a + 7, h + 5, 19, 14, k, 0.52);
      }
    }
  });
  // Pista com globo facetado. Os feixes permanecem atrás de quem dança.
  z(2, () => {
    const t0 = t / 1100;
    b(191, 85, 178, 80, preto, 8);
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 11; i++) {
        const k = [rosa, violeta, azul, aqua, '#ffb5cf', '#a18cff'][(i + j * 3 + floor(t / 1260)) % 6],
          x = 198 + 15 * i,
          y = 89 + 10 * j;
        r(x, y, 14, 9, k + '52');
        r(x + 1, y + 1, 12, 7, k + '45');
        r(x + 1, y, 12, 1, k + '98');
        if (sin(t0 * 3 + i * 0.77 - j) > 0.72) r(x, y, 14, 9, k + '88');
      }
    for (let j = 0; j < 5; j++) {
      const u = 280 + 70 * sin(t0 + j * 4),
        k = cores[j];
      c.beginPath();
      c.moveTo(280, 56);
      c.lineTo(u - 16, 145);
      c.lineTo(u + 16, 145);
      c.closePath();
      c.fillStyle = k + '23';
      c.fill();
      glow(u, 138, 32, 31, k, 0.25);
    }
    for (let i = 0; i < 17; i++)
      spot(215 + ((i * 47 + sin(i + t0) * 8) % 136), 93 + ((i * 15) % 63), 2 + round(sin(t0 + i)), gelo);
  });
  z(94, () => {
    caixaSom(202, 100, violeta);
    caixaSom(358, 100, rosa);
    for (const q of [-1, 1])
      for (let j = 0; j < 6; j++) {
        const x = 280 + q * (25 + 5 * j),
          h = 4 + floor(8 + 7 * sin(j + t / 270 + q));
        r(x, 91 - h, 3, h, cores[j]);
        r(x, 87 - h, 3, 2, gelo);
      }
    r(279, 28, 2, 13, '#4b73c9');
    b(274, 39, 12, 6, preto, 2);
    glow(280, 61, 66, 54, '#cd86ff', 0.56);
    circulo(280, 61, 20, 20, preto);
    circulo(280, 61, 18, 18, '#6c67cc');
    const f = t / 840;
    for (let j = -4; j <= 4; j++) {
      const w = Math.sqrt(19 * 19 - (4 * j) ** 2);
      for (let q = 0; q < 22; q++) {
        const u = f + (q * 2 * PI) / 22,
          v = u + 0.25;
        if (cos(u) < 0.09) continue;
        const x = 280 + w * sin(u),
          yy = 60 + j * 4;
        const k = [gelo, '#ddcaff', '#9585f7', '#6bdcff', '#f2a8ff', '#557be9'][(q * 5 + j * 4 + 36) % 6];
        r(x, yy, Math.max(1, w * (sin(v) - sin(u)) - 1), 3, k);
      }
    }
    for (let j = 0; j < 3; j++) spot(280 + 14 * sin(f * 1.5 + j * 2), 51 + 9 * j, 4 + sin(f + j) * 2, gelo);
  });
  // Guarda-roupa, araras, espelhos e banco de prova.
  z(104, () => {
    faixa(378, 48, 158, 57, '#e584ad');
    r(381, 53, 152, 49, '#553559');
    for (let j = 0; j < 5; j++) {
      const x = 396 + j * 30;
      r(x - 13, 54, 27, 40, '#221830');
      r(x - 11, 56, 23, 36, '#39294c');
      r(x - 12, 59, 25, 1, ouro);
      r(x - 11, 94, 23, 6, '#99617b');
      r(x - 3, 96, 6, 1, ouro);
      const k = [rosa, '#58cc93', ouro, violeta, azul][j];
      if (j === 2) {
        b(x - 11, 54, 22, 38, '#e6ae6e', 5);
        b(x - 9, 56, 18, 34, '#71b2d7', 5);
        l(x + 5, 60, x - 7, 77, '#bbeafd', 2);
        l(x + 6, 66, x - 6, 83, gelo);
        continue;
      }
      l(x, 60, x - 7, 66, ouro);
      l(x, 60, x + 7, 66, ouro);
      r(x - 6, 62, 12, 20, k);
      b(x - 10, 66, 20, 9, k, 2);
      r(x - 2, 64, 4, 15, '#23305e');
      r(x - 7, 78, 14, 2, ouro);
      for (let q of [-1, 1]) r(x + q * 5 - 2, 80, 5, 7, k);
      r(x - 2, 66, 4, 2, gelo);
      r(x - 9, 73, 3, 1, gelo);
      r(x + 6, 73, 3, 1, gelo);
    }
    r(383, 49, 148, 2, '#fed99b');
    for (let j = 0; j < 13; j++) r(385 + 12 * j, 50, 3, 2, gelo);
  });
  z(1, () => {
    b(381, 112, 151, 43, '#58294a', 6);
    b(383, 114, 147, 39, '#aa5471', 4);
    b(384, 115, 145, 37, '#6a3257', 4);
    for (let j = 0; j < 5; j++) {
      const x = 396 + j * 32;
      ring(x, 143, 12, 4, '#eb9f92');
    }
    for (const q of ocupados('closet'))
      if (q.troca !== null && q.troca < 2100) {
        const x = 396 + 32 * q.lugar;
        for (let j = 0; j < 7; j++) {
          let u = (q.troca / 46 + j * 7) % 43;
          spot(x + sin(7 * j + t / 210) * 14, 143 - u, 4, cores[j % 6]);
        }
      }
  });
  // Estrutura elástica, pés com molas e rede.
  for (const [i, x] of [64, 132].entries()) {
    const k = i ? rosa : azul,
      ativa = noLocal('pula', i);
    const u = ((rel.pula + i * 530) % 1370) / 1370,
      prof = ativa && u > 0.81 ? round(4 * sin(((u - 0.81) * PI) / 0.19)) : 0;
    z(213, () => {
      for (const d of [-1, 1]) {
        const xx = x + 30 * d;
        r(xx - 2, 210, 4, 69, preto);
        r(xx - 1, 209, 2, 65, k);
        b(xx - 3, 207, 6, 5, gelo, 2);
      }
      r(x - 30, 211, 60, 2, k);
      r(x - 29, 214, 58, 46, '#9dd6ff10');
      for (let j = 0; j < 10; j++) r(x - 28 + j * 6, 213, 1, 49, '#dbeaf638');
      for (let j = 0; j < 8; j++) r(x - 29, 215 + j * 6, 58, 1, '#dbeaf62b');
      for (const dd of [-24, 20]) {
        r(x + dd - 1, 279, 6, 18, preto);
        r(x + dd, 281, 3, 14, '#8aa6c4');
        r(x + dd - 3, 295, 10, 3, preto);
      }
      circulo(x, 278, 32, 15, preto);
      circulo(x, 274, 31, 14, k);
      circulo(x, 274, 26, 11, '#141f40');
      circulo(x, 273 + prof, 21, 8, '#262d50');
      ring(x, 273 + prof, 16, 6, k + '8c');
      r(x - 7, 273 + prof, 15, 1, k);
      r(x, 270 + prof, 1, 6, k);
      for (let m = 0; m < 18; m++) {
        let a = (m * PI) / 9;
        r(x + 28 * cos(a), 274 + 12 * sin(a), 2, 2, gelo);
      }
      if (ativa) {
        circulo(x, 276, 8 + round(4 * cos(u * 6.28)), 2, '#08102986');
        glow(x, 275, 20, 9, k, 0.23);
      }
    });
  }
  // Mesa de quatro lugares, fichas e cartas comunitárias. Apenas uma cena, sem saldo ou apostas.
  const mao = rel.poker % 13500,
    quatro = ocupados('poker').length === 4;
  for (const [x, y] of [
    [216, 276],
    [256, 240],
    [304, 240],
    [344, 276],
  ])
    z(y - 1, () => {
      b(x - 14, y - 20, 28, 24, preto, 5);
      b(x - 12, y - 18, 24, 21, '#793057', 4);
      r(x - 8, y - 16, 16, 2, '#d57784');
      r(x - 9, y + 3, 18, 3, preto);
    });
  z(279, () => {
    for (const x of [242, 312]) {
      r(x, 273, 7, 29, preto);
      r(x + 1, 276, 5, 24, '#925539');
      r(x + 2, 276, 2, 24, ouro);
    }
    circulo(280, 270, 61, 30, preto);
    circulo(280, 267, 60, 28, '#7c4132');
    circulo(280, 264, 60, 28, '#d6884c');
    circulo(280, 264, 58, 27, '#693e37');
    circulo(280, 264, 54, 24, '#103139');
    circulo(280, 264, 52, 22, '#147359');
    ring(280, 264, 45, 18, '#c6bc72');
    ring(280, 264, 43, 17, '#41a47d');
    for (let j = 0; j < 18; j++) r(279 + 56 * cos((PI * j) / 9), 263 + 25 * sin((PI * j) / 9), 3, 2, '#ffd786');
    function carta(x, y, v, k) {
      const w = Math.max(1, round(7 * v));
      r(x, y, w + 1, 11, preto);
      r(x, y, w, 10, k ? gelo : '#9ccaff');
      if (w < 3) return;
      if (k) {
        r(x + 1, y + 1, 1, 2, k);
        r(x + 2, y + 4, 3, 3, k);
        r(x + 3, y + 3, 1, 5, k);
      } else {
        r(x + 1, y + 1, w - 2, 8, '#41437d');
        r(x + 2, y + 3, 2, 3, rosa);
      }
    }
    for (let j = 0; j < 5; j++) {
      const f = quatro ? Math.min(1, Math.max(0, (mao - 2600 - j * 1320) / 460)) : 0;
      carta(257 + j * 10, 259, Math.abs(cos(f * PI)), f > 0.5 ? ((s.mao?.deck[j]??j)%2 ? '#dc3261' : '#243354') : null);
    }
    for (const [i, [x, y]] of [
      [239, 260],
      [260, 248],
      [292, 248],
      [314, 260],
    ].entries()) {
      if (!noLocal('poker', i)) continue;
      const f = quatro ? Math.max(0, 1 - (mao - i * 360) / 380) : 0;
      if (f <= 1) for (let j = 0; j < 2; j++) carta(x - 4 + j * 6 + (280 - x) * f, y + j + (267 - y) * f, 1, mao>9550?'#dc3261':null);
    }
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 2 + (j % 3); i++) {
        const ganha=s.mao?.winners[0]??0,res=Math.min(1,Math.max(0,(mao-9550)/1040)),x = (252+9*j)*(1-res)+res*([239,260,292,314][ganha]+j-3),
          y = 278 - i * 2 + sin(j * 2) * 2-res*19;
        r(x, y, 5, 3, preto);
        r(x, y, 5, 2, cores[j % 6]);
        r(x + 2, y, 1, 2, gelo);
      }
  });
  // Minigolfe com bandeirinha, lago, areia, trilha e efeito do impacto.
  z(203, () => {
    b(377, 216, 161, 89, preto, 16);
    b(379, 218, 157, 83, '#255454', 15);
    b(382, 219, 151, 80, '#3c926c', 13);
    for (let j = 0; j < 15; j++) r(388 + j * 9, 225, 5, 66, '#8ccd6034');
    for (let j = 0; j < 4; j++) circulo(457 + 12 * j, 237 + 3 * sin(j * 3), 18, 10, '#1b607a');
    circulo(480, 236, 27, 7, '#31a7c8');
    r(468 + sin(t / 780) * 5, 233, 16, 1, '#9afedd');
    r(488, 238, 10, 1, gelo);
    circulo(424, 283, 26, 10, '#e0b271');
    circulo(424, 281, 24, 8, '#fae094');
    circulo(460, 266, 51, 15, '#90d358');
    circulo(460, 265, 46, 13, '#60b850');
    for (let j = 0; j < 16; j++) r(421 + 5 * j, 261 + ((j * 5) % 10), 2, 1, '#9de691');
    for (const x of [391, 421, 519]) item('ficus', x, 234, 0.86);
    for (let j = 0; j < 6; j++) r(395 + j * 5, 231 + sin(j) * 2, 2, 2, j % 2 ? rosa : ouro);
  });
  const dir = s.tacada?.seat || 0;
  z(282, () => {
    const x = 497, y = 263;
    circulo(x, y, 4, 2, '#153a3a');
    r(x, y - 25, 1, 25, gelo);
    for (let j = 0; j < 9; j++) r(x + 1, y - 25 + j, 13 - j + sin(j + t / 180), 1, '#ff5277');
    const hit=s.tacada;
    if(hit&&hit.drop<1){
      let xx=(dir?506:412)*(1-hit.progress)+x*hit.progress,yy=y+8*(1-hit.progress)+14*hit.off;
      if(s.bolaHD)s.bolaHD(c,xx,yy,2.4*(1-hit.drop));else{circulo(xx,yy+1,2,2,preto);circulo(xx,yy,2.3*(1-hit.drop),2.3*(1-hit.drop),gelo)}
    }else if(hit&&hit.fx<.68)for(let j=0;j<6;j++)spot(x+9*sin(j),y-8-11*sin(j+t/170),3,ouro);
  });
  z(0, () => {
    for (const [i, p] of postos.entries())
      if (p.andar === 1) {
        const k = equipe[i]?.cor || '#6d6e99';
        b(p.x - 19, p.y - 6, 38, 12, preto, 4);
        b(p.x - 18, p.y - 5, 36, 9, '#393858', 4);
        r(p.x - 12, p.y + 3, 24, 1, k);
        for (let j = 0; j < 4; j++) r(p.x - 6 + j * 4, p.y - 1, 2, 1, j === floor(t / 480) % 4 ? k : '#6c6d9a');
      }
  });
  return list;
}
