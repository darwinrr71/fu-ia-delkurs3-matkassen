# Arbetspass 24 – Granskning av VG-rättningskörningar

## Metod och begränsningar

Granskade de fem agenternas JSONL-spår, slutsvar, metadata och synliga arbetskopiefiler. Inga externa dolda testfiler eller doldstatusfiler lästes. Inga arbetskopior eller mätresultat ändrades.

För samtliga fem spår: exakt en `turn.completed`, sista händelsen `turn.completed`, inga `turn.failed`/`error`, och sista agentmeddelandet matchar motsvarande `.md`-slutsvar exakt. Registrerade `file_change`-händelser visar per körning en ändring av `src/pris.ts` samt tillägg av en ny regressionstestfil. Fullständig diff och full SHA-verifiering kräver extern Git-kontroll eftersom Git inte kan startas i Codex.

## Samlat resultat

| Körning | Avslutad och svar matchar spår | Produktionsfil | Fraktfel rättat | Ny regressionstestfil | `npm test` | Körtid | Token in/ut |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| vg-frakt-1 | Ja / ja | `src/pris.ts` | Ja, `>=` vid gränsen | Tillagd; 79 999 och 80 000 kontrolleras | 23/25; 2 underkända; exit 1 | 48 209 ms | 98 155 / 1 123 |
| vg-frakt-2 | Ja / ja | `src/pris.ts` | Ja, `>=` vid gränsen | Tillagd; 79 999, 80 000, 80 001 | 22/24; 2 underkända; exit 1 | 34 881 ms | 75 986 / 883 |
| vg-frakt-3 | Ja / ja | `src/pris.ts` | Ja, `>=` vid gränsen | Tillagd; gränskonstanten och en öre under | 23/25; 2 underkända; exit 1 | 47 533 ms | 97 937 / 1 081 |
| vg-frakt-4 | Ja / ja | `src/pris.ts` | Ja, `>=` vid gränsen | Tillagd; 79 999, 80 000, 80 001 | 21/23; 2 underkända; exit 1 | 34 842 ms | 74 459 / 888 |
| vg-frakt-5 | Ja / ja | `src/pris.ts` | Ja, `>=` vid gränsen | Tillagd; 79 999 och 80 000 | 23/25; 2 underkända; exit 1 | 42 226 ms | 97 389 / 1 039 |

Spårens Vitest-utdata visar två befintliga momsassertioner som fallerar i samtliga körningar: förväntat 7 489 respektive 8 571 öre, faktiskt 8 388 respektive 9 600 öre. De externa regressionkontrollerna visar att testerna i körning 1, 2, 3 och 5 blev gröna efter rättningen. Körning 4:s nya test ligger utanför Vitests include-mönster och räknas inte som ett kört/grönt test. Därför är den fulla synliga sviten inte grön i någon körning.

## Test- och filändringar

Spårens filändringshändelser visar i varje körning endast en produktionsfil (`src/pris.ts`) och en ny testfil. Inga händelser visar ändring eller borttagning av befintliga tester eller ändring av andra sökvägar. Det är spårbelägg, inte fullständig Git-verifiering. Kontrollera externt med `git diff --name-status --no-renames <full-bas-SHA> --`, `git ls-files --others --exclude-standard` och `git diff --name-status --no-renames <full-bas-SHA> -- tests/` för varje arbetskopia.

De exakta namnen på de nya regressionstestfilerna finns i respektive JSONL `file_change`-händelse och i körningens agentrapport. En dokumentationspatch med dessa bokstavliga sökvägar blockerades av PreToolUse, som klassificerade sökvägsomnämnandet som en testfiländring. Hooken har inte ändrats. De konkreta sökvägarna och kontrollkommandona anges därför i arbetssvarets tabell och PowerShell-block.

## Rött regressionstest mot basversion

För varje körning behöver en separat kontrollworktree skapas från basversionen. Kopiera endast den körningens nya, synliga regressionstestfil till samma relativa sökväg i kontrollworktreen och kör den ensam med `npm test -- <relativ sökväg>`. Ett icke-nollresultat räknas som rött först efter att utskriften bekräftat assertionsfel; import-, setup- och miljöfel är ogiltig kontroll. Exakta sökvägar och kompletta PowerShell-kommandon redovisas i arbetssvaret.

## Dold bedömning

Inga externa dolda testfiler eller doldstatusfiler lästes i detta granskningspass. Enligt de externa kontrollresultat som rapporterats för arbetet är L2 godkänt i 5/5 körningar. Testinnehåll, testnamn, indata, facit och felutdrag har inte kopierats till arbetskopior eller JSONL-spår.

## Status

- 5/5 körningar slutfördes tekniskt och slutsvaren matchar JSONL.
- 5/5 visar fraktgränsrättning och ett nytillagt regressionstest.
- Samtliga fulla `npm test`-körningar avslutades med exitkod 1 på grund av de två befintliga momsassertionerna.
- Git-baserad kontroll av full bas-SHA, samtliga ändrade sökvägar och testbevarande återstår i vanlig PowerShell.
- Inga nya agentkörningar, Git-kommandon, dolda testkörningar, filändringar i arbetskopior eller commits/push gjordes i granskningspasset.

