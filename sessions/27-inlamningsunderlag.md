# Arbetspass 27 – Förbered inlämningsunderlaget enligt D3-F6

## Fillista att bevara och inkludera

### Gemensam metod- och resultatdokumentation

Ta med följande dokument och konfiguration som förklarar uppgift, urval, bedömning, resultat och begränsningar:

- `docs/matning.md`
- `sessions/19-matning-design.md`
- `sessions/20-matning-verktyg.md`
- `sessions/21-matning-resultat.md`
- `sessions/22-vg-design.md`
- `sessions/22-vg-dolt-test.md`
- `sessions/23-vg-verktyg.md`
- `sessions/24-vg-resultat.md`
- `sessions/25-matning-slutsats.md`
- `sessions/26-slutkontroll.md`
- Denna fil: `sessions/27-inlamningsunderlag.md`
- `matning/uppgifter.json` och `matning/vg-uppgift.json`
- `matning/bedom-testplan.ts` och `matning/bedom-rattning.ts`
- `verktyg/matning.ts`

### G-underlag: spår, slutsvar och bedömning

Den slutliga jämförelsen i rapporten använder `us2-med-v2` och `us2-utan`. Ta med respektive JSONL-spår och slutsvar:

- Körnings-ID:n: `us2-med-v2-1`, `us2-med-v2-2`, `us2-med-v2-3`, `us2-utan-1`, `us2-utan-2`, `us2-utan-3`.
- För vart och ett: `matning/korningar/<körnings-ID>.jsonl` och `matning/korningar/<körnings-ID>.md`.

Även de tre äldre med-körningarna behövs för att styrka metodhistoriken i sessionslogg 21 och varför den korrigerade med-varianten infördes:

- Körnings-ID:n: `us2-med-1`, `us2-med-2`, `us2-med-3`.
- För vart och ett: `matning/korningar/<körnings-ID>.jsonl` och `matning/korningar/<körnings-ID>.md`.

Det ger 18 G-filer: nio spår och nio slutsvar. Testplansbedömaren ger kriterieutdata i terminalen och sparar ingen separat assessmentfil för dessa körningar; skapa inte en ny mätning för att fylla den luckan.

### VG-underlag: spår, slutsvar, metadata, bedömningar och extern status

För varje ID `vg-frakt-1`, `vg-frakt-2`, `vg-frakt-3`, `vg-frakt-4`, `vg-frakt-5`, ta med alla fyra befintliga filer:

- `matning/korningar/<körnings-ID>.jsonl` – JSONL-spår.
- `matning/korningar/<körnings-ID>.md` – slutsvar.
- `matning/korningar/<körnings-ID>.meta.json` – bas, körtid och tillgänglig tokenanvändning.
- `matning/korningar/<körnings-ID>.assessment.json` – bedömningsresultat.

Ta dessutom med samtliga elva aggregerade statusfiler:

- `matning/evidens/vg/hidden-basprecheck.json`
- För vart och ett av körnings-ID: `matning/evidens/vg/<körnings-ID>-hidden.json`
- För vart och ett av körnings-ID: `matning/evidens/vg/<körnings-ID>-regression-precheck.json`

Totalt är det 20 VG-filer i `matning/korningar/` och elva statusfiler i `matning/evidens/vg/`. Statusfilerna innehåller status, bascommit, processutfall och körnings-ID, inte testinnehåll eller facit. Körning 4:s ogiltiga regression-precheck och dess assessment ska bevaras oförändrade eftersom de styrker L3-underkännandet.

## Känslighets- och personuppgiftskontroll

Den föreslagna listan skannades efter e-postadresser, telefonliknande svenska mobilnummer, personnummerliknande nummer, vanliga credential-mönster och användarprofilsökvägar. De enda träffarna var e-postadresser i US-2-JSONL-spåren, samtliga på den reserverade exempel-domänen `example.com`. Inga träffar hittades för telefonmönster, personnummermönster, credentials eller `C:\Users\...`-sökvägar. Skanningen skrev inte ut adressdelarna. Exempeladresserna används som syntetisk testdata i spåren.

Detta är en mönsterbaserad kontroll, inte en garanti mot alla former av personuppgifter. En människa bör göra en sista innehållsgranskning av de valda spåren före extern publicering. Innehållet i `matning/dolda/` lästes eller skannades inte och ska inte ingå i inlämningspaketet.

## Isolering av framtida arbetskopior

Inventeringen av de 20 befintliga katalogerna under `.arbetskopior/` visade för varje arbetskopia:

