## Risker

Skala: sannolikhet (S) och konsekvens (K) 1–3, där 3 är hög. Riskerna utgår från US-2 och API-kontraktet; kod och tester har bara använts som kontext.

| ID | Område | Risk: vad kan gå fel, för vem och hur märks det? | S | K | Motivering |
|---|---|---|---:|---:|---|
| R1 | Teknik | En eller flera kassars delsumma räknas fel. Kunden debiteras ett annat belopp än priset gånger antalet. | 2 | 3 | Priset påverkar alla beställningar och fel märks direkt på betalning och kvitto. |
| R2 | Teknik | Rabatt räknas på fel belopp eller efter frakten. Kunden får fel rabatt eller frakt. | 2 | 3 | Beräkningen har en uttrycklig ordning och påverkar totalsumman. |
| R3 | Teknik | Gränsen för fri frakt hanteras fel, särskilt vid exakt 800 kr efter rabatt. | 2 | 2 | En gränsjämförelse kan ge återkommande fel på fraktavgiften. |
| R4 | Teknik | Procentrabatt som ger delar av ett öre avrundas fel. | 2 | 2 | Kravet anger avrundning till närmaste öre, men avrundningsfall är lätta att förbise. |
| R5 | Teknik | Kvittot saknar eller visar fel delsumma, rabatt, frakt, att betala eller momsandel. | 2 | 3 | API-schemat kräver beloppsfälten och US-2 anger att de ska finnas på kvittot. |
| R6 | Data | En felaktig prisuppgift för någon av de tre kassarna används. | 1 | 3 | Priserna är fasta i kravet; ett fel påverkar alla beställningar av den kassen. |
| R7 | Data | Fel rabattkod, procentsats, sista giltighetsdag eller begränsning till första beställningen används. | 2 | 3 | Koderna påverkuvar belopp och vissa ska avvisas med specifika felkoder. |
| R8 | Säkerhet | En kund kan tillämpa mer än en rabattkod på samma beställning. | 1 | 2 | Kravet tillåter högst en kod. API-schemat har ett enda fält, men flera koder i en begäran saknar definierat beteende. |
| R9 | Användning | Kunden ser inte kostnadsuppdelningen före betalning eller får ett otydligt kvitto efter betalning. | 2 | 3 | US-2 handlar om kostnadsinsyn; API beskriver beloppsfälten i beställningssvaret. |
| R10 | Data | Momsandelen i kvittot beräknas på fel grundbelopp eller avrundas fel. | 2 | 2 | Priserna sägs inkludera 12 % moms, men beräknings- och avrundningsregler för moms är inte uttryckligen specificerade. |

### Indata och gränsvärden

| Indata | Gränser att täcka |
|---|---|
| Kassetyp | `snabb` (400 kr), `vego` (549 kr), `familj` (699 kr); även okänd kassetyps felutfall enligt API. |
| Antal | 1–3 enligt API-schemat; testa ändpunkterna 1 och 3 samt ogiltiga värden utanför intervallet. |
| Rabattkod | Ingen kod; `VALKOMMEN20` (20 %), `HOST10` (10 %) och `SOMMAR15` (15 %); första respektive senare betald beställning för `VALKOMMEN20`. |
| Giltighetsdag | `HOST10`: 31 december 2026 och dagen efter; `SOMMAR15`: 31 augusti 2026 och dagen efter. Tidszon och exakt tid på sista giltighetsdagen är OSÄKER. |
| Summa efter rabatt inför frakt | 79 999 öre, 80 000 öre och 80 001 öre. |
| Rabattbelopp | Ett fall med helt antal ören och ett fall med del av öre för att kontrollera avrundning. Exakt regel för halva ören är OSÄKER. |
| Kvitto | Alla beloppsfält: delsumma, rabatt, frakt, att betala och momsandel. Belopp uttrycks i hela ören. |

## Testfall

Förväntade belopp nedan är härledda från priserna i US-2 och API-kontraktets örenheter, utan beräkning från implementationen. Kvittofall avser en betald beställning via `POST /bestallningar`, om inget annat anges.

