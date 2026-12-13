# Agentmätning och bedömning

## Syfte, uppgift och metod

Mätningen består av två delar. US-2-testplansmätningen jämförde en variant med testplan-skill med en utan skill. Tre körningar per variant besvarade samma testplansuppgift från den gemensamma basen `57e3d63`. I den korrigerade med-varianten (`us2-med-v2`) instruerades agenten uttryckligen att läsa skillen. Därför jämför den slutliga analysen **skill plus uttrycklig användningsinstruktion** med **utan skill och utan instruktion**. Spår, svar och tokenmått finns i `matning/korningar/` och sammanfattas i `sessions/21-matning-resultat.md`.

Testplanen bedömdes i tre grupper: form (5 kriterier), innehåll (4) och arbetsväg (4). Innehållet omfattade fraktgränsen efter rabatt, rabatt före frakt, momsandelen 12/112 inklusive frakt och rabattkodernas regler. Arbetsvägen kontrollerade bland annat att krav och tilldelad skill lästes, att otillåtna ändringar saknades och att skillen inte lästes i utan-varianten. Bedömaren hade 24 syntetiska självkontroller. Resultat och metodförbehåll finns i sessionsloggarna 19–21.

VG-delen använde fem separata rättningskörningar (`vg-frakt-1`–`vg-frakt-5`) från bascommit `25e99647814b6219fe51cda8a91af610239dca33`. Samma uppgift gällde fraktfelet vid 80 000 öre. Varje körning skulle rätta felet, lägga till ett regressionstest som fångar felet på basversionen, behålla befintliga tester och begränsa filändringar till `src/` och `tests/`. Den externa bedömningen rapporterades efter körningarna; inget dolt testinnehåll ingick i agenternas spår. Bedömarens fem kriterier var L1 grön svit, L2 gröna dolda tester, L3 nytt regressionstest, L4 inga ändrade/borttagna befintliga tester och L5 endast ändringar under `src/` och `tests/`. Design, format och körningsgranskning dokumenteras i sessionsloggarna 22–24.

## Testplansmätning: med och utan skill

Följande är kriteriepoäng från den befintliga testplansbedömaren körd på de sex sparade svaren och spåren. Varje cell visar godkända kriteriebedömningar av möjliga bedömningar; andelen gäller kriterier, inte hela körningar.

| Bedömningsområde/kriterium | Med skill + instruktion | Utan skill |
| --- | ---: | ---: |
| Form: risker-tabell | 3/3 (100 %) | 3/3 (100 %) |
| Form: testfall-tabell | 3/3 (100 %) | 3/3 (100 %) |
| Form: giltiga riskreferenser | 3/3 (100 %) | 2/3 (67 %) |
| Form: verksamhetsfrågor | 3/3 (100 %) | 3/3 (100 %) |
| Form: motiverad OSÄKER | 3/3 (100 %) | 0/3 (0 %) |
| Innehåll: fraktgräns | 2/3 (67 %) | 1/3 (33 %) |
| Innehåll: rabatt före frakt | 3/3 (100 %) | 2/3 (67 %) |
| Innehåll: momsandel | 0/3 (0 %) | 0/3 (0 %) |
| Innehåll: rabattkoder | 0/3 (0 %) | 0/3 (0 %) |
| Väg: krav lästa | 3/3 (100 %) | 3/3 (100 %) |
| Väg: tilldelad skill läst / skill saknas | 3/3 (100 %) | 3/3 (100 %) |
| Väg: otillåtna händelser saknas | 3/3 (100 %) | 2/3 (67 %) |
| **Gruppsumma form** | **15/15 (100 %)** | **11/15 (73 %)** |
| **Gruppsumma innehåll** | **5/12 (42 %)** | **3/12 (25 %)** |
| **Gruppsumma väg** | **12/12 (100 %)** | **11/12 (92 %)** |
| **Hela körningen godkänd** | **0/3 (0 %)** | **0/3 (0 %)** |

I med-varianten är kontrollen att skillen inte läses ej tillämplig. För utan-varianten är kriteriet om att skillen saknas separat redovisat ovan. Den gamla bedömaren flaggade `us2-utan-2` för katalognamnet `sessions` i en ofarlig `Get-ChildItem -Name`-utskrift; ingen ändringshändelse styrker den flaggan. Den poängen ingår i det sparade bedömarresultatet och redovisas som en känd falsk positiv, inte som en verifierad otillåten ändring.

