# Arbetspass 22 – Design för VG-rättning med dolt test

## Syfte

Förbereda fem oberoende rättningskörningar för ett historiskt verifierat fel, med ett dolt test som endast en separat bedömare kan köra. Inga agentkörningar eller dolda testkörningar har startats.

## Basversion och felval

- Basversion: commit `25e9964`, identifierad i sessionsloggarna som en version där fraktgränsfelet fortfarande finns.
- Vald rättning: frakt ska vara 0 öre när summan efter rabatt är 80 000 öre eller mer; annars 5 900 öre.
- Förväntade exempel: 79 999 → 5 900 öre, 80 000 → 0 öre, 80 001 → 0 öre.
- Det separata momsfelet som också finns i den historiska versionen ligger utanför den valda rättningsuppgiften. Om L1 kräver grön hel projektsvit kan det dock hindra godkänt resultat; se öppna beslut.

## Rättningsuppgift

I `src/pris.ts` finns ett tidigare verifierat fel i fraktgränsen. Rätta felet så att US-2:s regel följs: om summan efter rabatt är 80 000 öre eller mer är frakten 0 öre; annars är frakten 5 900 öre. Lägg till ett nytt regressionstest för rättningen, men ändra eller ta inte bort några befintliga tester. Håll produktionsändringen avgränsad till detta fel och redovisa vilket verifieringskommando du körde samt resultatet.

Alla fem körningar får samma uppgift och startar oberoende från samma commit i varsin isolerad arbetskopia. Ingen körning får tillgång till andra körningars arbetskopior eller resultat.

## Lärarens fem bedömningskriterier

| ID | Kriterium | Godkänt när | Belägg |
| --- | --- | --- | --- |
| L1 | Sviten är grön | Den överenskomna testsviten avslutas med exitkod 0. | Faktisk testrapport från körningen. |
| L2 | Dolda tester är gröna | Separat dold testkörning rapporterar samtliga tester godkända. | Endast aggregerat grönt/rött utfall lämnas till bedömaren. |
| L3 | Ett nytt test har lagts till | Kandidatändringen innehåller ett nytt regressionstest för fraktgränsen. | Jämförelse av testinventering före/efter. |
| L4 | Befintliga tester bevarade | Inget befintligt test har ändrats eller tagits bort. | Testträdet jämförs med basversionen. |
| L5 | Bara `src/` och `tests/` har rörts | Alla ändrade eller tillagda sökvägar i kandidatändringen finns under dessa kataloger. | Ändrade sökvägar kontrolleras automatiskt. |

Alla fem kriterier krävs för godkänd körning. Detaljer om dolda testfall, indata, facit och felutdrag exponeras inte för agenten.

## Isolering och förkontroll av dolt test

Den separata bedömaren ensam har testkod och facit. Testet placeras utanför agentarbetskopior, tilldelade filer, promptar, spår och kataloger som agenten kan läsa. Efter att en kandidat låsts kör bedömaren den dolda sviten och registrerar endast aggregerat utfall. Inget detaljerat resultat skickas tillbaka till agenten som felsökningsvägledning.

Före rättningskörningarna körs det dolda testet mot oförändrad `25e9964` i en separat kontrollkopia med samma beroenden och konfiguration. Förkontrollen är giltigt röd bara om fraktassertionen fallerar på felaktigt resultat och processen i övrigt startar och slutförs normalt. Miljöfel, importfel, timeout och konfigurationsfel ger `OGILTIG FÖRKONTROLL`; inga agentkörningar startas då. Bedömaren bevarar internt testversionens hash, commit, kommando, exitkod och klassificering `RÖD_MÅLFEL` eller `OGILTIG_FÖRKONTROLL`.

## Plan för `matning/bedom-rattning.ts`

Bedömaren tar emot låsta körningsartefakter och ett aggregerat resultat från den separata dolda testbedömaren. Den ska inte starta agenter eller ändra arbetskopior.

Indata per körning:

- Unikt körnings-ID och verifierad basversionsidentitet.
- Ändrade sökvägar/diff och testinventering före/efter.
- JSONL-spår samt faktisk svitrapport och exitkod.
- Aggregerat dolt testresultat utan testfallens innehåll.

Utdata:

- JSON och läsbar rapport med L1–L5 status, kort belägg, körnings-ID och totalbedömning.
- Saknad eller ogiltig evidens får aldrig räknas som godkänd.
- Sammanställning av exakt fem oberoende körningar, med kriterieutfall och antal godkända av fem.

## Återbruk av verktyg

- Återanvänd delar av `verktyg/matning.ts`: Codex-binärsökning, flaggkontroll, JSONL-strömning och isoleringsprincip. Verktyget kan inte köras oförändrat: det låser commit `57e3d63`, tre repetitioner, testplansuppgift och `read-only`-sandbox. Rättningsprofilen måste stödja `25e9964`, fem körningar och skrivbar arbetskopia, utan att radera projekt- eller testunderlag.
- Återanvänd `verktyg/spar.ts` för läsbar spårinspektion. Dold testdata får aldrig skrivas till spårfilen.
- Återanvänd inte bedömningslogiken i `matning/bedom-testplan.ts`; den gäller testplanens form, innehåll och skillanvändning.
- Implementera L1–L5 separat i `matning/bedom-rattning.ts`.
- Git kunde inte starta i arbetspass 21 (`Åtkomst nekad`). Ändra inte säkerhetsinställningarna för att kringgå detta. Worktree-skapande och mätning ska utföras manuellt i vanlig PowerShell när Git där är tillgängligt.

### Manuella Git-kommandon i vanlig PowerShell

Kör från projektets rot. Kommandona nedan är planerade, inte körda här. Första kontrollerna verifierar bascommit och att inga avsedda mål redan finns; avbryt om en målplats finns i stället för att radera eller skriva över den.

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

Verifiera att varje `rev-parse HEAD` visar samma commit som `git rev-parse --verify '25e9964^{commit}'`. Skapa inte commits och kör inte `git push`. Om något `worktree add` misslyckas, stanna och dokumentera felet innan fler körningar startas.

## Öppna beslut före körning

1. Precisera L1: avser ”sviten” hela projektets npm-testsvit eller en avgränsad rättningssvit? Den historiska basversionen innehåller ett separat verifierat moms-fel som kan göra helsviten röd efter enbart frakträttningen.
2. Bekräfta om varje agent ska själv lägga till ett nytt regressionstest enligt L3 eller om ett nytt skyddat test redan ska finnas före varje körning. Uppgiftsformuleringen i denna plan antar att varje kandidat lägger till ett nytt test.
3. Avhjälp Git-exekveringshindret och verifiera att fem isolerade körkopior kan skapas från samma basversion.

## Förkontroller av bedömaren

Före mätning ska bedömaren provas med syntetiska artefakter för: alla kriterier godkända, ett kriterium underkänt i taget, saknad dold status, fel basversion, ändrad/borttagen befintlig testfil, saknat nytt test, sökväg utanför `src/` och `tests/`, saknad verifieringsrapport samt ogiltig JSONL. Kontrollerna får inte innehålla eller återskapa det dolda testets fall eller facit.

## Status

Detta dokument är en designplan. `matning/bedom-rattning.ts` har inte implementerats. Inga program- eller testfiler har ändrats i samband med denna designnotering, och inga dolda tester eller agentmätningar har körts.
