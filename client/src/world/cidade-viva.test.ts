import { describe, expect, it } from 'vitest';
import { aplicarLayoutNaPonte, layoutDaCidade, luzDaCidade } from './cidade-viva';

const as = (h: number, m = 0) => new Date(2026, 11, 21, h, m);

describe('luzDaCidade (Ciclo dia/noite na cidade)', () => {
  it('sempre dia e sempre noite ignoram a hora', () => {
    expect(luzDaCidade('day', as(23))).toBe(0);
    expect(luzDaCidade('night', as(12))).toBe(2);
  });
  it('automático segue a hora local: dia, entardecer e noite', () => {
    expect(luzDaCidade('auto', as(12))).toBe(0);
    expect(luzDaCidade('auto', as(6))).toBe(1);
    expect(luzDaCidade('auto', as(18))).toBe(1);
    expect(luzDaCidade('auto', as(21))).toBe(2);
    expect(luzDaCidade('auto', as(3))).toBe(2);
  });
});

describe('Layout das salas na cidade', () => {
  it('layoutDaCidade: compacto e individual passam; o resto cai no Completo', () => {
    expect(layoutDaCidade('compact')).toBe('compact');
    expect(layoutDaCidade('individual')).toBe('individual');
    expect(layoutDaCidade('full')).toBe('full');
    expect(layoutDaCidade(undefined)).toBe('full');
    expect(layoutDaCidade('outro' as never)).toBe('full');
  });
  it('aplicarLayoutNaPonte só chama a ponte quando o layout muda', () => {
    const chamadas: string[] = [];
    const ponte = { layout: (m: string) => (chamadas.push(m), true) };
    let aplicado = aplicarLayoutNaPonte(ponte, 'full', null);
    expect(aplicado).toBe('full');
    aplicado = aplicarLayoutNaPonte(ponte, 'full', aplicado);
    aplicado = aplicarLayoutNaPonte(ponte, 'compact', aplicado);
    expect(aplicado).toBe('compact');
    aplicado = aplicarLayoutNaPonte(ponte, 'compact', aplicado);
    expect(chamadas).toEqual(['full', 'compact']);
  });
  it('sem ponte, ponte antiga, recusa ou erro: fica o layout anterior (tenta de novo depois)', () => {
    expect(aplicarLayoutNaPonte(undefined, 'compact', null)).toBeNull();
    expect(aplicarLayoutNaPonte({}, 'compact', 'full')).toBe('full');
    expect(aplicarLayoutNaPonte({ layout: () => false }, 'individual', 'full')).toBe('full');
    expect(
      aplicarLayoutNaPonte(
        {
          layout: () => {
            throw new Error('carregando');
          },
        },
        'individual',
        null,
      ),
    ).toBeNull();
  });
});