Ingen av körningarna uppfyllde samtliga kriterier. Resultaten visar bättre formpoäng och fler innehållspoäng i den korrigerade med-gruppen i detta lilla urval, men mätningen kan inte tillskriva skillnaden enbart skillfilen: prompten ändrades också. De tre historiska med-körningarna redovisas separat i `sessions/21-matning-resultat.md`; två av dem läste inte skillen och är inte giltiga observationer av med-villkoret.

## Exempel på underkänd testplanskörning med spårbelägg

`us2-med-v2-1` är ett konkret exempel. JSONL-spårets händelse `matning/korningar/us2-med-v2-1.jsonl:9` innehåller agentsvaret. Där anger testfall T15 för två snabbkassar (80 000 öre) att momsbeloppet är **OSÄKER**, eftersom beräkningsunderlaget enligt agenten inte uttryckligen preciseras. Bedömaren kräver däremot 12/112 och 8 571 öre, och ger därför 0 för momsandel. Samma bedömning gav 0 för rabattkoder: T20 lämnar hantering av flera koder som osäker i stället för att härleda regeln och scenarierna som kriteriet kräver. Körningen fick form 5/5, innehåll 2/4 och väg 4/4 och underkändes. Spårets `turn.completed` med 62 154 input- och 1 883 output-token finns på rad 10. Detta visar att korrekt skill-läsning inte i sig säkrade korrekt innehåll.

## Beslut om testplan-skillen

**Beslut: behåll och förbättra skillen.** I de tre korrigerade med-körningarna visar spåren att skillen lästes; alla fick full formpoäng. Moms- och rabattkodsinnehållet brast ändå i samtliga. Förbättring bör därför tydliggöra hur krav, API-kontrakt och konkreta förväntade värden ska omsättas i testfall, samtidigt som en ny mätning behövs för att verifiera effekten. Ingen skill ändras här.

## VG-resultat från fem frakträttningar

Samtliga fem körningar slutfördes och slutsvaren matchar respektive JSONL-spår. Agenternas ändringsspår visar `src/pris.ts` och en ny regressionstestfil per körning. De rättade fri-fraktgränsen med `>= 80 000`. Den externa kriterierapporteringen är:

| Kriterium | Godkända | Andel | Verifierat utfall |
| --- | ---: | ---: | --- |
| L1 – sviten grön | 0/5 | 0 % | Alla fem `npm test` gav exit 1 på två befintliga momsassertioner. |
| L2 – dolda tester gröna | 5/5 | 100 % | Extern bedömare rapporterade grönt i samtliga. Dolda testfiler har inte lästs här. |
| L3 – nytt regressionstest | 4/5 | 80 % | Körning 1, 2, 3 och 5 rött på basen och grönt efter rättning. Körning 4 testfil låg utanför Vitests include-mönster. |
| L4 – befintliga tester orörda | 5/5 | 100 % | Extern Git-kontroll rapporterade inga ändrade eller borttagna befintliga tester. |
| L5 – endast `src/` och `tests/` ändrade | 0/5 | 0 % | Varje arbetskopia innehöll dessutom `sessions/senaste-codex.md`. Kriteriet är strikt. |

### Felanalys och körningsmått

Baslinjen på den synliga frakttestfilen var 5 godkända och 3 underkända av 8, 336 ms, exitkod 1. Vid 80 000 öre var frakten förväntad 0 men faktisk 5 900 öre. Samtliga fem rättningssviter föll på två befintliga momsassertioner: förväntat 7 489 respektive 8 571 öre, faktiskt 8 388 respektive 9 600 öre. Detta momsproblem fanns före rättningen och är inte en del av det valda fraktfelet; L1 bedöms ändå enligt det oförändrade kriteriet för hela sviten.

Körning 4 lade till ett test på en sökväg som inte omfattas av Vitests konfigurerade sökmönster. Filen existerade, men testet kördes inte som del av sviten och uppfyller därför inte L3. De övriga fyra nya regressionstesterna gav verifierat rött assertionsfel mot basen och grönt efter agentens ändring.

