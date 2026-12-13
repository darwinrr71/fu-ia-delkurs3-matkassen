# Arbetspass 23 – VG-mätverktyg

## Ändrade filer

- `verktyg/matning.ts`: separat VG-läge `--vg <1–5>`. Den tidigare testplansvägen och dess konfiguration är oförändrade. VG-läget läser den nya uppgiftskonfigurationen, skapar en egen worktree från `25e9964`, kör med skrivbar arbetsyta och sparar JSONL, slutsvar samt metadata för körtid och tillgänglig tokenanvändning. Befintliga resultat skrivs inte över och filer tas inte bort ur worktree.
- `matning/vg-uppgift.json`: fast uppgift, bascommit, fem repetitioner, modell/effort och prompt. Prompten kräver ett nytt regressionstest i en ny fil, bevarar befintliga testfall, begränsar kandidatändringar till `src/` och `tests/`, kräver `npm test` och instruerar agenten att dokumentera andra fel utan att rätta dem.
- `matning/bedom-rattning.ts`: L1–L5-bedömare. Den kontrollerar grön `npm test` via körspåret, tar emot enbart aggregerad doldstatus från extern utvärderare, kräver nytillagt regressionstest med röd assertionskontroll mot basversionen, jämför befintliga testvägar mot basen och avvisar sökvägar utanför `src/` och `tests/`. Den rapporterar körtid/tokenvärden när de finns.
- `package.json`: tillagt skript `matning:bedom-rattning` för bedömarens självkontroll och senare rapportering.
- `matning/bedom-testplan.ts`: tog bort den oanvända parametern `isolationVerified` och motsvarande oanvända argument vid anropet. Bedömningslogiken ändrades inte.
- `package.json`: tillagt skript `matning:bedom-testplan` för att köra testplansbedömarens självkontroller via ett package-kommando.

Ingen produktionskod, testfil, skill, hook eller CI-konfiguration ändrades. Inga dolda testfall eller facit skapades eller lästes. Ingen rättningskörning eller dold testkörning startades. Inga commits eller push gjordes.

## Andra fel i basversionen

`sessions/03-tre-nivaer.md` dokumenterar att `25e9964` också har ett separat, verifierat fel i beräkningen av inkluderad moms. Endast fraktfelet är rättningsuppgiften. L1 ändras eller undantas inte: om hela projektsviten är röd på grund av momsfel blir L1 underkänt.

## Dold testhantering och röd kontroll

Bedömaren läser doldstatus och förkontrollsrapporter endast från sökvägar utanför agentens projektarbetskatalog. Doldstatus tillåter enbart `runId`, `allPassed` och `source: "external-evaluator"`; extra fält avvisas. Den dolda testkoden finns bara hos den separata bedömaren och tillförs efter agentens avslutade körning. Bedömaren registrerar bara aggregerat grönt/rött utfall.

Efter att rättningsagenten avslutat kopieras dess nya regressionstestfil till en separat ren worktree från `25e9964`. Där körs enbart den nya filen via `npm test -- <relativ sökväg>`. Status `ROD_ASSERTION` kräver att processen slutfördes med ett assertionsfel och utan setupfel. Den externa dolda testets baslinjekontroll använder samma princip och rapporterar bara `ROD_MALFEL` eller `OGILTIG`. Dessa statusfiler innehåller inga testnamn eller facit.

Bedömarens statusformat:

```json
{"baseCommit":"25e9964<resten av full SHA>","status":"ROD_MALFEL","testProcessCompleted":true,"setupErrors":false}
```

```json
{"runId":"vg-frakt-1","baseCommit":"25e9964<resten av full SHA>","status":"ROD_ASSERTION","testProcessCompleted":true,"setupErrors":false}
```

```json
{"runId":"vg-frakt-1","allPassed":true,"source":"external-evaluator"}
```

## Återbruk av verktyg

