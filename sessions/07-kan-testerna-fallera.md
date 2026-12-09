# Arbetspass 07 – Kan testerna fallera?

## D3-F4 – Arbete 4, Aktivitet 2

Datum: 2026-12-08.

## Utgångsläge och Aktivitet 1

Vid den manuella kontrollen låg grenen på `main`; `HEAD` och `origin/main` var `d06dcff`. Aktivitet 1 rapporterade `npm test` med 252 godkända tester i 10 testfiler, 0 underkända och tre svaga tester identifierade genom kodgranskning. Git hanteras av studenten eftersom `git.exe` inte finns tillgängligt i agentens miljö. Befintliga hooks och behörighetsprofilen `matkassen` skulle bevaras.

## Mutationsmätning före rättning

Mutationspoängen var 68,75 %: totalt 64 mutanter, 44 dödade, 17 överlevande, 3 utan täckning, 0 timeouts och 0 felmutanter. Körtiden var 8 sekunder. Rapporten är `reports/mutation/mutation.html`, med ändringstid 2026-12-08 18:27:41. Rapportens resultat har kontrollerats; mutationstestet kördes inte om i detta arbetspass.

De 17 överlevande mutanterna i `src/pris.ts` var:

| Rad | Mutatortyp | Mutation |
| ---: | --- | --- |
| 18 | StringLiteral | `""` |
| 19 | StringLiteral | `""` |
| 20 | StringLiteral | `""` |
| 25 | ConditionalExpression | `false` |
| 31 | ConditionalExpression | `false` (4 mutanter) |
| 31 | LogicalOperator | `(!Number.isInteger(antal) || antal < 1) && antal > MAX_KASSAR` |
| 31 | LogicalOperator | `!Number.isInteger(antal) && antal < 1` |
| 31 | BlockStatement | `{}` |
| 32 | StringLiteral | `""` |
| 39 | ConditionalExpression | `false` (3 mutanter) |
| 39 | LogicalOperator | `procent < 0 && procent > 100` |
| 39 | EqualityOperator | `procent >= 100` |

Stryker-anpassningen i konfigurationen är `ignorePatterns: ["prod-utdrag", "prod-utdrag/**"]` samt `symlinkNodeModules: false`. Den senare inställningen löste den rekursiva genomsökningen av `node_modules` genom den skyddade katalogen. Ingen ytterligare konfigurationsändring gjordes här. Stryker fick ett separat `taskkill`-fel vid processstädningen; det dokumenteras som en städningsbegränsning, skild från de rapporterade mutantresultaten.

## Demonstrationer

För varje demonstration sparades originalfilen i en tillfällig säkerhetskopia före ändringen. Testet kördes i ett eget kommando. Källfilen återställdes omedelbart efter körningen. SHA-256-kontroll mot säkerhetskopian bekräftade exakt återställning. Säkerhetskopiorna togs sedan bort. Inga testfiler ändrades eller skapades.

### A – Ogiltigt antal

- Test: `noll kassar går inte att beställa` i `tests/enhet/pris.test.ts`.
- Källrad 31, ursprungligen: `if (!Number.isInteger(antal) || antal < 1 || antal > MAX_KASSAR) {`
- Temporärt: `if (!Number.isInteger(antal) || antal < 0 || antal > MAX_KASSAR) {`
- Körning: `npm test -- tests/enhet/pris.test.ts -t "noll kassar går inte att beställa"`.
- Faktiskt resultat: 1 godkänt, 5 filtrerade; testfilen godkänd. Testet förblev grönt trots att noll accepterades.
- Återställning: verifierad med SHA-256 `3D502E01DAD50EC13D866C3EBC7453DC080DDE90BA0F9D0AD3467DEBEE2C1D6C`.

### B – Felaktig summering

- Test: `en beställning går att summera` i `tests/enhet/pris.test.ts`.
- Källrad 71, ursprungligen: `const attBetalaOre = delsummaOre - rabattOre + fraktOre;`
- Temporärt: `const attBetalaOre = delsummaOre - rabattOre;`
- Körning: `npm test -- tests/enhet/pris.test.ts -t "en beställning går att summera"`.
- Faktiskt resultat: 1 godkänt, 5 filtrerade; testfilen godkänd trots att frakten saknades i beloppet.
- Återställning: verifierad med samma ursprungliga SHA-256 som i A.

### C – Utebliven debitering

- Test: `kunden debiteras när beställningen läggs` i `tests/enhet/bestallningar.test.ts`.
- Källrad 48, ursprungligen: `const kvitto = await this.betaltjanst.debitera(kund.id, summering.attBetalaOre);`
- Temporärt, giltig TypeScript: `const kvitto = { referens: 'temporar-bypass' };`
- Körning: `npm test -- tests/enhet/bestallningar.test.ts -t "kunden debiteras när beställningen läggs"`.
- Faktiskt resultat: 1 godkänt; testfilen godkänd trots att `Bestallningar.lagg` inte debiterade.
- Orsak som verifierades i testfilen: testet anropar mockobjektets `betaltjanst.debitera` direkt och anropar inte `Bestallningar.lagg`.
- Återställning: verifierad med SHA-256 `D184020199D4E7A25EF42A9D73B0FA5AA57F209A0E38D8CA953271574926C147`.

## Agentens förslag och kontroll

Utifrån de tre demonstrationerna föreslår agenten att ett framtida mänskligt beslut kan stärka testerna genom att: (A) kräva att anropet med noll antal faktiskt kastar fel, (B) jämföra summeringens belopp mot fasta förväntade värden, och (C) testa `Bestallningar.lagg` med ett mockat beroende och verifiera debiteringsanropet. Testfilerna ändrades inte. Förslagen kontrollerades mot respektive testkod och källkod: A saknar assertion efter `try`, B kontrollerar endast `toBeDefined`, och C anropar mocken direkt utan att instansiera beställningsklassen.

## Slutlig verifiering

Efter att alla temporära ändringar återställts och backupfilerna tagits bort kördes `npm test`:

- 10 av 10 testfiler godkända.
- 252 av 252 tester godkända.
- 0 underkända.
- Avslutskod 0; körtid 1,36 sekunder.

Källfilernas exakta återställning hade verifierats separat med SHA-256 före slutkörningen. Hookarna behölls. Vid återställningskommandon gav den befintliga PostToolUse-hooken även meddelandet `npm test godkänt`; den uttryckliga slutkörningen ovan är den redovisade slutkontrollen.

## Tekniska avvikelser och återstående arbete

Några verktygsanrop avvisades innan körning på grund av felskrivna arbetskataloger. De berörde inte filer eller testresultat; kommandona kördes därefter med rätt katalog. En sådan återställningsbegäran gjordes omedelbart och lyckades. Inga tillfälliga källändringar återstår.

De tre testförbättringsförslagen inväntar mänskligt beslut och genomförande. Ingen rättning av svaga tester eller permanent programkod ingick. Aktivitet 3 har inte påbörjats.
