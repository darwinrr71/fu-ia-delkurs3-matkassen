# Arbetspass 10 – Diagnos av instabila tester

## Utgångsmätning och begränsning

Tidigare genomförd mätning med `npm run upprepa -- 20 tests/instabila/<fil>.test.ts`:

| Testfil | Körningar | Gröna | Röda | Röda % |
| --- | ---: | ---: | ---: | ---: |
| avisering.test.ts | 20 | 19 | 1 | 5 % |
| betalning.test.ts | 20 | 17 | 3 | 15 % |
| kundregister.test.ts | 20 | 20 | 0 | 0 % |
| Totalt | 60 | 56 | 4 | 6,67 % |

`verktyg/upprepa.ts` startar Vitest med `stdio: 'ignore'`, så de röda upprepningarnas ursprungliga felmeddelanden kan inte återställas. Inga felmeddelanden tillskrivs dessa körningar. Mätningen upprepas inte tässä tehtävässä.

## Hypoteser ennen kokeita

- Avisering: testet väntar 120 ms medan standardinställningen simulerar 60–140 ms.
- Betalning: standardinställningen har 15 % slumpmässig felandel.
- Kundregister: testfallen använder `standardregister`; sök- och antaltesterna kan förutsätta att första testet redan registrerat kunden.

## Avisering

Kodgranskning: `SimuleradAviserare` väntar `minstMs + Math.random() * (mestMs - minstMs)`; standardintervallet är 60–140 ms. Testet väntar 120 ms innan det kontrollerar listan.

Kontrollerat experiment: ändrade endast standardintervallet temporärt till 60–60 ms och körde `npm run test:instabila -- tests/instabila/avisering.test.ts`: 1 test godkänt. Därefter ändrades intervallet temporärt till 140–140 ms och samma synliga kommando kördes: testet föll. Faktiskt fel: `AssertionError: expected [] to have a length of 1 but got +0` vid `tests/instabila/avisering.test.ts:30`, där `aviserare.skickade` kontrolleras efter den fasta väntan. Den fördröjda aviseringen kan alltså ännu inte finnas i listan efter 120 ms när simulatorn väntar 140 ms. Efter omedelbar återställning verifierade SHA-256: original och återställt `src/avisering.ts` har båda `8CC0454AF8F35627A417C16A5062557D73D0CC5C49A12083484CDE658709B40D`.

## Betalning

Kodgranskning: standardinställningarna är `{ felandel: 0.15, svarstidMs: 20 }`. I testet skickas ingen explicit betalningsinställning, så felandelen 15 % används.

Kontrollerat experiment: ändrade endast standardens `felandel` temporärt till 0 och körde `npm run test:instabila -- tests/instabila/betalning.test.ts`: 1 test godkänt. Ändrade därefter endast värdet till 1 och körde samma synliga kommando: testet föll. Felmeddelandet var `Fel: BETALTJANST_SVARAR_INTE`, från `SimuleradBetaltjanst.debitera` (`src/betalning.ts:31`), genom `Bestallningar.lagg` och det aktuella testet. Detta bekräftar att betalningsfelet direkt orsakar det röda resultatet vid 100 % felandel. Efter omedelbar återställning var SHA-256 för original och återställd fil identisk: `32618721BDBDD582F8705F511B80F0E7C31B6BD629EFAD090B681AF48FCDD476`.

## Kundregister

Testnamnen är `en ny kund registreras`, `kunden går att hitta via sin e-postadress` och `registret innehåller en kund`. Alla använder importerade `standardregister`. Det första testet registrerar Anna Svensson (`anna@example.com`); de två följande förutsätter att detta tillstånd redan finns.

Kommandot `npm run test:instabila -- tests/instabila/kundregister.test.ts -t "kunden går att hitta via sin e-postadress"` körde det beroende testet ensamt i en ny Vitest-process. Resultatet var ett underkänt test och två filtrerade. Faktiskt felmeddelande: `AssertionError: expected undefined to be 'Anna Svensson'`, vid `tests/instabila/kundregister.test.ts:17`. Kommandot `npm run test:instabila -- tests/instabila/kundregister.test.ts` körde hela filen i ordinarie ordning och gav tre godkända test. Detta verifierar att söktestet är beroende av registreringstestets tidigare sidoeffekt.