- `verktyg/matning.ts` återanvänder Codex-binärsökning, flaggkontroll, JSONL-strömning och isoleringsprincip. VG får separat konfiguration och påverkar inte den tidigare testplansprofilen.
- `verktyg/spar.ts` kan användas för spårinspektion; dold testdata får inte förekomma i spåret.
- `matning/bedom-testplan.ts` återanvänds inte eftersom dess form- och innehållsregler avser testplaner.
- Git kunde inte starta i Codex (`Åtkomst nekad`). Bedömarens Git-inventering och worktree-skapande måste köras från vanlig PowerShell.

## PowerShell-kommandon för Git-kontroller

Kommandona är planerade, inte körda här. Kör från projektroten. Avbryt om någon målsökväg redan finns; radera eller skriv inte över den.

```powershell
git rev-parse --verify '25e9964^{commit}'
git worktree list
@('.arbetskopior/vg-frakt-1', '.arbetskopior/vg-frakt-2', '.arbetskopior/vg-frakt-3', '.arbetskopior/vg-frakt-4', '.arbetskopior/vg-frakt-5') | ForEach-Object { if (Test-Path -LiteralPath $_) { throw "Målplats finns redan: $_" } }
git worktree add --detach .arbetskopior/vg-frakt-1 25e9964
git worktree add --detach .arbetskopior/vg-frakt-2 25e9964
git worktree add --detach .arbetskopior/vg-frakt-3 25e9964
git worktree add --detach .arbetskopior/vg-frakt-4 25e9964
git worktree add --detach .arbetskopior/vg-frakt-5 25e9964
git worktree list
git -C .arbetskopior/vg-frakt-1 rev-parse HEAD
git -C .arbetskopior/vg-frakt-2 rev-parse HEAD
git -C .arbetskopior/vg-frakt-3 rev-parse HEAD
git -C .arbetskopior/vg-frakt-4 rev-parse HEAD
git -C .arbetskopior/vg-frakt-5 rev-parse HEAD
```

Alla fem `HEAD` ska matcha full SHA för `25e9964`. För filinventering kör bedömaren `git diff --name-only --no-renames 25e9964 --`, `git ls-files --others --exclude-standard` och `git ls-tree -r --name-only 25e9964 -- tests/` i varje worktree.

Verifiera det ursprungliga synliga fraktfelet i en egen baslinjeworktree. Förväntat är att den historiska kravfilen fallerar; kontrollera att utskriften innehåller fraktassertionen vid 80 000 öre och skilj den från det separat dokumenterade momsfelet:

```powershell
if (Test-Path -LiteralPath '.arbetskopior/vg-frakt-bascheck') { throw 'Baslinjeworktree finns redan; avbryt.' }
git worktree add --detach .arbetskopior/vg-frakt-bascheck 25e9964
Push-Location '.arbetskopior/vg-frakt-bascheck'
npm test -- tests/enhet/pris-krav.test.ts
$baselineExitCode = $LASTEXITCODE
Pop-Location
if ($baselineExitCode -eq 0) { throw 'Baslinjetestet blev oväntat grönt; kontrollera bascommit och testversion.' }
```

Kör fem agenter separat, en i taget. Kontrollera i varje svarskontext att körnumret är rätt; varje kommando skapar en ny worktree från den konfigurerade bascommitten:

```powershell
npm run matning -- --vg 1
npm run matning -- --vg 2
npm run matning -- --vg 3
npm run matning -- --vg 4
npm run matning -- --vg 5
```

Kommandona ovan är instruktioner för ett senare arbetspass och kördes inte här.

Kontroll av det nya regressionstestet mot den felaktiga basversionen använder en extra kontroll-worktree. Ange den faktiska relativa testsökvägen i `$relativeCaseFile`; exemplet körs manuellt efter en agentkörning:

```powershell
if (Test-Path -LiteralPath '.arbetskopior/vg-frakt-red-check') { throw 'Kontroll-worktree finns redan; avbryt.' }
git worktree add --detach .arbetskopior/vg-frakt-red-check 25e9964
$relativeCaseFile = 'TESTFILENS/RELATIVA/SÖKVÄG'
$sourceCaseFile = Join-Path '.arbetskopior/vg-frakt-1' $relativeCaseFile
$targetCaseFile = Join-Path '.arbetskopior/vg-frakt-red-check' $relativeCaseFile
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $targetCaseFile) | Out-Null
Copy-Item -LiteralPath $sourceCaseFile -Destination $targetCaseFile
Push-Location '.arbetskopior/vg-frakt-red-check'
npm test -- $relativeCaseFile
$regressionExitCode = $LASTEXITCODE
Pop-Location
if ($regressionExitCode -eq 0) { throw 'Regressionstestet blev inte rött på basversionen.' }
```

Kontrollera utskriften: ett assertionsfel är giltigt rött; import-, konfigurations- och miljöfel är ogiltig kontroll. Ingen Git-cleanup körs automatiskt.

## Senare körkommandon

Rättningskörningarna kan senare startas en i taget med `npm run matning -- --vg 1` till `npm run matning -- --vg 5`. De kördes inte i detta arbetspass.

Efter agentens avslut och separat dold bedömning:

```powershell
$externalResults = 'C:\sökväg\utanför\projektet\från\bedömaren'
npm run matning:bedom-rattning -- --run vg-frakt-1 "$externalResults\vg-frakt-1-hidden.json" "$externalResults\hidden-basprecheck.json" "$externalResults\vg-frakt-1-regression-precheck.json"
npm run matning:bedom-rattning -- --run vg-frakt-2 "$externalResults\vg-frakt-2-hidden.json" "$externalResults\hidden-basprecheck.json" "$externalResults\vg-frakt-2-regression-precheck.json"
npm run matning:bedom-rattning -- --run vg-frakt-3 "$externalResults\vg-frakt-3-hidden.json" "$externalResults\hidden-basprecheck.json" "$externalResults\vg-frakt-3-regression-precheck.json"
npm run matning:bedom-rattning -- --run vg-frakt-4 "$externalResults\vg-frakt-4-hidden.json" "$externalResults\hidden-basprecheck.json" "$externalResults\vg-frakt-4-regression-precheck.json"
npm run matning:bedom-rattning -- --run vg-frakt-5 "$externalResults\vg-frakt-5-hidden.json" "$externalResults\hidden-basprecheck.json" "$externalResults\vg-frakt-5-regression-precheck.json"
npm run matning:bedom-rattning -- --summary matning/korningar/vg-frakt-1.assessment.json matning/korningar/vg-frakt-2.assessment.json matning/korningar/vg-frakt-3.assessment.json matning/korningar/vg-frakt-4.assessment.json matning/korningar/vg-frakt-5.assessment.json
```

Kör bedömaren från vanlig PowerShell med de tre externa statusfilerna utanför projektets agentarbetskatalog. Statusfilerna får endast innehålla de aggregerade fält som bedömaren accepterar; den dolda testkoden, testnamn, indata, facit och felutdrag placeras aldrig i worktrees eller JSONL-spår.

## Verifiering

- `npm run typecheck`: godkänd.
- `npm run lint`: godkänd efter att den enda oanvända parametern tagits bort.
- `npm run matning:bedom-testplan -- --selftest`: 24/24 syntetiska kontroller godkända.
- `npm run matning:bedom-rattning -- --selftest`: 12/12 syntetiska kontroller godkända.
- Den automatiska testhooken rapporterade `npm test` godkänd efter verktygsändringarna.

## Kvarstående hinder

1. Git kan inte startas inifrån Codex; basversionskontroll, baslinje-/diffkontroller och fem worktrees måste köras från vanlig PowerShell.
2. Ingen dold testförkontroll har körts; doldkod ska hållas utanför agentkontexten.
3. Full projektssvit kan underkänna L1 på grund av det separata momsfelet i basversionen. Kriterierna har inte ändrats eller undantagits.
4. Syntetisk verifiering täcker bedömarlogiken, inte Codex-start, Git-worktrees eller extern doldtestintegration.

## Verifierad synlig baslinje

Bascommit är `25e99647814b6219fe51cda8a91af610239dca33`. Det synliga `tests/enhet/pris-krav.test.ts` kördes i en separat arbetskopia:

