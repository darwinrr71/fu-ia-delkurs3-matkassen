# Teststrategi – kompletterat utkast

## Riskmatris

Skala: sannolikhet (S) och konsekvens (K) 1–3; värde = S × K. R1–R8 är Codex identifierade förslag. R9–R13 kommer från granskningen med stöd av ChatGPT. Ingen risk nedan är verksamhetsbekräftad.

| Risk-id | Riskbeskrivning | Kategori | S | K | Värde | Motivering | Kravreferens | Ursprung |
|---|---|---|---:|---:|---:|---|---|---|
| R1 | Fel bryttidsgräns tillåter/stoppar köp eller avbokning vid fel tid. | Teknik | 3 | 3 | 9 | Tidsgränsen styr köp och återbetalning; kravets exakta ögonblick behöver preciseras. | US-1.3, US-4.1–2 | Codex |
| R9 | Beställning skapas trots att betaltjänsten inte svarar. | Teknik | 2 | 3 | 6 | Kunden kan sakna fungerande betalning samtidigt som systemet registrerar order. | US-1.4 | Granskning med stöd av ChatGPT |
| R10 | Återbetalning genomförs flera gånger vid upprepad avbokning. | Data | 2 | 3 | 6 | Dubbel återbetalning orsakar ekonomisk förlust; kravet uttryckligen säger att ingen ny återbetalning görs. | US-4.3 | Granskning med stöd av ChatGPT |
| R13 | Återbetalning eller avisering uteblir vid avbokning. | Teknik | 2 | 3 | 6 | Kunden kan bli debiterad trots avbokning eller sakna besked om ändringen. | US-4.1 | Granskning med stöd av ChatGPT |
| R14 | En betald beställning försvinner av misstag från kökets plocklista. | Data | 2 | 3 | 6 | Kunden har betalat men riskerar att inte få sin matkasse. | OpenAPI, GET /plocklista | Egen observation |
| R2 | Fel pris, rabatt, frakt eller moms debiteras. | Data | 2 | 3 | 6 | Pengafel påverkar varje kvitto och betalning. | US-2.1–7 | Codex |
| R3 | Felaktigt postnummer godtas eller giltigt postnummer avvisas. | Data | 2 | 3 | 6 | Leveransadressens format och område styr om kunden kan få leverans. | US-3.1–3 | Codex |
| R4 | Dubblettkonto skapas vid e-post med annan skiftlägesvariant. | Data | 2 | 2 | 4 | Kravet förbjuder återanvänd e-post; normalisering är inte specificerad. | US-3.4 | Codex |
| R5 | Ogiltigt namn eller e-post registreras trots krav. | Data | 2 | 2 | 4 | Saknade/ogiltiga uppgifter ska avvisas med angivna fel. | US-3.2 | Codex |
| R11 | Ogiltigt antal matkassar godtas. | Data | 2 | 2 | 4 | Gränserna 1–3 är explicita och fel kan leda till felaktig debitering/packning. | US-1.2 | Granskning med stöd av ChatGPT |
| R12 | Beställning skapas för en kund som inte finns. | Data | 1 | 3 | 3 | Kravet kräver avvisning; sådan order saknar giltig kund och leveransmottagare. | US-1.5 | Granskning med stöd av ChatGPT |
| R6 | Allergiinformation tappas eller används fel vid packning. | Säkerhet | 1 | 3 | 3 | Allergier ska bara användas för rätt packning; felaktig hantering kan påverka kunden. | US-3.5 | Codex |
| R7 | Etiketten visar fel personnamn eller postnummer. | Användning | 1 | 3 | 3 | Fel etikett kan leda till fel leverans eller packning. | US-3.6 | Codex |
| R8 | Kundnummer saknas eller återanvänds. | Teknik | 1 | 2 | 2 | Kravet säger att kunden får ett kundnummer men definierar inte format eller unikhetsperiod. | US-3.1 | Codex |

## Testfall

Förväntade resultat härleds från kraven och `openapi.yaml`, aldrig från implementationen. Fraktregeln betyder 0 öre vid **80000 eller mer**; kravets värden 79999/80000/80001 är logiska gränsvärden, även där en kombination inte kan uppnås med publicerade kassar/koder. Testerna kan använda enhetsnivåns regelindata för att täcka sådana värden utan att hitta på en beställning eller rabattkod.

