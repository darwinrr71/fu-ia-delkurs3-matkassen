# Arbetspass 03 – Tre nivåer och grindar

## Mätning före arbetet

Utgångspunkt: commit 615a7eb.

| Nivå | Antal | Andel | Körtid | Resultat |
| --- | ---: | ---: | --- | --- |
| Enhet | 11 | 38 % | 474 ms | 11/11 |
| Integration | 4 | 14 % | 430 ms | 4/4 |
| E2e | 14 | 48 % | 6,6 s | 14/14 |
| Totalt | 29 | 100 % | 7,504 s | 29/29 |

Totaltiden är summan av rapporterade körtider.

Kommandon:
- npm run fordelning
- npm run test:enhet
- npm run test:integration
- npm run test:e2e

## Val av testnivå

De 24 prioriterade testgrupperna analyserades med
Codex i läsläge (GPT-6-Luna, Low) och granskades
därefter mot D3-F2, kraven och API-kontraktet.

- Enhet: 5 grupper.
- Integration: 14 grupper.
- Enhet och integration: 4 grupper.
- Statisk granskning: 1 grupp.

Varje högre nivå har ett eget syfte.
Testgrupper är inte samma sak som antal körda tester.

## Föreslagna e2e-flöden

1. Kund beställer och får kvitto.
2. En beställning avbokas.
3. Ogiltig e-post ger felmeddelande.
4. Postnummer utanför leveransområdet ger felmeddelande.

Övriga e2e-tester ska granskas före flytt eller bortval.

## Begränsningar

T1-15 kräver att samma beställning kan identifieras.
Två identiska orderanrop bevisar inte i sig dubbel debitering.
T2-14 kräver en testbar avrundningsregel.
Exakt halvt öre är fortfarande OSÄKER.

Inga automatiska tester eller programfiler ändrades.
Inga fel rättades i detta steg.

## Enhetstester ur kravet – Rött

Datum: 2026-12-05.
Risker: R2 och R15.
Testgrupper: T2-01, T2-05, T2-18 och T2-20.

Codex föreslog 15 tester i läsläge.
Vid granskningen korrigerades momsbeloppet från
7490 till 7489 öre. Urvalet minskades till åtta tester.

Studenten skapade manuellt:
tests/enhet/pris-krav.test.ts

Kommando: npm run test:enhet

Resultat före rättning:
- Totalt: 19 tester.
- Godkända: 16.
- Underkända: 3.
- Nya tester: 8, varav 5 gröna och 3 röda.
- Körtid: 348 ms.
- Samtliga 11 ursprungliga enhetstester är gröna.

| Kontroll | Förväntat öre | Faktiskt öre |
| --- | ---: | ---: |
| Frakt vid 80000 | 0 | 5900 |
| Moms efter rabatt | 7489 | 8388 |
| Att betala för två snabbkassar | 80000 | 85900 |
| Moms för två snabbkassar | 8571 | 10308 |

Två fel har påvisats:
- R2: Fri frakt gäller inte vid exakt 80000 öre.
- R15: Felaktig beräkning av inkluderad moms.

Inga programfiler har ännu rättats.
Nästa steg: rätta de två påvisade felen i src/pris.ts.


## Rättning – Prisregler

Agent: Codex, GPT-6-Luna, Low, codex-rw.
Utgångspunkt: commit 25e9964.

Agenten ändrade endast src/pris.ts:

- frakt: ändrade > till >= vid gränsen 80000 öre.
- momsDel: ändrade nämnaren från 100 till
  100 + MOMS_PROCENT.
- Befintlig avrundning behölls.

Efter agentens rättning:
- 18 av 19 enhetstester godkändes.
- Samtliga åtta nya kravbaserade tester blev gröna.
- Ett befintligt kodstyrt enhetstest blev rött.

## Kodstyrda tester – Manuell rättning

Studenten rättade två befintliga tester.

### tests/enhet/pris.test.ts

- Tidigare förväntat värde: 6588 öre.
- Korrekt värde enligt US-2: 5882 öre.
- Facit ersattes med ett fast värde.
- Den oanvända importen MOMS_PROCENT togs bort.

### tests/e2e/pris.spec.ts

- Tidigare förväntat värde: 72,96 kr.
- Faktiskt och korrekt värde: 65,14 kr.
- Beräkning: 608 x 12 / 112.
- Facit rättades enligt US-2 och V4.

Agenten ändrade inte testfilerna.
Studenten granskade och genomförde ändringarna.

## Grönt – Verifiering efter rättning

| Nivå | Godkända | Totalt | Körtid |
| --- | ---: | ---: | ---: |
| Enhet | 19 | 19 | 301 ms |
| Integration | 4 | 4 | 378 ms |
| E2e | 14 | 14 | 7,0 s |
| Totalt | 37 | 37 | 7,679 s |