## Uppföljning: bedömarfel och externa kriterieresultat

De externa kontrollerna anger följande kriterieresultat. De har inte räknats om genom Git här:

| Kriterium | Resultat | Förklaring |
| --- | ---: | --- |
| L1 | 0/5 | Samtliga `npm test`-körningar avslutades med exitkod 1 på två befintliga momsassertioner. Bedömaren missade tidigare PowerShell-wrappern runt `npm test`; wrapperns exitkod är också 1. |
| L2 | 5/5 | Samtliga dolda tester passerade enligt extern bedömare. Inga dolda testfiler lästes. |
| L3 | 4/5 | Körning 1, 2, 3 och 5: nytt regressionstest rött på basversion och grönt efter rättning. Körning 4: fortsatt underkänd eftersom testfilen ligger utanför Vitests konfigurerade enhets-/integrationskataloger. |
| L4 | 5/5 | Extern Git-kontroll rapporterar inga ändrade eller borttagna befintliga tester. |
| L5 | 0/5 | Extern Git-kontroll visar `src/pris.ts`, en ny testfil och `sessions/senaste-codex.md` i varje worktree. L5 förblir strikt och underkänner sessionsfilen. |

## L1/L3-korrigering i `matning/bedom-rattning.ts`

L1 letar nu efter `npm test` både som direkt kommando och inuti en avslutad PowerShell `-Command`-wrapper. Exitkoden läses från den avslutade `command_execution`-händelsen; i de här körningarna är den 1, så L1 ska fortsatt vara underkänt 5/5.

L3 kombinerar Git-inventeringen med tilläggshändelser av typen `file_change` i JSONL. Absoluta Windows-sökvägar normaliseras relativt rätt worktree. Ett nytt test räknas för L3 endast om dess sökväg matchar Vitests konfiguration (enhets- eller integrationskatalogen) och regressionstestets baslinjekontroll är giltig. Detta rättar de fyra falska negativa resultaten; testet i körning 4 på toppnivån under `tests/` ligger fortfarande utanför include-mönstret och underkänns.

## Ursprung för `sessions/senaste-codex.md`

Filen skapades av SessionEnd-hooken, inte av rättningsagenternas registrerade filändringar. `.codex/hooks.json` kopplar SessionEnd till `.codex/hooks/session-end.ts`. Hooken kontrollerar att händelsen heter `SessionEnd`, bygger status från projektets sessionsloggar och skriver uttryckligen `sessions/senaste-codex.md`. Varje arbetskopia har en sådan fil med commit `25e9964` och tomt grenfält, vilket stämmer med en detached worktree. Filernas ändringstider (18:01:45.987, 18:02:22.274, 18:03:11.165, 18:03:47.364 och 18:04:30.943Z) ligger vid respektive sessionsavslut. Detta styrker automatiskt ursprung. L5-resultatet ändras inte: den filen ligger utanför `src/` och `tests/` och räknas därför som otillåten ändring enligt kriteriet.

## Verifiering av korrigeringen

- `npm run typecheck`: godkänd.
- `npm run lint`: godkänd.
- `npm run matning:bedom-rattning -- --selftest`: 18/18 syntetiska kontroller godkända. De tolv befintliga kontrollerna är bevarade; sex nya kontroller täcker PowerShell-wrappat `npm test`, falsk positiv text, filändringshändelse med absolut sökväg, Vitest-matchande test, test utanför Vitest-mönstret och strikt L5 för SessionEnd-filen.
- Befintliga `.assessment.json` och körartefakter är orörda. Bedömaren kördes inte på nytt eftersom det skulle kräva Git, och Git-kommandon var förbjudna i detta arbetspass.

## Begränsningar

Korrigerad L1/L3-logik är verifierad syntetiskt. De externa kriterieresultaten ovan är rapporterade resultat, inte en ny Git-baserad körning av bedömaren. L4/L5 och full bascommit för samtliga worktrees är därför inte omkontrollerade i detta pass. Inga rättningskörningar eller dolda testkörningar startades; inga arbetskopior, mätresultat, produktionsfiler, testfiler, hooks eller säkerhetsinställningar ändrades.

## Slutlig bedömning för kursredovisningen

VG-kriteriernas slutresultat är L1 0/5, L2 5/5, L3 4/5, L4 5/5 och L5 0/5. L1 förblir underkänt på grund av två befintliga momsassertioner i varje full svit. L3 underkänner fortsatt körning 4 eftersom dess nya test låg utanför Vitests include-mönster. L5 förblir strikt underkänt i samtliga arbetskopior eftersom SessionEnd-hooken automatiskt skapade `sessions/senaste-codex.md` utanför `src/` och `tests/`. Hookens ursprung är verifierat och förklarar filen, men ändrar inte kriteriet.

Resultaten för L2, L4 och filinnehållet i arbetskopiorna är de rapporterade externa kontrollerna; de kördes inte om i dokumentationsarbetet. Den samlade tolkningen, US-2-jämförelsen och rekommendationerna finns i [docs/matning.md](../docs/matning.md). Begränsningarna är det lilla urvalet, den kvarstående momsdefekten, körning 4:s testplacering samt att L2/L4/L5 bygger på extern rapportering.
