import { describe, expect, test } from 'vitest';

import { Kundregister } from '../../src/kunder';

describe('kundregistret', () => {
  test('en ny kund registreras', () => {
    const register = new Kundregister();

    const kund = register.registrera({
      namn: 'Anna Svensson',
      epost: 'anna@example.com',
      postnummer: '11455',
    });

    expect(kund.namn).toBe('Anna Svensson');
  });

  test('kunden går att hitta via sin e-postadress', () => {
    const register = new Kundregister();

    register.registrera({
      namn: 'Anna Svensson',
      epost: 'anna@example.com',
      postnummer: '11455',
    });

    const kund = register.hittaViaEpost('anna@example.com');

    expect(kund?.namn).toBe('Anna Svensson');
  });

  test('registret innehåller en kund', () => {
    const register = new Kundregister();

    register.registrera({
      namn: 'Anna Svensson',
      epost: 'anna@example.com',
      postnummer: '11455',
    });

    expect(register.antal()).toBe(1);
  });
});
