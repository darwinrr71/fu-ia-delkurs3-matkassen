# Arbetspass 13 – Incidentanalys: hypoteser

## Syfte och utgångsläge

Aktivitet 3 – ”Vad mer kan det vara?” prövar tre möjliga förklaringar till symptomet utan att låsa sig vid en förutbestämd grundorsak. Underlaget återanvänder tidslinjen i `sessions/12-incident-tidslinje.md` och incidentloggarna från commit `eb695cd`. Ingen källkod har lästs och inga tester har körts i denna analys.

## Hypotes 1 – Den nya versionen

**Innebörd:** versionsbytet i ordertjänsten påverkade plocklisteflödet och bidrog till att de sju orderna saknades.

**Förväntad observation:** bryttidsvärde eller kontrollutfall ändras efter bytet, eller loggarna visar ett avvikande plocklisteutfall.

Ordertjänsten stoppades på version 2.14.0 kl. 2026-11-08 22:41:04.900 UTC / 23:41:04.900 svensk tid och startades på version 2.14.1 kl. 22:41:07 UTC / 23:41:07 svensk tid. Ändringsfältet säger ”Snabbare utskrift av plocklistan” (`order.jsonl:96–97`, korrelations-id `drift`). Bland W46-bryttidskontrollerna finns 35 före och 22 efter versionsbytet. Bryttidsvärdet är oförändrat: `2026-11-09T00:00:00.000Z`; exempel före och efter är `order.jsonl:93` respektive `order.jsonl:99`, båda med `fore_bryttid`.

Plocklistan kördes efter versionsbytet: start 23:00:00.120Z, skapad 23:00:00.480Z med 44 beställningar och sista order b-7457, skickad 23:00:00.900Z (`order.jsonl:121–123`, korrelations-id `jobb-plocklista-2026-W46`). Loggen visar inte hela urvalet eller ett avvikande felutfall. En enda natts loggar räcker inte för att avgöra om versionsbytet förändrade plocklistans urvalslogik.

**Bedömning:** kvarstående som möjlig medverkande faktor, men inte belagd.

## Hypotes 2 – Banken

**Innebörd:** bankens gateway-problem gjorde att betalning och orderregistrering hamnade ur synk.

**Förväntad observation:** drabbade kunder skulle ha avbrutna debiteringar eller en slutförd debitering utan efterföljande skapad order.

Betalningsloggen har 12 `bank_gateway_timeout`-varningar för 10 unika korrelations-id. Åtta anrop återhämtade sig och slutfördes efter timeout; två avbröts efter timeout vid både första och andra försöket. De avbrutna är k-2574 (`req-906135`, `betalning.jsonl:113,116–117`) och k-2112 (`req-d8369e`, `:127,129–130`); båda har `debiterat:false`. Totalt visar loggarna 66 slutförda debiteringar och orderloggen 66 skapade beställningar.

Falskt spår: k-2118 (`req-52240d`) har en timeout vid första försöket (`betalning.jsonl:141`), men andra försöket slutförs (`:142–143`), order b-7458 skapas (`order.jsonl:126`) och bekräftelse skickas (`avisering.jsonl:74`). Det är alltså en varning, inte en avbruten betalning. Ingen av de sju drabbade har en avbruten debitering; samtliga har slutförd betalning och skapad order.

**Begränsning:** loggarna visar gateway-händelser och Matkassens egna registreringar, inte bankens interna systemtillstånd.

**Bedömning:** osannolik som förklaring till incidenten. De två avbrutna debiteringarna gäller andra kunder och förklarar inte de sju drabbade beställningarna.

## Hypotes 3 – Klockan och plocklistans tidsgräns

**Innebörd:** plocklistan skapades före ordertjänstens deadline, och därför kom giltiga order som skapades efter listkörningen inte med i den redan skapade listan.

**Förväntad observation:** plocklistan skapas före deadline; order skapas efter listan men före deadline; W46-begäranden efter deadline avvisas.

Plocklistan startades 2026-11-08 23:00:00.120 UTC / 9 nov 00:00:00.120 svensk tid, skapades 23:00:00.480 UTC / 00:00:00.480 svensk tid och skickades 23:00:00.900 UTC / 00:00:00.900 svensk tid (`order.jsonl:121–123`). I loggen står schemat ”måndag 00:00 Europe/Stockholm”; listan innehöll 44 beställningar och sista order var b-7457.