| Testfalls-id | Riskreferens | Kravreferens | Indata | Bestämt förväntat resultat | Gränsvärde |
|---|---|---|---|---|---|
| T1-01 | R11 | US-1.2; OpenAPI | antal 0 | 400, `OGILTIGT_ANTAL`; ingen beställning | Nedanför minimum |
| T1-02 | R11 | US-1.1–2; OpenAPI | antal 1; giltig registrerad kund, giltig kasse, beställningsbar leveransvecka och fungerande betaltjänst | HTTP 201; beställningen skapas med status `BETALD`; kunden får meddelande med leveransdagen | Minimum |
| T1-03 | R11 | US-1.1; OpenAPI | antal 2; giltig registrerad kund, giltig kasse, beställningsbar leveransvecka och fungerande betaltjänst | HTTP 201; beställningen skapas med status `BETALD`; kunden får meddelande med leveransdagen | Inom intervallet |
| T1-04 | R11 | US-1.1–2; OpenAPI | antal 3; giltig registrerad kund, giltig kasse, beställningsbar leveransvecka och fungerande betaltjänst | HTTP 201; beställningen skapas med status `BETALD`; kunden får meddelande med leveransdagen | Maximum |
| T1-05 | R11 | US-1.2; OpenAPI | antal 4 | 400, `OGILTIGT_ANTAL`; ingen beställning | Över maximum |
| T1-06 | R1 | US-1.1, US-1.3 | giltig kund, antal 1, leveransvecka, tid före bryttid | Betald beställning skapas och kunden får meddelande med leveransdag | Före bryttid |
| T1-07 | R1 | US-1.3; OpenAPI | giltig order precis efter söndag 23.59 veckan före leverans | 409, `BRYTTID_PASSERAD` | Efter gräns |
| T1-08 | R1 | US-1.3 | giltig order exakt söndag 23.59 | **OSÄKER:** uttrycket ”har passerat” avgör inte om exakt ögonblick ingår; fråga verksamheten | Exakt bryttid |
| T1-09 | R9 | US-1.4; OpenAPI | giltig beställning, betaltjänst svarar inte | 502, `BETALTJANST_SVARAR_INTE`; ingen order skapas | Externt fel |
| T1-10 | R12 | US-1.5; OpenAPI | beställning med okänt kund-id | 404, `KUND_SAKNAS`; ingen order skapas | Saknad kund |
| T1-11 | R14 | OpenAPI, GET /plocklista | Tre betalda beställningar med olika beställnings-id för samma leveransvecka. Inga andra betalda beställningar finns för veckan. | HTTP 200. Plocklistan innehåller exakt tre beställningar med samma tre beställnings-id. | Ej tillämpligt |
| T2-01 | R2 | US-2.1 | snabbkasse 40000 öre × 1 | Delsumma 40000 öre | Pris |
| T2-02 | R2 | US-2.1 | vegokasse 54900 öre × 1 | Delsumma 54900 öre | Pris |
| T2-03 | R2 | US-2.1 | familjekasse 69900 öre × 1 | Delsumma 69900 öre | Pris |
| T2-04 | R2 | US-2.2, US-2.5 | Vegokasse × 2; kunden har ingen tidigare betald beställning; giltig rabattkod `VALKOMMEN20` | Delsumma 109800 öre; rabatt 21960 öre; frakt 0 öre; att betala 87840 öre. Rabatt dras från delsumman före frakt. | Efter rabatt 87840 |
| T2-05 | R2 | US-2.5 | belopp efter rabatt 79999 öre | Frakt 5900 öre | Strax under fri-fraktgräns |
| T2-06 | R2 | US-2.5 | belopp efter rabatt 80000 öre | Frakt 0 öre | Exakt fri-fraktgräns |
| T2-07 | R2 | US-2.5 | belopp efter rabatt 80001 öre | Frakt 0 öre | Strax över fri-fraktgräns |
| T2-08 | R2 | US-2.6 | belopp att betala 80000 öre | Momsdel 8571 öre (12 %, avrundat till närmaste öre) | Momsberäkning |
| T2-09 | R2 | US-2.3 | VALKOMMEN20 och en tidigare betald beställning | 400, `RABATTKOD_BARA_FORSTA` | Första order redan använd |
| T2-10 | R2 | US-2.4 | HOST10 använd 2026-12-31 | Koden gäller den dagen | Sista giltiga dag |
| T2-11 | R2 | US-2.4 | HOST10 använd 2027-01-01 | 400, `RABATTKOD_UTGANGEN` | Dagen efter |
| T2-12 | R2 | US-2.4 | SOMMAR15 använd 2026-08-31 | Koden gäller den dagen | Sista giltiga dag |
| T2-13 | R2 | US-2.4 | SOMMAR15 använd 2026-09-01 | 400, `RABATTKOD_UTGANGEN` | Dagen efter |
| T2-14 | R2 | US-2.7 | Isolerat testförslag för avrundningsregeln: regelindata som ger rabatt på 0,5 öre; inte en verklig beställning | Avrundning till närmaste öre enligt kravet; **OSÄKER** vilken mittpunktsregel som avses | Halvt öre |
| T3-01 | R3,R5,R8 | US-3.1; OpenAPI POST /kunder | Namn `Anna Svensson`, `anna@example.com`, postnummer `11455` | 201, skapad kund med id | Prefix 11 |
| T3-02 | R5 | US-3.2; OpenAPI | Tomt namn, i övrigt giltigt | 400, `NAMN_SAKNAS` | Tomt namn |
| T3-03 | R5 | US-3.2; OpenAPI | E-post `anna.example.com` | 400, `OGILTIG_EPOST` | Ogiltig e-post |
| T3-04 | R3 | US-3.2; OpenAPI | Postnummer `1145` | 400, `OGILTIGT_POSTNUMMER` | Fel längd |
| T3-05 | R3 | US-3.2; OpenAPI | Postnummer `1145A` | 400, `OGILTIGT_POSTNUMMER` | Icke-siffra |
| T3-06 | R3 | US-3.3 | Postnummer `09999` | 400, `UTANFOR_LEVERANSOMRADE` | Prefix under 10 |
| T3-07 | R3 | US-3.3 | Postnummer `20000` | 400, `UTANFOR_LEVERANSOMRADE` | Prefix över 19 |
| T3-08 | R3 | US-3.1, US-3.3 | Postnummer `10000` och `19999` | Båda godtas av områdesregeln om övriga uppgifter är giltiga | Prefix 10 och 19 |
| T3-09 | R4 | US-3.4; OpenAPI | Registrera `anna@example.com`, registrera samma adress igen | Andra anropet 409, `EPOST_FINNS` | Exakt dubblett |
| T3-10 | R4 | US-3.4 | Först `anna@example.com`, sedan `ANNA@example.com` | **OSÄKER:** krav anger samma adress men inte skiftlägesnormalisering | E-postvariant |
| T3-11 | R6 | US-3.5; OpenAPI | Allergilista `['jordnöt']`, följ kundinformationen genom packningen | Allergin ska användas bara för att packa rätt kasse; exakt packningsutfall/representation **OSÄKER** | Valfritt fält |
| T3-12 | R7 | US-3.6 | `Anna Svensson`, `11455` | Etikett `A. SVENSSON, 11455` | Exempel |
| T3-13 | R7 | US-3.6 | Flera efternamnsdelar eller enordsnamn | **OSÄKER:** regel för vilket efternamn/initial saknas | Namnformat |
| T4-01 | R1,R13 | US-4.1; OpenAPI | Betald order, avbokning före bryttid | HTTP 200, status `AVBOKAD`, belopp återbetalas och kunden får meddelande | Före bryttid |
| T4-02 | R1 | US-4.2; OpenAPI | Betald order, avbokning efter bryttid | 409, `BRYTTID_PASSERAD` | Efter bryttid |
| T4-03 | R10 | US-4.3; OpenAPI | Avboka samma redan avbokade order igen | Ingen ny återbetalning | Upprepad avbokning |

