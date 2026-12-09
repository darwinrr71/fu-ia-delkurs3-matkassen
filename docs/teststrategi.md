# Teststrategi för Matkassen

Underlag: D3-F1 del 2–4, särskilt Verksamhetens svar och Arbete 1; kursprojektet sida 2–4; krav/user-stories.md; openapi.yaml. Videobilderna för dessa avsnitt har granskats, ljudet är inte fullständigt verifierat. V1–V8 kommer från lärarens material. Riskpoäng är bedömningar, inte mätningar.

Urval: 15 risker och 24 prioriterade testfall/grupper, varav T3-18 är en statisk granskning. En grupp kan innehålla flera gränsvärden; antal är inte antal automatiska testkörningar. Det tidigare underlaget med 20 risker och 62 förslag bevaras i säkerhetskopian. Inga fel rättas och inga tester körs här.

## Verksamhetens åtta punkter

| Punkt | Underlag från D3-F1 | Risker | Urval |
| --- | --- | --- | --- |
| V1 | Svensk tid året runt; schemalagd plocklista måndag 00.00, endast listade order packas. | R1,R14 | T1-06, T1-11, T4-01–02 |
| V2 | 114 55 ska godtas och sparas som 11455. De flesta skriver med mellanslag. | R3 | T3-14 |
| V3 | Enordsnamn, dubbelnamn och flerdelade efternamn förekommer. | R7 | T3-12; OSÄKER |
| V4 | Priserna inkluderar moms; momsandel = belopp × 12 / 112. | R15 | T2-18 |
| V5 | Två snabbkassar är vanligast: 800 kr och fri frakt. | R2 | T2-18, T2-05 |
| V6 | Allergier är känsliga; får inte hamna i loggar, testdata eller meddelande till fel person. | R6 | T3-18 |
| V7 | Extern betaltjänst kan vara långsam eller inte svara; ingen dubbel debitering. | R9,R18 | T1-09, T1-15 |
| V8 | Cirka en tredjedel av veckans beställningar kommer de sista två timmarna på söndagen. | R1,R17 | T1-06; R17 |

## Riskmatris

S = sannolikhet, K = konsekvens, V = S × K (1–3 för S och K).

| Risk-id | Riskbeskrivning | Kategori | S | K | Värde | Motivering | Kravreferens | Källa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | Fel bryttid för beställning eller avbokning | Teknik | 3 | 3 | 9 | Svensk sommar-/vintertid, plocklistan vid midnatt och söndagens topp gör tidsfelet kritiskt. | US-1.3, US-4.1–2; V1, V8 | Agenten; Verksamheten |
| R2 | Fel pris, rabatt eller frakt | Data | 3 | 3 | 9 | Två snabbkassar är vanligast och kostar exakt 800 kr; fel frakt träffar ofta. Konsekvens 3 behålls för samlad betalningsrisk. | US-2.1–5, 7; V5 | Agenten; Verksamheten |
| R3 | Giltigt postnummer avvisas eller ogiltigt godtas | Data | 3 | 3 | 9 | De flesta skriver postnummer med mellanslag. Fel kan hindra eller styra leverans fel. | US-3.1–3; V2 | Agenten; Verksamheten |
| R15 | Fel momsandel på kvittot | Data | 3 | 3 | 9 | Samma beräkning används för varje kvitto. F1 anger 12/112, inte 12 procent av totalen. | US-2.6–7; V4 | Verksamheten; Kravet |
| R6 | Allergiuppgifter används fel eller exponeras | Säkerhet | 2 | 3 | 6 | Fel packning kan skada kunden; V6 förbjuder exponering i loggar, testdata och fel meddelande. | US-3.5; V6 | Agenten; Verksamheten |
| R7 | Fel initial, efternamn eller postnummer på etiketten | Användning | 2 | 3 | 6 | Flera namnformer förekommer; fel etikett kan leda till fel leverans. | US-3.6; V3 | Agenten; Verksamheten |
| R9 | Fel i samband med betalning och orderskapande | Teknik | 2 | 3 | 6 | Extern tjänst kan utebli; order utan betalningssvar eller debitering utan sparad order kan skada kunden. | US-1.4; V7; F1 del 2 | Agenten; Verksamheten |
| R10 | Fel återbetalning, status eller avisering vid avbokning | Data | 2 | 3 | 6 | Dubbel eller utebliven återbetalning och uteblivet besked kan orsaka ekonomisk skada. | US-4.1,3 | Agenten |
| R14 | Betald beställning saknas av misstag i plocklistan | Data | 2 | 3 | 6 | Kunden har betalat; det som saknas på listan packas inte. | OpenAPI GET /plocklista; V1 | Egen observation; Verksamheten |
| R17 | Fel vid söndagens belastningstopp | Teknik | 2 | 3 | 6 | Cirka en tredjedel av veckans order kommer under de sista två timmarna. | US-1.1–4; V8 | Verksamheten |
| R18 | Kunden debiteras två gånger för samma beställning | Data | 2 | 3 | 6 | Långsamt svar kan leda till upprepat betalningsförsök; dubbel debitering förbjuds. | V7 | Verksamheten |
| R4 | Dubblettkonto vid återanvänd e-post | Data | 2 | 2 | 4 | Dubblett är förbjuden, men skiftläge och trimning är inte definierade. | US-3.4; OpenAPI | Agenten |
| R5 | Fel kundregistrering eller kundnummer saknas | Data | 2 | 2 | 4 | Felaktiga uppgifter eller saknat id förhindrar korrekt kundregistrering. | US-3.1–2; OpenAPI | Agenten |
| R11 | Ogiltig beställning godtas (antal eller okänd kund) | Data | 2 | 2 | 4 | Gränserna 1–3 och krav på befintlig kund är explicita. | US-1.2,5 | Agenten |
| R19 | Fel kassenamn i listan | Användning | 1 | 1 | 1 | F1:s exempel: felet syns direkt och kan rättas enkelt. Ingen ny särskild testning prioriteras. | F1 del 2; OpenAPI GET /kassar | Kravet; F1 |

