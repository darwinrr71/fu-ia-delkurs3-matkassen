# Arbetspass 08 – Förslag till rättade tester

## D3-F4 – Arbete 4, Aktivitet 3

Datum: 2026-12-08.

## Utgångsläge

Aktivitet 1 och 2 är slutförda. Enligt `sessions/07-kan-testerna-fallera.md` godkändes 252 av 252 tester i 10 filer efter återställning av demonstrationerna. Mutationsresultatet före rättning var 68,75 % (64 totalt: 44 dödade, 17 överlevande, 3 utan täckning). De tre aktuella testerna förblev gröna vid avsiktliga fel i källkoden.

Uppdraget här är att föreslå kravbaserade ersättningar. **Inga tester eller programfiler har ändrats och förslagen har inte verifierats genom testkörning.** Studenten ska själv genomföra omskrivningarna efter granskning. Aktivitet 4 har inte påbörjats.

## Test A – Ogiltigt antal

**Fil och rad:** `tests/enhet/pris.test.ts:12–18`. Funktionen som testas finns i `src/pris.ts:30–34`.

**Hela befintliga testet:**

```ts
test('noll kassar går inte att beställa', () => {
  try {
    delsumma(vego, 0);
  } catch (fel) {
    expect(fel).toBeInstanceOf(Error);
  }
});
```

**Föreslaget ersättningstest:**

```ts
test('noll kassar går inte att beställa', () => {
  let fel: unknown;
  try {
    delsumma(vego, 0);
  } catch (fangatFel) {
    fel = fangatFel;
  }

  expect(fel).toBeInstanceOf(Fel);
  expect(fel).toMatchObject({ kod: 'OGILTIGT_ANTAL', status: 400 });
});
```

**Importändring:** lägg till `import { Fel } from '../../src/fel';`. Befintlig import av `delsumma` och Vitest-funktionerna används som förut.

**Krav:** US-1.2 säger att en beställning med färre än 1 eller fler än 3 kassar avvisas med `OGILTIGT_ANTAL`. `Fel` innehåller domänfelstypen, `kod` och HTTP-status; OpenAPI anger 400 för ogiltig beställning.

Det gamla testet sväljer fallet där inget fel kastas: dess förväntningar körs bara inne i `catch`. Det nya testet kontrollerar att något faktiskt kastades, att det är ett `Fel` och att koden är `OGILTIGT_ANTAL` (med status 400).

**Planerat fel vid senare verifiering:** i `src/pris.ts:31`, ändra `antal < 1` till `antal < 0`. Då accepteras noll och det föreslagna testet ska fallera eftersom inget `Fel` fångas.

**Planerat testkommando:** `npm test -- tests/enhet/pris.test.ts -t "noll kassar går inte att beställa"`.

## Test B – Summering med frakt

**Fil och rad:** `tests/enhet/pris.test.ts:34–37`. Beräkningen finns i `src/pris.ts:67–78`, där `attBetalaOre` inkluderar frakten på rad 71.

**Hela befintliga testet:**

```ts
test('en beställning går att summera', () => {
  const summering = summera(vego, 1, 0);
  expect(summering).toBeDefined();
});
```

**Föreslaget ersättningstest:**

```ts
test('en beställning går att summera', () => {
  const summering = summera(vego, 1, 0);

  expect(summering).toEqual({
    delsummaOre: 54900,
    rabattOre: 0,
    fraktOre: 5900,
    attBetalaOre: 60800,
    momsOre: 6514,
  });
});
```

**Importändring:** ingen. Befintlig import av `summera` och `hittaKasse` används redan.

**Krav och oberoende beräkning:** detta kompletterar de befintliga kravbaserade fallen för rabatt före frakt och fri frakt vid gränsen. En vegokasse kostar 549 kr enligt US-2, alltså 54 900 öre. Summan efter 0 % rabatt är under 800 kr, så frakten enligt US-2.5 är 59 kr (5 900 öre). Att betala blir 54 900 + 5 900 = 60 800 öre. Momsen enligt US-2.6–2.7 är 60 800 × 12 / 112 = 6 514,285… öre, avrundat till 6 514 öre. Facit är fast och räknat från kravvärdena, inte från produktionsfunktionerna.

Det gamla testet kontrollerar bara att funktionen returnerar något. Det nya jämför alla kvittobelopp och ska därför upptäcka om frakt saknas i `attBetalaOre` (och även om andra redovisade belopp avviker).

**Planerat fel vid senare verifiering:** i `src/pris.ts:71`, ändra `const attBetalaOre = delsummaOre - rabattOre + fraktOre;` till `const attBetalaOre = delsummaOre - rabattOre;`.

