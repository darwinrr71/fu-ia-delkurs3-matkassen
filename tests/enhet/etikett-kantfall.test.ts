import { describe, expect, test } from 'vitest';

import { Kundregister, etikett } from '../../src/kunder';
import { generera } from '../../verktyg/testdata';

const kunderMedEttNamn = generera(200, 42).kunder
  .map((kund, index) => ({ kund, rad: index + 1 }))
  .filter(({ kund }) => kund.kantfall === 'ett enda namn');

describe('etikett för enordsnamn enligt dokumenterat antagande (seed 42)', () => {
  test('generatorn innehåller minst en kund med kantfallet ett enda namn', () => {
    expect(kunderMedEttNamn.length).toBeGreaterThan(0);
  });

  test.each(kunderMedEttNamn)(
    'kundrad $rad med namn "$kund.namn" registreras och får etiketten enligt antagandet',
    ({ kund, rad }) => {
      const register = new Kundregister();
      const registrerad = register.registrera({
        namn: kund.namn,
        epost: kund.epost,
        postnummer: kund.postnummer,
        allergier: kund.allergier,
      });

      expect(registrerad.id).toBe('k-1001');
      expect(registrerad.postnummer).toBe(kund.postnummer);

      const postnummer = kund.postnummer.replace(' ', '');
      const forvantadEtikett = `${kund.namn.toUpperCase()}, ${postnummer}`;
      expect(etikett(registrerad), `kundrad ${rad}, kantfall: ${kund.kantfall}`).toBe(
        forvantadEtikett,
      );
    },
  );
});
