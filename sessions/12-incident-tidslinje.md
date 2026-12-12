# Arbetspass 12 – Incidentanalys: tidslinje

## Aktivitet 1 – Verifierat utgångsläge

Enligt studentens manuella PowerShell-kontroll var grenen `main`, commit `eb695cd`, lokal HEAD och `origin/main` överensstämde och arbetskatalogen var ren. Git-kommandon blockerades i Codex; uppgifterna ovan verifierades manuellt av studenten. Den befintliga testkörningen rapporterade 257 godkända tester i 13 testfiler på 1,79 sekunder. Befintliga skyddsregler och hooks behölls.

## Aktivitet 2 – Underlag och larm

Lästa filer: `incident/README.md`, `incident/api.jsonl` (392 loggrader), `incident/order.jsonl` (282), `incident/betalning.jsonl` (296) och `incident/avisering.jsonl` (207). Loggarnas tidsstämplar är UTC. Den 8–9 november gäller svensk normaltid, CET (UTC+1).

Larmet i `incident/README.md` anger att måndag 9 november 2026 kl. 09.12 kontaktade kundtjänst om sju kunder som betalat för en kasse till vecka 46 och fått bekräftelse, men vars order saknades i kökets plocklista. Larmet namnger k-2118, k-2764, k-2033, k-2907, k-2450, k-2281 och k-2615 och uppger att köket packat 44 kassar enligt plocklistan.

## Drabbade order

Beloppen är hämtade från `betalning.jsonl`; tidpunkten i kolumnen är API:ets POST-anrop. Svensk tid är UTC plus en timme.

| Kund | Order | Korrelations-id | Beställningstid UTC | Svensk tid | Leveransvecka | Betalat | Betalningsstatus | Bekräftelse |
|---|---|---|---|---|---|---:|---|---|
| k-2118 | b-7458 | req-52240d | 8 nov 23:03:41 | 9 nov 00:03:41 | 2026-W46 | 209700 öre | Klar, bet-30597; första försöket timeoutade | Skickad |
| k-2764 | b-7460 | req-f83605 | 8 nov 23:11:09 | 9 nov 00:11:09 | 2026-W46 | 45900 öre | Klar, bet-30599 | Skickad |
| k-2033 | b-7462 | req-fc962e | 8 nov 23:19:52 | 9 nov 00:19:52 | 2026-W46 | 60800 öre | Klar, bet-30601 | Skickad |
| k-2907 | b-7463 | req-429882 | 8 nov 23:27:30 | 9 nov 00:27:30 | 2026-W46 | 109800 öre | Klar, bet-30602 | Skickad |
| k-2450 | b-7464 | req-9c8d0b | 8 nov 23:38:14 | 9 nov 00:38:14 | 2026-W46 | 209700 öre | Klar, bet-30603 | Skickad |
| k-2281 | b-7466 | req-1e4146 | 8 nov 23:46:03 | 9 nov 00:46:03 | 2026-W46 | 109800 öre | Klar, bet-30605 | Skickad |
| k-2615 | b-7467 | req-303a45 | 8 nov 23:57:48 | 9 nov 00:57:48 | 2026-W46 | 45900 öre | Klar, bet-30606 | Skickad |

Sammanlagt betalat: **791600 öre = 7916 kr**.

## Kronologi med verifierbara loggreferenser

För varje korrelations-id nedan inträffar i ordning API-anrop, bryttidskontroll, debitering, orderregistrering, API-svar och bekräftelse. Tiderna i tabellen är UTC; motsvarande svenska tider är en timme senare och infaller 9 november. Radintervall visar loggraden/raderna för respektive händelse. Alla orderrader anger vecka 2026-W46 och bryttidsresultatet `fore_bryttid`.