**Planerat testkommando:** `npm test -- tests/enhet/pris.test.ts -t "en beställning går att summera"`.

## Test C – Beställningsflöde och debitering

**Fil och rad:** `tests/enhet/bestallningar.test.ts:4–14`. Produktionsflödet `Bestallningar.lagg` finns i `src/bestallningar.ts:39–70`, och anropar betaltjänsten på rad 48.

**Hela befintliga testet:**

```ts
test('kunden debiteras när beställningen läggs', async () => {
  const betaltjanst = {
    debitera: vi.fn().mockResolvedValue({ referens: 'bet-1' }),
    aterbetala: vi.fn(),
  };

  const kvitto = await betaltjanst.debitera('k-1001', 54900);

  expect(betaltjanst.debitera).toHaveBeenCalledWith('k-1001', 54900);
  expect(kvitto.referens).toBe('bet-1');
});
```

**Nödvändiga importändringar:** behåll befintlig Vitest-import och lägg till:

```ts
import { Bestallningar } from '../../src/bestallningar';
import { Kundregister } from '../../src/kunder';
```

**Föreslaget ersättningstest:**

```ts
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
  const aviserare = { skicka: vi.fn(async () => {}) };
  const bestallningar = new Bestallningar(kunder, betaltjanst, aviserare);

  const bestallning = await bestallningar.lagg(
    { kundId: kund.id, kasse: 'vego', antal: 1, vecka: '2026-W46' },
    new Date('2026-11-04T10:00:00Z'),
  );

  expect(betaltjanst.debitera).toHaveBeenCalledTimes(1);
  expect(betaltjanst.debitera).toHaveBeenCalledWith(kund.id, 60800);
  expect(bestallning.betalningsreferens).toBe('bet-1');
  expect(bestallning.status).toBe('BETALD');
});
```

Detta använder ett separat `Kundregister`, syntetiska kunduppgifter, mockade beroenden och ett uttryckligt kontrollerat datum. Datumet och vecka 2026-W46 förekommer redan i integrationstesternas godkända testupplägg. Beloppet 60 800 öre är en vegokasse (54 900) plus frakt (5 900), eftersom ingen rabattkod används och summan är under fri-fraktgränsen.

**Krav:** US-1.1 anger att en giltig beställning skapas som betald. US-2.1 och US-2.5 ger beloppet som ska debiteras. OpenAPI beskriver lyckad beställning som skapad och betald (201) samt innehåller `status` och `betalningsreferens` i beställningssvaret. Det föreslagna enhetstestet kontrollerar att flödet anropar betaltjänsten en gång med rätt kund och belopp, och att beställningen använder kvittots referens och har status `BETALD`.

Det gamla testet anropar bara mockfunktionen direkt. Det går därför grönt även om `Bestallningar.lagg` aldrig anropar betaltjänsten. Det nya testet går genom `Bestallningar.lagg`; om debiteringen uteblir ska mockens anropsassertion fallera.

**Planerat fel vid senare verifiering:** i `src/bestallningar.ts:48`, ersätt tillfälligt `const kvitto = await this.betaltjanst.debitera(kund.id, summering.attBetalaOre);` med `const kvitto = { referens: 'temporar-bypass' };`.

**Planerat testkommando:** `npm test -- tests/enhet/bestallningar.test.ts -t "kunden debiteras när beställningen läggs"`.

## Kodgranskning och status

Förslagen har jämförts med de aktuella testfilerna, implementationerna i `src/pris.ts` och `src/bestallningar.ts`, `krav/user-stories.md` (US-1.1, US-1.2 och US-2.1, US-2.5–2.7) samt fel- och beställningskontrakten i `openapi.yaml`. Test A kontrollerar `Fel.kod` och status 400; B:s öresvärden är uträknade från publicerade kravvärden; C använder samma betalningsgränssnitt som produktionen och testar själva beställningsflödet.

**Ej verifierat genom körning:** inga av ersättningstesterna eller de planerade temporära mutationerna har körts. Studenten ska granska och själv genomföra omskrivningarna. Praktisk RED-verifiering av varje test och efterföljande återställning väntar. Vid skrivningen av denna sessionslogg rapporterade den befintliga PostToolUse-hooken `npm test godkänt`; eftersom föreslagna tester inte har lagts in verifierar den körningen inte förslagen. Inga testfiler, produktionsfiler, hooks, behörigheter eller Stryker-inställningar har ändrats. Mutationsmätningen kördes inte om. Aktivitet 4 har inte påbörjats.

## Aktivitet 3.1 – Studentens omskrivningar och RED-verifiering

Datum: 2026-12-09.

### Granskning och baslinje

