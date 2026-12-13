## Risker

| ID | Risk | Konsekvens | Testinriktning |
|---|---|---|---|
| R1 | Fel pris eller koppling mellan kassans id, namn och pris | Kunden debiteras fel belopp | Kontrollera priset för varje kassetyp och delsumma för antal 1–3. |
| R2 | Fel beräkningsordning för rabatt och frakt | Fel frakt eller totalsumma nära gränsen för fri frakt | Verifiera att rabatt dras från delsumman innan fraktgränsen kontrolleras. |
| R3 | Fel gränshantering för fri frakt | Frakt tas ut eller uteblir felaktigt vid 800 kr | Testa summor efter rabatt precis under, exakt vid och precis över 800 kr. |
| R4 | Rabattkod godtas trots att den är okänd, utgången eller inte tillåten för kunden | Felaktig rabatt och debitering | Kontrollera felkoderna i API-svaret och att inga felaktiga belopp/order skapas. |
| R5 | Datumgränser för rabattkoder tolkas fel | En kod avvisas sista giltighetsdagen eller godtas efter den | Testa sista giltighetsdagen och dagen efter för `HOST10` och `SOMMAR15`. |
| R6 | Rabattavrundning blir fel vid resultat med öresdel | Kvitto och debitering skiljer sig med ören | Välj beräkningar där procentuell rabatt inte ger ett helt antal ören och kontrollera avrundning till närmaste öre. |
| R7 | Momsandelen beräknas på fel belopp eller med fel avrundning | Kvittot visar fel moms | Kontrollera moms på beloppet att betala, inklusive frakt och efter rabatt. |
| R8 | Kvittofält eller API-belopp saknas eller är inkonsekventa | Kunden kan inte se vad som debiteras | Jämför `delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre` och `momsOre` i ordern. |
| R9 | Flera rabattkoder kan användas samtidigt | Rabatten blir större än avsett | API-schemat har endast ett fält `rabattkod`; verifiera att kontraktet och hanteringen inte tillåter sammanslagning av koder. |

## Testfall

| ID | Prioritet | Förutsättning och indata | Förväntat resultat |
|---|---|---|---|
| T1 | Hög | Beställ en `snabb` | Kassans pris och delsumma är 40 000 öre. |
| T2 | Hög | Beställ en `vego` | Kassans pris och delsumma är 54 900 öre. |
| T3 | Hög | Beställ en `familj` | Kassans pris och delsumma är 69 900 öre. |
| T4 | Hög | Beställ 1, 2 respektive 3 av varje kassetyp | Delsumman är kassans pris multiplicerat med antalet, i hela ören. |
| T5 | Hög | Beställ två snabbkassar utan rabatt | Delsumma 80 000 öre, rabatt 0, frakt 0 och att betala 80 000 öre. |
| T6 | Hög | Beställ en snabbkasse utan rabatt | Delsumma 40 000 öre, rabatt 0, frakt 5 900 och att betala 45 900 öre. |
| T7 | Hög | Konfigurera en order så att summan efter rabatt blir 79 999 öre | Frakt 5 900 öre. |
| T8 | Hög | Konfigurera en order så att summan efter rabatt blir exakt 80 000 öre | Frakt 0 öre. |
| T9 | Medel | Konfigurera en order så att summan efter rabatt blir 80 001 öre | Frakt 0 öre. |
| T10 | Hög | Första ordern: en vegokasse med `VALKOMMEN20` | Rabatt 10 980 öre; rabatt dras från delsumman före frakt. Kontrollera även att frakten baseras på summan efter rabatt. |
| T11 | Hög | Kunden har en tidigare betald order och använder `VALKOMMEN20` | API svarar med `RABATTKOD_BARA_FORSTA`; ingen ny betald order skapas. |
| T12 | Hög | Använd `HOST10` den 31 december 2026 respektive 1 januari 2027 | Godtas på sista giltighetsdagen; efter utgång svarar API med `RABATTKOD_UTGANGEN`. |
| T13 | Hög | Använd `SOMMAR15` den 31 augusti 2026 respektive 1 september 2026 | Godtas på sista giltighetsdagen; efter utgång svarar API med `RABATTKOD_UTGANGEN`. |
| T14 | Medel | Använd en okänd rabattkod | API svarar med `OKAND_RABATTKOD`. |
| T15 | Medel | Använd rabattkod med blandade gemener/versaler och omgivande blanksteg | Bekräfta om normalisering är avsedd; om det stöds ska rätt kod och procentsats användas. |
| T16 | Hög | Välj en rabatt där rabattbeloppet hamnar mitt mellan hela ören | Rabatt avrundas till närmaste öre enligt kravet; kontrollera följdberäkningarna. |
| T17 | Hög | Skapa betald order med rabatt och frakt | Order-/kvittosvaret innehåller samtliga fem belopp; `attBetalaOre` motsvarar delsumma minus rabatt plus frakt. |
| T18 | Hög | Kontrollera moms på en order med frakt och på en order med fri frakt | `momsOre` är momsandelen av beloppet att betala, inklusive eventuell frakt, avrundad till närmaste öre. |
| T19 | Medel | Skicka två rabattkoder via ett extra eller upprepat fält i API-anropet | API accepterar högst en rabattkod enligt kontraktet; fastställ uttryckligen hur extra fält ska hanteras. |
| T20 | Medel | Skapa order med godkänd rabatt och verifiera betalningsanropets belopp | Betaltjänsten debiteras exakt `attBetalaOre` som returneras i ordern. |

## Frågor till verksamheten

- Ska en rabattkod vara giltig hela den angivna sista dagen oavsett tid och tidszon? Kravet anger sista giltiga dag, medan API-exemplet inte anger tidszon.
- Ska rabattkodens versaler/gemener och omgivande blanksteg normaliseras, eller måste kunden ange koden exakt?
- Hur ska API:t hantera ett anrop som innehåller flera `rabattkod`-fält, trots att kontraktet endast definierar en kod?
- Är momsandelen av totalbeloppet inklusive frakt enligt avsikten, eller ska moms redovisas separat för varor och frakt?