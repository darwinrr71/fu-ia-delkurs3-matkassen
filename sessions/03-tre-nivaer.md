# Arbetspass 03 – Tre nivåer och grindar

## Mätning före arbetet

Utgångspunkt: commit 615a7eb.

| Nivå | Antal | Andel | Körtid | Resultat |
| --- | ---: | ---: | --- | --- |
| Enhet | 11 | 38 % | 474 ms | 11/11 |
| Integration | 4 | 14 % | 430 ms | 4/4 |
| E2e | 14 | 48 % | 6,6 s | 14/14 |
| Totalt | 29 | 100 % | 7,504 s | 29/29 |

Totaltiden är summan av rapporterade körtider.

Kommandon:
- npm run fordelning
- npm run test:enhet
- npm run test:integration
- npm run test:e2e

## Val av testnivå

De 24 prioriterade testgrupperna analyserades med
Codex i läsläge (GPT-6-Luna, Low) och granskades
därefter mot D3-F2, kraven och API-kontraktet.

- Enhet: 5 grupper.
- Integration: 14 grupper.
- Enhet och integration: 4 grupper.
- Statisk granskning: 1 grupp.

Varje högre nivå har ett eget syfte.
Testgrupper är inte samma sak som antal körda tester.

## Föreslagna e2e-flöden

1. Kund beställer och får kvitto.
2. En beställning avbokas.
3. Ogiltig e-post ger felmeddelande.
4. Postnummer utanför leveransområdet ger felmeddelande.

Övriga e2e-tester ska granskas före flytt eller bortval.

## Begränsningar

T1-15 kräver att samma beställning kan identifieras.
Två identiska orderanrop bevisar inte i sig dubbel debitering.
T2-14 kräver en testbar avrundningsregel.
Exakt halvt öre är fortfarande OSÄKER.

Inga automatiska tester eller programfiler ändrades.
Inga fel rättades i detta steg.

## Enhetstester ur kravet – Rött

Datum: 2026-12-05.
Risker: R2 och R15.
Testgrupper: T2-01, T2-05, T2-18 och T2-20.

Codex föreslog 15 tester i läsläge.
Vid granskningen korrigerades momsbeloppet från
7490 till 7489 öre. Urvalet minskades till åtta tester.

Studenten skapade manuellt:
tests/enhet/pris-krav.test.ts

Kommando: npm run test:enhet

Resultat före rättning:
- Totalt: 19 tester.
- Godkända: 16.
- Underkända: 3.
- Nya tester: 8, varav 5 gröna och 3 röda.
- Körtid: 348 ms.
- Samtliga 11 ursprungliga enhetstester är gröna.

| Kontroll | Förväntat öre | Faktiskt öre |
| --- | ---: | ---: |
| Frakt vid 80000 | 0 | 5900 |
| Moms efter rabatt | 7489 | 8388 |
| Att betala för två snabbkassar | 80000 | 85900 |
| Moms för två snabbkassar | 8571 | 10308 |

Två fel har påvisats:
- R2: Fri frakt gäller inte vid exakt 80000 öre.
- R15: Felaktig beräkning av inkluderad moms.

Inga programfiler har ännu rättats.
Nästa steg: rätta de två påvisade felen i src/pris.ts.

