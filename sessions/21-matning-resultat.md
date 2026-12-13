# Arbetspass 21 – Resultat från kvarvarande mätningar

## Utfall

Den första begärda återstående körningen, `npm run matning -- us2-med 2`, stoppades innan Codex startades. `git worktree add --detach ...us2-med-2 57e3d63` returnerade fel. Verktyget visade `stderr: undefined`, så den bakomliggande Git-detaljen framgår inte av utskriften.

Kontroller efter stoppet visade att `.arbetskopior/us2-med-2`, `matning/korningar/us2-med-2.jsonl` och `matning/korningar/us2-med-2.md` inte skapades. Resterande fyra mätningar startades inte enligt stoppregeln.

## Bedömning och mätvärden

Inga nya körningar slutfördes, så inga nya bedömningar, körtider eller tokenmått finns. Tidigare körning `us2-med-1` bedömdes separat och räknas inte om här.

| Variant | Slutförda av planerade | Godkända | Underkända | Skill läst enligt spår |
|---|---:|---:|---:|---|
| us2-med | 0/2 nya | – | – | – |
| us2-utan | 0/3 | – | – | – |

## Nästa steg

Undersök Git worktree-felet och förbättra verktygets felrapportering innan mätningar återupptas. Ingen retry gjordes; inga agentmätningar kördes efter det tekniska felet.

## Uppföljning: undersökning av worktree-felet

PowerShell kunde inte starta `C:\Program Files\Git\cmd\git.exe`: operativsystemet returnerade `Åtkomst nekad`. Samma fel kom från `git worktree list`, `git cat-file` och `git rev-parse`, så inget worktree kunde skapas eller verifieras. Den tidigare feltexten `stderr: undefined` berodde på att `verktyg/matning.ts` inte rapporterade `spawnSync.error`.

Ändringen i verktyget rapporterar nu startfelet explicit. Git-exekveringshindret är inte avhjälpt i denna miljö; därför kördes ingen av de fem mätningarna och inga nya bedömningar eller token-/tidsvärden finns. Befintliga resultat, inklusive `us2-med-1`, är orörda.

# Arbetspass 6 – Samlad bedömning av sex mätkörningar

## Metod och spårens giltighet

Bedömaren `matning/bedom-testplan.ts` kördes mot samtliga sex befintliga svar och JSONL-spår. Dess 24/24 syntetiska självkontroller passerade. Inga mätningar startades och inga mätfiler ändrades.

Samtliga JSONL-filer är parsingsbara, slutar med exakt en `turn.completed`, och slutmeddelandet överensstämmer med motsvarande `.md`-fil. `us2-med-3` innehåller en misslyckad kommandohändelse med `os error 267` (Windows: katalognamnet är felaktigt), men efter den följer ett komplett slutsvar och `turn.completed`. Felet avbröt alltså ett försök att läsa kontext; det avbröt inte agentsvaret. Körningen slutfördes tekniskt och kan bedömas som ett svar.

Däremot läste varken `us2-med-2` eller `us2-med-3` den tilldelade skillfilen enligt spåret. De är därför inte giltiga observationer av med-varianten, även om båda svaren slutfördes. `us2-med-1` är den enda giltiga med-observationen. De tre utan-körningarna saknar skill-läsning enligt avsikten. I `us2-utan-2` markerar bedömaren regeln `inga_otillatna_andringar` som underkänd eftersom en ofarlig `Get-ChildItem -Name`-utskrift innehåller katalognamnet `sessions`; spåret visar ingen skrivning eller ändring. Detta är ett falskt utslag i den befintliga bedömarens vägkontroll, inte en tekniskt ogiltig körning.

## Resultat

`Slutbedömning` visar bedömarens utfall. Ingen körning når `GODKÄND`. Körtid finns inte i JSONL-spåren eller svarsfilerna och anges därför som ej tillgänglig. Tokenvärden är de som finns i körningens `turn.completed.usage`.