### Gränsvärden och uppnåelighet

- Antal: 0/1/3/4 testar valideringsgränser; 2 testar ett giltigt mellanvärde.
- Bryttid: före/efter anges i US-1 och US-4; exakt söndag 23.59 har oklar inklusivitet. US-4 säger ”fram till bryttiden”, vilket talar för att gränsögonblicket kan ingå men specificerar inte tidszon/upplösning.
- Fri frakt: 79999/80000/80001 är regelns gränsvärden. De är inte alla nödvändigtvis uppnåeliga som total efter rabatt med publicerade kassar och rabattkoder. De ska inte översättas till påhittade produkter/koder.
- Rabattens mittpunktsavrundning: kravet säger närmaste öre men anger inte hantering av exakt halvt öre.
- Postnummer: formatgräns fem siffror; områdesprefix 10 till 19 inklusive. Kravet säger inte uttryckligen om resten av de tre siffrorna valideras mot en officiell postnummerlista.

## Avgränsningar

- Testförslagen täcker de fyra dokumenterade user stories och API-utfall som kontraktet beskriver. Funktioner/krav som inte finns i dessa stories, såsom kontoändring, historik, lagerhantering, faktisk leveransspårning och administratörsflöden, ingår inte.
- Belastnings- och tillgänglighetstestning föreslås inte eftersom kapacitetsmål saknas.
- Penetrationstestning och säkerhetscertifiering föreslås inte i denna kravbaserade strategi eftersom hotmodell och säkerhetskrav saknas; relevanta datahanteringsfrågor lämnas till verksamheten.
- Persistens, återstart och återhämtning föreslås inte utan krav på lagring/livscykel.
- Externa betaltjänst- och aviseringsintegrationer testas endast genom kravets lyckade/felande utfall; leverantörernas interna funktion testas inte.
- Inga automatiska tester skapas här.

