import { fakerSV } from '@faker-js/faker';

export type Kund = {
  namn: string;
  epost: string;
  postnummer: string;
  allergier: string[];
  kantfall: string | null;
};

export type Bestallning = {
  kundIndex: number;
  kasse: 'snabb' | 'vego' | 'familj';
  antal: 1 | 2 | 3;
};

export type Testdata = {
  kunder: Kund[];
  bestallningar: Bestallning[];
};

const ALLERGIER = ['gluten', 'laktos', 'nötter', 'ägg'];
const KANTFALL = [
  'postnummer med mellanslag',
  'ett enda namn',
  'dubbelnamn',
  'e-post med stora bokstäver',
  'alla syntetiska allergier',
  'lägsta postnumret i leveransområdet',
  'högsta postnumret i leveransområdet',
  // Ursprung V3: verksamhetsuppgiften tar upp efternamn med flera delar.
  'efternamn med flera delar',
  // Ursprung US-3.1: e-postadressen ska vara giltig vid kundregistrering.
  'giltig e-postadress med plustecken',
];

function genereraKund(index: number, kantfallIndex: number | null): Kund {
  const kantfall = kantfallIndex === null ? null : KANTFALL[kantfallIndex];
  const namn =
    kantfallIndex === 1
      ? fakerSV.person.firstName()
      : kantfallIndex === 2
        ? `${fakerSV.person.firstName()}-${fakerSV.person.lastName()}`
        : kantfallIndex === 7
          ? `${fakerSV.person.firstName()} ${fakerSV.person.lastName()} ${fakerSV.person.lastName()}`
        : fakerSV.person.fullName();
  let postnummer = String(fakerSV.number.int({ min: 10000, max: 19999 }));
  if (kantfallIndex === 0) postnummer = `${postnummer.slice(0, 3)} ${postnummer.slice(3)}`;
  if (kantfallIndex === 5) postnummer = '10000';
  if (kantfallIndex === 6) postnummer = '19999';

  const allergier =
    kantfallIndex === 4
      ? [...ALLERGIER]
      : fakerSV.datatype.boolean({ probability: 0.15 })
        ? fakerSV.helpers.arrayElements(ALLERGIER, { min: 1, max: ALLERGIER.length })
        : [];

  const kundnummer = index + 1;
  const epost =
    kantfallIndex === 3
      ? `KUND${kundnummer}@example.com`
      : kantfallIndex === 8
        ? `kund${kundnummer}+test@example.com`
        : `kund${kundnummer}@example.com`;

  return {
    namn,
    epost,
    postnummer,
    allergier,
    kantfall,
  };
}

function valjViktat<T>(alternativLista: { vikt: number; varde: T }[]): T {
  const totalVikt = alternativLista.reduce((summa, alternativ) => summa + alternativ.vikt, 0);
  let dragning = fakerSV.number.int({ min: 1, max: totalVikt });
  for (const alternativ of alternativLista) {
    dragning -= alternativ.vikt;
    if (dragning <= 0) return alternativ.varde;
  }
  return alternativLista[alternativLista.length - 1]!.varde;
}

export function generera(antal: number, seed: number): Testdata {
  if (!Number.isInteger(antal) || antal < 1) {
    throw new Error('Antalet kunder måste vara ett positivt heltal.');
  }
  if (!Number.isInteger(seed)) throw new Error('Seed måste vara ett heltal.');

  fakerSV.seed(seed);
  const planeradeKantfall = Array.from({ length: antal }, (_, index) =>
    index % 12 === 11 ? Math.floor(index / 12) % KANTFALL.length : null,
  );
  const minstaKantfall = Math.ceil(antal * 0.05);
  const antalKantfall = planeradeKantfall.filter((kantfall) => kantfall !== null).length;
  for (let index = 0; index < minstaKantfall - antalKantfall; index++) {
    planeradeKantfall[index] = index % KANTFALL.length;
  }

  const kunder = Array.from({ length: antal }, (_, index) =>
    genereraKund(index, planeradeKantfall[index] ?? null),
  );
  const kassar = [
    { vikt: 5, varde: 'snabb' as const },
    { vikt: 3, varde: 'vego' as const },
    { vikt: 2, varde: 'familj' as const },
  ];
  const antalKassar = [
    { vikt: 5, varde: 1 as const },
    { vikt: 4, varde: 2 as const },
    { vikt: 1, varde: 3 as const },
  ];
  const bestallningar = kunder.flatMap((_, kundIndex) =>
    Array.from({ length: 2 }, () => ({
      kundIndex,
      kasse: valjViktat(kassar),
      antal: valjViktat(antalKassar),
    })),
  );

  return { kunder, bestallningar };
}