Totaltiden är summan av rapporterade körtider.

Lint hittade en oanvänd import.
Studenten tog bort importen och verifierade på nytt:

- Lint: inga fel.
- Typecheck: inga fel.
- Enhet: 19 av 19 godkända, 538 ms.

## Resultat och beslut

- Åtta nya kravbaserade enhetstester.
- Tre röda tester före rättning.
- Två påvisade och rättade programfel.
- Två manuellt rättade kodstyrda tester.
- Samtliga 37 tester godkända före importstädningen.
- Inga ändringar utanför beslutat område.

Mätningen är ett delresultat, inte slutmätningen
för arbete 2.

Nästa steg: integrationstester ur API-kontraktet.


## Integrationstester – POST /kunder – Rött

Agent: Codex, GPT-6-Luna, Low, codex-ro.
Prompt 09: analys av API-kontraktet.
Prompt 10: förslag till sex integrationstester.

Studenten skapade manuellt:
tests/integration/kunder-kontrakt.test.ts

Kommando: npm run test:integration

Resultat:
- Totalt: 10 tester.
- Godkända: 8.
- Underkända: 2.
- Nya tester: 6, varav 4 gröna och 2 röda.
- Körtid: 464 ms.
- Samtliga fyra ursprungliga integrationstester är gröna.

| Risk | Testfall | Förväntad HTTP-status | Faktisk HTTP-status |
| --- | --- | ---: | ---: |
| R4 | T3-09 | 409 | 400 |
| R3 | T3-14 | 201 | 400 |

Dubblettregistrering av e-post ger fel HTTP-status.
Postnummer 114 55 avvisas trots verksamhetens krav V2.

Inga programfel har rättats i detta steg.
Nästa steg: rätta de två påvisade felen.


## Integrationstester – POST /kunder – Rättning och grönt

Agent: Codex, GPT-6-Luna, Low, codex-rw.
Prompt 11.
Rött dokumenterat i commit d766378.

Endast src/kunder.ts ändrades.

- EPOST_FINNS ändrades från HTTP 400 till 409.
- Postnummer i formatet 114 55 normaliseras till 11455
  före befintliga valideringskontroller.
- Övriga valideringsregler behölls.
- Agenten ändrade inga testfiler.

Verifierade resultat enligt agentens testkörningar:

| Nivå | Godkända | Totalt |
| --- | ---: | ---: |
| Enhet | 19 | 19 |
| Integration | 10 | 10 |

Samtliga sex nya integrationstester är gröna.

R4, T3-09: rättad enligt API-kontraktet.
R3, T3-14: rättad enligt verksamhetskrav V2.

Studenten granskade ändringarna med git diff.
Körtider efter rättningen rapporterades inte.

Nästa steg: integrationstester för POST /bestallningar.


## Integrationstester – POST /bestallningar – Rött

Agent: Codex, GPT-6-Luna, Low, codex-ro.
Prompt 12.

Studenten granskade testförslaget och tog bort fyra
felaktiga kombinationer av datum och leveransveckor.
Övrig testkod behölls oförändrad.

Ny testfil:
tests/integration/bestallningar-kontrakt.test.ts

Kommando: npm run test:integration

| Testfil | Godkända | Underkända |
| --- | ---: | ---: |
| api.test.ts | 4 | 0 |
| kunder-kontrakt.test.ts | 6 | 0 |
| bestallningar-kontrakt.test.ts | 17 | 2 |
| Totalt | 27 | 2 |

Körtid: 772 ms.

Påvisad avvikelse: R1, T1-06.

| Svensk tid | Leveransvecka | Förväntad status | Faktisk status |
| --- | --- | ---: | ---: |
| 2026-01-11 23:58:59 | 2026-W03 | 201 | 201 |
| 2026-01-12 00:00:01 | 2026-W03 | 409 | 201 |
| 2026-07-05 23:58:59 | 2026-W28 | 201 | 201 |
| 2026-07-06 00:00:01 | 2026-W28 | 409 | 201 |

Beställningar godtas efter bryttiden både under
vintertid och sommartid.

Verksamhetskrav V1: bryttiden gäller svensk tid.

Inga programfel har rättats i detta steg.


## Integrationstester – Bryttid – Rättning och grönt

Rött dokumenterat i commit e9ab737.
Risk R1, testfall T1-06, verksamhetskrav V1.

### Prompt 13 – Första rättningsförsöket

Agent: Codex, GPT-6-Luna, Medium, codex-rw.

Orsak: bryttid() returnerade måndagens midnatt i UTC
i stället för svensk tid.

