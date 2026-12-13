## Risker

| Risk | Varför den spelar roll | Testtäckning |
|---|---|---|
| Fel pris eller enhetsförväxling | Priserna anges i kronor i kraven men i hela ören i API:t. | Kontrollera att `/kassar` returnerar snabb 40000, vego 54900 och familj 69900 öre. |
| Fel rabattunderlag eller rabattordning | Rabatten ska dras från delsumman och räknas före frakt. | Kontrollera rabattbelopp, belopp efter rabatt och frakt separat. |
| Fel gräns för fri frakt | Frakten är 0 kr från och med 800 kr efter rabatt; annars 59 kr. | Kontrollera belopp precis under, exakt på och över gränsen efter rabatt. |
| Fel avrundning | Procentsatser kan ge belopp som inte blir hela ören. | Välj en kombination där rabatt ger ett halvt öre och verifiera avrundning till närmaste öre. |
| Fel validering av rabattkod | Okänd, utgången eller endast-första-köpet-kod har olika felkoder. | Kontrollera avvisning och felkod för varje relevant situation. |
| Oklart datum för giltighetsgränser | `HOST10` gäller till och med 2026-12-31 och `SOMMAR15` till och med 2026-08-31. | Testa sista giltiga dagen och dagen efter, med kontrollerad klocka. |
| Fel momsbelopp på kvitto | Priserna inkluderar 12 % moms, och kvittot ska ange momsandelen av beloppet att betala. | Kontrollera moms på totalbeloppet, inklusive frakt och efter rabatt. |

## Testfall

| ID | Förutsättning och indata | Förväntat resultat |
|---|---|---|
| T1 | Hämta `GET /kassar`. | Tre kassor med rätt id, namn, portionsantal och pris i ören: snabb 40000, vego 54900, familj 69900. |
| T2 | Skapa beställning med en snabbkasse utan rabatt. | Delsumma 40000, rabatt 0, frakt 5900, att betala 45900 öre. |
| T3 | Skapa beställning med två vegokassar utan rabatt. | Delsumma 109800, rabatt 0, frakt 0, att betala 109800 öre. |
| T4 | Skapa beställning med en familjekasse utan rabatt. | Delsumma 69900, rabatt 0, frakt 5900, att betala 75800 öre. |
| T5 | Skapa beställning med en familjekasse och `VALKOMMEN20`; kunden har inte tidigare betalda beställningar. | Rabatt 13980, frakt 0 eftersom summan efter rabatt är 55920, att betala 55920 öre. |
| T6 | Skapa beställning med en familjekasse och en giltig kod med 15 % rabatt. | Rabatt 10485, summan efter rabatt 59415, frakt 5900, att betala 65315 öre. |
| T7 | Skapa beställning med två familjekassar och 15 % rabatt. | Delsumma 139800, rabatt 20970, summan efter rabatt 118830, frakt 0, att betala 118830 öre. |
| T8 | Beställningens summa efter rabatt är 79999 öre. | Frakt 5900 öre. |
| T9 | Beställningens summa efter rabatt är exakt 80000 öre. | Frakt 0 öre. |
| T10 | Beställningens summa efter rabatt är 80001 öre. | Frakt 0 öre. |
| T11 | Använd en rabattkod som inte finns. | Beställningen avvisas med `OKAND_RABATTKOD` enligt OpenAPI. |
| T12 | Använd `VALKOMMEN20` efter att kunden redan har en tidigare betald beställning. | Beställningen avvisas med `RABATTKOD_BARA_FORSTA`. |
| T13 | Använd `HOST10` den 31 december 2026 och därefter den 1 januari 2027. | Koden godtas sista giltiga dagen och avvisas efter den med `RABATTKOD_UTGANGEN`. |
| T14 | Använd `SOMMAR15` den 31 augusti 2026 och därefter den 1 september 2026. | Koden godtas sista giltiga dagen och avvisas efter den med `RABATTKOD_UTGANGEN`. |
| T15 | Skapa en beställning vars rabattprocent ger ett halvt öre. | Rabattbelopp avrundas till närmaste öre; delsumma, frakt och att betala räknas konsekvent i hela ören. |
| T16 | Hämta en betald beställning via `GET /bestallningar/{id}`. | Kvittot/beställningssvaret innehåller delsumma, rabatt, frakt, att betala och momsbelopp (`momsOre`), samtliga i ören. Kontrollera även att obligatoriska beställningsfält enligt API-kontraktet finns. |

### Frågor till verksamheten

- Vilka rabattkoder finns, och vilken procentsats gäller för respektive kod? Kraven anger procentsatser i beräkningsregeln men listar bara giltighetsdatum för `HOST10` och `SOMMAR15`.
- Hur ska momsandelen beräknas och avrundas när totalbeloppet inkluderar rabatt och frakt?
- Ska en rabattkod med utgångsdatum vara giltig hela den dagen oavsett tidszon?