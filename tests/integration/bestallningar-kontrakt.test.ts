import { afterEach, describe, expect, test, vi } from 'vitest';

import { SimuleradAviserare } from '../../src/avisering';
import { Fel } from '../../src/fel';
import type { Betaltjanst } from '../../src/betalning';
import { startaTestserver, type Testserver } from './hjalp';

const standardtid = '2026-11-04T10:00:00Z';
const vecka = '2026-W46';

const servrar: Testserver[] = [];

afterEach(async () => {
  await Promise.all(servrar.splice(0).map((server) => server.stang()));
});

async function startaEgenTestserver(
  tid = standardtid,
  betaltjanst?: Betaltjanst,
): Promise<Testserver> {
  const server = await startaTestserver({
    klocka: () => new Date(tid),
    betaltjanst,
    aviserare: new SimuleradAviserare({ minstMs: 0, mestMs: 0 }),
  });
  servrar.push(server);
  return server;
}

async function skapaKund(server: Testserver, epost = 'syntetisk@example.com') {
  const { status, svar } = await server.anropa('POST', '/kunder', {
    namn: 'Alex Testkund',
    epost,
    postnummer: '11455',
  });

  expect(status).toBe(201);
  return svar.id as string;
}

async function laggBestallning(
  server: Testserver,
  kundId: string,
  overskrivning: Record<string, unknown> = {},
) {
  return server.anropa('POST', '/bestallningar', {
    kundId,
    kasse: 'snabb',
    antal: 1,
    vecka,
    ...overskrivning,
  });
}

function lyckadBetaltjanst(): Betaltjanst {
  return {
    debitera: vi.fn(async () => ({ referens: 'syntetisk-referens' })),
    aterbetala: vi.fn(async () => {}),
  };
}