Ordertjänstens W46-bryttid var 2026-11-09 00:00:00 UTC / 01:00:00 svensk tid, enligt exempelvis `order.jsonl:125` (`req-52240d`). De sju drabbade W46-orderna skapades efter plocklistan och före bryttiden:

| Order | Kund | Kassar | Skapad UTC | Svensk tid | Loggreferens |
|---|---|---:|---|---|---|
| b-7458 | k-2118 | 3 familj | 8 nov 23:03:44.569 | 9 nov 00:03:44.569 | `order.jsonl:126`, `req-52240d` |
| b-7460 | k-2764 | 1 snabb | 8 nov 23:11:09.527 | 9 nov 00:11:09.527 | `order.jsonl:132`, `req-f83605` |
| b-7462 | k-2033 | 1 vego | 8 nov 23:19:52.589 | 9 nov 00:19:52.589 | `order.jsonl:137`, `req-fc962e` |
| b-7463 | k-2907 | 2 vego | 8 nov 23:27:30.499 | 9 nov 00:27:30.499 | `order.jsonl:141`, `req-429882` |
| b-7464 | k-2450 | 3 familj | 8 nov 23:38:14.282 | 9 nov 00:38:14.282 | `order.jsonl:145`, `req-9c8d0b` |
| b-7466 | k-2281 | 2 vego | 8 nov 23:46:03.532 | 9 nov 00:46:03.532 | `order.jsonl:151`, `req-1e4146` |
| b-7467 | k-2615 | 1 snabb | 8 nov 23:57:48.258 | 9 nov 00:57:48.258 | `order.jsonl:155`, `req-303a45` |

Under samma tidsintervall skapades även W47-order, till exempel b-7459 (`order.jsonl:128`); det visar att tjänsten behandlade order för en annan leveransvecka under perioden. Den första loggade W46-begäran som avvisades efter bryttiden är `req-38f553`: orderkontroll `efter_bryttid` kl. 00:04:17.007 UTC / 01:04:17.007 svensk tid (`order.jsonl:157`) och API-svar 409 `BRYTTID_PASSERAD` kl. 00:04:17.008 UTC / 01:04:17.008 svensk tid (`api.jsonl:180–181`).

Loggarna anger att listan innehöll 44 **beställningar**. Larmet anger att köket packade 44 **kassar**. Dessa mått är inte likvärdiga och har inte jämförts mot listans fullständiga innehåll.

**Begränsning:** ingen fullständig plocklistfil eller mottaget innehåll från köket har verifierats. Tidsordningen stödjer hypotesen men loggarna ensamma bevisar inte exakt vad listan innehöll.

**Bedömning:** starkast underbyggda hypotes; grundorsaken är ändå inte verifierad genom reproducerbart test.

## Oberoende kontroll och incidentens omfattning

Studenten har med ChatGPT kontrollerat centrala uppgifter mot GitHub-commit `eb695cd`: versionsbytet och bryttidskontrollernas antal, oförändrat bryttidsvärde, bankvarningar och utfall, antal skapade order, plocklistans tidpunkter, de sju orderna och den avvisade begäran efter bryttiden.

De sju orderna omfattar 13 matkassar: 3 + 1 + 1 + 2 + 3 + 2 + 1. Det är 7 kunder och 7 beställningar, med sammanlagt betalt 791600 öre. Plocklistans loggade 44 beställningar ska fortsatt hållas isär från larmets uppgift om 44 packade kassar.

## Slutsats, begränsningar och nästa steg

**Fakta från loggarna:** versionsbytet skedde före plocklistans körning; deadline-värdet är oförändrat i W46-kontrollerna; plocklisteloggen säger 44 beställningar och sista order b-7457; de sju senare W46-orderna skapades efter listan men före bryttiden; deras betalningar slutfördes; en senare W46-begäran avvisades efter deadline.

**Slutsats:** tidsgapet mellan plocklistekörning kl. 00.00 och orderdeadline kl. 01.00 svensk tid är den starkast underbyggda förklaringen till symptomen. **Antagande som kvarstår:** att order skapade efter listan automatiskt saknas ur den version av listan som köket använder. Listans fullständiga innehåll är inte verifierat.

Bryttidsfelet kan redan ha rättats under Arbete 2. Ingen ny kodändring bör föreslås innan befintliga krav, historisk kod och aktuella tester har granskats. Ett framtida regressionstest ska härledas ur kravet och incidentens faktiska tidpunkt och, om möjligt, köras mot både historisk felaktig kod och aktuell kod. Nästa aktivitet är att anpassa och verifiera underagenten `felsokare` för Codex.