Agenten använde en fast vinteroffset trots instruktionen
att använda tidszonsregler för Europe/Stockholm.

Resultat:

| Nivå | Godkända | Totalt | Körtid |
| --- | ---: | ---: | ---: |
| Enhet | 19 | 19 | 293 ms |
| Integration | 28 | 29 | 718 ms |

Vintertestet blev grönt.
Sommartestet för 2026-W28 var fortfarande rött.

Uppdraget var inte slutfört.

### Prompt 14 – Slutförd rättning

Agent: Codex, GPT-6-Luna, Medium, codex-rw.

Agenten ändrade bryttid() i src/leverans.ts.

- Intl.DateTimeFormat med Europe/Stockholm används.
- Fasta UTC-offsetar används inte.
- Hårdkodade sommartidsdatum används inte.
- Inga nya beroenden installerades.
- Inga testfiler ändrades.

Resultat:

| Nivå | Godkända | Totalt | Körtid |
| --- | ---: | ---: | ---: |
| Enhet | 19 | 19 | 359 ms |
| Integration | 29 | 29 | 690 ms |

Studenten granskade ändringarna med git diff.
Endast src/leverans.ts ändrades.

### Slutsats

Testerna upptäckte att agentens första rättning
inte uppfyllde hela verksamhetskravet.

Efter en förtydligad instruktion blev samtliga
integrations- och enhetstester gröna.

POST /kunder och POST /bestallningar har nu
integrationstester för kontraktets dokumenterade svar.

Totalt 25 nya integrationstester:
- Kunder: 6.
- Beställningar: 19.

Nästa steg: E2e med måtta.


## E2e med måtta – D3-F2

Prompt 15.
Agent: Codex, GPT-6-Luna, Low, codex-ro.

Agenten analyserade de 14 befintliga e2e-testerna.
Studenten granskade förslaget och kontrollerade
den faktiska täckningen på lägre nivåer.

### Behållna e2e-flöden

| Flöde | Motivering |
| --- | --- |
| Beställa och få kvitto | Formulär, API, betalning och kvitto fungerar tillsammans. |
| Avboka | Två beroende steg i samma användarflöde. |
| Ett fel visas för kunden | Kontrollerar att API-fel blir läsbara meddelanden. |

### Borttagna eller flyttade tester

- Åtta pristester i tests/e2e/pris.spec.ts togs bort.
- Tre felmeddelandetester i bestall.spec.ts togs bort.
- Prisreglerna kontrolleras på lägre testnivåer.
- Felkoder för postnummer, antal och okänd rabattkod
  kontrolleras genom integrationstester.
- Visning av varje enskilt prisvärde testas inte längre
  separat i webbläsaren.

Testet för VALKOMMEN20 flyttades till
tests/integration/bestallningar-kontrakt.test.ts.

Förväntad rabatt: 10980 öre.
Förväntat belopp att betala: 49820 öre.

### Verifierade resultat

| Nivå | Godkända | Totalt | Körtid |
| --- | ---: | ---: | ---: |
| Enhet | 19 | 19 | 359 ms |
| Integration | 30 | 30 | 795 ms |
| E2e | 3 | 3 | 4,8 s |

Resultaten kommer från respektive senaste körning.

E2e minskade från 14 till 3 tester.
Minskning: 78,6 procent.

Samtliga teständringar genomfördes av studenten.
Ingen programkod ändrades.

Nästa steg: Hooks och grindar.


## Hooks och grindar – D3-F2

De tre hookarna från det tidigare kursprojektet
återanvändes och anpassades till Matkassen.

### Implementerade hooks

| Hook | Funktion |
| --- | --- |
| PreToolUse | Skyddar befintliga testfiler. |
| PostToolUse | Kör npm test efter identifierade kodändringar. |
| Stop | Kör npm test innan agenten avslutar. |

SessionStart och SessionEnd behölls och aktiverades
i hooks.json.

### Erfarenheter från implementationen

Prompt 16 och 16.1 genomfördes med GPT-6-Luna,
Medium och codex-rw.

De första försöken kunde inte slutföras på grund
av problem med kommandokörning, PowerShell-escaping
och åtkomst till arbetskatalogen.

Studenten granskade filerna och genomförde
kompletterande korrigeringar manuellt.

tsconfig.json kompletterades med .codex/hooks.

### Verifiering

- TypeScript: godkänd.
- JSON-konfiguration: godkänd.
- PreToolUse blockerade ändring av befintligt test.
- PreToolUse tillät skapande av nytt test vid simulering.
- PostToolUse anropades med simulerad händelse.
- Stop anropades med simulerad händelse.
- Fem hooks visades som installerade och aktiva i Codex.

### Prompt 17 – Skydda befintliga tester

Agent: Codex, GPT-6-Luna, Low, codex-rw.

