import { Bestallningar } from '../../src/bestallningar';
import { Kundregister } from '../../src/kunder';
import { describe, expect, test, vi } from 'vitest';

describe('beställningar', () => {
  test('kunden debiteras när beställningen läggs', async () => {
    const kunder = new Kundregister();

    const kund = kunder.registrera({
      namn: 'Alex Testkund',
      epost: 'syntetisk@example.com',
      postnummer: '11455',
    });

    const betaltjanst = {
      debitera: vi.fn(async () => ({ referens: 'bet-1' })),
      aterbetala: vi.fn(async () => {}),
    };

    const aviserare = {
      skicka: vi.fn(async () => {}),
    };

    const bestallningar = new Bestallningar(kunder, betaltjanst, aviserare);

    const bestallning = await bestallningar.lagg(
      {
        kundId: kund.id,
        kasse: 'vego',
        antal: 1,
        vecka: '2026-W46',
      },
      new Date('2026-11-04T10:00:00Z'),
    );

    expect(betaltjanst.debitera).toHaveBeenCalledTimes(1);

    expect(betaltjanst.debitera).toHaveBeenCalledWith(kund.id, 60800);

    expect(bestallning.betalningsreferens).toBe('bet-1');
    expect(bestallning.status).toBe('BETALD');
  });
});
