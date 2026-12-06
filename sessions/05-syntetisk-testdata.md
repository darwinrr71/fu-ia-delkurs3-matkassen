# Arbetspass 05 – Syntetisk testdata

## D3-F3 – Datadriven testning och etikettfel

Första datadrivna körningen med 200 syntetiska kunder och seed 42 gav 219/219 godkända tester. Före rättningen gav enhetstestkörningen 220 godkända och 2 underkända av 222. Kantfallet var ”ett enda namn”: kundrad 24, Fredrik (11178), och kundrad 132, Tobias (16922). Förväntade etiketter enligt det dokumenterade antagandet var `FREDRIK, 11178` respektive `TOBIAS, 16922`. `etikett` kastade `TypeError: Cannot read properties of undefined (reading 'toUpperCase')` på `src/kunder.ts:82`, eftersom efternamnsled saknas för enordsnamn.

US-3.6 beskriver etikett med initial, efternamn och postnummer för vanliga namn med för- och efternamn. V3 anger att enordsnamn förekommer, men fastställer inte etikettformatet. Därför dokumenterades antagandet att Alex med postnummer 11455 ska få `ALEX, 11455`; detta är ett antagande, inte ett ursprungligt verksamhetskrav. Rättningen i `src/kunder.ts` låter enordsnamn ge versaliserat namn följt av postnummer och bevarar formatet för övriga namn. Frågan om flerdelade efternamn är fortsatt öppen.

Efter rättningen verifierades 222/222 enhetstester, `npm test` 252/252 och E2E 3/3. Lint och typecheck godkändes. Den automatiska npm test-hooken godkändes.

## D3-F3 – Falskt positivt i PreToolUse

PreToolUse sökte tidigare efter testvägar i hela patchinnehållet för att avgöra om en testfil ändrades. Därför blockerades dokumentationsändringar som endast nämnde testfiler. Rättningen använder patchens deklarerade filmtål för patchskyddet och behåller den ursprungliga skalmutationskontrollen mot kommandotexten. Ändringsskydd, borttagningsskydd, inaktiveringsskydd och tilläggsregeln för nya testfiler är oförändrade.

Verifieringsstatus: den faktiska dokumentationspatchen till denna logg gick igenom PreToolUse utan blockering. Tidigare syntetiska simuleringar stoppades av PreToolUse innan indata nådde hookprocessen och räknas inte som verifiering. Patchformatets rename/flyttbeteende och samtliga testskyddsfall är därför inte fullständigt verifierade. Lint och typecheck behöver verifieras efter den sista hookändringen.

Datum: 2026-12-06.

## Underlag och beslut

- Kraven i `krav/user-stories.md` anger leveransområde 10–19, unika kunders e-postadresser, allergiuppgifter samt 1–3 matkassar per beställning.
- `.gitignore` innehåller `testdata/*.json`; den genererade filen `testdata/data.json` omfattas därmed av befintligt undantag.
- Befintligt `@faker-js/faker` med svenska `fakerSV` används. Inga paket, befintliga programfiler eller tester ändrades.
- Var tolfte kund markeras som kantfall. För små datamängder fylls kantfall på tills andelen är minst 5 procent.
- De två egna kantfallen har inte lagts till: de inväntar studentens godkännande.

## Skapade filer

- `verktyg/testdata.ts` – seedad generator med syntetiska kunder och två indexrefererade beställningar per kund.
- `verktyg/gen-testdata.ts` – CLI med standardvärden 200 kunder och seed 42, JSON-utdata och sammanfattningsrapport.
- `.agents/skills/gen-testdata/SKILL.md` – Codex-skill med genererings-, rapporterings- och dataskyddsinstruktioner.
- `testdata/data.json` – genererad utdata; ignoreras av Git.

## Funktionell verifiering

Kommandot `npx tsx verktyg/gen-testdata.ts --antal 200 --seed 42` kördes två gånger i följd. Båda körningarna rapporterade 200 kunder, 400 beställningar, 16 kantfall (8,0 %), 38 kunder med allergier och kassefördelningen snabb 196, vego 130, familj 74. Hela JSON-filen var byte-identisk mellan de två körningarna.

För seed 42 var antal-fördelningen 1 kasse: 195 beställningar, 2 kassar: 172, 3 kassar: 33.

Därefter kördes kommandot med seed 7. Det rapporterade 200 kunder, 400 beställningar, 16 kantfall (8,0 %), 37 kunder med allergier och kassefördelningen snabb 219, vego 103, familj 78. Antal-fördelningen var 1 kasse: 200, 2 kassar: 163, 3 kassar: 37. Samtliga beställningar pekade på ett existerande kundindex. Alla sju kantfallstyper förekom. JSON-filen skiljde sig från seed 42.

`npm run typecheck` och `npm run lint` godkändes. Den första generatorprovkörningen misslyckades på grund av en variabelnamnskrock i viktad fördelning; implementationen rättades innan de dokumenterade verifieringskörningarna.

## Tidigare förslag

Förslagen om exakt 1 respektive 3 kassar avslogs som egna kantfall eftersom de är gränsvärden enligt US-1. De implementerades inte.

## D3-F3 – Komplettering och verifiering av skill

Kontroller mot de sju befintliga typerna visade att efternamn med flera delar och e-post med plustecken inte redan ingick. De två godkända fallen lades till i `verktyg/testdata.ts` med källkommentarer:

- Efternamn med flera delar – ursprung V3.
- Giltig e-postadress med plustecken – ursprung US-3.1.

De sju tidigare typerna, kund- och beställningsrelationerna, seedhanteringen samt vikterna för kassar (5/3/2) och antal (5/4/1) bevarades. Nya e-postadresser använder fortfarande syntetiska `example.com`-adresser och är unika.

Skillens `SKILL.md` lästes och dess instruktioner följdes manuellt. Skillen aktiverades inte som ett separat automatiskt anrop; det var generatorns CLI-kommando som kördes.

Efter kompletteringen kördes `npx tsx verktyg/gen-testdata.ts --antal 200 --seed 42` två gånger. Båda rapporterade:

- 200 kunder och 400 beställningar.
- 16 kantfall av 200 kunder (8,0 %).
- 35 kunder med syntetiska allergier.
- Kassefördelning: snabb 196, vego 130, familj 74.
- Alla nio kantfallstyper förekom. Fördelningen var: postnummer med mellanslag 2, ett enda namn 2, dubbelnamn 2, e-post med stora bokstäver 2, alla syntetiska allergier 2, lägsta postnummer 2, högsta postnummer 2, efternamn med flera delar 1, e-post med plustecken 1.
- Samtliga beställningar refererade till befintliga kunder; e-postadresserna var unika även vid skiftlägesokänslig jämförelse och använde `example.com`.
- JSON-filerna från körningarna var byte-identiska.

De nya kantfallen fanns på kundrad 96 (`Magnus Nyström Björklund Norberg`, `kund96@example.com`) och kundrad 108 (`Britt-Marie Jakobsson`, `kund108+test@example.com`). Radnummer avser 1-baserad position i kundlistan.

`npm run lint` och `npm run typecheck` godkändes efter ändringen. Inga kontroller av `src/` eller befintliga tester kördes. Datadrivet test är fortfarande inte skapat.