| ID | Risk | Indata och scenario | Förväntat resultat |
|---|---|---|---|
| T1 | R1, R6 | En `snabb`-kasse, antal 1, ingen rabatt. | Delsumma 40 000 öre. |
| T2 | R1, R6 | En `vego`-kasse, antal 1, ingen rabatt. | Delsumma 54 900 öre. |
| T3 | R1, R6 | En `familj`-kasse, antal 1, ingen rabatt. | Delsumma 69 900 öre. |
| T4 | R1 | Varje kassetyp med antal 3. | Delsumma är respektive kasspris gånger 3: snabb 120 000, vego 164 700, familj 209 700 öre. |
| T5 | R1 | Antal 0 och antal 4. | Begäran avvisas med `OGILTIGT_ANTAL` enligt US-1 och API-kontraktet. |
| T6 | R2 | Två snabbkassar med `VALKOMMEN20`, på kundens första beställning. | Delsumma 80 000 öre; rabatt 16 000 öre; frakt 59 kr eftersom frakt beräknas efter rabatt och 64 000 öre understiger fri-frakt-gränsen; att betala 69 900 öre. |
| T7 | R2 | En vegokasse med `VALKOMMEN20`, första beställning. | Delsumma 54 900 öre; rabatt 10 980 öre; frakt 5 900 öre; att betala 49 820 öre. |
| T8 | R3 | Summa efter rabatt 79 999 öre. | Frakt 5 900 öre. |
| T9 | R3 | Summa efter rabatt exakt 80 000 öre. | Frakt 0 öre. |
| T10 | R3 | Summa efter rabatt 80 001 öre. | Frakt 0 öre. |
| T11 | R7 | `VALKOMMEN20` på en kund med en tidigare betald beställning. | Avvisas med `RABATTKOD_BARA_FORSTA`. |
| T12 | R7 | `HOST10` 31 december 2026. | Koden är giltig till och med den dagen; begäran ska inte avvisas som utgången. |
| T13 | R7 | `HOST10` efter 31 december 2026. | Avvisas med `RABATTKOD_UTGANGEN`. |
| T14 | R7 | `SOMMAR15` 31 augusti 2026. | Koden är giltig till och med den dagen; begäran ska inte avvisas som utgången. |
| T15 | R7 | `SOMMAR15` efter 31 augusti 2026. | Avvisas med `RABATTKOD_UTGANGEN`. |
| T16 | R7 | Okänd rabattkod. | API-kontraktet anger `OKAND_RABATTKOD`. |
| T17 | R4 | Rabattberäkning där procentsatsen ger ett exakt halvt öre, och ett fall som ger en annan del av ett öre. | Resultatet avrundas till närmaste hela öre enligt US-2. Exakt hantering av halvt öre är OSÄKER. |
| T18 | R5, R9 | Betald beställning utan rabatt vars totalsumma understiger fri-frakt-gränsen. | Kvittot innehåller delsumma, rabatt, frakt, att betala och momsandel; samtliga belopp i hela ören. |
| T19 | R5, R10 | Betald beställning med rabatt och frakt, med totalsumma som inte blir jämnt delbar vid momsberäkning. | Kvittot innehåller alla fem beloppsfält; momsandelen av beloppet att betala följer 12 % moms och öresavrundning. Exakt momsavrundning är OSÄKER. |
| T20 | R8 | Försök ange mer än en rabattkod för en beställning. | Kravet säger högst en kod, men API-kontraktet har ett enda `rabattkod`-fält och anger inte felbeteende för flera koder. Resultat OSÄKER. |

Befintlig kontext: pris- och integrationsspecifika tester täcker redan vissa pris-/antalexempel, fraktgränsen, rabatt före frakt, rabattkodernas giltighet och första-beställningsregel samt kvittobelopp. Detta är inte en bedömning av att kraven är fullt täckta; planen ovan omfattar även kravbaserade gränser och öppna frågor.

## Frågor till verksamheten

- Vilken tidszon och vilken exakt sluttid gäller för rabattkodernas sista giltighetsdag?
- Hur ska avrundning hanteras när resultatet ligger exakt mitt emellan två ören?
- Ska momsandelen räknas som 12/112 av hela beloppet att betala, inklusive frakt, och avrundas separat till närmaste öre?
- Hur ska systemet bete sig om en klient försöker skicka flera rabattkoder trots att API-fältet bara kan innehålla en?
- Ska kostnadsuppdelningen visas före betalning i ett separat prisförhandsvisningsanrop? API-kontraktet beskriver beloppen i beställningssvaret, vilket enligt US-1 följer betalningen.