R8 ingår i R5; R12 i R11; R13 i R10; R16 i R6; R20 i R9. Ursprungliga id och motiveringar finns i det sparade underlaget. De högsta riskvärdena behålls vid sammanslagning. V1–V8 förklarar prioriteringarna.

## Prioriterade testfall

Nivå och motivering anges enligt D3-F2. Förutsätt giltiga övriga uppgifter och kontrollerad klocka/externa beroenden. Förväntade resultat kommer från krav, kontrakt och F1, inte koden.

| Testfalls-id | Riskreferens | Riskvärde | Kravreferens | Nivå | Indata | Förväntat resultat | Gränsvärde |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1-06 | R1 | 9 | US-1.1,3; V1,V8 | Enhet + Integration: tidsregel isolerat; API-svar och avisering i orderflödet. | Giltig order till W03: 11/1 2026 23.58.59 respektive 12/1 00.00.01; till W28: 5/7 23.58.59 respektive 6/7 00.00.01 (svensk tid). | Före: HTTP 201, BETALD, meddelande om 13/1 respektive 7/7. Efter: 409 BRYTTID_PASSERAD, ingen order. | Före/efter, vinter/sommar |
| T2-18 | R2,R15 | 9 | US-2.1,5–7; V4,V5 | Enhet + Integration: pris och moms isolerat; komplett kvitto via API. | Två snabbkassar utan rabatt; betald order. | Kvittot: delsumma 80000, rabatt 0, frakt 0, att betala 80000, moms 8571 öre. | Exakt 800 kr |
| T2-01 | R2 | 9 | US-2.1 | Enhet: delsumma och antal. | Snabb × 1; vego × 2; familj × 3. | Delsumma 40000; 109800; 209700 öre respektive. | — |
| T2-05 | R2 | 9 | US-2.5 | Enhet: fraktregelns gränsvärden. | Regelindata efter rabatt 79999 / 80000 / 80001 öre. | Frakt 5900 / 0 / 0 öre respektive. | Under/exakt/över |
| T2-20 | R2 | 9 | US-2.2,5 | Enhet: rabatt före frakt. | Isolerad regel: delsumma 80000 öre, given rabattsats 20 %. | Rabatt 16000, efter rabatt 64000, frakt 5900, att betala 69900 öre. | Under efter rabatt |
| T2-09 | R2 | 9 | US-2.3; F1 del 3; OpenAPI | Integration: tidigare betalda order och API-svar. | VALKOMMEN20, kund med respektive utan tidigare betald order; övriga villkor giltiga. | Med tidigare order: 400 RABATTKOD_BARA_FORSTA. Utan: rabatt ges, order godtas (201); exakt rabattsats OSÄKER. | — |
| T2-10 | R2 | 9 | US-2.4; OpenAPI | Enhet + Integration: datumregel och API-svar. | HOST10 31/12 2026 och 1/1 2027; SOMMAR15 31/8 och 1/9 2026; övriga villkor giltiga. | Sista giltiga dag: koden godtas (201). Dagen efter: 400 RABATTKOD_UTGANGEN. | Sista dag/dagen efter |
| T2-19 | R2 | 9 | F1 del 3; OpenAPI | Integration: felkod och ingen skapad order. | Okänd rabattkod; giltig order i övrigt. | HTTP 400 OKAND_RABATTKOD; ingen order. | — |
| T3-08 | R3 | 9 | US-3.1,3; OpenAPI | Enhet + Integration: områdesregel och API-felkoder. | 09999 / 10000 / 19999 / 20000; övriga uppgifter giltiga. | 400 UTANFOR_LEVERANSOMRADE / godtas / godtas / 400 UTANFOR_LEVERANSOMRADE enligt områdesregeln. | Båda områdesgränserna |
| T3-14 | R3 | 9 | US-3.1–3; V2; OpenAPI | Integration: registrering och sparat postnummer. | Giltig registrering med postnummer 114 55. | HTTP 201; sparat postnummer 11455. | Mellanslag |
| T3-01 | R3,R5 | 9 | US-3.1; OpenAPI | Integration: kundskapande och kund-id. | Anna Svensson, anna@example.com, 11455; ny kund. | HTTP 201; kund skapad med id. | — |
| T4-01 | R1,R10 | 9 | US-4.1; OpenAPI | Integration: status, återbetalning och avisering. | Betald order, avbokning före bryttid. | HTTP 200; AVBOKAD; hela beloppet återbetalas och meddelande skickas. | Före |
| T4-02 | R1 | 9 | US-4.2; OpenAPI | Integration: bryttid och API-felkod. | Betald order, avbokning efter bryttid. | HTTP 409 BRYTTID_PASSERAD; order förblir BETALD. | Efter |
| T2-14 | R2 | 9 | US-2.7 | Enhet: avrundningsregel; exakt halvt öre OSÄKER. | Isolerad regelindata: belopp 10,4 respektive 10,6 öre (inte verkliga beställningar). | 10 respektive 11 öre; exakt halvt öre lämnas OSÄKER. | Nära avrundningsgräns |
| T1-09 | R9 | 6 | US-1.4; V7; OpenAPI | Integration: betaltjänstens fel och utebliven order. | Giltig order; ersatt betaltjänst svarar inte. | HTTP 502 BETALTJANST_SVARAR_INTE; ingen order skapas. | — |
| T1-11 | R14 | 6 | GET /plocklista; V1; US-4.1 | Integration: plocklista via API. | Tre betalda order med olika id i samma vecka; inga andra betalda där. Hämta listan, avboka sedan en före bryttid och hämta igen. | HTTP 200 båda gångerna; först exakt tre id, sedan exakt de två kvarvarande betalda id. | — |
| T1-15 | R18 | 6 | V7 | Integration: betalningsanrop; samma order måste kunna identifieras. | Två betalningsförsök för samma order, kontrollerat ersatt beroende. | Högst en genomförd debitering; API-svar inte fastställt. | Upprepning |
| T3-12 | R7 | 6 | US-3.6; V3 | Enhet: etikettformat. | Anna Svensson, 11455; skriv ut etikett. | A. SVENSSON, 11455. | — |
| T3-18 | R6 | 6 | US-3.5; V6 | Statisk granskning: skydd av allergiuppgifter. | Granska fält och mottagare i packnings-, logg-, testdata- och aviseringsflöden utan allergiuppgifter. | Endast packningsändamål; inga allergiuppgifter i loggar/testdata eller till fel mottagare. Statisk granskning, inte dynamiskt testbevis. | — |
| T4-03 | R10 | 6 | US-4.3 | Integration: ingen dubbel återbetalning. | Avboka redan avbokad order igen. | Ingen ny återbetalning. API-svar vid upprepning OSÄKER. | Upprepning |
| T1-01 | R11 | 4 | US-1.1–2; OpenAPI | Integration: antal, HTTP-status och orderutfall. | Antal 0 / 1 / 2 / 3 / 4; giltig kund, kasse, vecka, tid och betalning. | 0 och 4: 400 OGILTIGT_ANTAL, ingen order. 1–3: 201 BETALD, leveransmeddelande. | 0/1 och 3/4 |
| T3-02 | R5 | 4 | US-3.2; OpenAPI | Integration: valideringsfel och utebliven kund. | Separat: tomt namn respektive e-post anna.example.com; övriga fält giltiga. | HTTP 400 NAMN_SAKNAS respektive OGILTIG_EPOST; ingen kund skapas. | Tomt/ogiltigt |
| T3-09 | R4 | 4 | US-3.4; OpenAPI | Integration: dubblerad e-post och HTTP 409. | Registrera samma exempeladress två gånger. | Andra registreringen HTTP 409 EPOST_FINNS. | Dubblett |
| T1-10 | R11 | 4 | US-1.5; OpenAPI | Integration: okänd kund och HTTP 404. | Okänt kund-id; giltig order i övrigt. | HTTP 404 KUND_SAKNAS; ingen order skapas. | — |

