# Arbetspass 15 – Verifierat incidentregressionstest

## Syfte och bakgrund

Arbetspasset verifierade bryttidsfelet i incidenten som berör k-2764, beställning b-7460 och korrelations-id `req-f83605`. Anropstidpunkten var `2026-11-08T23:11:09.000Z`, vilket motsvarar `2026-11-09 00:11:09` svensk tid (CET). Incidentloggarna visade HTTP 201, genomförd debitering och skapad beställning.

Studenten verifierade källkoden direkt mot GitHub med hjälp av ChatGPT: historisk commit `e9ab737` använder måndag 00.00 UTC; rättningen finns i `d43841e` och är bevarad i aktuell commit `eb695cd`. Detta är studentens rapporterade kodjämförelse, inte en Git-operation utförd i detta arbetspass.

## Test och testnivå

Det nya integrationstestet finns enligt tidigare genomförande i `tests/integration/incident-bryttid.test.ts`. Integrationstest valdes eftersom incidentutfallet går genom API, betalning, orderregistrering och plocklista. Testet använder syntetiska kunder, styrd klocka, betalningsstub och projektets testserver. Testets förväntade resultat är oberoende av implementationens bryttidsfunktion.

De fyra isolerade fallen för W46:

| Fall                 | Styrd tid                                                             | Förväntat utfall                                                                    |
| -------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Före gränsen         | Söndag `2026-11-08T23:58:59+01:00`                                    | HTTP 201, betald beställning, en debitering och beställningen finns i plocklistan   |
| Vid måndagsgränsen   | Måndag `2026-11-09T00:00:00+01:00`                                    | HTTP 409 `BRYTTID_PASSERAD`, ingen debitering, ingen beställning och tom plocklista |
| Efter måndagsgränsen | Måndag `2026-11-09T00:00:01+01:00`                                    | HTTP 409 `BRYTTID_PASSERAD`, ingen debitering, ingen beställning och tom plocklista |
| Incidentanropet      | `2026-11-08T23:11:09.000Z`, alltså måndag `2026-11-09T00:11:09+01:00` | HTTP 409 `BRYTTID_PASSERAD`, ingen debitering, ingen beställning och tom plocklista |

Kravet säger ”söndag 23.59”, men anger inte exakt sekundprecision inom minuten. Testkommentaren dokumenterar oklarheten utan att lägga till tvetydiga förväntningar.

## Historisk och aktuell körning

| Kodunderlag                     | Genomförande                                                                                                                                                                                         | Rapporterat resultat                                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Aktuell kod med rättningen kvar | Det riktade integrationstestet kördes mot `tests/integration/incident-bryttid.test.ts`.                                                                                                              | Vitest rapporterade 1 godkänd testfil och 4 godkända tester av 4. `PostToolUse`-hooken rapporterade `npm test godkänt`. |
| Historisk kod `e9ab737`         | Studenten skapade manuellt en isolerad kopia utanför huvudprojektet med `git archive` och endast nödvändiga filer, kopierade samma testfil och installerade beroenden med `npm ci --ignore-scripts`. | Vitest 5.1.1 rapporterade 1 godkänt och 3 underkända tester, total körtid 658 ms.                                       |

Det rapporterade historiska körkommandot var:

```powershell
npm test -- --run tests/integration/incident-bryttid.test.ts
```

Söndagens kontrollfall kl. 23:58:59 godkändes. Fallen måndag 00:00:00, 00:00:01 och incidentens 00:11:09 underkändes med `AssertionError: expected 201 to be 409` på rad 75. Därmed nåddes inte de efterföljande assertionerna för debitering och plocklista i de tre historiska fallen. De utfallen är inte separat verifierade för dessa körningar.

Enligt studentens rapport lade installationen i den historiska kopian till 313 paket och rapporterade 6 sårbarheter: 5 moderate och 1 critical. Ingen `audit fix` utfördes. Dessa uppgifter kommer från studentens terminalresultat och ska hållas isär från underagentens tidigare analysrapport.

## Evidens och bedömning

Den historiska körningens tre statusfel visar att den historiska implementationen accepterade anrop som testets oberoende förväntningar anger skulle avvisas efter bryttiden. Tillsammans med incidentloggarnas HTTP 201, debitering och skapade order samt studentens kodjämförelse mellan `e9ab737`, `d43841e` och `eb695cd` stöder reproduktionen den identifierade grundorsaken.

Den aktuella, rättade implementationen klarade enligt rapporterat riktat resultat alla fyra testfallen. Ingen ny produktionskod behövde ändras eftersom rättningen redan gjordes i Arbete 2 och finns kvar i aktuell kod.

## Begränsningar och lärdomar

- Kravets exakta sekundprecision under minuten 23.59 är fortfarande oklar.
- I de tre historiska fall som föll på HTTP-statusen nåddes inte assertionerna för debitering och plocklista.
- Resultaten från de två körningarna är studentens rapporterade terminalresultat. Underagentens incidentrapport var analysunderlag, inte bevis för dessa testkörningar.
- Samma regressionstest återanvändes i den historiska kopian och mot aktuell kod, vilket möjliggjorde en direkt jämförelse utan att återinföra felet i huvudprojektets produktionskod.
- Lärdom: oberoende förväntade resultat och samma test mot historisk respektive rättad implementation ger tydlig evidens, men ett utfall kan bara redovisas för assertioner som faktiskt nåddes.

## Dokumentationsförsök

På begäran att skapa denna sessionslogg försökte Codex först skriva den med en felaktigt formaterad patch; patchen avvisades. Ett efterföljande skrivförsök blockerades av `PreToolUse`-hooken, som klassade operationen som ändring av befintlig testfil. Därför återges dokumentet här i stället, så att studenten kan skapa filen manuellt. Hook, tester, konfigurationer och behörigheter har inte ändrats.
