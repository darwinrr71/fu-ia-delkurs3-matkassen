# Incidentrapport – W46-beställningar saknades i kökets plockunderlag

## Sammanfattning

Måndag 9 november 2026 rapporterade kundtjänst att sju kunder hade betalat för W46-beställningar och fått bekräftelse, men att köket inte hittade beställningarna i sitt plockunderlag. Incidenten omfattade sju kunder, sju beställningar, 13 matkassar och sammanlagt 7916 kr. Larmet uppgav att köket packat 44 kassar enligt plocklistan. Det faktiska innehållet i den lista som köket mottog har inte verifierats i de tillgängliga underlagen.

Historisk kod accepterade beställningar efter att listan hade skickats. Den historiska regressionstestkörningen gav HTTP 201 där testets oberoende förväntan var HTTP 409. Aktuell kod klarade samma fyra testfall enligt rapporterade resultat. Rättningen finns sedan Arbete 2 i commit `d43841e` och är bevarad i aktuell commit `eb695cd`.

## Verksamhetskonsekvens

De berörda kunderna var k-2118, k-2764, k-2033, k-2907, k-2450, k-2281 och k-2615. Orderna var b-7458, b-7460, b-7462, b-7463, b-7464, b-7466 och b-7467. Den sammanlagda betalningen var 791600 öre, det vill säga 7916 kr, för 13 matkassar.

Kundernas betalningar, orderregistreringar och bekräftelser stöds av incidentloggarna. Uppgiften om 44 packade kassar kommer från larmet. Loggarna i de citerade sessionsunderlagen visar inte plocklistans fullständiga orderinnehåll eller exakt vilken version köket använde.

## Tidslinje

Loggtiderna är UTC. Den 8–9 november gällde svensk normaltid, CET (UTC+1). För enskilda kundflöden är tiderna sammanfattade till relevanta händelser.

| UTC                                   | Svensk tid                   | Tjänst och händelse                                                                                                | Korrelations-id och referens                                                                                                                                         |
| ------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-08 22:41:04.900–22:41:07.000  | 23:41:04.900–23:41:07.000    | Ordertjänsten stoppades på 2.14.0 och startades på 2.14.1.                                                         | `drift`, `order.jsonl:96–97`                                                                                                                                         |
| 2026-11-08 23:00:00.120               | 2026-11-09 00:00:00.120      | Plocklistejobb startade för W46.                                                                                   | `jobb-plocklista-2026-W46`, `order.jsonl:121`                                                                                                                        |
| 2026-11-08 23:00:00.480               | 2026-11-09 00:00:00.480      | W46-plocklista skapades; loggen anger 44 beställningar och sista order b-7457.                                     | Samma jobb-id, `order.jsonl:122`                                                                                                                                     |
| 2026-11-08 23:00:00.900               | 2026-11-09 00:00:00.900      | Plocklistan skickades till köket.                                                                                  | Samma jobb-id, `order.jsonl:123`                                                                                                                                     |
| 2026-11-08 23:03:41–23:03:45          | 2026-11-09 00:03:41–00:03:45 | k-2118 fick W46-order b-7458; betalningen slutfördes efter ett återhämtat timeoutförsök och bekräftelse skickades. | `req-52240d`; `api.jsonl:138–139`, `order.jsonl:125–126`, `betalning.jsonl:140–143`, `avisering.jsonl:74`                                                            |
| 2026-11-08 23:11:09–23:11:11          | 2026-11-09 00:11:09–00:11:11 | k-2764 fick W46-order b-7460; 45900 öre debiterades och bekräftelse skickades.                                     | `req-f83605`; `api.jsonl:146–147`, `order.jsonl:131–132`, `betalning.jsonl:150–151`, `avisering.jsonl:78`                                                            |
| 2026-11-08 23:19:52–23:57:49          | 2026-11-09 00:19:52–00:57:49 | De övriga fem W46-orderna skapades, betalades och bekräftades.                                                     | `req-fc962e`, `req-429882`, `req-9c8d0b`, `req-1e4146`, `req-303a45`; `api.jsonl:153–178`, `order.jsonl:136–155`, `betalning.jsonl:155–174`, `avisering.jsonl:82–95` |
| 2026-11-09 00:00:00Z                  | 2026-11-09 01:00 svensk tid  | Historisk W46-bryttid enligt orderloggarna. De sju orderkontrollerna loggades `fore_bryttid`.                      | Exempel och fullständig radlista nedan                                                                                                                               |
| 2026-11-09 00:04:17.007–00:04:17.008Z | 01:04:17.007–01:04:17.008    | En senare W46-begäran kontrollerades efter bryttid och fick HTTP 409 `BRYTTID_PASSERAD`.                           | `req-38f553`; `order.jsonl:157`, `api.jsonl:180–181`                                                                                                                 |

