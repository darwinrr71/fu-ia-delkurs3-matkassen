# Arbetspass 14 – Incidentfelsökning med underagenten felsokare

## Syfte och arbetssätt

Lärarens `felsokare` ska undersöka incidenter ur loggar och söka möjliga grundorsaker med verifierbara belägg, utan att börja med en förutbestämd förklaring. Arbetsstegen är:

1. Tidslinje: ordna relevanta händelser kronologiskt.
2. Avvikelser: jämför drabbade och fungerande anrop.
3. Hypoteser: formulera och rangordna möjliga förklaringar, med belägg för och emot samt falska spår.
4. Verifiering: efter hypoteserna granska krav och avgränsad kod, och föreslå reproducerbart test.

## Anpassning till Codex

Agentdefinitionen anpassades från `.claude/agents/felsokare.md` till `.codex/agents/felsokare.toml` med fälten `name`, `description` och `developer_instructions`. Installerad Codex-version var `0.176.0-alpha.10`. Agentens begränsningar är instruktioner till agenten, inte ett separat tekniskt skrivskydd. Befintlig behörighetsprofil och projektets skyddsregler behölls.

Vid skapandet av agentfilen nekades Codex skrivåtkomst. Studenten skapade därför filen manuellt utan att ändra behörigheter.

## PROMPT 08 – Tillgänglighet och grundverifiering

Första körningen avbröts i huvudkonversationen. Studenten kontrollerade `/subagents` och såg att `felsokare` hade en egen tråd och ett faktiskt svar. Den andra körningen slutfördes med agent-id `/root/felsokare_verifiering_arbete5`. Agenten rapporterade att den läste endast `incident/README.md` med `Get-Content -LiteralPath 'incident/README.md'`.

Den avgränsade uppgiften var att återge larmets symptom och de fyra loggfilerna, skilja larmuppgifter från sådant som inte verifierats och inte slå fast grundorsak. Agenten redovisade sju kunder, de fyra tjänsteloggarna och att larmuppgifterna inte verifierats oberoende.

## PROMPT 09 – Självständig incidentundersökning

Agent-id `/root/felsokare_incident_arbete5`, status slutförd. Uppgiften var att självständigt analysera `incident/README.md` och de fyra incidentloggarna i ordningen tidslinje, avvikelser, hypoteser och verifiering, utan sessionsloggarna 12 och 13. Därefter skulle relevanta krav, aktuell kod och befintliga tester granskas. Inga filer skulle ändras och inga tester köras.

### Agentens rapporterade uppgifter

Agenten identifierade de sju orderna b-7458, b-7460, b-7462, b-7463, b-7464, b-7466 och b-7467 och rapporterade 13 matkassar. Den rapporterade däremot totalsumman som 79 160 kr; den summan är felaktig, se oberoende kontroll nedan.

Agenten rangordnade hypoteserna så här:

1. Historisk bryttidskontroll kan ha släppt igenom order efter kravgränsen: de drabbades anrop var måndag 9 november 00:03–00:57 svensk tid, medan kravet anger söndag 23.59 (`krav/user-stories.md:19`). Loggarna anger `2026-11-09T00:00:00Z` och `fore_bryttid` för de sju (`order.jsonl:126,132,137,141,144,150,154`, enligt agentens första rapportering; korrekt radkontroll nedan).
2. Order kan ha gått förlorade mellan skapande och plocklista, exempelvis vid omstart. Agenten hänvisade till aktuell processlokal `Map` i `src/bestallningar.ts:29–30,62` och plocklisteurvalet `:95–99`, men ingen omstart eller misslyckad plocklisteläsning observerades.
3. Betalningsproblem eller dubbelförsök: agenten noterade två betalningsförsök för en order, men klar betalning, skapad order och bekräftelse för samtliga sju.