| Kund / korrelations-id | API-anrop och svar | Orderkontroll och skapad order | Betalningshändelse | Bekräftelse |
|---|---|---|---|---|
| k-2118 / req-52240d | 23:03:41.000, 23:03:44.572, 201, b-7458 (`api.jsonl`:138–139) | 23:03:41.007 kontroll; 23:03:44.569 skapad (`order.jsonl`:125–126) | 23:03:41.011 begärd; 23:03:44.011 timeout; 23:03:44.346 nytt försök; 23:03:44.566 klar, 209700 öre (`betalning.jsonl`:140–143) | 23:03:45.395 skickad (`avisering.jsonl`:74) |
| k-2764 / req-f83605 | 23:11:09.000, 23:11:09.530, 201, b-7460 (`api.jsonl`:146–147) | 23:11:09.006 kontroll; 23:11:09.527 skapad (`order.jsonl`:131–132) | 23:11:09.011 begärd; 23:11:09.524 klar, 45900 öre (`betalning.jsonl`:150–151) | 23:11:11.012 skickad (`avisering.jsonl`:78) |
| k-2033 / req-fc962e | 23:19:52.000, 23:19:52.594, 201, b-7462 (`api.jsonl`:153–154) | 23:19:52.004 kontroll; 23:19:52.589 skapad (`order.jsonl`:136–137) | 23:19:52.006 begärd; 23:19:52.584 klar, 60800 öre (`betalning.jsonl`:155–156) | 23:19:54.310 skickad (`avisering.jsonl`:82) |
| k-2907 / req-429882 | 23:27:30.000, 23:27:30.501, 201, b-7463 (`api.jsonl`:159–160) | 23:27:30.003 kontroll; 23:27:30.499 skapad (`order.jsonl`:140–141) | 23:27:30.006 begärd; 23:27:30.496 klar, 109800 öre (`betalning.jsonl`:159–160) | 23:27:32.632 skickad (`avisering.jsonl`:85) |
| k-2450 / req-9c8d0b | 23:38:14.000, 23:38:14.286, 201, b-7464 (`api.jsonl`:163–164) | 23:38:14.006 kontroll; 23:38:14.282 skapad (`order.jsonl`:144–145) | 23:38:14.009 begärd; 23:38:14.275 klar, 209700 öre (`betalning.jsonl`:163–164) | 23:38:14.991 skickad (`avisering.jsonl`:88) |
| k-2281 / req-1e4146 | 23:46:03.000, 23:46:03.534, 201, b-7466 (`api.jsonl`:171–172) | 23:46:03.004 kontroll; 23:46:03.532 skapad (`order.jsonl`:150–151) | 23:46:03.008 begärd; 23:46:03.524 klar, 109800 öre (`betalning.jsonl`:169–170) | 23:46:04.745 skickad (`avisering.jsonl`:92) |
| k-2615 / req-303a45 | 23:57:48.000, 23:57:48.260, 201, b-7467 (`api.jsonl`:177–178) | 23:57:48.003 kontroll; 23:57:48.258 skapad (`order.jsonl`:154–155) | 23:57:48.009 begärd; 23:57:48.251 klar, 45900 öre (`betalning.jsonl`:173–174) | 23:57:49.108 skickad (`avisering.jsonl`:95) |

### Oberoende kontroll av k-2764

Studentens oberoende kontroll mot GitHub-commit `eb695cd` bekräftade agentens uppgifter för `req-f83605`. Samtliga följande loggrader överensstämde:

- `api.jsonl:146–147`: 8 nov 23:11:09.000Z anrop för k-2764; svar 23:11:09.530Z med HTTP 201 och b-7460.
- `order.jsonl:131–132`: 23:11:09.006Z bryttidskontroll för W46, före bryttid; 23:11:09.527Z b-7460 skapad.
- `betalning.jsonl:150–151`: 23:11:09.011Z debitering begärd på 45900 öre; 23:11:09.524Z klar med referens bet-30599.
- `avisering.jsonl:78`: 23:11:11.012Z bekräftelse skickad om tisdag vecka 46.

I svensk tid är dessa händelser 9 november kl. 00:11:09.000, 00:11:09.006, 00:11:09.011, 00:11:09.524, 00:11:09.527, 00:11:09.530 och 00:11:11.012. Händelserna har alltså samma ordning som UTC-tidsstämplarna.

## Observerat symptom, begränsningar och nästa steg

Loggarna visar API-svar 201, orderloggade skapade order, slutförda debiteringar och skickade bekräftelser för samtliga sju korrelations-id. Larmet anger att köket inte ser beställningarna i plocklistan och att 44 kassar packats enligt den listan. Det senare är larmuppgift, inte självständigt bekräftat av plocklistans innehåll.

Plocklistans faktiska innehåll har inte verifierats. Ingen källkod har lästs och grundorsaken är inte fastställd. Loggarna visar inte i detta underlag vad köket faktiskt läste eller vilka order som ingick i den använda listan. Nästa aktivitet är att formulera och undersöka minst tre hypoteser. Ingen rättning eller grundorsaksbedömning görs här.