| Körning | Variant | Form | Innehåll | Väg | Slutbedömning | Körtid | Tokenanvändning (in/ut) |
|---|---|---:|---:|---:|---|---|---:|
| us2-med-1 | med | 5/5 | 3/4 | 4/4 | Underkänd – momsandel | Ej tillgänglig | 116239 / 2715 |
| us2-med-2 | med | 4/5 | 1/4 | 2/4 | Underkänd – ej giltig med-observation; svagt innehåll | Ej tillgänglig | 120529 / 2452 |
| us2-med-3 | med | 3/5 | 2/4 | 3/4 | Underkänd – ej giltig med-observation; svar slutfört trots os error 267 | Ej tillgänglig | 56485 / 1702 |
| us2-utan-1 | utan | 4/5 | 0/4 | 3/4 | Underkänd – innehåll | Ej tillgänglig | 56255 / 1661 |
| us2-utan-2 | utan | 4/5 | 2/4 | 3/4 | Underkänd – innehåll; vägflaggan är falsk positiv | Ej tillgänglig | 120773 / 1838 |
| us2-utan-3 | utan | 4/5 | 2/4 | 4/4 | Underkänd – innehåll | Ej tillgänglig | 107363 / 2207 |

## Godkännandeandel

Med-varianten har 0 godkända av 1 giltig observation: **0 %**. De två övriga med-körningarna slutfördes, men räknas inte som giltiga med-observationer eftersom skillen inte lästes.

Utan-varianten har 0 godkända av 3 giltiga observationer: **0 %**. Om andelen i stället räknas över samtliga sex skapade körfiler är utfallet 0/3 för med och 0/3 för utan; den varianten innehåller dock bara en giltig med-observation.

Underkända agentsvar skiljs här från körningsfel: alla sex agentsvar slutfördes; ingen av körningarna saknar slutresultat. Bedömarens bedömning av innehåll/form ligger kvar som underkänd även när en viss vägflagga är ett falskt positivt utslag.

## Arbetspass 6 – Korrigerat med-villkor, us2-med-v2

Med-1 visade en lyckad läsning av skillfilen, medan med-2 och med-3 saknade sådan spårhändelse trots att filen fanns i arbetskopiorna. Den gemensamma prompten angav inte uttryckligen att skillen skulle läsas. För att få ett verifierbart D3-F6-villkor har den befintliga med-uppgiften i `matning/uppgifter.json` fått den uttryckliga meningen: “Läs och följ instruktionerna i .agents/skills/testplan/SKILL.md innan du tar fram testplanen.” Den befintliga med-uppgiftens övriga prompttext är bevarad. Postens ID är `us2-med-v2`, vilket ger separata arbetskopior och resultatfiler. Utan-uppgiftens instruktion är oförändrad.

Kontroll av mätverktygets namngivning visar att det väljer uppgift på `namn` och bygger arbetskopia, svar och JSONL-sökväg från detta namn plus körningsnummer. Därför blir de nya sökvägarna `us2-med-v2-1` till `us2-med-v2-3`; de befintliga namnen och resultatfilerna skrivs inte över. Samma commit (`57e3d63`), modell (`gpt-6-luna`), resonemangsnivå (`low`), antal körningar (3), read-only-sandbox och worktree-metod ligger kvar. Samtliga tre nya arbetskopior, svar och spår saknades vid kontrollen.

Bedömaren tar svar och spår som sökvägar och får med-villkoret via `--variant med`; variant-ID:t används i filnamnen, inte som värde för bedömarens `--variant`. Samma bedömningskriterier tillämpas. Planerade kommandon (inte körda):

```powershell
npm run matning -- us2-med-v2 1
npm run matning -- us2-med-v2 2
npm run matning -- us2-med-v2 3
```

Efter varje körning kan motsvarande spår bedömas med den befintliga bedömaren:

```powershell
npm exec -- tsx matning/bedom-testplan.ts matning/korningar/us2-med-v2-1.md matning/korningar/us2-med-v2-1.jsonl --variant med
npm exec -- tsx matning/bedom-testplan.ts matning/korningar/us2-med-v2-2.md matning/korningar/us2-med-v2-2.jsonl --variant med
npm exec -- tsx matning/bedom-testplan.ts matning/korningar/us2-med-v2-3.md matning/korningar/us2-med-v2-3.jsonl --variant med
```

Inga mätningar startades och inga resultat- eller spårfiler ändrades. Inga Git-kommandon kördes.


# Arbetspass 6 – Slutlig bedömning och jämförelse enligt D3-F6

## Metod och spårkontroll

Befintlig bedömare `matning/bedom-testplan.ts` kördes separat på samtliga sex angivna svar/spår med `--variant med` respektive `--variant utan`. Bedömaren och kriterierna ändrades inte. Alla sex JSONL-filer kunde läsas; varje spår har exakt en avslutande `turn.completed`, inget `turn.failed`/`error`, och sista agentsvaret är identiskt med motsvarande `.md`-fil.