Agenten beskrev SMTP-varningen som ett falskt spår men angav felaktigt rad 76 i en mellanrapport. Den rapporterade också packningsstarten kl. 06:00:12Z/07:00:12 svensk tid med 44 beställningar (`order.jsonl:243`). Den föreslog syntetisk kund, styrd klocka och betalningsstub i integrationstest för att kontrollera bryttidsgräns, API-svar, debitering och plocklista. Inget test kördes; agenten slog inte fast grundorsak.

### Filer och kommandon enligt agenten

Agenten rapporterade läsning av `incident/README.md`, `incident/api.jsonl`, `incident/order.jsonl`, `incident/betalning.jsonl`, `incident/avisering.jsonl`, `krav/user-stories.md`, `openapi.yaml`, `src/bestallningar.ts`, `src/leverans.ts`, `src/app.ts`, `tests/enhet/bestallningar.test.ts`, `tests/enhet/leverans.test.ts`, `tests/integration/api.test.ts` och `tests/integration/bestallningar-kontrakt.test.ts`.

Rapporterade kommandon: `Get-Content -LiteralPath`; `Get-ChildItem -LiteralPath ... -File`; avgränsade `Select-String`-sökningar; `Get-ChildItem -LiteralPath 'src','tests' -Recurse -File`. `rg --files incident` misslyckades eftersom `rg` saknades; agenten uppgav att den använde PowerShell i stället. Inga tester, byggen, installationer eller Git-kommandon kördes enligt rapporten.

## Studentens kritiska granskning

Studenten granskade underagentens rapport mot GitHub-commit `eb695cd` med hjälp av ChatGPT. Följande korrigeringar och kompletteringar noterades:

- Agentens `79160 kr` är fel. Korrekt belopp är **791600 öre / 100 = 7916 kr**. Omfattningen är **sju kunder, sju beställningar och 13 matkassar**.
- Agenten utelämnade plocklistans start, skapande och utskick vid kl. 00.00 svensk tid i `order.jsonl:121–123`. Packningsstarten kl. 07:00:12 svensk tid i `order.jsonl:243` är korrekt, men en annan händelse.
- SMTP-varningen finns på `avisering.jsonl:80` och den efterföljande bekräftelsen på rad 81 för `req-b29110`, kund k-2395; rad 76 var felaktig referens.
- Korrekt W46-bryttidskontroll för de sju orderna finns i `order.jsonl:125,131,136,140,144,150,154`. Motsvarande skapade order finns på `:126,132,137,141,145,151,155`.
- Versionsbytet i `order.jsonl:96–97` skedde före de sju beställningarna. Ingen senare omstart som förklarar deras bortfall har belagts.
- Kravet i `krav/user-stories.md:19` anger söndag kl. 23.59. Aktuell `src/leverans.ts:39–75` använder `Europe/Stockholm`. Befintliga `tests/integration/bestallningar-kontrakt.test.ts:192–230` täcker redan vinter- och sommartid. Exakt tolkning av minuten 23.59 behöver kontrolleras.

Detta avsnitt skiljer studentens rapporterade granskning från underagentens resultat; GitHub-kontrollen gjordes av studenten och är inte en operation som underagenten rapporterade.

## Lärdomar, begränsningar och nästa aktivitet

Underagenten fungerade och följde i huvudsak metodiken genom att formulera hypoteser före kodgranskning. Den rapporterade dock fel belopp, vissa felaktiga loggreferenser och en ofullständig tidslinje. Mänsklig granskning behövs för att kontrollera aritmetik, referenser och att relevanta händelser inte saknas.

Under arbetet uppstod tillfälliga Codex-problem med meddelandena `No active thread is available` och avbruten konversation. Funktionen `codex-matkassen` och dess konfiguration behölls. Den exakta tekniska orsaken fastställdes inte.

Nästa aktivitet är att utforma och köra regressionstest mot historisk och aktuell kod utan att återinföra felet permanent. Befintliga tester täcker redan vinter- och sommartid, men något nytt regressionstest har ännu inte körts. Historiskt incidentbeteende och aktuell implementation måste hållas isär; den historiska tjänstens exakta beteende är inte fastställt enbart av den aktuella koden eller loggarna.
