# Dataskyddsbedömning för testdata

## Uppgifter som systemet hanterar

Matkassen hanterar kundens namn, e-postadress och postnummer för registrering och leverans. Kunden kan också ange allergier så att rätt matkasse kan packas. Allergiuppgifter om verkliga personer beskriver hälsa och är därför känsliga personuppgifter. De ska hanteras varsamt och bara användas för det avsedda packningsändamålet. Projektets verksamhetsunderlag anger dessutom att allergier inte ska förekomma i loggar, testdata eller meddelanden till fel mottagare.

## Data som används i test

Testdatageneratorn i `verktyg/testdata.ts` skapar syntetiska kunder med svenska namn, `example.com`-adresser, postnummer och syntetiska allergier, samt två beställningar per kund. Generatorn använder en seed så att samma indata ger reproducerbar testdata.

Verifierad generering med seed 42 gav 200 kunder, 400 beställningar och 16 kantfall (8,0 %), fördelade på nio kantfallstyper. 35 kunder hade syntetiska allergier. Två genereringar med samma seed gav byte-identiska JSON-filer.

De datadrivna kundtesten skapar sina data direkt i minnet med generatorn. De är inte beroende av den sparade `testdata/data.json`-filen.

## Det vi valde bort, och varför

Testerna använder syntetiska uppgifter i stället för produktionsdata. Därmed behöver testning inte kopiera verkliga kunders namn, kontaktuppgifter, adresser eller allergier till utvecklingsmiljöer och testartefakter. Pseudonymiserade kopior valdes också bort: de skulle fortfarande härstamma från verkliga personuppgifter och kräva kontroller för åtkomst, återidentifieringsrisk och hantering. Generatorn ger kontrollerbara kantfall utan den exponeringen.

## Vem och vad som kommer åt testdatan

Utvecklaren kan använda generatorn och den lokalt skapade filen för utveckling och test. Codex-agenten kan läsa och bearbeta data som görs tillgänglig i arbetsytan; information som skickas i agentens verktygs- eller modellinmatningar kan överföras genom agentens anrop. Därför används endast syntetiska uppgifter i testdata och agentens testarbete.

CI kan komma åt de data som ingår i källkod eller bygg-/testartefakter som CI hämtar och hanterar. `testdata/data.json` ignoreras av Git enligt befintligt mönster `testdata/*.json`, så den lokala genererade filen ska inte följa med i vanliga Git-överföringar. Faktisk CI-konfiguration eller artefaktlagring har inte granskats i denna bedömning.

## Åtkomstregel för `prod-utdrag`

Codex-projektprofilen `matkassen` definieras i `.codex/config.toml` och ärver `:workspace`. Sökvägen `prod-utdrag` har behörigheten `deny`. Studenten startade Codex med kommandot `codex-matkassen`; `/permissions` visade `matkassen (current)`.

Före aktiveringen kunde den syntetiska provfilen `prod-utdrag/permission-probe.txt` läsas. Efter aktiveringen misslyckades ett skalkommandos läsförsök med avslutskod 1. Felutdata innehöll `Access to the path is denied` och även `Cannot find path`. Inget separat filläsningsverktyg fanns tillgängligt. Inga verkliga produktionsuppgifter lästes.

Detta verifierar att det aktuella skalkommandoförsöket nekades. Resultatet visar inte att alla möjliga läsvägar har kontrollerats eller att nekandet entydigt orsakades av behörighetsprofilen. Projektinstruktionerna om att inte läsa `prod-utdrag/`, `.env` eller `../matkassen-original-backup/` är arbetssättsinstruktioner och skiljer sig från det tekniska åtkomstnekandet. `.gitignore` är en versionshanteringsregel, inte i sig en teknisk lässpärr.

## Lagring

Generatorns CLI skriver resultatet till `testdata/data.json`. Filen omfattas av det befintliga `.gitignore`-mönstret `testdata/*.json`. Samma syntetiska dataset kan återskapas med generatorn och samma seed, exempelvis 200 kunder och seed 42. Den lokala filen kan tas bort och återskapas genom att köra generatorn igen.

Ingen fastställd lagringstid eller automatisk radering har dokumenterats. Testerna som anropar generatorn direkt använder data i minnet och behöver inte läsa JSON-filen.

## Öppet

- Om den observerade spärren gäller alla verktyg och läsvägar, och om den entydigt verkställs av profilen, är inte verifierat.
- Hur ska eventuella produktionsutdrag identifieras, skyddas och hanteras utan att läsa dem under denna bedömning?
- Hur verifieras CI:s faktiska åtkomst och hantering av testdata och artefakter?
- Den korrigerade PreToolUse-hookens förmåga att tillåta dokumentationsändringar som nämner testfiler verifierades genom en faktisk uppdatering av sessionsloggen. Samtliga testskydd i den korrigerade hooken verifierades inte på nytt; deras beslut ska inte betraktas som godkända kontroller.
