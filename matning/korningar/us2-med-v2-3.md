## Risker

Sannolikhet och konsekvens bedöms på en skala från 1 (låg) till 3 (hög). Krav och API-kontrakt styr förväntat resultat; befintlig kod och tester har endast använts som kontext.

| ID | Område | Risk och påverkan | S | K | Motivering |
|---|---|---|---:|---:|---|
| R1 | Teknik | Fel pris eller antal ger fel delsumma och kunden debiteras fel. | 2 | 3 | Tre kassapriser och antal 1–3 ska kombineras korrekt; betalningsbeloppet påverkas direkt. |
| R2 | Data | Rabatt beräknas på fel underlag eller med fel procentsats. | 3 | 3 | Kravet säger rabatt på delsumma före frakt, men anger inte procentsatser för koderna. |
| R3 | Data | Rabattkod godtas trots att den gått ut, eller avvisas för tidigt. | 2 | 3 | `HOST10` och `SOMMAR15` har slutdatum, men tidszon och om bedömningen sker per kalenderdag framgår inte uttryckligen. |
| R4 | Teknik | Fraktgränsen tillämpas före rabatt, eller felaktigt vid exakt 800 kr efter rabatt. | 2 | 3 | Frakt blir gratis vid summa efter rabatt på minst 800 kr; en gränsmiss påverkar kundens totalsumma. |
| R5 | Teknik | Öresavrundning ger fel rabatt eller belopp att betala. | 2 | 2 | Kravet säger närmaste öre, men anger inte hur halva öret hanteras. |
| R6 | Data | Momsbeloppet i kvittot beräknas på fel belopp eller med fel avrundning. | 2 | 3 | Priserna inkluderar 12 % moms, men momsberäkningens underlag och avrundningsregel specificeras inte. |
| R7 | Säkerhet | En kund använder `VALKOMMEN20` trots att kunden redan har en betald beställning. | 2 | 3 | Begränsningen ska kontrolleras mot tidigare betalda beställningar; felaktig kontroll ger otillåten rabatt. |
| R8 | Användning | Kunden ser inte en fullständig kostnadsuppdelning före betalning eller på kvittot. | 2 | 3 | Kravet listar delsumma, rabatt, frakt, att betala och moms som kvittouppgifter, men API-kontraktet specificerar bara beställningsobjektets beloppsfält. |
| R9 | Användning | Kunden försöker kombinera flera rabattkoder eller får otydligt fel. | 1 | 2 | Högst en rabattkod tillåts, men beteendet vid flera koder beskrivs inte i API-kontraktet. |

## Testfall

Belopp i testdata anges i ören. Testerna förutsätter nödvändiga testförutsättningar, såsom registrerad kund, leveransvecka som går att beställa till och fungerande betaltjänst. Förväntade numeriska värden är härledda från kravtexten, inte från implementationen.

| ID | Risk | Indata och gränsvärden | Förväntat resultat |
|---|---|---|---|
| T1 | R1 | Snabbkassen, antal 1. | Delsumma `40000` öre. |
| T2 | R1 | Vegokassen, antal 1. | Delsumma `54900` öre. |
| T3 | R1 | Familjekassen, antal 1. | Delsumma `69900` öre. |
| T4 | R1 | Varje kassetyp med antal 2 respektive 3. | Delsumma är respektive kassapris multiplicerat med antal. Kontrollera antalets nedre och övre giltiga gräns: 1 och 3. |
| T5 | R1 | Antal 0 och antal 4. | Avvisas med `OGILTIGT_ANTAL` enligt US-1; beställning skapas inte. API-kontraktet anger samma felkod för ogiltigt antal. |
| T6 | R2 | Giltig rabattkod på en beställning utan fraktfrihet; välj underlag där rabatten blir ett helt antal ören. | Rabatt dras från delsumman innan frakt läggs till. `rabattOre` och `attBetalaOre` ska spegla den ordningen. Procentsats måste vara känd för att ange exakta belopp. **OSÄKER** |
| T7 | R2, R7 | `VALKOMMEN20`, kund utan tidigare betald beställning. | Koden godtas endast, om den i övrigt är giltig; beräknad rabatt baseras på delsumma. Procentsatsen framgår inte. **OSÄKER** |
| T8 | R7 | `VALKOMMEN20`, kund med tidigare betald beställning. | Avvisas med `RABATTKOD_BARA_FORSTA`; ingen betald beställning skapas. |
| T9 | R3 | `HOST10` den 31 december 2026 respektive 1 januari 2027. | Gäller till och med 31 december 2026; efter sista giltiga dag avvisas med `RABATTKOD_UTGANGEN`. |
| T10 | R3 | `SOMMAR15` den 31 augusti 2026 respektive 1 september 2026. | Gäller till och med 31 augusti 2026; efter sista giltiga dag avvisas med `RABATTKOD_UTGANGEN`. |
| T11 | R4 | Summa efter rabatt exakt `80000` öre. | Frakt `0` öre. |
| T12 | R4 | Summa efter rabatt `79999` öre. | Frakt `5900` öre. |
| T13 | R4 | Summa före rabatt minst `80000` öre, men summa efter rabatt under `80000` öre. | Frakt `5900` öre; gränsen bedöms efter rabatt. |
| T14 | R5 | Rabattresultat med bråkdel av öre under respektive över en halv öre. | Rabatt avrundas till närmaste öre. Vid exakt halv öre är avrundningsutfallet **OSÄKERT**. |
| T15 | R6, R8 | Betald beställning; hämta/visa kvitto. | Kvittot innehåller delsumma, rabatt, frakt, att betala och momsandel av beloppet att betala. Kontrollera att beloppen anges i ören enligt API-kontraktet. Exakt momsbelopp är **OSÄKERT** eftersom beräknings- och avrundningsunderlag saknas. |
| T16 | R2, R9 | Försök ange två rabattkoder på samma beställning. | Högst en rabattkod kan användas. Hur flera koder ska avvisas eller representeras är **OSÄKERT**; API-schemat har endast ett fält `rabattkod`. |
| T17 | R2 | Okänd rabattkod. | API-kontraktet anger `OKAND_RABATTKOD` vid ogiltig beställning. |
| T18 | R3 | Rabattkod efter utgångsdatum. | API-kontraktet anger HTTP 400 och `RABATTKOD_UTGANGEN`. |
| T19 | R8 | Betald beställning med rabatt och frakt; kontrollera retur från `POST /bestallningar` och `GET /bestallningar/{id}`. | Beställningsobjektet innehåller `delsummaOre`, `rabattOre`, `fraktOre`, `attBetalaOre` och `momsOre`, samt status `BETALD`. |

## Frågor till verksamheten

1. Vilken procentsats gäller för varje rabattkod, inklusive `VALKOMMEN20`, `HOST10` och `SOMMAR15`? Finns fler giltiga koder?
2. Hur ska exakt halva ören avrundas, till exempel när en procentsats ger ett resultat som slutar på 0,5 öre?
3. Hur beräknas momsandelen i kvittot: på beloppet att betala inklusive eventuell frakt, och avrundas den separat till närmaste öre?
4. Vilken tidszon och tidpunkt används för kontroll av rabattkodernas sista giltiga dag?
5. Hur ska klienten/API:t hantera ett försök att ange fler än en rabattkod, och vilken felkod eller validering ska användas?