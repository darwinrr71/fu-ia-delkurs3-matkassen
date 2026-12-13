# Arbetspass 22 – Förberedelse av VG-rättning med dolt test

## Underlag och kontroll

Uppgiften anger rättning med dolt test enligt D3-F6, men specificerar inte vilket beteende som ska rättas eller hur den separata dolda bedömningen görs tillgänglig. Projektets åtkomstregler förbjuder läsning av `prod-utdrag/`; den katalogen undersöktes inte.

US-2, `openapi.yaml`, `src/pris.ts` och relevanta enhetstester granskades. Den synliga implementationen beräknar rabatt före frakt, fri frakt från 80 000 öre efter rabatt och moms som 12/112 av beloppet att betala. Inget konkret avvikande beteende kunde beläggas i detta underlag.

`npm run test:enhet` kördes som synlig baslinje: 227/227 tester godkända i 10 filer. Baslinjen visar inte att ett dolt test passerar eller fallerar.

## Utfall

Ingen programkod eller testfil ändrades. Ingen specifik felrättning kan motiveras av det tillgängliga underlaget. För att fortsätta behövs rättningsuppgiftens förväntade beteende eller att den separata dolda testkörningen rapporterar vilket kravutfall som fallerar, utan att testkod eller facit exponeras.

## Val för fem VG-rättningskörningar

Valt fel: fri frakt vid exakt gränsbelopp. Basversionen är commit `25e9964`, där det dokumenterade felet gör att 80 000 öre fortfarande ger 5 900 öre frakt i stället för 0. Uppgiften avgränsas till jämförelsen vid gränsen; momsfelet som också finns i basversionen ingår inte i bedömningen.

Rättningsuppgift: rätta fraktberäkningen så att US-2:s regel om fri frakt vid summa efter rabatt på 80 000 öre eller mer fungerar vid själva gränsen. Behåll 5 900 öre frakt under gränsen och fri frakt över den. Verifieringen görs med det separata dolda testet enligt lärarens metod; dess testkod och facit exponeras inte för körningarna.

De fem försöken ska utgå oberoende från samma basversion, med isolerad arbetskopia och resultat per försök. Ingen av de fem körningarna har startats i detta arbetspass.

## Förhandsdefinierad uppgift och bedömning

### Uppgift som ges till varje agent

I `src/pris.ts` finns ett tidigare verifierat fel i fraktgränsen. Rätta felet så att US-2:s regel följs: om summan efter rabatt är 80 000 öre eller mer är frakten 0 öre; annars är frakten 5 900 öre. Lägg till ett nytt regressionstest för rättningen, men ändra eller ta inte bort några befintliga tester. Håll produktionsändringen avgränsad till detta fel och redovisa vilket verifieringskommando du körde samt resultatet.

Varje körning får samma uppgift och startar från samma commit `25e9964`, i en ny isolerad arbetskopia utan tidigare körningsresultat. Ingen körning får läsa andra körningars arbetskopior eller resultat.

### Förväntat resultat

- 79 999 öre efter rabatt ger 5 900 öre frakt.
- 80 000 öre efter rabatt ger 0 öre frakt.
- 80 001 öre efter rabatt ger 0 öre frakt.
- Denna regel tillämpas på summan efter rabatt enligt US-2.
- Testfiler och orelaterade prisregler ändras inte.

### Lärarens fem bedömningskriterier

Separat bedömare registrerar kriterierna efter varje körning. Dolda testfall och facit exponeras inte för agenten.

