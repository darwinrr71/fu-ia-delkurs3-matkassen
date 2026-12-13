# Arbetspass 26 – Slutkontroll inför inlämning

## Körda kontroller

Kontrollerna kördes i den aktuella projektkatalogen:

| Kommando | Resultat |
| --- | --- |
| `npm test` | Godkänd: 14 testfiler, 261 tester, 0 underkända. Vitest rapporterade 1,68 s. |
| `npm run typecheck` | Godkänd, exitkod 0. |
| `npm run lint` | Godkänd, exitkod 0. |
| `npm run matning:bedom-testplan -- --selftest` | 24/24 syntetiska kontroller godkända. |
| `npm run matning:bedom-rattning -- --selftest` | 18/18 syntetiska kontroller godkända. |

Inga agentmätningar eller rättningskörningar startades.

## Dokument och mätresultat

`docs/matning.md` finns och redovisar testplansjämförelsen, VG-kriterierna, körmåtten, de kända felen och begränsningarna. Sessionsloggarna 19–25 finns. `sessions/24-vg-resultat.md` innehåller L1 0/5, L2 5/5, L3 4/5, L4 5/5 och L5 0/5; `sessions/25-matning-slutsats.md` sammanfattar slutsatserna.

Inventeringen bekräftar 18 US-2-filer i `matning/korningar/` (nio spår och nio svar) samt 20 VG-filer (fem vardera av spår, svar, metadata och assessment-JSON). Alla fem bevarade VG-assessment-resultat anger L1 falskt, L2 sant, L4 sant och L5 falskt; L3 är sant i körning 1, 2, 3 och 5 och falskt i körning 4. Detta stämmer med slutrapporten.

`matning/evidens/vg/` innehåller de elva förväntade statusfilerna: en dold basprecheck, fem dolda resultat och fem regression-prechecks. Basprechecken har bascommit `25e99647814b6219fe51cda8a91af610239dca33`, avslutad process, inga setupfel och status `ROD_MALFEL`. De fem dolda resultatfilerna rapporterar `allPassed: true`. Regression-prechecks för körning 1, 2, 3 och 5 rapporterar `ROD_ASSERTION` utan setupfel; körning 4 rapporterar `OGILTIG` med setupfel, i linje med att testfilen inte upptäcktes/kördes enligt Vitests sökmönster. `matning/dolda/` innehåller en fil; endast namn och filstorlek inventerades, inte innehållet.

## Aktuell svit jämfört med den historiska VG-mätningen

Den aktuella katalogens `npm test` är grön (261/261). Det historiska L1-resultatet är fortfarande 0/5 för de fem agenternas isolerade arbetskopior från bascommit `25e9964`, där två befintliga momsassertioner gjorde respektive full svit röd. Det är olika körningstillstånd. Inga Git-kommandon kördes, så denna kontroll fastställer inte aktuell HEAD eller exakt varför den aktuella katalogen skiljer sig från de historiska basarbetskopiorna. De historiska bedömningsresultaten har inte ändrats.

## Bevarande och `.gitignore`

Den lästa `.gitignore` undantar följande relevanta mätunderlag:

- `matning/korningar/`: alla nio US-2-svar, nio US-2-spår och VG-spår, svar, metadata och assessment-resultat ligger där och undantas av regeln.
- `.arbetskopior/`: arbetskopiorna undantas.

Även `node_modules/`, `test-results/`, `playwright-report/`, `reports/`, `.stryker-tmp/`, `testdata/*.json`, `.env`, `.claude/settings.local.json` och `prod-utdrag/` har ignore-regler. Ingen av dessa regler ändrades. `matning/evidens/vg/`, `matning/dolda/`, `docs/` och `sessions/` har ingen uttrycklig ignore-regel i den granskade filen. Eftersom Git-kommandon var förbjudna verifierades inte vilka filer som är spårade eller ingår i en faktisk inlämning. Ignorerade mätresultat måste därför tas med separat i inlämningspaketet om kursinlämningen behöver dem.

Det dolda testet finns under projektroten och har ingen `.gitignore`-regel. Historiska körningar använde separata arbetskopior och statusfilerna exponerar endast aggregerat resultat, men i en framtida agentarbetskopia som kopierar hela projektträdet blir filen läsbar. Om framtida rättningskörningar ska behålla doldheten måste testfilen hållas utanför agentåtkomliga kopior. Testinnehållet öppnades inte i denna kontroll.

## Kvarstående avvikelser och begränsningar

- VG-mätningen är inte fullt godkänd: L1 är 0/5, L3 är 4/5 och L5 är 0/5. L2 och L4 är 5/5 enligt bevarad extern evidens.
- L1:s historiska underkännande berodde på momsassertioner utanför den valda frakträttningen; den aktuella hela sviten är däremot grön.
- Körning 4:s nya test låg utanför Vitests include-mönster och dess regression-precheck är ogiltig.
- SessionEnd-hooken skapade `sessions/senaste-codex.md` i samtliga historiska arbetskopior och det strikta L5-kriteriet underkänner därför dem, även om filen skapades automatiskt.
- Mätspår och assessments finns i arbetskatalogen men är ignorerade av Git-regeln `matning/korningar/`. Ingen faktisk inlämningslista kunde verifieras utan Git.
- `.gitignore` exkluderar inte innehållet i `matning/dolda/`; innehållet har inte granskats. Doldheten behöver säkras genom åtkomstseparering om filen ska finnas kvar i denna arbetskatalog.
- Exakt kursrubrik/rubrikmatris för G och VG återfanns inte i de lokala mätloggarna som ingick i denna kontroll. Resultaten ovan jämförs därför med de uttryckliga kriterierna i arbetsuppgifterna och D3-F6-underlaget, inte med en ej tillgänglig fullständig betygsmatris.

Inga filer utöver denna sessionslogg ändrades. Inga Git-kommandon, commits, taggar eller push utfördes.