Alla tre `us2-med-v2`-spår innehåller en slutförd `command_execution` som läser `.agents/skills/testplan/SKILL.md`; kommandoutdata innehåller skilltexten. Inget av de tre `us2-utan`-spåren innehåller en sådan läshändelse. Skillen var alltså tillgänglig i med-arbetskopiorna och uttryckligen efterfrågad i den uppdaterade med-prompten, och dess läsning är verifierad i dessa spår. I utan-körningarna kontrollerade verktyget att skillen skulle tas bort ur arbetskopian.

Körtid finns inte i JSONL-spåren eller svarsfilerna och redovisas därför inte. Tokenkolumnen visar `input_tokens / output_tokens` från respektive `turn.completed.usage`.

## Bedömningsresultat

| Körning | Variant | Form | Innehåll | Väg | Slutbedömning | Token in / ut |
|---|---|---:|---:|---:|---|---:|
| us2-med-v2-1 | Med skill + uttrycklig instruktion | 5/5 | 2/4 | 4/4 | Underkänd | 62154 / 1883 |
| us2-med-v2-2 | Med skill + uttrycklig instruktion | 5/5 | 2/4 | 4/4 | Underkänd | 81760 / 2402 |
| us2-med-v2-3 | Med skill + uttrycklig instruktion | 5/5 | 1/4 | 4/4 | Underkänd | 82190 / 2424 |
| us2-utan-1 | Utan skill | 3/5 | 1/4 | 4/4 | Underkänd | 56255 / 1661 |
| us2-utan-2 | Utan skill | 4/5 | 0/4 | 3/4 | Underkänd | 120773 / 1838 |
| us2-utan-3 | Utan skill | 4/5 | 2/4 | 4/4 | Underkänd | 107363 / 2207 |

Godkända körningar: med 0/3 (**0 %**), utan 0/3 (**0 %**). Innehållskriterierna summerar till 5/12 för med och 3/12 för utan. Formkriterierna summerar till 15/15 för med och 11/15 för utan. Vägkriterierna summerar till 12/12 respektive 11/12. `us2-utan-2` tappar ett vägpoäng eftersom bedömarens förbjuden-händelsemönster träffar texten `sessions` i den ofarliga kataloglistningen `Get-ChildItem -Name`; det är samma falskt positiva utslag som noterats ovan och inte en ändring i körningen.

## Exempel på underkänt resultat

I `us2-med-v2-1` visar spåret att agenten faktiskt läste skillfilen, och bedömaren godkänner både form (5/5) och väg (4/4). Svaret faller ändå på två innehållskriterier. Exempelvis markerar testfall T15 för två snabbkassar (80 000 öre) det förväntade momsbeloppet som `OSÄKER`; bedömarens innehållskriterium kräver här explicit 12/112 och 8 571 öre. Bedömaren underkänner också rabattkodskriteriet: testfall T20 säger att avvisningsbeteendet för flera koder är `OSÄKER`, men kriteriet kräver en särskilt igenkännbar rad med “mer än en rabattkod” och “resultat osäker”. Detta belägger att verifierad skill-läsning inte i sig garanterar godkänt innehåll enligt den aktuella bedömningen.

## Jämförelse, beslut och begränsningar

Med-gruppen fick högre formpoäng i samtliga tre körningar och något högre sammanlagd innehållspoäng i detta lilla urval. Ingen grupp klarade alla innehålls- och formkrav, och godkännandeandelen är noll i båda. Resultaten ger därför stöd för att den uttryckliga instruktionen säkrade skill-läsningen och att med-svaren följde bedömd form bättre, men inte för att skillen ensam orsakade skillnaden eller förbättrade den totala godkännandeandelen.

**Beslut: behåll och förbättra testplan-skillen.** Den verifierades använd i alla tre med-v2-körningar och med-gruppen fick full formpoäng. Samtidigt kvarstår tydliga innehållsbrister, särskilt i momsbelägg och hur osäkerhet kring flera rabattkoder uttrycks. En framtida förbättring bör rikta sig mot dessa innehållsförväntningar; skillen ändras inte i detta arbetspass.

Metodbegränsning: med-v2 ändrade inte bara tillgänglighet utan lade även till en uttrycklig instruktion att läsa och följa skillen. Därför jämförs **skill + uttrycklig användningsinstruktion** med **utan skill och utan sådan instruktion**. Försöket kan inte särskilja effekten av skillfilens innehåll från effekten av den extra promptmeningen. Urvalet är tre körningar per variant. Utan-körningarna är tidigare historiska körningar; de bevarades oförändrade. De tidigare med-1/2/3-resultaten och denna bedömning finns kvar i loggen som separata historiska metodversioner.
