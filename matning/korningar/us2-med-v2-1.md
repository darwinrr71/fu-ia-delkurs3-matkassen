## Risker

| ID | Kategori | Risk, vem drabbas och hur märks det? | Sannolikhet (1–3) | Konsekvens (1–3) | Motivering |
|---|---|---|---:|---:|---|
| R1 | Teknik | Delsumman beräknas fel för en kasse eller ett tillåtet antal. Kunden ser eller debiteras fel belopp. | 2 | 3 | Tre kasspriser och antal 1–3 ska kombineras korrekt. |
| R2 | Data | Rabattkodens procentsats, giltighet eller villkor tillämpas fel. Kunden får fel rabatt eller en kod avvisas felaktigt. | 2 | 3 | Kraven namnger koder och fel, men anger inte alla procentsatser eller datumreglernas tidszon. |
| R3 | Teknik | Rabatten dras efter frakt eller frakten räknas fel runt gränsen 800 kr efter rabatt. Kunden får fel totalsumma. | 2 | 3 | Kravet anger rabatt före frakt och fri frakt från och med 800 kr. |
| R4 | Data | Avrundning ger fel antal ören i rabatt eller moms. Kvittot och debiteringen kan skilja sig. | 2 | 2 | Kravet säger närmaste öre men specificerar inte hantering av exakt halva öret. |
| R5 | Användning | Kvitto saknar eller visar fel delsumma, rabatt, frakt, att betala eller momsandel. Kunden kan inte kontrollera debiteringen. | 2 | 2 | Samtliga poster ska ingå enligt kriterium 6 och API-kontraktets fält. |
| R6 | Säkerhet | Flera rabattkoder accepteras för en beställning. Kunden får en kombinerad rabatt som kravet inte tillåter. | 1 | 2 | Kravet tillåter högst en kod; API-modellen har ett enda `rabattkod`-fält, men beteendet vid upprepade fält är inte beskrivet. |

## Testfall

Belopp anges i ören. Kassepriser: snabb 40000, vego 54900, familj 69900. Kontraktets orderfält är `delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre` och `momsOre`.

| ID | Risk | Indata och gränsvärden | Förväntat resultat |
|---|---|---|---|
| T1 | R1 | Snabb, antal 1 | Delsumma 40000 öre. |
| T2 | R1 | Vego, antal 2 | Delsumma 109800 öre. |
| T3 | R1 | Familj, antal 3 | Delsumma 209700 öre. |
| T4 | R1 | Samtliga tre kassar med antal 1 respektive 3 | Delsumman är respektive kasspris gånger antal. |
| T5 | R2 | `VALKOMMEN20`, kund utan tidigare betald beställning | Rabattkod får användas på första beställningen. Rabattbeloppet är **OSÄKER** eftersom procentsatsen inte uttryckligen anges för koden i kraven. |
| T6 | R2 | `VALKOMMEN20`, kund med tidigare betald beställning | Avvisas med `RABATTKOD_BARA_FORSTA`. |
| T7 | R2 | `HOST10` den 31 december 2026 | Koden är giltig till och med dagen. Rabattbeloppet är **OSÄKER** eftersom procentsatsen för koden inte anges. |
| T8 | R2 | `HOST10` efter 31 december 2026 | Avvisas med `RABATTKOD_UTGANGEN`. |
| T9 | R2 | `SOMMAR15` den 31 augusti 2026 | Koden är giltig till och med dagen. Rabattbeloppet är **OSÄKER** eftersom procentsatsen för koden inte anges. |
| T10 | R2 | `SOMMAR15` efter 31 augusti 2026 | Avvisas med `RABATTKOD_UTGANGEN`. |
| T11 | R2 | Okänd rabattkod | API-kontraktet anger avvisning med `OKAND_RABATTKOD`. |
| T12 | R3 | Efter rabatt: 79999 öre | Frakt 5900 öre. |
| T13 | R3 | Efter rabatt: exakt 80000 öre | Frakt 0 öre. |
| T14 | R3 | Efter rabatt: 80001 öre | Frakt 0 öre. |
| T15 | R3 | Snabb, antal 2, ingen rabatt | Delsumma 80000, rabatt 0, frakt 0 och att betala 80000 öre. Momsfältet ska finnas; förväntat momsbelopp är **OSÄKER** eftersom momsens beräkningsunderlag inte preciseras uttryckligen. |
| T16 | R3 | Snabb, antal 2, rabatt 20 % | Delsumma 80000, rabatt 16000, belopp efter rabatt 64000, frakt 5900 och att betala 69900 öre. |
| T17 | R4 | Rabattberäkning som ger ett exakt halvt öre | Avrundas till närmaste öre. Vilket håll exakt halva öret avrundas åt är **OSÄKER**. |
| T18 | R4 | Momsberäkning som ger ett exakt halvt öre | Avrundas till närmaste öre. Vilket håll exakt halva öret avrundas åt är **OSÄKER**. |
| T19 | R5 | Genomförd betald beställning, hämta kvitto/order | Kvittot innehåller delsumma, rabatt, frakt, att betala och momsandel. API-svaret innehåller motsvarande beloppsfält. |
| T20 | R6 | Beställning med mer än en rabattkod via eventuell upprepad eller alternativ indata | Högst en rabattkod får tillämpas. Avvisningsbeteende för sådan indata är **OSÄKER** eftersom kontraktet endast definierar ett kodfält och inget särskilt fel. |

### Frågor till verksamheten

- Vilka procentsatser gäller för `HOST10` och `SOMMAR15`?
- Ska momsandelen beräknas på hela beloppet att betala inklusive eventuell frakt, och avrundas separat till hela ören?
- Hur ska exakt ett halvt öre avrundas?
- Vilken tidszon gäller för rabattkodernas sista giltiga dag?
- Hur ska API:t hantera indata som försöker ange fler än en rabattkod?