describe('POST /bestallningar enligt API-kontraktet', () => {
  test('svarar 400 OKAND_KASSE för en okänd kasse', async () => {
    const server = await startaEgenTestserver();
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, { kasse: 'okand' });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OKAND_KASSE');
  });

  test.each([0, 4])('svarar 400 OGILTIGT_ANTAL för antal %i', async (antal) => {
    const server = await startaEgenTestserver();
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, { antal });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OGILTIGT_ANTAL');
  });

  test.each([1, 3])('godtar gränsantalet %i', async (antal) => {
    const server = await startaEgenTestserver(standardtid, lyckadBetaltjanst());
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, { antal });

    expect(status).toBe(201);
    expect(svar.status).toBe('BETALD');
  });

  test('svarar 400 OGILTIG_VECKA för en ogiltig vecka', async () => {
    const server = await startaEgenTestserver();
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, { vecka: 'inte-en-vecka' });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OGILTIG_VECKA');
  });

  test('svarar 400 OKAND_RABATTKOD för en okänd rabattkod', async () => {
    const server = await startaEgenTestserver();
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, {
      rabattkod: 'OKAND-KOD',
    });

    expect(status).toBe(400);
    expect(svar.fel).toBe('OKAND_RABATTKOD');
  });

  test.each([
    {
      tid: '2027-01-01T12:00:00Z',
      vecka: '2027-W02',
      rabattkod: 'HOST10',
    },
    {
      tid: '2026-09-01T12:00:00Z',
      vecka: '2026-W38',
      rabattkod: 'SOMMAR15',
    },
  ])(
    'svarar 400 RABATTKOD_UTGANGEN för $rabattkod efter sista giltighetsdag',
    async ({ tid, vecka: leveransvecka, rabattkod }) => {
      const server = await startaEgenTestserver(tid);
      const kundId = await skapaKund(server);

      const { status, svar } = await laggBestallning(server, kundId, {
        vecka: leveransvecka,
        rabattkod,
      });

      expect(status).toBe(400);
      expect(svar.fel).toBe('RABATTKOD_UTGANGEN');
    },
  );

  test.each([
    {
      tid: '2026-12-31T12:00:00Z',
      vecka: '2027-W02',
      rabattkod: 'HOST10',
    },
    {
      tid: '2026-08-31T12:00:00Z',
      vecka: '2026-W38',
      rabattkod: 'SOMMAR15',
    },
  ])(
    'godtar $rabattkod på sista giltighetsdagen',
    async ({ tid, vecka: leveransvecka, rabattkod }) => {
      const server = await startaEgenTestserver(tid, lyckadBetaltjanst());
      const kundId = await skapaKund(server);

      const { status } = await laggBestallning(server, kundId, {
        vecka: leveransvecka,
        rabattkod,
      });

      expect(status).toBe(201);
    },
  );

  test('svarar 400 RABATTKOD_BARA_FORSTA för VALKOMMEN20 efter en betald beställning', async () => {
    const server = await startaEgenTestserver(standardtid, lyckadBetaltjanst());
    const kundId = await skapaKund(server);

    const forsta = await laggBestallning(server, kundId);
    expect(forsta.status).toBe(201);

    const andra = await laggBestallning(server, kundId, {
      rabattkod: 'VALKOMMEN20',
    });

    expect(andra.status).toBe(400);
    expect(andra.svar.fel).toBe('RABATTKOD_BARA_FORSTA');
  });

  test('svarar 404 KUND_SAKNAS för ett okänt kund-id', async () => {
    const server = await startaEgenTestserver();

    const { status, svar } = await laggBestallning(server, 'okant-kund-id');

    expect(status).toBe(404);
    expect(svar.fel).toBe('KUND_SAKNAS');
  });

  test.each([
    {
      tid: '2026-01-11T23:58:59+01:00',
      vecka: '2026-W03',
      forvantadStatus: 201,
    },
    {
      tid: '2026-01-12T00:00:01+01:00',
      vecka: '2026-W03',
      forvantadStatus: 409,
    },
    {
      tid: '2026-07-05T23:58:59+02:00',
      vecka: '2026-W28',
      forvantadStatus: 201,
    },
    {
      tid: '2026-07-06T00:00:01+02:00',
      vecka: '2026-W28',
      forvantadStatus: 409,
    },
  ])(
    'hanterar bryttidsfallet för $vecka vid $tid',
    async ({ tid, vecka: leveransvecka, forvantadStatus }) => {
      const server = await startaEgenTestserver(tid, lyckadBetaltjanst());
      const kundId = await skapaKund(server);

      const { status, svar } = await laggBestallning(server, kundId, {
        vecka: leveransvecka,
      });

      expect(status).toBe(forvantadStatus);
      if (forvantadStatus === 409) {
        expect(svar.fel).toBe('BRYTTID_PASSERAD');
      } else {
        expect(svar.status).toBe('BETALD');
      }
    },
  );

  test('svarar 502 BETALTJANST_SVARAR_INTE och tar inte med ordern i plocklistan', async () => {
    const betaltjanst: Betaltjanst = {
      debitera: vi.fn(async () => {
        throw new Fel('BETALTJANST_SVARAR_INTE', 502);
      }),
      aterbetala: vi.fn(async () => {}),
    };
    const server = await startaEgenTestserver(standardtid, betaltjanst);
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId);

    expect(status).toBe(502);
    expect(svar.fel).toBe('BETALTJANST_SVARAR_INTE');

    const plocklista = await server.anropa('GET', `/plocklista?vecka=${vecka}`);
    expect(plocklista.status).toBe(200);
    expect(plocklista.svar).toEqual([]);
  });

  test('returnerar kravvärden för två snabbkassar utan rabatt', async () => {
    const server = await startaEgenTestserver(standardtid, lyckadBetaltjanst());
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, { antal: 2 });

    expect(status).toBe(201);
    expect(svar.delsummaOre).toBe(80000);
    expect(svar.rabattOre).toBe(0);
    expect(svar.fraktOre).toBe(0);
    expect(svar.attBetalaOre).toBe(80000);
    expect(svar.momsOre).toBe(8571);
  });

  test('rabattkoden VALKOMMEN20 ger 20 procent på första beställningen', async () => {
    const server = await startaEgenTestserver(standardtid, lyckadBetaltjanst());
    const kundId = await skapaKund(server);

    const { status, svar } = await laggBestallning(server, kundId, {
      kasse: 'vego',
      antal: 1,
      rabattkod: 'VALKOMMEN20',
    });

    expect(status).toBe(201);
    expect(svar.rabattOre).toBe(10980);
    expect(svar.attBetalaOre).toBe(49820);
  });
});
