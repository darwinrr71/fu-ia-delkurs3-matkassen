## Risker

| ID | Risk | Konsekvens | Testfokus |
|---|---|---|---|
| R1 | Pris eller antal räknas fel för någon av de tre kassarna. | Fel delsumma och debitering. | Kontrollera samtliga kassor med 1, 2 och 3 exemplar. |
| R2 | Rabatt räknas på fel underlag eller efter frakt. | Fel slutbelopp, särskilt nära fri-fraktgränsen. | Jämför delsumma, rabatt och frakt i kvittot; kontrollera att rabatt dras före frakt. |
| R3 | Fraktgränsen på 800 kr hanteras fel. | Kunden betalar fel frakt. | Kontrollera summor precis under, på och över gränsen efter rabatt. |
| R4 | Rabattkodens behörighet eller giltighet hanteras fel. | Otillåten rabatt eller felaktigt avvisad beställning. | Prova första respektive senare betald beställning samt sista giltighetsdag och dagen efter. |
| R5 | Öresavrundning blir fel. | Delsummor, rabatt, moms eller betalning skiljer sig med ett öre. | Välj beräkningar som ger bråkdelar av ett öre och fastställ förväntad avrundningsregel. |
| R6 | Kvittots belopp inte hänger ihop eller API-fälten saknas. | Kunden ser inte vad som debiteras eller momsandelen. | Kontrollera alla obligatoriska beloppsfält i ett lyckat API-svar och att totalsumman stämmer. |
| R7 | Mer än en rabattkod kan användas, eller kodens fall/blanksteg hanteras oavsiktligt. | Fel rabatt tillämpas eller API-beteendet avviker från avsikt. | Testa flera koder och normalisering först efter verksamhetsbeslut; kontraktet beskriver ett enda fält `rabattkod`. |

## Testfall

Belopp anges i ören enligt API-kontraktet. För integrationstester används syntetisk kund, kontrollerad klocka och lyckad simulerad betaltjänst.

| ID | Typ | Förutsättning och indata | Förväntat resultat |
|---|---|---|---|
| T1 | Enhet | Delsumma för Snabbkassen à 40 000 öre med antal 1, 2 och 3. | 40 000, 80 000 respektive 120 000 öre. |
| T2 | Enhet | Delsumma för Vegokassen à 54 900 öre med antal 1, 2 och 3. | 54 900, 109 800 respektive 164 700 öre. |
| T3 | Enhet | Delsumma för Familjekassen à 69 900 öre med antal 1, 2 och 3. | 69 900, 139 800 respektive 209 700 öre. |
| T4 | API/integration | Beställning med okänd kasse. | HTTP 400 och felkoden `OKAND_KASSE`, enligt OpenAPI. |
| T5 | API/integration | Antal 0, 4 respektive 1,5. | Ogiltiga antal avvisas med HTTP 400 och `OGILTIGT_ANTAL`; giltiga heltal 1–3 accepteras vad gäller antal. |
| T6 | Enhet | Beräkna rabatt med en procentsats som ger helt öre, exempelvis 20 % av 54 900 öre. | Rabatt 10 980 öre. |
| T7 | Enhet | Beräkna rabatt där resultatet inte blir hela ören. | Avrundning till närmaste öre; dokumentera särskilt utfallet vid exakt halvt öre efter beslut om tie-break-regel. |
| T8 | Enhet/integration | 2 Snabbkassar utan rabatt: delsumma 80 000 öre. | Frakt 0, att betala 80 000, moms 8 571 öre. API-svaret innehåller `delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre` och `momsOre`. |
| T9 | Enhet | Fraktunderlag 79 999, 80 000 och 80 001 öre. | Frakt 5 900 öre vid 79 999; 0 öre vid 80 000 och 80 001. |
| T10 | Enhet/integration | 2 Snabbkassar med 20 % rabatt. | Delsumma 80 000, rabatt 16 000, frakt 5 900, att betala 69 900 öre. Verifiera att rabatten räknas före frakten. |
| T11 | Integration | En Vegokasse med `VALKOMMEN20` på kundens första beställning. | Rabatt 10 980 öre; att betala 49 820 öre inklusive frakt. |
| T12 | Integration | Kunden har redan en tidigare betald beställning och använder `VALKOMMEN20`. | HTTP 400 och `RABATTKOD_BARA_FORSTA`. |
| T13 | Integration | Använd `HOST10` den 31 december 2026 respektive 1 januari 2027. | Giltig på sista giltighetsdagen; efter utgång HTTP 400 och `RABATTKOD_UTGANGEN`. |
| T14 | Integration | Använd `SOMMAR15` den 31 augusti 2026 respektive 1 september 2026. | Giltig på sista giltighetsdagen; efter utgång HTTP 400 och `RABATTKOD_UTGANGEN`. |
| T15 | API/integration | Okänd rabattkod. | HTTP 400 och `OKAND_RABATTKOD`, enligt OpenAPI. |
| T16 | Enhet/integration | Kontrollera momsandel för totalbelopp som innehåller delsumma, rabatt och frakt, samt för belopp med avrundningsfall. | `momsOre` motsvarar momsandelen i `attBetalaOre`; kontrollera avrundning enligt beslutad regel. |
| T17 | Integration | Genomför en betald beställning och läs svaret/kvittot. | Alla kvittobelopp finns och stämmer aritmetiskt: att betala = delsumma − rabatt + frakt. Status är `BETALD`. |
| T18 | Integration | Skicka två rabattkoder i samma beställningsbegäran, exempelvis som upprepat fält eller oväntad payload-form. | API:t avvisar eller hanterar begäran enligt beslutad policy; OpenAPI anger endast ett `rabattkod`-fält och preciserar inte dubblettbeteende. |

Befintlig kod och tester visar kontext för enhetsberäkningar och API-svar, bland annat pris, frakt, rabatt, moms och rabattkodernas giltighetsdatum. De styr inte förväntat resultat här; kraven och OpenAPI-kontraktet ligger till grund för testfallen.

## Frågor till verksamheten

1. Vilken avrundningsmetod ska användas vid exakt ett halvt öre, exempelvis avrunda uppåt eller till närmaste jämna öre?
2. Hur ska momsandelen definieras och avrundas: 12/112 av hela beloppet att betala, eller på annat sätt?
3. Är `HOST10` och `SOMMAR15` giltiga hela den angivna sista dagen oavsett tidszon, eller ska en särskild svensk tidszon gälla?
4. Hur ska API:t reagera om klienten försöker skicka mer än en rabattkod trots att kontraktet bara har ett `rabattkod`-fält?
5. Ska rabattkoder vara skiftlägesokänsliga och trimmas från inledande/avslutande blanksteg?