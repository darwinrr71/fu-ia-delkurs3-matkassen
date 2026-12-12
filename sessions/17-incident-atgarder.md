# Arbetspass 17 – Lindra, bota och förebygga

## Underlag och status

`Test-Path -LiteralPath 'sessions/15-incident-regressionstest.md'` gav `True`; den avgränsade listningen visade filen. Hänvisningen i `sessions/16-incident-fem-varfor.md` till att fil 15 saknades har rättats.

Incidenten berörde sju kunder, sju beställningar, 13 matkassar och 7916 kr. Tidigare sessionsunderlag anger att plocklistan skapades och skickades måndag 00.00 svensk tid (`order.jsonl:121–123`) och att den historiska bryttiden motsvarade 01.00. Historisk commit `e9ab737` gav 1 godkänt och 3 underkända regressionstestfall; aktuell `eb695cd` gav 4/4 godkända. Rättningen finns från `d43841e` i Arbete 2. Ingen ny produktionskod behövs enligt dessa verifieringsresultat.

## Åtgärdstabell

| Område        | Åtgärd                                                                                                                                                                                                                  | Status och evidens                                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Lindra kunder | Kontakta de sju kunderna, bekräfta orderstatus och erbjud verksamhetsgodkänd kompensation eller återbetalning där leverans inte kan fullföljas. Stäm av samtliga 13 kassar och 7916 kr mot betalnings- och orderposter. | Föreslaget; inget kundkontakts- eller kompensationsutfall har dokumenterats som genomfört.                                            |
| Lindra kök    | Stäm av plocklistan mot betalda W46-order och besluta om kompletterande packning/leverans där det fortfarande är möjligt.                                                                                               | Föreslaget; kökets mottagna lista och faktisk packning är inte självständigt verifierade i underlaget.                                |
| Bota          | Behåll bryttidsrättningen från `d43841e`.                                                                                                                                                                               | Genomförd enligt tidigare resultat; historisk och aktuell kod jämfördes med samma test. Historiskt 1/4 godkänt, aktuellt 4/4 godkänt. |
| Förebygga     | Förtydliga gränsögonblick och svensk tidszon; behåll kontroller för vinter-/sommartid och före/vid/efter gräns; behåll incidentregressionen.                                                                            | Föreslaget. Kravets ”söndag 23.59” har oklar sekundprecision.                                                                         |
| Förebygga     | Övervaka avvisade sena beställningar och jämför antal/belopp betalda order med plocklistans order och kassasummor vid utskick. Larma vid differens och registrera listversion/urval.                                    | Föreslaget; ingen tällainen avstämnings- tai monitorointitulosta ole dokumenterat.                                                    |

## Tidsrisker i närliggande flöden

Avgränsad läsning av `src/bestallningar.ts` visar att både beställning och avbokning använder `arForeBryttid(nu, vecka)`. Avbokningens felväg och återbetalningsordning finns därmed i samma gränsberoende område, men incidentregressionen verifierade beställning, inte avbokning. Detta är en möjlig kvarstående risk, inte ett verifierat avbokningsfel.

`src/rabattkoder.ts` jämför datumstyrda koders sista giltiga tid mot `giltigTill` konstruerad som `T23:59:59.999Z`. Koden och befintliga testmönster avser kalenderdatum, men här har inget separat jämförande test gjorts över UTC/lokal svensk gräns. Ingen bugg fastställs; föreslå endast att kravets avsedda tidszon och sista giltiga ögonblick tydliggörs och täcks av kontroller.

## Riskmatris: före och efter

I `docs/teststrategi.md` var R1 ursprungligen S=3, K=3, V=9; R14 var S=2, K=3, V=6. Uppdateringen behåller dessa före-åtgärdsvärden. R1:s samlade kvarstående värde dokumenteras som S=2, K=3, V=6 eftersom avbokning och exakt kravgräns inte har separat verifierats. För den specifika rättade beställningsbrytpunkten är uppskattningen S=1, K=3, V=3. R14 kvarstår på S=2, K=3, V=6: bryttidsrättningen minskar sen acceptans, men verifierar inte kökets fullständiga lista eller avstämning. Värdena är bedömningar enligt matrisens S×K-modell, inte mätningar. Orelaterade risker lämnades orörda.

## Evidens, begränsningar och nästa steg

Rättningen och regressionen stödjer att bryttidsfelet är åtgärdat i aktuell kod. De visar inte att kundåtgärder genomförts, att kökets historiska mottagna lista innehöll ett visst urval eller att avstämningsövervakning finns. Nästa steg är att precisera kravets gränstid, separat kontrollera avboknings- och rabattdatumgränser samt fastställa verksamhetsåtgärder för berörda kunder. Inga tester kördes i detta arbetspass.
