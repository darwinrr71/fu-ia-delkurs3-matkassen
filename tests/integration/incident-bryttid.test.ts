import { afterEach, describe, expect, test, vi } from 'vitest';

import { SimuleradAviserare } from '../../src/avisering';
import type { Betaltjanst } from '../../src/betalning';
import { startaTestserver, type Testserver } from './hjalp';

const vecka = '2026-W46';
const servrar: Testserver[] = [];

afterEach(async () => {
  await Promise.all(servrar.splice(0).map((server) => server.stang()));
});

function lyckadBetaltjanst(): Betaltjanst {
  return {
    debitera: vi.fn(async () => ({ referens: 'syntetisk-referens' })),
    aterbetala: vi.fn(async () => {}),
  };
}

async function forbered(tid: string) {
  const betaltjanst = lyckadBetaltjanst();
  const server = await startaTestserver({
    klocka: () => new Date(tid),
    betaltjanst,
    aviserare: new SimuleradAviserare({ minstMs: 0, mestMs: 0 }),
  });
  servrar.push(server);

  const kund = await server.anropa('POST', '/kunder', {
    namn: 'Alex Testkund',
    epost: 'syntetisk@example.com',
    postnummer: '11455',
  });
  expect(kund.status).toBe(201);

  return { server, betaltjanst, kundId: kund.svar.id as string };
}

describe('incidentregression: W46-bryttid', () => {
  // Kravet säger söndag 23.59; dess exakta sekundprecision specificeras inte.
  test('godtar söndag 23:58:59 svensk tid före bryttiden', async () => {
    const { server, betaltjanst, kundId } = await forbered('2026-11-08T23:58:59+01:00');

    const order = await server.anropa('POST', '/bestallningar', {
      kundId,
      kasse: 'snabb',
      antal: 1,
      vecka,
    });

    expect(order.status).toBe(201);
    expect(order.svar.status).toBe('BETALD');
    expect(betaltjanst.debitera).toHaveBeenCalledTimes(1);

    const plocklista = await server.anropa('GET', `/plocklista?vecka=${vecka}`);
    expect(plocklista.status).toBe(200);
    expect(plocklista.svar).toEqual([expect.objectContaining({ id: order.svar.id, status: 'BETALD' })]);
  });

  test.each([
    ['måndag vid bryttiden', '2026-11-09T00:00:00+01:00'],
    ['måndag efter bryttiden', '2026-11-09T00:00:01+01:00'],
    ['incidentanropet k-2764 / b-7460', '2026-11-08T23:11:09.000Z'],
  ])('avvisar %s', async (_namn, tid) => {
    const { server, betaltjanst, kundId } = await forbered(tid);

    const order = await server.anropa('POST', '/bestallningar', {
      kundId,
      kasse: 'snabb',
      antal: 1,
      vecka,
    });

    expect(order.status).toBe(409);
    expect(order.svar.fel).toBe('BRYTTID_PASSERAD');
    expect(betaltjanst.debitera).not.toHaveBeenCalled();

    const plocklista = await server.anropa('GET', `/plocklista?vecka=${vecka}`);
    expect(plocklista.status).toBe(200);
    expect(plocklista.svar).toEqual([]);
  });
});