Orderkontrollerna för de sju drabbade finns i `order.jsonl:125,131,136,140,144,150,154`; motsvarande skapade order finns på `:126,132,137,141,145,151,155`. Alla tider för de sju anropen ligger efter plocklistans utskick kl. 00.00 svensk tid och före den historiska bryttiden kl. 01.00.

## Hypoteser och bedömning

### 1. Historisk bryttidsgräns släppte igenom order efter plocklistans utskick

**Stöd:** Plocklistan skickades kl. 00.00 svensk tid. De sju orderna skapades mellan 00.03 och 00.57 svensk tid och loggades `fore_bryttid` med bryttid `2026-11-09T00:00:00Z`, vilket motsvarar kl. 01.00 svensk tid. Den historiska regressionstestkörningen rapporterade HTTP 201 i tre fall där testet förväntade HTTP 409.

**Begränsning:** Den fullständiga listfilen och kökets mottagna innehåll har inte verifierats. Hypotesen förklarar tidsmässigt varför order kan ha saknats i listan som skickades, men verifierar inte kökets faktiska arbetsunderlag.

### 2. Listans innehåll eller överföring tappade order

**Stöd:** Larmet säger att köket inte hittade orderna. En lista skapades före de sju orderna.

**Emot/begränsning:** Loggarna säger att listan skickades, men innehåller inte dess fullständiga order-id eller kvittens på exakt innehåll. Ingen separat överföringsförlust är belagd. Detta kan ha samverkat med tidsgränsfelet men är inte verifierat.

### 3. Bankproblem eller betalnings-/orderosynk

**Stöd:** Det förekom bank-gateway-timeouter, bland annat ett första timeoutförsök för `req-52240d`.

**Emot:** För samtliga sju visar loggarna slutförd debitering, skapad order och skickad bekräftelse. De timeoutade betalningsförsök som avbröts gällde andra kunder. Banken förklarar därför inte de sju genomförda W46-orderna.

**Falskt spår:** SMTP-varningen gäller `req-b29110`, kund k-2395 (`avisering.jsonl:80`); efterföljande bekräftelse finns på rad 81. Det är inte en av de drabbade kunderna.

## Teknisk grundorsak och regressionstest

Studenten verifierade källkoden direkt mot GitHub med hjälp av ChatGPT: historisk commit `e9ab737` använde måndag 00.00 UTC; rättningen finns i `d43841e` och är bevarad i `eb695cd`. I svensk vintertid motsvarar historiska måndag 00.00 UTC måndag 01.00 CET. Den plocklista som skapades kl. 00.00 svensk tid hann därmed skickas innan den historiska bryttiden.

Samma integrationstest, `tests/integration/incident-bryttid.test.ts`, kördes enligt studentens rapport mot historisk och aktuell kod:

| Kodunderlag         | Rapporterat resultat                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Historisk `e9ab737` | 1 godkänt och 3 underkända. Kontrollfallet söndag 23:58:59 godkändes. Måndag 00:00:00, 00:00:01 och incidenttiden gav HTTP 201 där testet förväntade 409. |
| Aktuell `eb695cd`   | 4 av 4 tester godkända.                                                                                                                                   |

De tre historiska fallen underkändes med `AssertionError: expected 201 to be 409`. Efterföljande assertioner för debitering och plocklista nåddes därför inte i dessa fall; deras utfall ska inte beskrivas som historiskt verifierade av den körningen.

Testnivån är integration eftersom kontrollen omfattar API-svar, betalningsberoende, orderregistrering och plocklista. Testet använder syntetisk kund, styrd klocka och betalningsstub. Ingen ny produktionskod behövde ändras; rättningen gjordes i Arbete 2.

## Fem varför

1. **Varför uppstod verksamhetssymptomet?** Listan skickades kl. 00.00 svensk tid och de sju orderna skapades därefter. Tidsordningen är belagd; exakt köksinnehåll är inte verifierat.
2. **Varför godtogs orderna efter utskicket?** Historiska loggar visar `fore_bryttid` fram till bryttid kl. 01.00 svensk tid. Regressionen mot historisk kod reproducerade acceptans efter testets förväntade gräns.
3. **Varför låg gränsen där?** Enligt studentens GitHub-jämförelse använde `e9ab737` måndag 00.00 UTC. Detta är den tekniska grundorsaken som stöds av kodjämförelsen och historiska testresultat.
4. **Varför fångades inte avvikelsen tidigare?** Kravet säger ”söndag 23.59” utan full precision om tidszon och sekundgräns. Befintliga tester täcker vinter-/sommartid och före/efter-fall, men inte den konkreta incidenttidpunkten. Underlaget visar inte vilka kontroller som kördes inför den historiska versionen.
5. **Vilka processfaktorer kan ha bidragit?** Kravet kan ha behövt översättas tydligare till lokal tidszon och explicita gränsfall. Detta är en processhypotes; kravdiskussioner och fullständig historik över tidigare kontroller finns inte här. Analysen skuldbelägger inte individer.

