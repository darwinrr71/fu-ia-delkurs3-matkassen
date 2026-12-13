## Risker

| ID | Risk | Konsekvens | Testinriktning |
|---|---|---|---|
| R1 | Fel pris eller antal ger fel delsumma. | Kunden debiteras fel belopp. | Kontrollera varje kassas pris i ören och antal 1–3. |
| R2 | Rabatten räknas på fel belopp eller efter frakten. | Fel totalsumma och fraktbeslut. | Kontrollera rabatt på delsumman, därefter frakt på beloppet efter rabatt. |
| R3 | Fel gräns eller avrundning ger fel frakt eller rabatt. | Kunden får fel att betala. | Testa precis under, på och över fraktgränsen samt rabatt som ger en halv öre. |
| R4 | Rabattkodens villkor hanteras fel. | Ogiltig kod godtas eller giltig kod avvisas. | Testa okänd kod, `VALKOMMEN20` efter tidigare betald order och utgångsdatum inklusive sista giltighetsdagen. |
| R5 | Kvittots belopp eller momsandel avviker från beräkningen. | Kunden får missvisande kvitto. | Kontrollera samtliga kvittofält och moms beräknad från beloppet att betala inklusive moms. |
| R6 | API-svaret innehåller inte prisuppgifterna enligt kontraktet. | Klient eller kund kan inte läsa kostnaden. | Kontrollera `Bestallning`-svarets obligatoriska beloppsfält och heltalsvärden i ören. |

## Testfall

Förväntade belopp anges i ören. Alla fall kan köras med syntetisk kund och en kontrollerad klocka där datumvillkor behövs.

| ID | Förutsättning och indata | Förväntat resultat | Grund |
|---|---|---|---|
| T1 | En snabbkasse, antal 1, ingen kod. | Delsumma 40 000; rabatt 0; frakt 5 900; att betala 45 900; moms 4 918. Betald order innehåller beloppen i API-svaret. | US-2.1, 2.5–2.7; OpenAPI `Bestallning` |
| T2 | En vegokasse, antal 1, ingen kod. | Delsumma 54 900; rabatt 0; frakt 5 900; att betala 60 800; moms 6 514. | US-2.1, 2.5–2.7 |
| T3 | En familjekasse, antal 1, ingen kod. | Delsumma 69 900; rabatt 0; frakt 5 900; att betala 75 800; moms 8 121. | US-2.1, 2.5–2.7 |
| T4 | Var och en av de tre kassetyperna med antal 2 och 3. | Delsumman är kassens pris gånger antal. Övriga kvittobelopp stämmer enligt rabatt- och fraktreglerna. | US-2.1 |
| T5 | Två snabbkassar utan rabatt. | Delsumma 80 000; rabatt 0; fri frakt; att betala 80 000; moms 8 571. | US-2.1, 2.5–2.7 |
| T6 | Två snabbkassar med 20 % rabatt. | Delsumma 80 000; rabatt 16 000; frakt 5 900 (tröskeln bedöms efter rabatt); att betala 69 900; moms 7 489. | US-2.2, 2.5–2.7 |
| T7 | Belopp efter rabatt 79 999, 80 000 respektive 80 001. | Frakt 5 900 vid 79 999; 0 vid 80 000 och 80 001. | US-2.5 |
| T8 | Första ordern använder `VALKOMMEN20`. | 20 % rabatt dras från delsumman före frakt. | US-2.2 |
| T9 | Kunden har en tidigare betald order och använder `VALKOMMEN20`. | Avvisas med `RABATTKOD_BARA_FORSTA`. | US-2.3; OpenAPI: 400 |
| T10 | `HOST10` används 31 december 2026 respektive 1 januari 2027. | Godtas på sista giltighetsdagen; efter den avvisas med `RABATTKOD_UTGANGEN`. | US-2.4; OpenAPI: 400 |
| T11 | `SOMMAR15` används 31 augusti 2026 respektive 1 september 2026. | Godtas på sista giltighetsdagen; efter den avvisas med `RABATTKOD_UTGANGEN`. | US-2.4; OpenAPI: 400 |
| T12 | Okänd rabattkod. | Avvisas med `OKAND_RABATTKOD`. | OpenAPI: 400; kodens villkor är inte närmare specificerade i US-2 |
| T13 | Giltig procentsats som ger ett rabattbelopp med en halv öre. | Rabatt avrundas till närmaste hela öre. | US-2.7 |
| T14 | Betald order hämtas eller returneras efter skapande. | Kvittot innehåller `delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre` och `momsOre`; beloppen är heltal. | US-2.6–2.7; OpenAPI `Bestallning` |

Befintliga tester ger kontext för delsumma, fraktgräns, rabatt före frakt, rabattkodernas giltighetsdatum, förstaköpsvillkoret och kvittosvar. Kraven och OpenAPI-kontraktet ovan styr förväntade resultat.

## Frågor till verksamheten

- Ska rabatt avrundas till närmaste öre med vanlig matematisk avrundning även vid exakt en halv öre?
- Ska momsandelen på kvittot beräknas på hela beloppet att betala, inklusive frakt, eller ska fraktens moms hanteras separat?
- Ska rabattkoder kunna kombineras? Kravet säger högst en rabattkod, men API-kontraktet har bara ett fält för en kod.
- Vilken tidszon gäller för rabattkodernas sista giltighetsdag? Kontraktet anger datum, men inte tidszon eller exakt sluttid.