## Det vi inte testar, och varför

| Risk | Värde | Bortval och skäl |
| --- | --- | --- |
| R19 | 1 | Inget nytt riktat test av kassans namn. Synligt fel med låg konsekvens enligt F1. |
| R17 | 6 | Kvantitativt belastningstest skjuts upp. V8 visar betydelsen men lastprofil, kapacitet och svarstidsmål saknas. |
| R9 | 6 | Externa leverantörers interna system testas inte. Matkassens egna felutfall testas; kompensation vid debitering utan order och timeout är OSÄKER. |
| R6,R7 | 6 | Inga verkliga allergiuppgifter i testdata; exakt packnings- och etikettregel för särskilda namnformer saknas. |
| R4 | 4 | Ingen gissad regel för e-postnormalisering. |

Övriga upprepade testförslag ersätts av grupper med gemensamt syfte. Ogiltig vecka och okänt order-id är dokumenterade kontraktsfall som inte väljs för nya riktade tester nu (R1, värde 9; R10, värde 6): huvudflöden och bryttidsgränser prioriteras. Fullständig täckning av varje acceptanskriterium påstås inte. Penetrationstestning och externa system ligger utanför denna strategi utan särskilda krav. Schemaläggningen måndag 00.00 är verksamhetsunderlag; separat körning behöver granskas om den finns i kodbasen. Fraktgränser och avrundning använder logiska regelindata när verkliga beställningar inte kan ge värdet.