## Agenten och verksamheten

- **Codex identifierade:** R1–R8.
- **Granskning med stöd av ChatGPT:** R9–R13.
- **Användarens egen observation:** R14, en betald beställning kan saknas i kökets plocklista. Riskbedömningen och T1-11 formulerades med stöd av ChatGPT och godkändes av användaren.
- **Verksamhetsbekräftade risker:** inga hittills.

## Frågor till verksamheten

1. Är exakt söndag 23.59 inom beställnings-/avbokningsfönstret? Vilken tidszon och tidsupplösning gäller?
2. Ska e-post trimmas och jämföras skiftlägesokänsligt vid dubblettkontroll? Kravet avgör inte detta.
3. Vilka namnformat stöds (bindestreck, flera efternamn, enordsnamn), och vilken del räknas som efternamn på etiketten?
4. Hur ska allergier styra packningen? Vilken minsta representation krävs för att visa att allergin endast används för packning?
5. Finns fältlängder/teckenregler för namn, e-post och allergier? Valideras postnummer utöver fem siffror och prefix 10–19?
6. Vilken avrundningsregel ska användas vid exakt halvt öre?
7. För fraktgränsens artificiella regelindata: godkänns isolerade enhetstester av fraktregeln när beloppen inte kan bildas av nuvarande kassar/koder?
8. Vid återbetalningsfel eller aviseringsfel under avbokning: ska orderstatus ändras, återförsök ske eller felet rapporteras? Kraven anger önskat lyckat utfall men inte felhanteringen.
9. Bekräfta att `EPOST_FINNS` ska ge HTTP 409 enligt OpenAPI; felaktiga kunduppgifter ger 400 och saknad kund vid order ger 404 enligt kontraktet.
10. US-4.3 säger att upprepad avbokning inte gör ny återbetalning, men anger inte API-status/svarsform vid andra anropet. Vad ska klienten få?

## Granskning av befintliga testförslag

- HTTP-status/felkoder i testfallen följer OpenAPI: kundskapande 201; kundvalidering 400; dubblett 409; saknad kund 404; ogiltig order 400; passerad bryttid 409; betaltjänstfel 502. OpenAPI saknar uttryckligt beteende för återbetalnings-/aviseringsfel och upprepad avboknings status.
- Postnummerfallen `10000` och `19999` följer intervalltexten om prefix 10–19. Om övriga siffror måste finnas i en officiell nummerserie är OSÄKER.
- Allergier ska enligt US-3.5 endast användas för rätt packning; strategin kräver därför inte att allergier syns på etikett eller kundkvitto.
- Namnformatet för etiketten är bestämt endast enligt exemplet och beskrivningen (förnamnsinitial, efternamn versaler, postnummer); namn med flera delar är OSÄKER.
- Dubblett av exakt e-post har explicit utfall. Trimning/skiftlägesnormalisering saknar krav och är OSÄKER.
- R14:s observation och testförväntan är knutna till OpenAPI:s GET /plocklista. Testfallet förutsätter inte manuell radering.
