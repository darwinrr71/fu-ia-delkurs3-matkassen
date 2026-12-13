## Risker

| Risk | Varför det spelar roll | Testtäckning |
|---|---|---|
| Fel pris per kassetyp eller fel enhet | Priserna anges i kronor i kraven men API:t använder hela ören. | Kontrollera listade priserna: snabb 40000, vego 54900 och familj 69900 öre. |
| Fel rabattunderlag eller ordning | Rabatten ska beräknas på delsumman och dras av före frakt. | Kontrollera rabattbelopp, belopp efter rabatt och frakt separat. |
| Gränsfall vid fri frakt | Frakten är 0 kr från och med 800 kr efter rabatt; annars 59 kr. | Prova precis under, exakt vid och precis över 80000 öre efter rabatt. |
| Fel giltighetsgräns för rabattkod | Koderna gäller till och med angiven sista dag. | Testa sista giltiga dagen och dagen efter för båda datumbundna koderna. |
| Fel hantering av första beställning | `VALKOMMEN20` får inte användas efter en tidigare betald beställning. | Prova med kund utan tidigare betald beställning och med kund som har en. |
| Öresavrundning eller momsberäkning | Kravet säger avrundning till närmaste öre, men anger inte uttryckligen momsformeln eller avrundningsmetodens detaljer. | Välj rabattfall som ger bråkdelar av ett öre; jämför kvittots moms enligt fastställd beräkningsregel. |
| Saknad eller felaktig kvittosammanställning | Kvittot ska innehålla fem belopp, och API-schemat har motsvarande fält på beställningen. | Kontrollera fälten i svaret för en betald beställning. |

## Testfall

Belopp nedan anges i öre. Tidsberoende fall förutsätter att testklockan kan styras; affärskraven anger rabattkodernas sista giltighetsdag.

| ID | Förutsättning och indata | Förväntat resultat |
|---|---|---|
| T1 | Hämta `GET /kassar`. | Tre kassor med rätt id, namn, portionsantal och priser: snabb 40000, vego 54900, familj 69900. |
| T2 | Beställ en snabbkasse utan rabattkod. | Delsumma 40000, rabatt 0, frakt 5900, att betala 45900. Svaret innehåller momsbelopp. |
| T3 | Beställ en vegokasse utan rabattkod. | Delsumma 54900, rabatt 0, frakt 5900, att betala 60800. Svaret innehåller momsbelopp. |
| T4 | Beställ en familjekasse utan rabattkod. | Delsumma 69900, rabatt 0, frakt 5900, att betala 75800. Svaret innehåller momsbelopp. |
| T5 | Beställ två snabbkassar utan rabattkod. | Delsumma 80000, rabatt 0, frakt 0, att betala 80000. |
| T6 | Beställ tre snabbkassar utan rabattkod. | Delsumma 120000, rabatt 0, frakt 0, att betala 120000. |
| T7 | Använd en giltig rabattkod med känd procentsats på en beställning. | Rabatt beräknas på delsumma; frakt läggs till efter rabatten. Kontrollera alla beloppsfält. |
| T8 | Beställ med minst 80000 öre kvar efter rabatt. | Frakt 0 öre. |
| T9 | Beställ med mindre än 80000 öre kvar efter rabatt. | Frakt 5900 öre. |
| T10 | Använd `VALKOMMEN20` som kundens första beställning. | Giltig kod ger 20 % rabatt på delsumma, före frakt. |
| T11 | Använd `VALKOMMEN20` när kunden har en tidigare betald beställning. | Avvisas med `RABATTKOD_BARA_FORSTA`. |
| T12 | Använd `HOST10` den 31 december 2026. | Koden godtas och ger 10 % rabatt på delsumma. |
| T13 | Använd `HOST10` den 1 januari 2027. | Avvisas med `RABATTKOD_UTGANGEN`. |
| T14 | Använd `SOMMAR15` den 31 augusti 2026. | Koden godtas och ger 15 % rabatt på delsumma. |
| T15 | Använd `SOMMAR15` den 1 september 2026. | Avvisas med `RABATTKOD_UTGANGEN`. |
| T16 | Skapa betald beställning och hämta kvittot/beställningen. | Innehåller delsumma, rabatt, frakt, att betala och momsbelopp (`delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre`, `momsOre`). Beloppen är hela ören och summeringen stämmer. |
| T17 | Använd en rabatt som ger ett icke-helt öresbelopp före avrundning. | Rabatt avrundas till närmaste öre; total och moms följer den överenskomna avrundningsregeln. |
| T18 | Skicka fler än en rabattkod, om API:t tillåter det i någon indataform. | Avvisas eller begränsas till högst en kod enligt kravet; API-schemat definierar dock bara ett enda fält `rabattkod`. |

**Kontext från befintlig kod och tester:** Jag kunde inte läsa dem eftersom `rg` inte är tillgängligt i miljön. Kraven och OpenAPI-kontraktet ovan har styrt förväntade resultat.

## Frågor till verksamheten

- Vilka rabattkoder och procentsatser ska finnas utöver de tre som namnges i kraven, särskilt en kod för det generella kriteriet om giltig rabatt?
- Vilken momsberäkning gäller: ska moms räknas som 12/112 av beloppet inklusive moms, och avrundas först den slutliga momsandelen?
- Vilken avrundningsregel ska användas vid exakt en halv öre?
- Hur ska systemet hantera försök att ange mer än en rabattkod, när API:t bara har ett `rabattkod`-fält?