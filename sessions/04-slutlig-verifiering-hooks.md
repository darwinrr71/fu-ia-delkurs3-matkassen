# Arbetspass 04 – Slutlig verifiering av automatiska hooks

Datum: 2026-12-05.

## Konfiguration och utgångsläge

- `.codex/hooks.json` kopplar PostToolUse till `Bash|apply_patch` och Stop till `.codex/hooks/stop.ts`.
- PostToolUse kör `npm test` för kodändringar under `src/`, `tests/enhet/` och `tests/integration/`.
- Stop kör `npm test` och blockerar avslut när kommandot misslyckas.
- Arbetskopian hade redan ändringar i båda hookskripten och `sessions/senaste-codex.md`; dessa lämnades orörda.

## Röd kontroll via Stop-hook

Fraktjämförelsen ändrades tillfälligt från `>=` till `>` med `apply_patch`.
Stop-hooken återförde kontrollen med meddelandet:

> npm test misslyckades (kod 1). Granska testfelet och fortsätt arbetet. Om ett befintligt test behöver ändras ska agenten förklara varför och studenten göra ändringen.

Vitest rapporterade 49 tester: 46 godkända och 3 underkända. De tre felen gällde frakt vid exakt 80000 öre och kvittovärdena för två snabbkassar (två enhetstester samt ett integrationstest).

## Återställning och PostToolUse

Fraktjämförelsen återställdes till `>=` med `apply_patch`. PostToolUse gav ingen felåterkoppling efter återställningen. Hookskriptet returnerar ytterligare kontext endast vid misslyckade tester; därmed indikerar tyst återkoppling ett lyckat `npm test`, men hookens lyckade testutdata exponerades inte.

Verifiering genomfördes inte manuellt; inga testfiler eller hookfiler ändrades.

## D3-F2 – Slutlig verifiering av PostToolUse

PostToolUse-hooken kompletterades med `additionalContext` vid lyckad testkörning:

> PostToolUse: npm test godkänt.

En tillfällig kommentar lades till i `src/pris.ts` med `apply_patch` och togs sedan bort med `apply_patch`. Vid båda verktygsanropen observerades hookmeddelandet:

> PostToolUse: npm test godkänt.

Det verifierar att PostToolUse automatiskt kör `npm test` även när testerna godkänns. `src/pris.ts` återställdes efter försöket.

Slutkontroller kördes manuellt:

- `npm test`: godkänt, 8 testfiler och 49 tester.
- `npm run lint`: godkänt.
- `npm run typecheck`: godkänt.

Verifieringen genomfördes i den aktuella Codex-sessionen; en ny session krävdes inte.
