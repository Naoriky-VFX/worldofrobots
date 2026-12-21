import type { ObjetoRobo } from '../api';
import type { Palette, PixelBuf } from '../core/pixbuf';

// Um desenho de 7 × 7 por função, com uma margem para separar a peça da luva.
const desenhos: Record<Exclude<ObjetoRobo, 'nenhum'>, readonly string[]> = {
  antena: ['..c.t..', '.t...t.', 't..w..t', 't.wyw.t', '.t.y.t.', '...o...', '..oyo..'],
  cartoes: ['...ppp.', '..pvwwp', '.wyyywp', 'wwrrywp', 'wrrryp.', 'wwwwy..', 'yyyyy..'],
  claquete: ['....w.w', '..w.w..', 'w.w....', 'sssssss', 'w.w.w..', 'sllllls', 'sssssss'],
  seta: ['..ggggt', '..gwwwt', '....twt', '...tgtg', '..tgt.g', '.tgt...', 'gtg....'],
  balao: ['.ttttt.', 'twwwwwt', 'twkwkwt', 'twwwwwt', '.ttttt.', '..tt...', '..t....'],
  coracao: ['.rr.rr.', 'rwwrrrp', 'rwrrrrp', 'prrrrpp', '.prrpp.', '..prp..', '...p...'],
  livro: ['.ww.ww.', 'ywlywly', 'ywlywly', 'ywwywwy', 'owwywwo', 'oyyyyyo', '..ooo..'],
  lupa: ['.www...', 'wttbw..', 'wtcbw..', 'wbbcw..', '.wwwy..', '.....yo', '......o'],
  carimbo: ['..rrr..', '..rpr..', '...p...', '.ypppy.', 'yyyyyyo', 'ooooooo', '.rrrrr.'],
  lousa: ['yyyyyyy', 'ogggggy', 'ogwwggy', 'ogggwgy', 'ogggggy', 'yyyyyyy', '.o...o.'],
  cubo_luz: ['...w...', '.wyyww.', 'wyywwoo', 'ywwyyoo', 'yyoyooo', '.yyyoo.', '...o...'],
  prancheta: ['..yyy..', 'lwwwwwl', 'lwwwggl', 'lgwgwwl', 'lwggwwl', 'lwwwwwl', 'lllllll'],
  microfone: ['..www..', '.wslsl.', '.lslsl.', 's.lll.s', '.sssss.', '...l...', '..sss..'],
  lua: ['..yy...', '.yyo...', 'yyo...y', 'yyo....', 'yyyo..y', '.yyyyy.', '..ooo..'],
  fichario: ['ss.llll', 'sslyyyy', 'stlwssl', 'stlwwwl', 'sslwssl', 'sslwwww', 'sslllll'],
  caderninho: ['.syyyy.', 'wsooooy', '.swwwoy', 'wswwooy', '.sooooy', 'wsyyyyy', '.sssss.'],
  calculadora: ['.ssss..', 'sggggss', 'sssssls', 'swlwrys', 'slsllls', 'swlwrys', 'sssssss'],
  pasta: ['.yy....', 'yyyyyy.', 'ywwwwwy', 'yoooooy', 'oyyyyyy', 'oyyyyyo', '.ooooo.'],
  envelope: ['.wwwww.', 'wbbbbbw', 'bwlblwb', 'bbwwwbb', 'bwbbbwb', 'wbbbbbw', '.lllll.'],
  cofre: ['lllllll', 'lsssssl', 'lswwysl', 'lswywsl', 'lsywwsl', 'lsssssl', 'lllllll'],
  grafico: ['...gggg', '.....gg', '...gg.g', '..g....', '.gy..gg', 'g.yy.gg', 'r.yy.gg'],
  engrenagem: ['..ww...', '.wlllw.', 'wllsllw', 'wlskslw', '.llsll.', 'wlwlllw', '...ll..'],
  escudo: ['...w...', '.wbbbw.', 'wbtttbw', 'sbtttbs', '.sbtbs.', '..sbs..', '...s...'],
  fone: ['..www..', '.w...w.', 'w.....w', 'w.....w', 'vv...vv', 'vp...vp', '.p...p.'],
  chave: ['.yyy...', 'y...y..', 'y...y..', 'y..yy..', '.yy.yyo', '.....yo', '....oyo'],
  relogio: ['.wwwww.', 'wbbtbbw', 'wbbtbbw', 'wbbtttw', 'wbbbbbw', 'wbbbbbw', '.sssss.'],
};

const cores: Palette = {
  k: '#0B102B', w: '#F3FFFF', t: '#61F9DD', g: '#18BB93', u: '#35528A',
  y: '#FFE57F', o: '#E88B39', r: '#FF719C', p: '#C53876', v: '#BAA1FF',
  c: '#439EF1', s: '#465883', l: '#A4B7DD', b: '#AAE8FF',
};

/** Um bot de outra versão pode enviar um identificador desconhecido. */
export function asObjeto(valor?: string): ObjetoRobo {
  return valor && Object.prototype.hasOwnProperty.call(desenhos, valor) ? valor as ObjetoRobo : 'nenhum';
}

export function objetoRobo(b: PixelBuf, x: number, y: number, valor: ObjetoRobo): void {
  if (valor === 'nenhum') return;
  const rows = desenhos[valor];
  // Somente a silhueta da peça recebe a borda. O restante do braço fica visível.
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      if (rows[j][i] === '.') continue;
      b.hline(x + i - 1, x + i + 1, y + j, '#0B102B');
      b.vline(x + i, y + j - 1, y + j + 1, '#0B102B');
    }
  }
  b.stamp(rows, x, y, cores);
}
