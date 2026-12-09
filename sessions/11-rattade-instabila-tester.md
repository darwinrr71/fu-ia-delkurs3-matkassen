# Arbetspass 11 – Verifiering av rättade instabila tester

## Inledande granskning

Studentens ändringar har granskats i de tre instabila testfilerna. Avisering ersätter slumpmässig aviserare med en testdubbel och kontrollerar antal anrop, kund-id och meddelandetext. Betalning anger explicit 0 % felandel och 20 ms svarstid. Varje kundregistertest skapar ett nytt `Kundregister` och sina egna syntetiska testuppgifter. Importer och typning ser förenliga ut; inga tidigare kravkontroller har tagits bort utan motivering. En oanvänd gammal import i aviseringsfilen finns kvar som kommenterad rad; den påverkar inte testkörningen.

Inledande kommandon: `npm run test:instabila -- tests/instabila/avisering.test.ts`, motsvarande kommando för `betalning.test.ts` och för `kundregister.test.ts`. Resultat respektive: 1/1, 1/1 och 3/3 test godkända; alla kommandon avslutades med kod 0.

## Mätning efter rättning

Före-resultat enligt arbetspass 10: avisering 19/20 gröna (5 % röda), betalning 17/20 (15 % röda), kundregister 20/20 (0 % röda).

Eftermätning med befintligt verktyg:

| Testfil | Kommando | Körningar | Gröna | Röda | Röda % |
| --- | --- | ---: | ---: | ---: | ---: |
| Avisering | `npm run upprepa -- 20 tests/instabila/avisering.test.ts` | 20 | 20 | 0 | 0 % |
| Betalning | `npm run upprepa -- 20 tests/instabila/betalning.test.ts` | 20 | 20 | 0 | 0 % |
| Kundregister | `npm run upprepa -- 20 tests/instabila/kundregister.test.ts` | 20 | 20 | 0 | 0 % |

Totalt efter rättning: 60/60 gröna, 0 röda. Minskning i röda andelar: avisering 5 procentenheter, betalning 15 procentenheter och kundregister oförändrat 0 procentenheter. Upprepningsverktyget döljer testutdata; inga röda körningar inträffade efter rättning.

## Isolerade kundregistertester

Varje kommando kördes separat i en ny Vitest-process:

- `npm run test:instabila -- tests/instabila/kundregister.test.ts -t "en ny kund registreras"`: 1 godkänt, 2 filtrerade.
- `npm run test:instabila -- tests/instabila/kundregister.test.ts -t "kunden går att hitta via sin e-postadress"`: 1 godkänt, 2 filtrerade. Detta är testet som tidigare föll när det kördes ensamt före rättning.
- `npm run test:instabila -- tests/instabila/kundregister.test.ts -t "registret innehåller en kund"`: 1 godkänt, 2 filtrerade.

Samtliga kommandon avslutades med kod 0.

## Återflyttningsförslag

Ingen fil flyttas. Rekommenderade målsökvägar, baserade på testnivå och innehåll:

- `tests/enhet/avisering.test.ts`: testar beställningsdomänens interaktion med kontrollerat aviseringsberoende utan HTTP/API-gränssnitt.
- `tests/enhet/betalning.test.ts`: testar lyckad beställningsdomän med deterministiskt betalningsberoende.
- `tests/enhet/kundregister-instabil.test.ts` (alternativt integrera testerna i befintliga `tests/enhet/kunder.test.ts`): testar `Kundregister` direkt utan API.

Kontrollerat befintlig teststruktur: dessa filnamn finns inte i `tests/enhet` eller `tests/integration`, så inga befintliga filer riskerar att skrivas över. Vitest ordinarie konfiguration inkluderar båda dessa mappar och exkluderar `tests/instabila`.

Resultaten stöder återflyttning efter studentens granskning: alla inledande körningar, 20 upprepningar per fil och tre isolerade kundregisterfall är gröna. Ingen karantän behövs utifrån dessa mätningar; slutligt beslut om flytt tas av studenten. Inga ändringar av testfiler eller konfigurationer har gjorts.

## Aktivitet 6.9 – RED-kontroller och slutkontroll

Samtliga fem återförda testfall har praktiskt verifierats grönt–rött–grönt genom avsiktliga, tillfälliga fel i källkod. Avisering: aviseraranropet ersattes med `Promise.resolve`; testet rapporterade `expected "vi.fn()" to be called 1 times, but got 0 times`. Betalning: statusvärdet ändrades från BETALD till AVBOKAD; testet rapporterade `expected 'AVBOKAD' to be 'BETALD'`. Kundregistrering: registrerat namn sattes till Felaktigt namn; testet rapporterade `expected 'Felaktigt namn' to be 'Anna Svensson'`. Kundsökning: sökningen ändrades så att kunden inte hittades; testet rapporterade `expected undefined to be 'Anna Svensson'`; integrationstestet för dubblett-e-post upptäckte även felet. Antal: metoden ändrades till att returnera 0; testet rapporterade `expected +0 to be 1`, vilket även datatestet upptäckte. Varje kontrolls källfil återställdes omedelbart och testet verifierades grönt efteråt.

SHA-256 efter återställning matchade original för `src/bestallningar.ts`: `D184020199D4E7A25EF42A9D73B0FA5AA57F209A0E38D8CA953271574926C147`, och `src/kunder.ts`: `6D8E22E3A1DFE97F6CB1E61792B061A7D19C133A9F12D204E9A6E92194572811`.

Studenten har återfört de tre filerna till `tests/enhet/avisering.test.ts`, `tests/enhet/betalning.test.ts` och `tests/enhet/kundregister.test.ts`. De finns i ordinarie Vitest-include och samtliga fem testfall fångade relevanta fel i RED-kontrollerna. Ingen karantän behövs.

Tidigare upprepningsmätning efter rättning: avisering 20/20 gröna (0 % röda, mot 5 % före), betalning 20/20 gröna (0 % mot 15 % före), kundregister 20/20 gröna (0 % både före och efter). Alla tre kundregistertesterna godkändes separat. Dessa mätningar upprepades inte här.

Aktuell slutkontroll: hashkontrollerna ovan matchar. `npm test` godkändes med 13/13 testfiler och 257/257 tester, avslutskod 0 (1,38 sekunder). `npm run typecheck` avslutades med kod 0. `npm run lint` avslutades med kod 0 efter den godkända globala ESLint-exkluderingen `prod-utdrag/**`. Inga test- eller programfiler ändrades permanent. Aktivitet 6 är slutförd; Aktivitet 7 har inte påbörjats.
