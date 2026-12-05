import { describe, expect, test } from 'vitest';

import { delsumma, frakt, hittaKasse, summera } from '../../src/pris';

// Förväntade värden beräknade ur US-2 och D3-F1.
// Risker: R2 och R15.

describe('prisregler enligt US-2', () => {
  // T2-01: Pris och antal.
  test.each([
    { kasse: 'snabb', antal: 1, forvantatOre: 40000 },
    { kasse: 'vego', antal: 2, forvantatOre: 109800 },
    { kasse: 'familj', antal: 3, forvantatOre: 209700 },
  ])('$antal $kasse kostar $forvantatOre öre', ({ kasse, antal, forvantatOre }) => {
    expect(delsumma(hittaKasse(kasse), antal)).toBe(forvantatOre);
  });

  // T2-05: Gränsvärden för fri frakt.
  test.each([
    { summaOre: 79999, fraktOre: 5900 },
    { summaOre: 80000, fraktOre: 0 },
    { summaOre: 80001, fraktOre: 0 },
  ])('frakt vid $summaOre öre är $fraktOre öre', ({ summaOre, fraktOre }) => {
    expect(frakt(summaOre)).toBe(fraktOre);
  });

  // T2-20: Rabatt före frakt.
  test('rabatten räknas före frakten', () => {
    expect(summera(hittaKasse('snabb'), 2, 20)).toEqual({
      delsummaOre: 80000,
      rabattOre: 16000,
      fraktOre: 5900,
      attBetalaOre: 69900,
      momsOre: 7489,
    });
  });

  // T2-18: Exakt fraktgräns och momsandel.
  test('två snabbkassar ger rätt kvitto', () => {
    expect(summera(hittaKasse('snabb'), 2, 0)).toEqual({
      delsummaOre: 80000,
      rabattOre: 0,
      fraktOre: 0,
      attBetalaOre: 80000,
      momsOre: 8571,
    });
  });
});