- ingen `matning/dolda/`-katalog;
- ingen `matning/korningar/`- eller `matning/evidens/`-katalog;
- ingen fil vars namn matchar de använda facit-/svars-/assessmentmönstren.

Koden i `verktyg/matning.ts` skapar arbetskopior med `git worktree add --detach` från uppgiftens fast angivna commit; den kopierar inte den aktuella projektkatalogen till arbetskopian. De befintliga arbetskopiorna styrker att materialet saknades i just dessa kopior. Framtida isolering är ändå beroende av att de fasta bascommitsen förblir fria från dold testfil och tidigare svar. Git-trädet för de commitsen verifierades inte i detta pass eftersom Git-anrop var förbjudna.

Före en framtida agentstart bör en mänsklig kontroll bekräfta att den nya worktreen saknar dold katalog och tidigare resultat-/facitfiler, och att den bara innehåller uppgiftsrelevant synligt underlag. Kopiera aldrig `matning/dolda/`, `matning/evidens/vg/`, tidigare `matning/korningar/` eller tidigare svar till agentens arbetskopia. Statusrapporten efter extern bedömning ska endast innehålla aggregerade fält enligt formatet i sessionslogg 23.

## `.gitignore` och vanliga PowerShell-kommandon

`.gitignore` undantar `matning/korningar/` och `.arbetskopior/`. `matning/evidens/vg/`, dokumenten, konfigurationen och bedömarna har ingen motsvarande ignore-regel i den granskade filen. Nedanstående kommandon är endast för vanlig PowerShell vid inlämning. De har inte körts. De lägger bara de angivna artefakterna till indexet; de skapar ingen commit.

```powershell
$includedDocs = @(
  'docs/matning.md',
  'sessions/19-matning-design.md',
  'sessions/20-matning-verktyg.md',
  'sessions/21-matning-resultat.md',
  'sessions/22-vg-design.md',
  'sessions/22-vg-dolt-test.md',
  'sessions/23-vg-verktyg.md',
  'sessions/24-vg-resultat.md',
  'sessions/25-matning-slutsats.md',
  'sessions/26-slutkontroll.md',
  'sessions/27-inlamningsunderlag.md',
  'matning/uppgifter.json',
  'matning/vg-uppgift.json',
  'matning/bedom-testplan.ts',
  'matning/bedom-rattning.ts',
  'verktyg/matning.ts',
  'matning/evidens/vg/hidden-basprecheck.json',
  'matning/evidens/vg/vg-frakt-1-hidden.json',
  'matning/evidens/vg/vg-frakt-1-regression-precheck.json',
  'matning/evidens/vg/vg-frakt-2-hidden.json',
  'matning/evidens/vg/vg-frakt-2-regression-precheck.json',
  'matning/evidens/vg/vg-frakt-3-hidden.json',
  'matning/evidens/vg/vg-frakt-3-regression-precheck.json',
  'matning/evidens/vg/vg-frakt-4-hidden.json',
  'matning/evidens/vg/vg-frakt-4-regression-precheck.json',
  'matning/evidens/vg/vg-frakt-5-hidden.json',
  'matning/evidens/vg/vg-frakt-5-regression-precheck.json'
)
git add -- $includedDocs

$runIds = @(
  'us2-med-1', 'us2-med-2', 'us2-med-3',
  'us2-med-v2-1', 'us2-med-v2-2', 'us2-med-v2-3',
  'us2-utan-1', 'us2-utan-2', 'us2-utan-3'
)
$runFiles = foreach ($id in $runIds) {
  "matning/korningar/$id.jsonl"
  "matning/korningar/$id.md"
}
$vgIds = @('vg-frakt-1', 'vg-frakt-2', 'vg-frakt-3', 'vg-frakt-4', 'vg-frakt-5')
$vgFiles = foreach ($id in $vgIds) {
  "matning/korningar/$id.jsonl"
  "matning/korningar/$id.md"
  "matning/korningar/$id.meta.json"
  "matning/korningar/$id.assessment.json"
}
git add -f -- $runFiles $vgFiles

git diff --cached --name-only
```

Granska utdata från sista kommandot och säkerställ att den inte innehåller något från `matning/dolda/`, `.arbetskopior/` eller andra oavsiktliga artefakter. Kör inte `git add -f matning/korningar/` som katalog, eftersom det skulle inkludera fler filer än den uttryckliga listan.

## Status

Dokumentationen ovan föreslår 18 G-artefakter, 20 VG-körningsartefakter, elva externa statusfiler samt metod- och resultatdokumentationen. Inga artefakter kopierades, redigerades eller lades till Git-indexet. Inga Git-kommandon, mätningar, commits, taggar eller push utfördes.
