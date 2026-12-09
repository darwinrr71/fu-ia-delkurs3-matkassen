import { expect, test, vi } from 'vitest';

//import { SimuleradAviserare } from '../../src/avisering';
import { Bestallningar } from '../../src/bestallningar';
import { SimuleradBetaltjanst } from '../../src/betalning';
import { Kundregister } from '../../src/kunder';

test('kunden får ett meddelande när beställningen är lagd', async () => {
  const kunder = new Kundregister();

  const kund = kunder.registrera({
    namn: 'Anna Svensson',
    epost: 'anna@example.com',
    postnummer: '11455',
  });

  const aviserare = {
    skickade: [] as { kundId: string; text: string }[],
    skicka: vi.fn(async (kundId: string, text: string) => {
      aviserare.skickade.push({ kundId, text });
    }),
  };

  const bestallningar = new Bestallningar(
    kunder,
    new SimuleradBetaltjanst({
      felandel: 0,
      svarstidMs: 1,
    }),
    aviserare,
  );

  await bestallningar.lagg(
    {
      kundId: kund.id,
      kasse: 'vego',
      antal: 1,
      vecka: '2026-W46',
    },
    new Date('2026-11-04T10:00:00Z'),
  );

  expect(aviserare.skicka).toHaveBeenCalledTimes(1);
  expect(aviserare.skickade).toHaveLength(1);
  expect(aviserare.skickade[0].kundId).toBe(kund.id);
  expect(aviserare.skickade[0].text).toContain('Vegokassen');
});