Studentens manuella ändringar granskades i `tests/enhet/pris.test.ts` och `tests/enhet/bestallningar.test.ts`. De motsvarar förslagen ovan:

- A importerar `Fel` och kontrollerar instanstyp, `kod: 'OGILTIGT_ANTAL'` och status 400. Testet failar om inget fel kastas.
- B kontrollerar alla fem fält i summeringen mot fasta öresvärden; `summera` och `hittaKasse` importerades redan.
- C importerar `Bestallningar` och `Kundregister`, skapar syntetisk kund och mockade beroenden, anropar `Bestallningar.lagg` och kontrollerar anrop, kund, belopp, betalningsreferens och status.

Före demonstrationerna kördes `npm test`: 10/10 testfiler och 252/252 tester godkända, 0 underkända. Källfilerna kopierades till tillfälliga säkerhetskopior innan respektive demonstration. Ingen testfil ändrades under kontrollen.

### A – Ogiltigt antal

- Källrad `src/pris.ts:31`, ändrad från `antal < 1` till `antal < 0`.
- Kommando: `npm test -- tests/enhet/pris.test.ts -t "noll kassar går inte att beställa"`.
- Faktiskt resultat: avslutskod 1; 1 test fallerade, 5 filtrerades. Fel: `AssertionError: expected undefined to be an instance of Fel`, vid `tests/enhet/pris.test.ts:22`. Noll accepterades, så inget domänfel fångades.
- Källfilen återställdes omedelbart. SHA-256 matchade exakt: `3D502E01DAD50EC13D866C3EBC7453DC080DDE90BA0F9D0AD3467DEBEE2C1D6C`.
- Samma riktade test efter återställning: avslutskod 0; 1 godkänt, 5 filtrerade.

### B – Felaktig summering

- Källrad `src/pris.ts:71`, ändrad från `const attBetalaOre = delsummaOre - rabattOre + fraktOre;` till `const attBetalaOre = delsummaOre - rabattOre;`.
- Kommando: `npm test -- tests/enhet/pris.test.ts -t "en beställning går att summera"`.
- Faktiskt resultat: avslutskod 1; 1 test fallerade, 5 filtrerades. Den faktiska summeringen hade `attBetalaOre: 54900` och `momsOre: 5882`; förväntat var `attBetalaOre: 60800` och `momsOre: 6514`. Felet uppstod i jämförelsen av hela summeringsobjektet, inte på grund av syntax eller testmiljö.
- Källfilen återställdes omedelbart. SHA-256 matchade exakt: `3D502E01DAD50EC13D866C3EBC7453DC080DDE90BA0F9D0AD3467DEBEE2C1D6C`.
- Samma riktade test efter återställning: avslutskod 0; 1 godkänt, 5 filtrerade.

### C – Utebliven debitering

- Källrad `src/bestallningar.ts:48`, anropet till `this.betaltjanst.debitera(...)` ersattes tillfälligt med `const kvitto = { referens: 'temporar-bypass' };`.
- Kommando: `npm test -- tests/enhet/bestallningar.test.ts -t "kunden debiteras när beställningen läggs"`.
- Faktiskt resultat: avslutskod 1; 1 test fallerade. Fel: `expected "vi.fn()" to be called 1 times, but got 0 times`, vid `tests/enhet/bestallningar.test.ts:36`. Felet visar att beställningsflödet inte anropade betaltjänsten.
- Källfilen återställdes omedelbart. SHA-256 matchade exakt: `D184020199D4E7A25EF42A9D73B0FA5AA57F209A0E38D8CA953271574926C147`.
- Samma riktade test efter återställning: avslutskod 0; 1 godkänt.

Alla tre röda resultaten kom från avsedda assertions mot respektive temporära kodfel. De tillfälliga säkerhetskopiorna togs bort efter återställningskontrollerna.

### Slutkontroller

Efter att samtliga temporära ändringar återställts kördes `npm test`: avslutskod 0; 10/10 testfiler och 252/252 tester godkända, 0 underkända. Därefter kördes `npm run typecheck`: `tsc --noEmit` avslutades med kod 0.

De befintliga hooksen var aktiva och behölls. Vid vissa återställnings-/filoperationer rapporterade PostToolUse `npm test godkänt`; de uttryckliga riktade körningarna och slutkontrollerna ovan redovisar resultaten med full utdata. Ingen mutationsmätning kördes. Ingen program- eller testfil ändrades bestående. Agentens förslag verifierades genom innehållsgranskningen före baslinjekörningen och genom att varje omskrivet test sedan föll på sin avsedda temporära regression och blev grönt efter exakt återställning.

Aktivitet 3.1 är verifierad. Aktivitet 4 har inte påbörjats.