## Vad agenten hittade, och vad jag hittade

Agenten tog fram R1–R8 och ytterligare kravbaserade förslag R9–R13. Verksamhetens åtta punkter styrde komplettering och prioritering; F1:s exempel gav ytterligare underlag. Min egen observation R14 är att en betald beställning kan saknas i plocklistan. V1 stärker betydelsen; jag påstår inte att verksamheten eller läraren inte kände till risken. Arbetets faktiska ursprung och granskning framgår av sessionsloggen.

## Frågor till verksamheten

### Antagande för etikett med enordsnamn

**Fråga:** Hur ska etiketten visas för en kund som endast har ett namn?

**Antagande (inte ett ursprungligt verksamhetskrav):** Om kunden exempelvis heter Alex ska etiketten visa `ALEX, 11455`, när postnumret är `11455`. Detta antagande används som förväntat resultat för enordsnamn i det datadrivna kantfallstestet. US-3.6 anger etikettens delar för ett namn med för- och efternamn, men fastställer inte detta format för enordsnamn.

Formatet för etiketter med efternamn som består av flera delar är fortsatt en öppen fråga; V3 anger att namnformen förekommer men fastställer inte hur den ska visas.

### Svar från D3-F1 och återstående delar

| Fråga | Svar och kvarstående oklarhet |
| --- | --- |
| Svensk tid? | Ja, sommar och vinter; plocklista måndag 00.00. V1. Exakt gränsögonblick och tidsupplösning återstår. |
| Postnummer med mellanslag? | Ja, 114 55 sparas som 11455. V2. Officiell nummerlista och övriga format återstår. |
| Vilka namnformer förekommer? | Enordsnamn, dubbelnamn och flerdelade efternamn. V3. Enordsnamn: se det dokumenterade antagandet nedan. Flerdelade efternamn: exakt etikettformat är fortfarande öppet. |
| Momsformel? | Belopp × 12 / 112. V4. Exakt halvt öre är fortfarande OSÄKER. |
| Frakt vid två snabbkassar? | 0 kr vid 800 kr utan rabatt. V5. |
| Hur hanteras allergier? | Endast för rätt packning enligt US-3.5; inte i loggar/testdata/fel meddelande enligt V6. Exakt packningsrepresentation och verifiering återstår. |
| Betaltjänst och dubbel debitering? | Kan vara långsam eller inte svara; aldrig dubbel debitering, V7. Timeout och kompensation vid genomförd debitering utan order återstår. |
| Belastningstopp? | Sista två timmarna före bryttid, cirka en tredjedel av order, V8. Numeriskt kapacitetsmål och svarstid återstår. |