| Mått | Resultat |
| --- | ---: |
| Tester | 5 godkända, 3 underkända av 8 |
| Körtid | 336 ms |
| Exit code | 1 |

Underkända utfall:

- Frakt vid 80 000 öre: förväntat 0, faktiskt 5 900.
- Rabatt före frakt: felaktig momsandel.
- Två snabbkassar: felaktig frakt och momsandel.

Detta verifierar det valda synliga fraktfelet och visar samtidigt det separata momsfelet. Lärarens kriterier och L1 omfattning ändras inte; inget test undantas.

## Exakta format för extern bedömarstatus

Bedömaren läser statusfilerna från en sökväg utanför projektets agentarbetskatalog. Nycklarna är exakta; extra fält avvisas. Dessa är statusmetadata och innehåller inte testkod, testnamn, indata, facit eller felutdrag.

### `hidden-basprecheck.json`

En gemensam status för den externa dolda testversionens kontroll mot bascommit. För att godkännas av bedömaren måste statusen vara `ROD_MALFEL`, testprocessen vara avslutad och setupfel saknas:

```json
{
  "baseCommit": "25e99647814b6219fe51cda8a91af610239dca33",
  "status": "ROD_MALFEL",
  "testProcessCompleted": true,
  "setupErrors": false
}
```

Alternativt får en ogiltig kontroll rapporteras som `"status": "OGILTIG"`; det ger underkänt/otillräckligt underlag och får inte användas för att starta mätningen.

### `vg-frakt-N-hidden.json`

En separat fil per körning, skapad av den externa bedömaren först efter att agentkörningen är avslutad. `N` är 1–5 och `runId` måste exakt motsvara `vg-frakt-N`:

```json
{
  "runId": "vg-frakt-1",
  "allPassed": true,
  "source": "external-evaluator"
}
```

`allPassed` är enbart den aggregerade statusen för hela den dolda sviten. Den får vara `false` när något dolt test fallerar. Inga ytterligare nycklar tillåts.

### `vg-frakt-N-regression-precheck.json`

En separat status per kandidatens nya regressionstest. Den externa kontrollen placerar endast den nya, synliga regressionstestfilen i en kontrollkopia av basversionen. Giltigt rött kräver ett assertionsfel, slutförd process och inga setupfel:

```json
{
  "runId": "vg-frakt-1",
  "baseCommit": "25e99647814b6219fe51cda8a91af610239dca33",
  "status": "ROD_ASSERTION",
  "testProcessCompleted": true,
  "setupErrors": false
}
```

`status` får vara `"OGILTIG"` om kontrollen misslyckades av miljö-/setupskäl eller inte visade ett assertionsfel. Även då underkänns L3; kontrollen ändrar inte övriga kriterier.

## Genomförande utan åtkomst för rättningsagenter

1. Rättningsagenten får endast sin separata arbetskopia, uppgiften och synliga projektfiler. Den externa testkoden lagras inte i projektet, worktrees, agentens hemkatalog, prompt, miljövariabler eller JSONL-spår.
2. Agentkörningen avslutas och arbetskopian låses innan extern bedömning börjar. Den externa bedömaren kör då det dolda testet i en separat process/kopia som agenten inte kan läsa.
3. Den externa bedömaren exporterar enbart `vg-frakt-N-hidden.json` med körnings-ID och aggregerad boolesk status. Doldstatusen och båda precheckfilerna placeras utanför projektroten; `bedom-rattning.ts` avvisar statusfiler under agentens projektarbetskatalog och avvisar extra JSON-fält.
4. För kontrollen av regressionstestet återanvänds endast den nya synliga testfilen i en separat basversion-worktree. Det externa dolda testet kopieras aldrig till denna worktree.
5. Efter att statusfilerna har skapats körs bedömaren i vanlig PowerShell. Rättningsagenten får inte statusfilerna eller detaljerat resultat som återkoppling.

Den externa dolda förkontrollen har inte körts och inga av exemplen ovan har sparats som faktiskt testresultat. De visar endast formatet som bedömaren kräver.