## Lindra, bota och förebygga

| Område    | Status                                                                           | Åtgärd eller resultat                                                                                                                                  |
| --------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lindra    | Föreslagen, inte dokumenterad som genomförd                                      | Kontakta de sju kunderna; stäm av 13 kassar och 7916 kr; erbjud verksamhetsgodkänd återbetalning/kompensation eller kompletterad leverans där möjligt. |
| Lindra    | Föreslagen, inte dokumenterad som genomförd                                      | Stäm av betalda W46-order mot kökets mottagna lista och packningsunderlag.                                                                             |
| Bota      | Genomförd enligt tidigare resultat och verifierad med rapporterade testkörningar | Rättningen från `d43841e` finns kvar i `eb695cd`; historiskt test rött i tre gränsfall och aktuellt test grönt 4/4.                                    |
| Förebygga | Föreslagen                                                                       | Förtydliga gränstidens tidszon och exakta gränsögonblick; behåll vinter-/sommartids- och före/vid/efter-testning.                                      |
| Förebygga | Föreslagen                                                                       | Övervaka avvisade sena beställningar och stäm av betalda order mot plocklistans order och kassasummor vid utskick.                                     |
| Förebygga | Föreslagen                                                                       | Separat verifiera avbokningens tidsgräns och datumstyrda rabattkoders tidszon/sista giltiga ögonblick.                                                 |

Avgränsad kodläsning i `src/bestallningar.ts` visar att beställning och avbokning båda använder bryttidskontrollen; incidentregressionen verifierade beställning, inte avbokning. `src/rabattkoder.ts` jämför sista giltiga datum vid `23:59:59.999Z`. Detta identifierar möjliga tidsrisken, inte ett verifierat fel i avbokning eller rabattkoder.

## Riskmatris

Riskvärden är S×K-bedömningar, inte mätningar. Uppdateringen i `docs/teststrategi.md` behåller före-åtgärdsvärdena.

| Risk                                             |  Före åtgärd |                                                   Kvarstående bedömning | Motivering                                                                                                                                                       |
| ------------------------------------------------ | -----------: | ----------------------------------------------------------------------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1 – Fel bryttid vid beställning eller avbokning | 9 (S=3, K=3) | 6 samlat (S=2, K=3); specifik rättad beställningsbrytpunkt 3 (S=1, K=3) | Historiskt fel reproducerades och aktuell kod klarade regressionen. Avbokning och kravets exakta gräns är inte separat verifierade; därför kvarstår samlad risk. |
| R14 – Betald beställning saknas i plocklistan    | 6 (S=2, K=3) |                                                            6 (S=2, K=3) | Rättad bryttid minskar sen acceptans, men fullständigt köksunderlag och automatisk avstämning har inte verifierats.                                              |

## Underagenten och mänsklig granskning

Underagenten `felsokare` följde i huvudsak fyrastegsmetoden: tidslinje, avvikelser, hypoteser och verifiering. Agentdefinitionen anpassades från `.claude/agents/felsokare.md` till `.codex/agents/felsokare.toml` med `name`, `description` och `developer_instructions`. Begränsningarna är instruktioner, inte separat tekniskt skrivskydd. Befintlig behörighetsprofil och skyddsregler behölls. När Codex nekades skrivåtkomst skapade studenten agentfilen manuellt utan att ändra behörigheter.

Agentens analys behövde mänsklig granskning. Den rapporterade först totalsumman som 79 160 kr i stället för 7916 kr, missade plocklistans skapande och utskick `order.jsonl:121–123`, och angav felaktiga radreferenser för några kontroller och SMTP-varningen. Studenten korrigerade beloppet, loggraderna och tidslinjens saknade händelser. Agenten rapporterade korrekt antal på sju kunder, sju order och 13 kassar. Detta visar varför aritmetik, källhänvisningar och fullständighet behöver kontrolleras manuellt.

`sessions/14-verifiering-felsokare.md` innehåller överlappande hypotes- och tidslinjeuppgifter samt kompletterande direkta loggradskontroller. Den innehåller kompletterande evidens men ingen separat reproduktion av grundorsaken. Filen har behållits.

## Begränsningar och lärdomar

- Kravets uttryck ”söndag 23.59” har oklar sekundprecision.
- Kökets fullständiga mottagna plocklista har inte verifierats i tillgängliga underlag.
- Historiska testassertioner för debitering och plocklista nåddes inte i de tre röda fallen.
- Historisk och aktuell testresultatrapport samt GitHub-kodjämförelse tillskrivs studenten; de ska inte blandas ihop med underagentens ursprungliga rapport.
- Ingen slutcommit för Arbete 5 har fastställts eller verifierats.

Lärdomar: använd oberoende förväntade resultat, testa verkliga incidenttidpunkter, skilj lokaltid från UTC och verifiera rapporterade siffror och loggreferenser. Förebyggande kontroll bör också stämma av det som betalats mot det som köket fått.