### Övriga frågor och kontraktsbesked

- Vilka exakta rabattsatser gäller för respektive kod? Kodnamn och tidigare testförslag är inte i sig ett uttryckligt verksamhetssvar. Vilket postnummerformat är ogiltigt utöver V2 och områdesregeln?
- Ska e-post trimmas eller jämföras skiftlägesokänsligt?
- Vilka fältlängder och teckenregler gäller? Måste kund-id vara permanent unikt?
- Kan logiska fraktgränser testas isolerat i befintlig kodbas? Exakt testbarhet granskas i F2.
- Hur hanteras fel vid återbetalning/avisering, och vilket API-svar ges vid upprepad avbokning?
- OpenAPI anger 409 för EPOST_FINNS, 400 för ogiltig kund och 404 för okänd kund vid order. Detta är redan besvarat av kontraktet, inte en öppen verksamhetsfråga.

F1:s beslutstabell besvarar att rabatt ges med VALKOMMEN20 vid första beställningen; procentsatsen är fortfarande inte uttryckligen angiven. Nya frågor från agenten: ägarskap/behörighet vid order och avbokning, flera rabattkoder och aviseringsfel. OpenAPI anger redan 400 OGILTIG_VECKA och 404 BESTALLNING_SAKNAS. De behöver inte påhittade svar.

## Användning av testplan-skillen

| User story | Riskförslag | Testförslag |
| --- | --- | --- |
| US-1 | 5 | 13 |
| US-2 | 7 | 17 |
| US-3 | 6 | 13 |
| US-4 | 5 | 9 |
| Totalt | 23 | 52 |

Fyra separata svar redovisades av studenten. De är agentförslag, inte unika risker eller körda tester. De granskades mot V1–V8, krav och API. Ingen ytterligare skillkörning krävs för detta urval.

## Överlevande mutant – medvetet accepterad risk

Mutanten i `src/pris.ts:18` ändrar visningsnamnet Snabbkassen till en tom sträng. Mutanten påverkar kassans visningsnamn men inte prisberäkning, fraktberäkning eller beställningsberäkning.

Enligt riskmatrisen R19 är riskvärdet 1. Felet är synligt och enkelt att rätta. Ett separat automatiserat test prioriteras därför inte i detta arbete. Den kvarvarande risken accepteras medvetet av studenten.

## Underlag i repot

`docs/teststrategi.md`, `.agents/skills/testplan/SKILL.md`, `sessions/02-teststrategi.md`. Tidigare commit `fc1afed`; ny commit efter lokal kontroll. Mall sida 4 uppdateras efter installation.
