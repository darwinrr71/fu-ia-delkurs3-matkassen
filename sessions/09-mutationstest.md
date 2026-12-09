# Arbetspass 09 – Mutationstest efter rättning

## D3-F4 – Arbete 4, Aktivitet 4

Datum: 2026-12-09.

## Verifierad mätning

Före körningen kopierades `reports/mutation/mutation.html` till `reports/mutation/mutation-fore-rattning.html`. Den ursprungliga rapporten innehöll mätningen från 2026-12-08. Efter körningen skapades den nya rapporten på `reports/mutation/mutation.html`.

Kört `npm run test:mutation` med befintligt mål `src/pris.ts` och oförändrad Stryker-konfiguration (`ignorePatterns` för `prod-utdrag` och `prod-utdrag/**`; `symlinkNodeModules: false`). Stryker hittade 64 mutanter och körde 15 tester vid inledande provkörning.

| Mått | Före | Efter |
| --- | ---: | ---: |
| Mutationspoäng | 68,75 % | 79,69 % |
| Totalt | 64 | 64 |
| Dödade | 44 | 51 |
| Överlevande | 17 | 10 |
| Utan täckning | 3 | 3 |
| Timeout | 0 | 0 |
| Felmutanter | 0 | 0 |
| Körtid | 8 s | 11 s enligt Stryker; hela npm-processen cirka 18 s |

Förbättringen är 10,94 procentenheter. De sju tidigare överlevande mutanterna som nu dödas ligger i antalvalideringen på rad 31 och felkoden på rad 32: de ändrade jämförelse-/logikfallen och det tomma felkodsvärdet upptäcks nu av det omskrivna ogiltigt-antal-testet. Det fullständiga kvittotestet upptäcker även fel i summeringen inklusive frakt; dess effekt kan inte isoleras från den befintliga täckningen utan ytterligare mutationsexperiment. Det tredje omskrivna testet i `Bestallningar.lagg` bidrar inte direkt till denna mätning eftersom mutationsmålet endast är `src/pris.ts`.

Resultattabellen och mutantutfallet skrevs till HTML-rapporten, vars storlek är 266722 byte. Mätningen är därmed komplett trots att Stryker efter rapportering skrev `taskkill ... Access denied` vid checker-disposal och Node avslutades med felkod 1 under processstädningen. Inga behörigheter ändrades och körningen upprepades inte.

## Tidigare överlevande som fortfarande överlever

Samtliga finns i `src/pris.ts`:

| Rad | Mutant | Förslag och kravbedömning |
| ---: | --- | --- |
| 18 | `namn: ""` för Snabbkassen | Namnfältets exakta etikettformat är inte uttryckligen testat i US-2. Låg prioritet; se kandidat att lämna nedan. |
| 19 | `namn: ""` för Vegokassen | Samma lucka och prioritet som rad 18. |
| 20 | `namn: ""` för Familjekassen | Samma lucka och prioritet som rad 18. |
| 25 | `if (!kasse)` blir `if (false)` | Okänd kassas felhantering saknar riktat test. Kontraktets felkoder är stabila; testa `hittaKasse('okand')` och förvänta `Fel` med `OKAND_KASSE`, status 400. Mutanten ska dödas. |
| 31 | `antal > MAX_KASSAR` blir `false` | Nollfallet är nu täckt, men övre gränsen saknar i detta testpaket uttryckligt ogiltigt antal 4. US-1.2 och risk R11: testa `delsumma(vego, 4)` och förvänta `OGILTIGT_ANTAL`, status 400. Mutanten ska dödas. |
| 39 | `procent < 0 || procent > 100` blir `procent < 0 && procent > 100` | Befintliga fall använder giltiga procentsatser. Kravet i kodens dokumentation anger 0–100; kompletterande gränsetester: `rabatt(10000, -1)` jämfört med fel `OGILTIG_RABATT`, samt `rabatt(10000, 101)` med samma fel. Mutanten ska dödas. |
| 39 | villkoret blir alltid `false` | Samma lucka för ogiltig rabattsats; ett av ovanstående ogiltiga värden ska döda den. |
| 39 | `procent < 0` blir `false` | Testa -1 %; förväntat `OGILTIG_RABATT`. |
| 39 | `procent < 0 || procent > 100` blir `false || procent > 100` | Testa -1 %; förväntat `OGILTIG_RABATT`. |
| 39 | `procent > 100`-gränsen byts till `>= 100` | Exakt 100 % behöver enligt regeln vara giltigt. Förväntad rabatt vid 10000 öre är 10000 öre; `rabatt(10000, 100)` ska returnera 10000. |

