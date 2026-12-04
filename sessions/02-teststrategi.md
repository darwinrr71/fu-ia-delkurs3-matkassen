# Arbetspass 02 – Teststrategi (komplettering)

## Underlag

Läste `docs/teststrategi.md`, `krav/user-stories.md`, `openapi.yaml` och den tidigare `sessions/02-teststrategi.md`. Granskade statuskoder/felkoder, postnummergränser, allergier, namnformat och e-postnormalisering mot kraven och kontraktet. Skillens SHA-256 före kompletteringen verifierades som `42568F6D1546D6670EE95E8FF73C9B8F36BEA9735F6C64488F66624311B29C1A`; skillen lämnades orörd.

## Kompletteringar

- Behöll R1–R8 med ursprung Codex; lade till R9–R13 med ursprung ”Granskning med stöd av ChatGPT”. Riskmatrisen har 13 risker och är sorterad efter riskvärde.
- Behöll US-3-testfallen T3-01–T3-13 och lade till testförslag för US-1, US-2 och US-4. Totalt 40 testfall: US-1 10, US-2 14, US-3 13, US-4 3.
- Alla risker R1–R13 har minst ett kopplat testfall.
- Skilde fraktregelns 79999/80000/80001-gränsvärden från huruvida beloppen är uppnåeliga med publicerade kassar/rabattkoder.
- Statuskoder följer OpenAPI där de anges: 201, 400, 404, 409 och 502. Upprepad avbokning och vissa externa fel har inte fullständigt definierat API-svar.
- Kvarvarande OSÄKER-frågor omfattar exakt bryttid/tidszon, e-postnormalisering, namnformat, allergiers packningsrepresentation, fältgränser/postnummerlista, halvt-öre-avrundning, fraktgränsens isolerade testbarhet samt fel vid återbetalning/avisering och svar vid upprepad avbokning.

## Filer och begränsningar

Uppdaterade `docs/teststrategi.md` och `sessions/02-teststrategi.md`. `.agents/skills/testplan/SKILL.md` finns kvar oförändrad. Inga applikations-, test-, krav-, API- eller CI-filer ändrades. Inga tester kördes eller skapades. Git-status kunde inte hämtas eftersom körning av git nekades av åtkomstkontrollen; inga commits eller push utfördes.

## Mänsklig granskning

Granska riskpoäng och ursprung, testfallens förväntade resultat, gränsvärden och de tio frågorna till verksamheten i `docs/teststrategi.md`. Invänta beslut före Arbete 2.

## Slutlig komplettering efter mänsklig granskning

- Bevarade tidigare arbetshistorik och sorterade riskmatrisen strikt fallande efter riskvärde: 9, därefter 6, 4, 3 och 2.
- Lade till R14 som användarens egen observation om en betald order som saknas i plocklistan. Riskbedömning och testfall formulerades med stöd av ChatGPT och godkändes av användaren; detta anges inte som verksamhetsbekräftelse.
- Lade till T1-11 för GET /plocklista: tre betalda beställningar med skilda id för samma vecka ska ge HTTP 200 och exakt dessa tre id.
- Korrigerade T1-02–T1-04 med fullständiga förutsättningar och HTTP 201/status BETALD/meddelande med leveransdag; förtydligade T2-04 belopp och rabattkodens giltighet/första beställning; markerade T2-14 som isolerat avrundningstest och behöll OSÄKER för exakt halvt öre.
- Slutligt antal: 14 risker, 41 testfall (US-1: 11, US-2: 14, US-3: 13, US-4: 3). Samtliga risker R1–R14 har kopplade testfall.
- Kvarstående frågor till verksamheten är de tio som listas i `docs/teststrategi.md`, bland annat exakt bryttid/tidszon, normalisering av e-post, namnformat, allergier, postnummerregler, mittpunktsavrundning, testning av fraktgräns, externa fel och svar vid upprepad avbokning.

Riskvärden kontrollerades mot S × K; riskordningen och testfallsreferenser granskades. Endast `docs/teststrategi.md` och denna sessionslogg ändrades i kompletteringen. Ingen kod/test ändrades och inga tester eller baslinjer kördes.

## Korrigering mot D3-F1 – granskningsunderlag

Underlag: tidigare commit `fc1afed`, användarens återgivning av de aktuella filerna, kursprojektets sida 1–4, D3-F1 (Verksamhetens svar och Arbete 1), kraven och OpenAPI. Relevanta videobilder från 24 november kontrollerades vid cirka 120–125 minuter; ljudet är inte fullständigt verifierat.

De tidigare Codex-försöken lämnade en dubblerad R15, ändrade R10:s betydelse från dubbel återbetalning till dubbel debitering och lämnade flera dokumentkrav ofullständiga. För att undvika ytterligare kreditförbrukning togs en korrigerad dokumentversion fram i ChatGPT. Ingen faktisk Codex-skillkörning tillskrivs denna dokumentkorrigering.

- Dubbletten R15 togs bort i korrigeringsförslaget; R10 återställdes och dubbel debitering lades i R18. Samtliga tidigare id bevarades; R19 och R20 lades till från F1-exempel.
- Verksamhetens åtta punkter och kopplingarna dokumenterades; frågor med svar skiljs från OSÄKER.
- R14, användarens egen observation, bevarades med stöd av V1.
- Statisk dokumentkontroll i korrigeringsmiljön: 20 unika risk-id, 62 unika testfalls-id, riskvärden S × K, fallande riskordning och giltiga riskreferenser. R19 väljs bort från nya riktade test; samtliga övriga risker har testförslag.
- Testförslag per story: US-1 18, US-2 20, US-3 19, US-4 5. Totalt 46 prioriterade, 15 OSÄKER och 1 uppskjutet. Nivå lämnas öppen till F2.
- Riskvärden, bortval och testurval är granskningsförslag som studenten ska godkänna. Inga automatiska tester har körts i denna dokumentkorrigering och inga resultat har hittats på.

Kvar: användaren behöver installera och kontrollera dokumentversionen lokalt, godkänna riskbedömningar och bortval, köra/verifiera `testplan` separat för samtliga fyra user stories, dokumentera verkliga resultat och skapa en ny commit. Sida 4 fylls slutligt först därefter.

## Testplan och prioriterat urval

Fyra separata svar från testplan redovisades: US-1 5 risker/13 testförslag, US-2 7/17, US-3 6/13, US-4 5/9. Totalt 23 riskförslag och 52 testförslag, inte unika eller körda tester. Granskningen mot D3-F1, krav och kontrakt visade att verksamheten besvarar flera av agentens OSÄKER-frågor.

Studenten bad om ett mindre urval enligt F1. Strategin förenklades till 15 risker och 24 prioriterade grupper (en statisk granskning). R8→R5, R12→R11, R13→R10, R16→R6, R20→R9; R14 bevaras. R17 och R19 är motiverade bortval. Samtliga åtta verksamhetspunkter och gränsvärden bevaras. Äldre fullständiga dokument säkerhetskopieras vid installation. Ingen ny agentkörning, testkörning eller kodändring behövdes. Slutlig lokal kontroll och commit återstår.
