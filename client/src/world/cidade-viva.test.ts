import { describe, expect, it } from 'vitest';
import { luzDaCidade } from './cidade-viva';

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
