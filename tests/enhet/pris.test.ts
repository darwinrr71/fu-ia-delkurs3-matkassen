import { Fel } from '../../src/fel';
import { describe, expect, test } from 'vitest';

import { delsumma, frakt, hittaKasse, momsDel, rabatt, summera } from '../../src/pris';

const vego = hittaKasse('vego');

describe('pris', () => {
  test('två vegokassar kostar 1 098 kr', () => {
    expect(delsumma(vego, 2)).toBe(109800);
  });

  test('noll kassar går inte att beställa', () => {
    let fel: unknown;

    try {
      delsumma(vego, 0);
    } catch (fangatFel) {
      fel = fangatFel;
    }

    expect(fel).toBeInstanceOf(Fel);
    expect(fel).toMatchObject({
      kod: 'OGILTIGT_ANTAL',
      status: 400,
    });
  });

  test('20 procent rabatt på en vegokasse är 109,80 kr', () => {
    expect(rabatt(54900, 20)).toBe(10980);
  });

  test('momsen räknas på beloppet', () => {
    // Förväntat värde enligt US-2: 54900 × 12 / 112.
    expect(momsDel(54900)).toBe(5882);
  });

  test('frakten är 59 kr för små beställningar och fri för stora', () => {
    expect(frakt(50000)).toBe(5900);
    expect(frakt(100000)).toBe(0);
  });

  test('en beställning går att summera', () => {
    const summering = summera(vego, 1, 0);

    expect(summering).toEqual({
      delsummaOre: 54900,
      rabattOre: 0,
      fraktOre: 5900,
      attBetalaOre: 60800,
      momsOre: 6514,
    });
  });
});