Ett försök att styra ordningen med RandomSequencer gav verktygsfelet `TypeError: Sequencer is not a constructor`; inga testfall kördes i det försöket. Det tidigare shuffle-resultatet var grönt och bekräftade inte ordningsberoendet. Den separata röda körningen och den gröna ordinarie körningen visar dock att testet inte är självständigt.

## Rättningsförslag – ej genomförda

För avisering föreslås att ta bort fast väntan på 120 ms och ersätta den slumpmässiga simulatorn med en lokal, kontrollerad aviserare som registrerar anropet och returnerar ett redan upplöst Promise. Testet ska efter beställningsanropet kontrollera att aviseraren anropades en gång och att texten innehåller Vegokassen. Det verifierade experimentet visar att väntetiden 120 ms kan vara kortare än simulatorns 140 ms.

För betalning föreslås att det lyckade betalningstestet skapar simulatorn med felandel 0 % och svarstid 20 ms. Då fokuserar testet på lyckad betalning utan slumpmässigt leverantörsfel. Ett separat deterministiskt test kan senare täcka felvägen.

För kundregister föreslås att varje test skapar ett nytt Kundregister. Testet för uppslag och testet för antal ska själva registrera sin syntetiska Anna-kund innan de gör assertionen. Då blir alla tre testen oberoende av körordning och av singleton-registrets kvarvarande tillstånd.

Efter studentens manuella rättning kan testerna flyttas tillbaka till ordinarie testsökväg. Kör då varje fil 20 gånger med det befintliga upprepningsverktyget, kontrollera 20 av 20 gröna för respektive fil och kör därefter ordinarie `npm test`. Detta är ett förslag för senare aktivitet, inte genomfört här. Ingen karantän har beslutats.

## Återställning och slutkontroll

Under aviseringsexperimentet användes tillfälligt de fasta intervallen 60–60 ms och 140–140 ms. Med 60 ms gick testet grönt (1 test); med 140 ms gick det rött med `AssertionError: expected [] to have a length of 1 but got +0` vid assertionen efter 120 ms. Ursprungligt standardintervall var 60–140 ms. SHA-256 för original och återställd `src/avisering.ts` var identisk: `8CC0454AF8F35627A417C16A5062557D73D0CC5C49A12083484CDE658709B40D`.

Under betalningsexperimentet användes tillfälligt felandel 0 och sedan 1. Vid 0 % gick testet grönt (1 test). Vid 100 % gick det rött med `Fel: BETALTJANST_SVARAR_INTE`, från `SimuleradBetaltjanst.debitera` på `src/betalning.ts:31`, via `Bestallningar.lagg`. Ursprunglig felandel var 15 %. SHA-256 för original och återställd `src/betalning.ts` var identisk: `32618721BDBDD582F8705F511B80F0E7C31B6BD629EFAD090B681AF48FCDD476`.

Efter återställning kördes `npm test`: 10 av 10 testfiler och 252 av 252 tester godkända, avslutskod 0, körtid 2,00 sekunder. Detta resultat upprepas inte i Aktivitet 5.3.

De 60 ursprungliga upprepningarna uppmätte 19/20 gröna för avisering, 17/20 gröna för betalning och 20/20 gröna för kundregister. Upprepningsverktyget kör Vitest med `stdio: 'ignore'`, varför felmeddelandena för de fyra ursprungligen röda iterationerna saknas. De har inte återskapats eller hittats på. Slutliga diagnoser är verifierade genom de kontrollerade svarstiderna, felandelarna och den isolerade kundregisterkörningen. Begränsningen är att de ursprungliga fyra iterationernas individuella felorsaker inte går att fastställa i efterhand samt att separat randomiserad testordning inte kunde köras på grund av sequencer-CLI-felet. Inga testfiler ändrades och inga permanenta källändringar gjordes.
