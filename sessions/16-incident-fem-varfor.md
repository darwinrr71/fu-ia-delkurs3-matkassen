# Arbetspass 16 – Fem varför: incident med saknade beställningar

## Utgångspunkt

Incidenten omfattade sju kunder, sju beställningar, 13 matkassar och sammanlagt 7916 kr. Enligt `sessions/12-incident-tidslinje.md` skapades W46-plocklistan och skickades till köket måndag kl. 00.00 svensk tid (`order.jsonl:121–123`), medan den historiska bryttiden motsvarade måndag kl. 01.00 svensk tid. Sju order godtogs alltså under timmen efter plocklistan men före den historiska bryttiden.

Regressionstestresultaten som användes i analysen är rapporterade i sessionsfilen `sessions/15-incident-regressionstest.md`: historisk commit `e9ab737` gav 1 godkänt och 3 underkända testfall med HTTP 201 i stället för 409; aktuell kod `eb695cd` gav 4 av 4 godkända. Rättningen finns sedan `d43841e` i Arbete 2.

## Fem varför

### Varför 1 – Varför saknades beställningarna i kökets plockunderlag?

**Svar:** Den rapporterade verksamhetsbilden är att köket använde en lista som skapades och skickades kl. 00.00 svensk tid, medan de sju orderna skapades senare, före den historiska bryttiden kl. 01.00. Därmed kunde en order vara giltig enligt tjänstens kontroll men ändå komma efter den lista som köket redan fått.

**Belägg:** `sessions/12-incident-tidslinje.md` och `sessions/13-incident-hypoteser.md` hänvisar till `order.jsonl:121–123` samt orderhändelserna mellan 00.03 och 00.57 svensk tid.

**Säkerhetsgrad:** Hög för tidsordningen i loggarna; medel för att just detta ensamt förklarar vad köket faktiskt packade. Listans fullständiga innehåll och mottagna version är inte verifierade i dokumentationen.

### Varför 2 – Varför godtogs order efter att plocklistan skickats?

**Svar:** Den historiska tjänsten bedömde dessa beställningar som före bryttiden och svarade 201. Regressionstestet mot historisk kod accepterade de tre tidpunkter som förväntades ge 409, däribland incidenttiden.

**Belägg:** De sju orderkontrollerna är dokumenterade i `sessions/12-incident-tidslinje.md`; testresultatet i instruktionen anger 3 historiska fel med `expected 201 to be 409`. Historisk commit `e9ab737` uppges använda måndag 00.00 UTC.

**Säkerhetsgrad:** Hög för historiskt observerat utfall enligt loggar och rapporterat regressionstest. Testets senare assertioner för debitering och plocklista nåddes inte i de tre röda fallen; de särskilda utfallen verifierades där inte.

### Varför 3 – Mikä tekniskt gjorde att order passerade?

**Svar:** Historisk kod käytti bryttidsgräns måndag 00.00 UTC i stället för lokal svensk gräns. I november motsvarar detta måndag 01.00 CET, vilket gav en extra timme där måndagens order loggades `fore_bryttid`.

**Belägg:** Enligt studentens rapporterade GitHub-kodjämförelse använder `e9ab737` måndag 00.00 UTC; rättningen finns i `d43841e` och aktuell `eb695cd` behåller den. `sessions/12-incident-tidslinje.md` anger loggat bryttidsvärde `2026-11-09T00:00:00.000Z` och svensk motsvarighet 01.00.

**Säkerhetsgrad:** Hög enligt kodjämförelsen och den historiska testkörningen så som studenten rapporterat. Historiska kodversioner har inte självständigt hämtats eller körts i detta analysmoment.

### Varför 4 – Varför kunde felet passera kravtolkning och tidigare tester?

**Svar:** Kravet säger ”söndag kl. 23.59” (`krav/user-stories.md:19`) men specificerar inte sekundprecision, gränsögonblick eller uttrycklig tidszon. Befintliga integrationstester täcker enligt tidigare granskning vinter- och sommartid samt fall före och efter gränsen, men de är inte samma incidentfall måndag 00.11 svensk tid. Historiska testresultat före rättningen är inte fullständigt dokumenterade här.

**Belägg:** `sessions/14-incident-felsokare.md` och tidigare granskningsresultat hänvisar till `tests/integration/bestallningar-kontrakt.test.ts:192–230`. Den historiska regressionen rapporteras först i instruktionen till detta pass.

**Säkerhetsgrad:** Medel för att testgapet kring den konkreta incidenttidpunkten bidrog till att felet inte fångades av just den befintliga täckningen. Låg för påståenden om vilka kontroller som kördes historiskt; underlaget visar inte att kontroller saknades generellt. Kravets oklarhet kan ha bidragit till olika tolkningar men bevisar inte i sig varför felet skrevs.

### Varför 5 – Vilka bakomliggande processfaktorer kan ha gjort avvikelsen möjlig?

**Svar:** Möjliga faktorer är att verksamhetsgränsen ”söndag 23.59” inte var operationaliserad till ett entydigt lokalt datum/tidszon och att testerna inte innehöll den exakta incidenttidpunkten eller en historisk jämförelse. Detta är processhypoteser, inte fastställda fakta.

**Belägg:** Kravets ordalydelse, incidentens tidsstämplar och skillnaden mellan historisk och rättad implementation ger stöd för att precisare gränsfall hade varit användbara. Underlaget innehåller inte kravdiskussioner, pull request-granskningar eller fullständig historik över tidigare testkörningar.

**Säkerhetsgrad:** Låg till medel. Det går inte att dra slutsatsen att en viss person eller process utelämnade en kontroll. Analysen är systeminriktad och skuldbelägger inte individer.

## Slutsats

Den tekniska grundorsaken som stöds av kodjämförelse och den rapporterade historiska regressionen är att historisk bryttidskod använde måndag 00.00 UTC. Den gav i svensk vintertid en brytpunkt kl. 01.00 och lät order efter den redan utskickade plocklistan passera. Incidentloggarna visar verksamhetskonsekvensen: sju kunder, sju order, 13 matkassar och 7916 kr berördes. Rättningen från `d43841e` finns kvar i `eb695cd` enligt studentens kontroll.

Detta skiljer sig från processförklaringen: otydlig kravprecision och avsaknad av ett dokumenterat incidentlikt test i den granskade befintliga testmängden kan ha bidragit, men tillgängliga belägg fastställer inte vilka kontroller som faktiskt kördes innan rättningen.

## Kvarstående osäkerheter och lärdomar

- Plocklistans fullständiga innehåll och kökets faktiskt mottagna version är inte verifierade i de citerade sessionsunderlagen.
- Kravet ”söndag 23.59” behöver preciseras för tidszon och sekundgräns, utan att efterhandsändra befintlig tolkning.
- Sessionsfil 15 dokumenterar de historiska och aktuella testresultaten; de är separata från underagentens tidigare analysrapport.
- Nästa aktivitet, **Lindra, bota och förebygga**, bör skilja omedelbar kund-/verksamhetsåterställning från teknisk rättning och långsiktiga förebyggande åtgärder. Inga sådana åtgärder beslutas i detta dokument.