Obs: Strykers rapportgränssnitt kan visa likvärdiga conditional-varianter med olika mutantsignaturer. Testförslagen nedan avser beteenden, inte en garanti om att varje enskilt mutationstoken har en unik testassertion.

## Prioriterade kompletteringar – förslag, inte genomförda

1. **Ogiltig rabattsats (högst bland dessa luckor).** Riskmatrisen prioriterar pris/rabatt och moms som R2/R15 (värde 9). US-2 anger rabatt för giltig kod men fastställer inte procentsatsgränsen; `rabatt`-funktionen dokumenterar 0–100 och kastar `OGILTIG_RABATT`. Befintliga tester använder bara 0 och 20, så negativa och över 100 värden prövas inte.

   ```ts
   test.each([-1, 101])('rabattsatsen %i avvisas', (procent) => {
     expect(() => rabatt(10000, procent)).toThrow(
       expect.objectContaining({ kod: 'OGILTIG_RABATT', status: 400 }),
     );
   });
   test('100 procents rabatt är tillåten', () => {
     expect(rabatt(10000, 100)).toBe(10000);
   });
   ```

   Förväntat: båda ogiltiga satserna kastar domänfelet; 100 returnerar 10000. Förslaget behöver granskas mot kravägare eftersom gränsen finns i implementeringsdokumentationen snarare än ett uttryckligt acceptanskriterium.

2. **Ogiltig kasse.** OpenAPI felkontrakt och befintlig kod specificerar `OKAND_KASSE`/400. Inget nuvarande enhetstest anropar `hittaKasse` med okänt id, därför överlever mutant som tar bort grenen.

   ```ts
   test('okänt kasse-id avvisas', () => {
     expect(() => hittaKasse('okand')).toThrow(
       expect.objectContaining({ kod: 'OKAND_KASSE', status: 400 }),
     );
   });
   ```

   Förväntat: felet `OKAND_KASSE`, status 400; testet dödar borttagen validering.

3. **För många kassar.** US-1.2 säger fler än 3 och risk R11 pekar på gränserna 1–3. Den omskrivna nollkontrollen täcker endast nedre gränsen; befintliga prisfall har högst 3.

   ```ts
   test('fyra kassar avvisas med OGILTIGT_ANTAL', () => {
     expect(() => delsumma(vego, 4)).toThrow(
       expect.objectContaining({ kod: 'OGILTIGT_ANTAL', status: 400 }),
     );
   });
   ```

   Förväntat: `OGILTIGT_ANTAL`, status 400; mutanten som tar bort övre gränsen dödas.

Testkod ovan är enbart förslag. Inga test- eller programfiler har ändrats.

## Föreslagen mutant att lämna

Föreslagen kandidat: `src/pris.ts:18`, kassans visningsnamn `Snabbkassen` muteras till tom sträng. User stories anger pris, antal, frakt och kvittobelopp, men teststrategins risk R19 (värde 1) bedömer kassanimnet som synligt och enkelt att rätta; ett separat test prioriteras inte. Därför kan denna mutant lämnas med kvarvarande låg risk: kassans namn kan půverka visning/listning utan att påverka pris eller beställningsberäkning. Samma skäl gäller namnmutanterna på raderna 19–20.

Studenten har godkänt att denna mutant lämnas kvar. Motiveringen har dokumenterats i `docs/teststrategi.md` under ”Överlevande mutant – medvetet accepterad risk”.

## Slutresultat för Aktivitet 4

- Mutationspoäng före: 68,75 %.
- Mutationspoäng efter: 79,69 %.
- Förbättring: 10,94 procentenheter.
- Totalt: 64 mutanter; dödade: 51; överlevande: 10; utan täckning: 3.
- Medvetet vald överlevande mutant: `src/pris.ts:18`.

De kompletterande testförslagen i denna logg är möjliga framtida förbättringar. De har inte genomförts.

## Kontroll och begränsningar

- Jämfört sessionsunderlagen 07 och 08 samt `docs/teststrategi.md`.
- Kontrollerat det faktiska kommandoutfallet, rapportens metadata och Stryker-konfigurationen.
- Aktuell mutantlista verifierad mot Strykers klartextutskrift; jämförelsen av tidigare överlevande grundas även på listan i sessionslogg 07.
- Ingen testkörning utöver den begärda mutationsmätningen, inga ändringar i tester, källkod eller konfiguration.
- Begränsning: npm-processen returnerade felkod 1 på grund av `taskkill`-åtkomstfel efter att Stryker redan skrivit rapport och slutlig resultattabell. Rapportens fullständighet verifierades via resultatmåtten och 64-mutantmätningen; inga behörighetsändringar gjordes.
- Aktivitet 5 har inte påbörjats.