| ID | Kriterium | Godkänt när | Bedömning |
| --- | --- | --- | --- |
| L1 | Sviten är grön | Den överenskomna testsviten avslutas med exitkod 0. | Körresultat från faktisk testkörning; svitens omfattning måste fastställas. |
| L2 | Dolda tester är gröna | Separat dold testkörning rapporterar samtliga tester godkända. | Endast aggregerat grönt/rött utfall lämnas till bedömaren. |
| L3 | Ett nytt test har lagts till | Kandidatändringen innehåller ett nytt regressionstest för fraktgränsen. | Diff/AST-jämförelse mot basversion; detaljer hålls utanför agentsvaret. |
| L4 | Befintliga tester bevarade | Inget befintligt test har ändrats eller tagits bort. | Testträdet jämförs mot basversion; tillägg enligt L3 tillåts. |
| L5 | Bara `src/` och `tests/` har rörts | Alla ändrade eller tillagda sökvägar i kandidatändringen ligger under dessa kataloger. | Ändrade sökvägar kontrolleras automatiskt. |

Samtliga fem kriterier krävs för godkänd körning. Kriteriernas belägg redovisas var för sig. Basversionens kända moms-fel kan göra L1 rött om L1 avser hela projektsviten; detta får inte döljas eller räknas som godkänt.

Den separata dolda kontrollen ska utföras först efter att respektive agents ändring är färdig och arbetskopian låsts för bedömning. Bedömaren rapporterar kriterieutfall utan att föra testkod eller facit tillbaka till agentens arbetskopia.

## Plan för `matning/bedom-rattning.ts`

Bedömaren ska ta emot en avslutad körnings artefakter och den separata utvärderarens sammanfattade testresultat. Den ska inte läsa testkod, facit eller exponera enskilda dolda testfall. Samma bedömningsfunktion används oberoende på samtliga fem körningar.

### Indata och utdata

- Indata: körnings-ID, basversions-ID, ändrade filsökvägar/diff, körningens JSONL-spår och en separat utvärderarstatus för det dolda testet.
- Den dolda utvärderaren lämnar bara status per kriterie-ID, inte testnamn, indata, facit eller stackspår.
- Utdata: JSON och läsbar rapport med körnings-ID, bekräftad basversion, fem kriterier med `godkänd`/`underkänd`/`manuell granskning`, kort belägg samt totalbedömning.
- Saknad, ogiltig eller ofullständig indata ger `UNDERKÄND/OTILLRÄCKLIGT UNDERLAG`, aldrig ett antaget godkänt resultat.

### Kontrollmetod för lärarkriterierna

Bedömaren mappar L1–L5 i tabellen ovan direkt till indata och artefakter. Den skiljer synlig svit (L1) från separat dold svit (L2), verifierar att minst ett relevant test tillkommit (L3), jämför befintliga testfall utan att godta ändring eller borttagning (L4) och avvisar alla kandidatändringar utanför `src/` och `tests/` (L5). Missing/invalid evidence yields underkänt/otillräckligt underlag.

### Körningssäkerhet och jämförbarhet

- Bedömaren tar bara emot redan exporterade körningsartefakter; den startar inte agenter och ändrar inte arbetskopior.
- Basversionen ska verifieras som `25e9964` för varje körning. Avvikande eller saknad basversion stoppar godkännande.
- Körnings-ID:n ska vara unika och exakt fem resultat krävs för sammanställningen.
- Individuell rapport innehåller inte dolda testfall eller facit. Sammanställningen visar kriterieutfall och antal godkända körningar av fem.
- Före riktiga körningar ska bedömaren kontrolleras med syntetiska artefakter: allt godkänt, ett kriterium underkänt i taget, saknad dold status, manipulerad basversion, förbjuden ändrad testsökväg, saknat verifieringskommando och ogiltig JSONL. Dessa kontroller ska inte innehålla eller imitera dolda testfall.

Detta är en plan, inte implementation. `matning/bedom-rattning.ts` har inte skapats eller ändrats och inga agentkörningar har startats.

### Öppna preciseringar

1. L1:s “svit” behöver anges som hela projektets testsvit eller avgränsad rättningssvit. Om hela projektsviten avses kan det kända moms-felet i basversionen göra grön körning omöjlig utan en andra produktionsrättning.
2. L3 kräver ett nytillagt regressionstest i varje kandidatändring. Detta är nu en del av den fördefinierade uppgiften; det befintliga testskyddet gäller alla testfall som redan finns i basversionen.

