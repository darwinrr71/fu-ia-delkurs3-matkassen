## Risker

Skala: sannolikhet (S) och konsekvens (K) 1–3. Riskerna är bedömda för US-2; tekniska detaljer i implementationen har inte använts som facit.

| ID | Område | Risk: vad kan gå fel, för vem och hur märks det? | S | K | Motivering |
|---|---|---|---:|---:|---|
| R1 | Teknik | Delsumman beräknas fel för en kassetyp eller ett antal. Kunden debiteras ett annat belopp än priset gånger antalet. | 2 | 3 | Beräkningen används i varje köp och påverkar debiteringen direkt. |
| R2 | Data | Rabattens procentsats eller beräkningsgrund blir fel, exempelvis om den tillämpas efter frakt. Kunden får fel rabatt och betalar fel summa. | 2 | 3 | Kravet anger rabatt före frakt, men procentsatserna för rabattkoderna specificeras inte. |
| R3 | Teknik | Avrundning till ören blir fel när rabattbeloppet inte är ett helt antal ören. Kunden kan debiteras fel och beloppen på kvittot kan bli inkonsekventa. | 2 | 2 | Avrundning krävs, men regeln för exakt mittpunkt specificeras inte. |
| R4 | Data | Fraktgränsen tillämpas på fel belopp eller med fel gräns. Kunden får fel fraktavgift. | 2 | 3 | Fri frakt gäller från 800 kr efter rabatt; gränsen behöver kontrolleras exakt. |
| R5 | Teknik | Kvittot visar fel delsumma, rabatt, frakt, att betala eller moms. Kunden kan inte stämma av debiteringen. | 2 | 3 | Alla fem belopp ska visas, och priserna anges inklusive 12 % moms. |
| R6 | Säkerhet | Flera rabattkoder accepteras eller kombineras. Kunden får en rabatt som inte följer begränsningen. | 1 | 2 | Kravet tillåter högst en rabattkod per beställning. |
| R7 | Användning | En giltig rabattkod avvisas vid sista giltiga dagen, eller en utgången kod godtas. Kunden ser ett felaktigt pris. | 2 | 2 | Giltighetsdagarna är angivna, men datum och tidpunkt för utgång behöver hanteras entydigt. |
| R8 | Data | `VALKOMMEN20` godtas för kund med tidigare betald beställning, eller avvisas för kund utan sådan beställning. Kunden får fel rabattutfall. | 2 | 2 | Första beställningsvillkoret är uttryckligt men beroende av kundens tidigare betalningshistorik. |

## Testfall

Belopp anges i ören. Priser enligt kravet: Snabbkassen 40 000, Vegokassen 54 900 och Familjekassen 69 900. För rabattfall där procentsatsen inte framgår av kraven anges förväntat resultat som **OSÄKER**. Inga testfall nedan har körts.

| ID | Risk | Indata och gränsvärden | Förväntat resultat enligt krav |
|---|---|---|---|
| T1 | R1 | Snabbkasse, antal 1 | Delsumma 40 000 öre. |
| T2 | R1 | Vegokasse, antal 2 | Delsumma 109 800 öre. |
| T3 | R1 | Familjekasse, antal 3 | Delsumma 209 700 öre. |
| T4 | R1 | Antal 0 och 4 (utanför API-gränserna 1–3) | Beställningen avvisas med `OGILTIGT_ANTAL` enligt US-1 och API-kontraktet. |
| T5 | R2, R3 | Vegokasse × 1 med en giltig rabattkod vars procentsats ger en rabatt med bråkdel av öre | Rabatt ska räknas på delsumman före frakt och avrundas till närmaste öre. Exakt rabattbelopp är **OSÄKER** tills procentsats och mittpunktsregel är fastställda. |
| T6 | R2 | En beställning med en giltig rabattkod | Rabatt dras från delsumman före frakt. Exakt rabattbelopp är **OSÄKER** eftersom kodens procentsats saknas i kraven. |
| T7 | R6 | Beställning med två rabattkoder | Högst en rabattkod får användas. Hur API:t ska avvisa flera koder är **OSÄKER**; frågan finns nedan. |
| T8 | R4 | Summa efter rabatt 79 999 öre | Frakt 5 900 öre. |
| T9 | R4 | Summa efter rabatt 80 000 öre | Frakt 0 öre. |
| T10 | R4 | Summa efter rabatt 80 001 öre | Frakt 0 öre. |
| T11 | R8 | `VALKOMMEN20`, kund utan tidigare betald beställning | Koden får inte avvisas på grund av tidigare betald beställning. Rabattens exakta belopp är **OSÄKER**. |
| T12 | R8 | `VALKOMMEN20`, kund med tidigare betald beställning | Beställningen avvisas med `RABATTKOD_BARA_FORSTA`. |
| T13 | R7 | `HOST10`, använd 31 december 2026 | Koden är giltig till och med dagen. Rabattens exakta belopp är **OSÄKER**. |
| T14 | R7 | `HOST10`, använd 1 januari 2027 | Beställningen avvisas med `RABATTKOD_UTGANGEN`. |
| T15 | R7 | `SOMMAR15`, använd 31 augusti 2026 | Koden är giltig till och med dagen. Rabattens exakta belopp är **OSÄKER**. |
| T16 | R7 | `SOMMAR15`, använd 1 september 2026 | Beställningen avvisas med `RABATTKOD_UTGANGEN`. |
| T17 | R5 | Betald beställning utan rabatt; kontrollera kvittot | Kvittot innehåller delsumma, rabatt, frakt, att betala och moms. Rabatt ska vara 0 öre. Övriga belopp följer pris, antal och fraktregeln. Exakt momsbelopp är **OSÄKER**. |
| T18 | R5 | Betald beställning med rabatt och frakt; kontrollera kvittot | Kvittot innehåller delsumma, rabatt, frakt, att betala och moms; rabatt tillämpas före frakt. Exakta belopp för rabatt och moms är **OSÄKER** enligt kvarstående specifikationsfrågor. |

Befintliga tester och kod skulle enligt uppgiften användas endast som kontext; sökningen efter relevanta fall gav inte tillförlitligt avgränsade träffar, så de har inte påverkat förväntade resultat.

## Frågor till verksamheten

1. Vilken procentsats gäller för varje rabattkod, inklusive `VALKOMMEN20`, `HOST10` och `SOMMAR15`?
2. Hur ska momsbeloppet beräknas på kvittot när priserna redan är inklusive 12 % moms? Beräknas momsen på beloppet att betala inklusive frakt, och avrundas den separat?
3. Vilken avrundningsregel ska användas när rabattbeloppet ligger tä exakt halvvägs mellan två ören?
4. Hur ska API:t hantera en beställning med flera rabattkoder, eftersom schemat bara har ett fält `rabattkod` och ingen felkod för flera koder?
5. Vid vilken tid och i vilken tidszon upphör en rabattkod på sin sista giltiga dag?
6. Ska en tidigare betald beställning även om den senare avbokats göra att `VALKOMMEN20` inte längre gäller?