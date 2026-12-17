# Karantän för instabila tester

## Identifierade tester och rättningar

Arbetspass 10 identifierade tre instabila testfiler. Den ursprungliga upprepningsmätningen omfattade 20 körningar per fil:

| Testfil | Före rättning | Orsak | Åtgärd enligt arbetspass 11 | Efter rättning |
| --- | ---: | --- | --- | ---: |
| `avisering.test.ts` | 19/20 gröna, 1/20 röd (5 %) | Testet kontrollerade resultatet efter en fast väntan på 120 ms, medan simulatorn väntar slumpmässigt 60–140 ms. | Ersatte den slumpmässiga aviseraren med en testdubbel och kontrollerade anrop, kund-id och meddelandetext. | 20/20 gröna, 0 röda (0 %). |
| `betalning.test.ts` | 17/20 gröna, 3/20 röda (15 %) | Testet använde standardinställningens slumpmässiga felandel på 15 %. | Angav uttryckligen 0 % felandel och 20 ms svarstid för lyckad betalning. | 20/20 gröna, 0 röda (0 %). |
| `kundregister.test.ts` | 20/20 gröna, 0 röda (0 %) | Testerna delade `standardregister`; uppslag och antal förutsatte att registreringstestet redan hade lagt in kunden. Ett isolerat uppslagstest föll före rättning. | Varje test skapade ett eget `Kundregister` och sina egna syntetiska testuppgifter. | 20/20 gröna, 0 röda (0 %); de tre kundregistertesterna godkändes även var för sig. |

Arbetspass 10s experiment visade dessutom att aviseringstestet gick grönt med fast 60 ms simulering och rött med fast 140 ms, där assertionen efter 120 ms fann en tom lista. För betalning gick testet grönt vid 0 % och rött vid 100 % felandel med `BETALTJANST_SVARAR_INTE`. Isolerat föll kunduppslagstestet före rättning med saknad kund, medan hela filen i ordinarie ordning var grön. Dessa kontroller stödjer orsakerna ovan. De fyra ursprungligen röda iterationernas individuella felmeddelanden kan inte fastställas: upprepningsverktyget sparade inte testutdata.

## Karantänbeslut och ordinarie testsvit

Ingen karantän behövs utifrån de dokumenterade eftermätningarna: avisering och betalning gick från 5 % respektive 15 % röda till 0 %, och kundregister förblev 0 % rött samtidigt som dess testfall gjordes oberoende och verifierades separat. Arbetspass 11 dokumenterar att samtliga tre testfiler återfördes till ordinarie sökvägar under `tests/enhet/`: `avisering.test.ts`, `betalning.test.ts` och `kundregister.test.ts`. De fem återförda testfallen ingår i Vitests ordinarie konfiguration och verifierades med relevanta gröna–röda–gröna-kontroller. Arbetspass 11 rapporterar även en godkänd ordinarie körning med 13/13 testfiler och 257/257 tester.

## Framtida karantänfall

Om ett test senare behöver sättas i karantän ska dokumentationen för varje fall ange:

- testnamn;
- orsak till karantänen;
- ansvarig för åtgärden;
- senaste datum för åtgärd.

## Underlag

- [`sessions/10-instabila-tester.md`](../sessions/10-instabila-tester.md) – ursprunglig diagnos, före-resultat, kontrollerade experiment och begränsningar.
- [`sessions/11-rattade-instabila-tester.md`](../sessions/11-rattade-instabila-tester.md) – rättningar, eftermätning, återföring till ordinarie testsvit och slutkontroll.

De angivna sessionsloggarna innehåller inga verifierbara commit-ID:n. Därför anges inga commitreferenser här.