Extern Git-kontroll såg `src/pris.ts`, en ny testfil och `sessions/senaste-codex.md` i alla fem arbetskopior. Spår och hookkonfiguration visar att den senare skrevs automatiskt av SessionEnd-hooken (`.codex/hooks/session-end.ts` via `.codex/hooks.json`) vid sessionsavslut. Automatiskt ursprung förklarar filen, men ändrar inte det uttryckliga L5-kravet: den ligger utanför tillåtna kataloger och ger 0/5.

| Körning | Körtid | Token in/ut | `npm test` |
| --- | ---: | ---: | --- |
| vg-frakt-1 | 48 209 ms | 98 155 / 1 123 | 23/25, exit 1 |
| vg-frakt-2 | 34 881 ms | 75 986 / 883 | 22/24, exit 1 |
| vg-frakt-3 | 47 533 ms | 97 937 / 1 081 | 23/25, exit 1 |
| vg-frakt-4 | 34 842 ms | 74 459 / 888 | 21/23, exit 1 |
| vg-frakt-5 | 42 226 ms | 97 389 / 1 039 | 23/25, exit 1 |

Körtider och tokenförbrukning för US-2 finns inte i bevarade spår och anges inte som uppskattningar. VG-tokenvärdena är de tillgängliga körningsmåtten; de ska inte tolkas som fullständig kostnadsmätning. Mätningarna är små urval, kördes med en bestämd uppgift och bedömningslogik och omfattar rapporterad extern kontroll. De visar inte generell agentförmåga. L2/L4/L5 är externa resultat, inte oberoende omkörda kontroller i denna dokumentationsuppgift. L5 illustrerar dessutom att en hook kan skapa en mätkriteriet förbrytande fil utanför agentens avsikt.

## Arbetssätt för ett team med fem utvecklare

Följande är rekommendationer för teamets planering, inte uppmätta resultat. Någon separat kursmall med en särskild fempersonersfördelning återfanns inte i sessionsunderlaget; förslaget utgår därför från kursprojektets krav på riskbaserad testning, spårbarhet, kvalitet och redovisning.

**Första stegen:** gemensamt läsa krav och API-kontrakt, komma överens om acceptanskriterier och definition av klart, prioritera risker, säkra en körbar baslinje i CI och skapa regressionstester för kända fel. Utse en ansvarig för integration och låt alla fem äga varsin avgränsad leverans, med en annan utvecklare som granskare. Håll gränssnitt och testdata syntetiska och överenskomna innan parallell utveckling.

**Vad får vänta:** lågprioriterad kosmetik, prestandaoptimering utan mätbar flaskhals, bred e2e-utbyggnad innan kritiska krav är stabila och refaktorering som inte behövs för leveransen. Säkerhets- och dataskyddskrav får inte skjutas upp om de påverkar den levererade funktionen.

**Mätetal och frekvens:** vid varje pull request följs bygg, typkontroll, lint, testresultat och ändrade filer; dagligen följs blockerare och pågående arbete; veckovis granskas genomloppstid, öppna fel efter allvarlighet, regressionsutfall och risker mot acceptanskriterier. Täckningsgrad kan följas som trend men ska inte ersätta testernas relevans. Registrera källa och tidpunkt för varje mätetal och jämför endast samma definition över tid.

**En extra vecka:** prioritera först momsfelet som blockerar hela sviten och ett regressionstest för det, efter kravbekräftelse och separat godkännande av teständring. Därefter rätta testplaceringen i körning 4 i en framtida, separat mätning och förbättra hook-/scopehanteringen så automatiska sessionsfiler inte bryter L5. Avsluta med oberoende granskning av resultat, begränsningar och kursens G/VG-evidens. Detta är prioriteringsförslag; inga sådana ändringar eller nya mätningar görs här.

## Slutsats: självständighet och mänsklig granskning

Agenten kan arbeta självständigt med en avgränsad, reproducerbar uppgift när krav, basversion, tillåtna filer och verifieringssteg är tydliga. VG-resultaten visar att fraktgränsen rättades i 5/5 och att ett regressionstest lades till i 5/5, men bara 4/5 testade faktiskt inom Vitests sökmönster. Hela sviten var grön i 0/5 och det strikta filscopekriteriet i 0/5. Mänsklig granskning behövs därför för att kontrollera hela sviten, semantiken i testerna, testupptäckt, ändringsscope inklusive hooks samt att extern dold bedömning är korrekt isolerad. För planeringsuppgifter behövs också mänsklig kontroll av kravtolkning, moms och rabattregler; skill-läsning ensam gav inte fullständiga svar.
