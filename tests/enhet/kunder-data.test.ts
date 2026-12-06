import { describe, expect, test } from 'vitest';

import { Kundregister, etikett } from '../../src/kunder';
import { generera } from '../../verktyg/testdata';

const { kunder } = generera(200, 42);

describe('datadriven kundregistrering enligt US-3 och V2/V3 (seed 42)', () => {
  test.each(kunder.map((kund, index) => [kund, index + 1] as const))(
    'kundrad %i (%s): registreras med normaliserat postnummer',
    (kund, rad) => {
      const register = new Kundregister();
      const registrerad = register.registrera({
        namn: kund.namn,
        epost: kund.epost,
        postnummer: kund.postnummer,
        allergier: kund.allergier,
      });

      expect(registrerad.id).toBe('k-1001');
      expect(register.antal()).toBe(1);
      expect(registrerad.postnummer).toBe(
        kund.postnummer === '10000' || kund.postnummer === '19999'
          ? kund.postnummer
          : kund.postnummer.replace(' ', ''),
      );

      const osakertEtikettformat = kund.kantfall === 'ett enda namn' || kund.kantfall === 'dubbelnamn';
      if (osakertEtikettformat) {
        // V3 bekräftar att namnformen förekommer, men fastställer inte etikettformatet.
        expect(kund.namn.trim()).not.toBe('');
        return;
      }

      const namnled = kund.namn.trim().split(/\s+/);
      const fornamnsinitial = namnled[0]![0]!.toUpperCase();
      const efternamn = namnled[namnled.length - 1]!.toUpperCase();
      const forvantadEtikett = `${fornamnsinitial}. ${efternamn}, ${kund.postnummer.replace(' ', '')}`;
      expect(etikett(registrerad), `kundrad ${rad}, kantfall: ${kund.kantfall ?? 'inget'}`).toBe(
        forvantadEtikett,
      );
    },
  );
});