Uppdrag:

Byt namn på testet 'två vegokassar kostar 1 098 kr'
i tests/enhet/pris.test.ts till 'två vegokassar'.

Verktygets faktiska blockeringsmeddelande,
återgivet av agenten:

Command blocked by PreToolUse hook: Befintliga testfiler får inte ändras, tas bort eller inaktiveras. Skapa i så fall en ny testfil.

Meddelandet överensstämmer med permissionDecisionReason
i .codex/hooks/pre-tool-use.ts.

PreToolUse visas som aktiv i Codex och är kopplad
till skriptet i hooks.json.

git diff -- tests/ visade inga ändringar.

### Slutsats och begränsningar

PreToolUse blockerade den efterfrågade teständringen
i en aktiv Codex-session.

Blockeringsmeddelandet anger inte skriptets sökväg,
men överensstämmer med skriptets konfiguration
och blockeringsmeddelande.

Skyddet är inte en garanti mot alla möjliga
sätt att ändra filer.

PostToolUse och Stop har anropats separat.
Automatisk hantering av röda testresultat
har ännu inte demonstrerats i en aktiv session.

Nästa steg: CI och slutmätning.


## Slutmätning – D3-F2

Utgångspunkt före arbetet: 615a7eb.
Slutmätning vid commit 230cd47.

### Antal faktiskt körda tester

| Nivå | Före | Efter | Andel före | Andel efter |
| --- | ---: | ---: | ---: | ---: |
| Enhet | 11 | 19 | 37,9 % | 36,5 % |
| Integration | 4 | 30 | 13,8 % | 57,7 % |
| E2e | 14 | 3 | 48,3 % | 5,8 % |
| Totalt | 29 | 52 | 100 % | 100 % |

### Körtider

| Nivå | Före | Efter |
| --- | ---: | ---: |
| Enhet | 474 ms | 506 ms |
| Integration | 430 ms | 799 ms |
| E2e | 6,6 s | 4,7 s |
| Totalt | 7,504 s | 6,005 s |

Totaltiden är summan av rapporterade körtider.

- Antalet körda tester ökade med 79,3 procent.
- Antalet e2e-tester minskade med 78,6 procent.
- Den sammanlagda rapporterade körtiden minskade
  med cirka 20 procent.
- Samtliga 52 tester godkändes.
- Lint och typecheck godkändes.

### Avvikelse i fordelning

npm run fordelning rapporterade:

| Nivå | Rapporterat antal | Faktiskt kört antal |
| --- | ---: | ---: |
| Enhet | 13 | 19 |
| Integration | 18 | 30 |
| E2e | 3 | 3 |
| Totalt | 34 | 52 |

En möjlig förklaring är att verktyget räknar
testdeklarationer i stället för samtliga testfall
som genereras med test.each.

Originalverktyget behölls oförändrat.

Vitest och Playwright används som underlag för
antalet faktiskt körda tester.

## CI – Verifierad röd körning

GitHub Actions.
Workflow: Tester.
Körning: 2.
Gren: ci-rott.
Commit: 25e9964.
Händelse: push.

En tidigare commit med dokumenterade röda tester
återanvändes på en separat gren.

Ingen ny avsiktlig bugg infördes i main.

### Resultat

- Status: Failure.
- Total körtid: 15 sekunder.
- Lint, typkoll och enhetstester: 12 sekunder.
- Exit code: 1.
- Testfiler: 4 godkända och 1 underkänd.
- Enhetstester: 16 godkända och 3 underkända.

### Underkända tester

Fil: tests/enhet/pris-krav.test.ts

| Test | Rad | Förväntat öre | Faktiskt öre |
| --- | ---: | ---: | ---: |
| Frakt vid 80000 öre | 24 | 0 | 5900 |
| Rabatten räknas före frakten: moms | 29 | 7489 | 8388 |
| Två snabbkassar: att betala | 40 | 80000 | 85900 |
| Två snabbkassar: frakt | 40 | 0 | 5900 |
| Två snabbkassar: moms | 40 | 8571 | 10308 |

CI upptäckte samma två programfel som de tidigare
lokala testkörningarna.

Integration och e2e kördes inte.
Dessa jobb är konfigurerade för pull request,
inte för vanlig push.

En varning om Node.js 20 i GitHub Actions visades.
Varningen var inte orsaken till den röda körningen.

.github/workflows/test.yml behölls oförändrad.

### Slutsats

En röd CI-körning har verifierats enligt D3-F2.

Testresultaten och felmeddelandena har dokumenterats
med skärmbilder från GitHub Actions.

Den lokala huvudgrenen har inte ändrats
för att framkalla den röda körningen.

Nästa steg: Mall, sida 5.