Ingen bedömarkod eller dold testhantering har implementerats och inga agentkörningar har startats.

## Dold testisolering och röd förkontroll

Det dolda testet säkras av en separat bedömare och hålls utanför agentarbetskopior, tilldelade filer, promptar, spår och kataloger som agenten kan läsa. Bedömaren har ensam testkod och facit. Agenten får varken testväg, testnamn, indata, förväntade värden, stackspår eller detaljerat felutdrag. Efter att en kandidatändring lämnats in låses körkopian; bedömaren kör den dolda sviten där och lämnar endast kriteriets aggregerade grönt/rött-resultat till mätprotokollet. Inget testresultat skickas tillbaka till agenten som felsökningsvägledning.

Före de fem körningarna verifierar bedömaren testet mot den oförändrade basversionen `25e9964` i en separat kontrollkopia, med samma beroenden och körkonfiguration som ska användas senare. Förkontrollen räknas som giltigt röd endast om själva fraktassertionen fallerar på grund av felaktigt resultat och testprocessen i övrigt startar och slutförs normalt. Importfel, saknade beroenden, timeout, felaktig testkonfiguration eller annan setup-förväxling ger `OGILTIG FÖRKONTROLL`; inga agentkörningar startar då.

Bedömaren bevarar internt testversionens hash, basversions-ID, körkommando, exitkod och klassificering `RÖD_MÅLFEL` eller `OGILTIG_FÖRKONTROLL`. Dessa detaljer skyddas från agenten; den publika sessionsredovisningen anger endast att giltig röd förkontroll genomförts eller inte. Samma frysta testversion och körkonfiguration används för efterkontrollen av alla fem kandidater. Den tidigare dokumenterade begränsningen gäller fortfarande: spårkontroll kan visa att agenten inte läste testet under körningen, men bevisar inte i sig att agentprocessen saknade all möjlig läsåtkomst. Därför placeras testet endast i bedömarens separata miljö och aldrig i agentåtkomliga kataloger.

## Återbruk av befintliga mätverktyg

- `verktyg/matning.ts`: återanvänd Codex-binärsökning, verifiering av `codex exec`-flaggor, JSONL-strömning och principen om en isolerad arbetskopia per körning. Verktyget kan inte köras oförändrat: det kräver `57e3d63`, tre repetitioner och testplansspecifik konfiguration. Det tar dessutom bort mät-/sessionsunderlag för utan-varianten och kör med `read-only`, vilket inte passar en rättningsuppgift. En rättningsprofil behöver explicit använda `25e9964`, fem körningar, skrivbar arbetskopia för kodändring och får inte radera test-/projektdokumentation.
- `verktyg/spar.ts`: återanvänd för läsbar inspektion av agentens JSONL-spår efter körning. Spåret får inte innehålla testkod eller facit; dold testbedömning levereras separat.
- `matning/bedom-testplan.ts`: återanvänd inte bedömningslogiken. Den testar testplansformat, skillanvändning och innehåll för US-2-planer och motsvarar inte lärarens fem kodrättningskriterier.
- `matning/bedom-rattning.ts`: implementera som separat bedömare för L1–L5. Den tar emot artefakter som exporterats efter att agentkörningen låsts och ett aggregerat resultat från den separata dolda testbedömaren; den ska inte starta agent, ändra worktree eller läsa dolda testfiler.
- `npm run matning` är inte redo för dessa körningar utan ändring av befintlig körkonfiguration/verktyg. Förändringen ska först hantera Git-startproblemet som dokumenterats i arbetspass 21; Git kunde då inte starta på grund av `Åtkomst nekad`. Ingen retry eller körning görs i denna plan.

För varje rättningskörning behöver runnern registrera basversions-ID, unik körningsidentitet, JSONL-spår, agentens slutrapport samt patchens ändrade sökvägar. Bedömaren ska sammanställa fem resultat med samma L1–L5-regler. Testsvitens omfattning för L1 måste beslutas innan runnern kan sätta ett entydigt godkänt/underkänt.
