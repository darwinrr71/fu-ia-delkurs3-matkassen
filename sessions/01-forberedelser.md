# Etapp 0 – Förberedelser

## Utgångsläge

Matkassen hade installerade npm-beroenden och ett nyinitialiserat lokalt Git-repo. Node.js v24.16.0, npm 11.13.0 och Git 2.45.2 samt referensens Git-uppgifter är manuellt verifierade av uppdragsgivaren. Referens: tagg `inlamning`, commit `dfc743f3d85fca57dddb9a27de7f2e446972600f`.

## Återanvänt och anpassat

- Skills `planera`, `granska` och `tdd` mukautades Matkassens kravfiler och tillgängliga npm-kommandon. TDD-skillen tillåter testförslag men kräver separat mänskligt beslut innan testfiler ändras.
- Subagenterna `utforskare`, `testare` och `granskare` anpassades utan modellval så ärvd modellkonfiguration används.
- Relevanta behörighetsregler lades i `.codex/rules/behorigheter.rules`.
- `session-start.ts` och `session-end.ts` kopierades från referensen. Aktuell installation gav ingen verifierbar konfigurationsyta/stöd för Codex hooks, därför är `.codex/hooks.json` tom på aktiva hooks. Endast SessionStart/SessionEnd-filer finns; PreToolUse/PostToolUse/Stop-grindar är inte installerade.
- `AGENTS.md` baseras på `CLAUDE.md` och kompletterar dataskydd, teständringar, evidenskrav och sessionsloggning. `CLAUDE.md` och `.claude/settings.json` bevarades.

## Baslinje

| Kontroll | Resultat | Körtid |
|---|---|---|
| `npm test` | Godkänd: 5 testfiler, 15 tester | 596 ms |
| `npm run lint` | Godkänd | ca 4,4 s |
| `npm run typecheck` | Godkänd | ca 2,4 s |
| `npm run fordelning` | 29 tester: enhet 11 (38 %), integration 4 (14 %), E2E 14 (48 %) | ca 1,3 s |
| `npm run test:tackning` | Godkänd: 5 filer, 15 tester | 489 ms |
| `npm run test:e2e` | Underkänd/hindrad: 14/14 Chromium-fall misslyckades direkt vid browser-start; processen hängde vid avslut och avbröts. Ingen testomkörning gjordes. | minst 40 s, ej normal avslutning |

Täckning: statements 66,52 %, branches 51,17 %, functions 74 %, lines 71,92 %. E2E-felens grundorsak verifierades inte. Chromium installerades inte eftersom inget stöd för det identifierade hindret fastställdes.

## Dataskydd och verifierade begränsningar

Arbetet hölls i Matkassen. Referensläsningen begränsades till riggfiler; referensen ändrades inte. Säkerhetskopian, `.env`, `prod-utdrag/`, applikationskod, tester, krav, API-kontrakt och befintlig CI ändrades inte avsiktligt. Git-status nekades av åtkomstkontrollen, så ändringsstatus kunde inte verifieras med Git. Codex hook-stöd kunde inte verifieras och hooks är därför inte aktiverade. Detta är dokumenterade instruktioner, inte ett påstående om tekniskt blockerad filåtkomst.

## Beslut och återstående arbete

- Inga fel rättades under baslinjen.
- E2E-baslinjens Chromium-startfel behöver utredas separat.
- Git-status behöver verifieras i en miljö där Git får köras.
- Fortsätt därefter med nästa steg i kursprojektet först efter separat uppdrag. Testplan, gen-testdata, felsökare och arbete 1 är inte påbörjade.

## Komplettering av baslinjen

- Chromium installerades med npx playwright install chromium.
- E2E: 14 av 14 tester godkända.
- Körtid: 7,7 sekunder.
- Exit code: 0.
- Totalt: 29 av 29 tester godkända.
- Ingen applikationskod eller testfil ändrades.

