import { afterEach, describe, expect, test } from 'vitest';

import { startaTestserver, type Testserver } from './hjalp';

// Kontrollerad tid: används av API:et vid loggning.
const klocka = () => new Date('2026-11-04T10:00:00Z');

let servrar: Testserver[] = [];

afterEach(async () => {
  await Promise.all(servrar.map((server) => server.stang()));
  servrar = [];
});

async function startaEgenTestserver(): Promise<Testserver> {
  const server = await startaTestserver({ klocka });
  servrar.push(server);
  return server;
}

describe('POST /kunder enligt API-kontraktet', () => {
  test('svarar 400 NAMN_SAKNAS när namnet är tomt', async () => {
    const server = await startaEgenTestserver();

    const { status, svar } = await server.anropa('POST', '/kunder', {
      namn: '',
      epost: 'syntetisk.namn@example.com',
      postnummer: '11455',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('NAMN_SAKNAS');
  });

  test('svarar 400 OGILTIG_EPOST när e-postadressen är ogiltig', async () => {
    const server = await startaEgenTestserver();

    const { status, svar } = await server.anropa('POST', '/kunder', {
      namn: 'Sam Testkund',
      epost: 'ogiltig-adress',
      postnummer: '11455',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OGILTIG_EPOST');
  });

  test('svarar 400 OGILTIGT_POSTNUMMER vid fyra siffror', async () => {
    const server = await startaEgenTestserver();

    const { status, svar } = await server.anropa('POST', '/kunder', {
      namn: 'Kim Testkund',
      epost: 'fyra.siffror@example.com',
      postnummer: '1145',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OGILTIGT_POSTNUMMER');
  });

  test('svarar 400 UTANFOR_LEVERANSOMRADE för postnummer utanför området', async () => {
    const server = await startaEgenTestserver();

    const { status, svar } = await server.anropa('POST', '/kunder', {
      namn: 'Alex Testkund',
      epost: 'utanfor.omrade@example.com',
      postnummer: '90325',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('UTANFOR_LEVERANSOMRADE');
  });

  test('svarar 409 EPOST_FINNS när e-postadressen redan är registrerad', async () => {
    const server = await startaEgenTestserver();
    const epost = 'dublett@example.com';

    const forsta = await server.anropa('POST', '/kunder', {
      namn: 'Pat Testkund',
      epost,
      postnummer: '11455',
    });
    expect(forsta.status).toBe(201);

    const andra = await server.anropa('POST', '/kunder', {
      namn: 'Lee Testkund',
      epost,
      postnummer: '12630',
    });

    expect(andra.status).toBe(409);
    expect(andra.svar.fel).toBe('EPOST_FINNS');
  });

  test('svarar 201 och sparar postnummer 114 55 som 11455', async () => {
    const server = await startaEgenTestserver();

    const skapad = await server.anropa('POST', '/kunder', {
      namn: 'Robin Testkund',
      epost: 'normaliserat.postnummer@example.com',
      postnummer: '114 55',
    });

    expect(skapad.status).toBe(201);
    expect(skapad.svar.id).toBeDefined();

    const hamtad = await server.anropa('GET', `/kunder/${skapad.svar.id}`);

    expect(hamtad.status).toBe(200);
    expect(hamtad.svar.postnummer).toBe('11455');
  });
});
