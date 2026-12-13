# Arbetspass 25 – Slutlig sammanställning av agentmätningen

## Underlag och avgränsning

Sammanställningen i `docs/matning.md` bygger på sessionsloggarna 19–24, sparade US-2-svar och JSONL-spår, VG-körningsspår och körtids-/tokenmetadata samt de externa L1–L5-resultat som rapporterats i arbetspass 24. Testplansbedömaren kördes på nytt endast mot de sex befintliga US-2-svaren och spåren för att redovisa per-kriterium-poäng; inga agentkörningar eller mätningar startades. Ingen dold testfil lästes.

## Slutsatser

- Med-skill-v2 gav 15/15 form, 5/12 innehåll och 12/12 vägpoäng; utan-skill gav 11/15 form, 3/12 innehåll och 11/12 vägpoäng. Ingen variant hade en helt godkänd körning (0/3 i vardera). Med-resultatet gäller skill tillsammans med en uttrycklig instruktion att läsa den.
- Fem VG-rättningar från bascommit `25e99647814b6219fe51cda8a91af610239dca33` gav L1 0/5, L2 5/5, L3 4/5, L4 5/5 och L5 0/5.
- Samtliga agenter rättade fraktgränsen. Den befintliga momsdefekten gjorde att alla fem fulla sviter blev röda. Körning 4:s nya test upptäcktes inte av Vitest. SessionEnd-hooken skapade en extra sessionsfil i samtliga arbetskopior och bröt därmed det strikta filscopekriteriet trots att den inte var en agentändring.
- Körtider och tokenanvändning finns för VG-körningarna; US-2-körtider saknas. Därför görs ingen jämförelse av total tid eller kostnad mellan skill-varianterna.

## Bedömning mot kursprojektets mål

Dokumentationen redovisar teststrategi, mätmetod, spårbar evidens, resultat och begränsningar. Resultaten visar potential för avgränsad rättning men inte självständig leverans utan kontroll: endast fyra regressionstester uppfyllde upptäcktskravet, ingen full svit blev grön och ingen arbetskopia uppfyllde L5. Mänsklig granskning behövs därför för kravtolkning, svitens befintliga fel, testernas upptäckt och alla filändringar, även automatiska hookändringar.

Fempersonersplanen i `docs/matning.md` är markerad som rekommendation eftersom sessionsunderlaget inte innehöll en särskild mall med verifierbara roll- eller mätvärden. Den skiljer förslag från observerade mätresultat och hittar inte på teamutfall.

## Ändringar och verifiering

Skapad `docs/matning.md`, uppdaterad `sessions/24-vg-resultat.md` med slutlig bedömning och skapad denna sessionslogg. Inga mätartefakter, bedömare, produktionsfiler, tester, skills eller hooks ändrades. Inga dolda tester, Git-kommandon, commits eller push kördes.
