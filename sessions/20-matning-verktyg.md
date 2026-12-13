# Arbetspass 20 – Mätverktyg

## Genomförda ändringar

- `verktyg/matning.ts` använder befintlig Codex-konfiguration utan profilen `matning`, med `gpt-6-luna`, `low`, JSONL, ephemeral-körning och separat slutsvar.
- Installerad Codex CLI:s `exec --help` verifierades tidigare för samtliga använda flaggor. De bevarade syntetiska bedömarkontrollerna gav tidigare 12/12.
- Varje mätning körs i en egen worktree. `us2-utan` får skillfilen borttagen före start och arbetskopian saknar `matning/` samt tidigare mätningssessionsdokument.
- Enskild körning: `npm run matning -- us2-med 1` eller `npm run matning -- us2-utan 1`. Utan nummer körs tre körningar av vald variant.

## Windows-sandboxens begränsning

Läsisolering på operativsystemsnivå krävs inte enligt lärarens metod och ingen ytterligare sandboxlösning införs. Codex sandboxen är inte bevis på att processer saknar läsåtkomst till överordnade kataloger eller Git-objekt. JSONL-kontrollen kan visa att skillfilen inte lästes under den registrerade körningen; den bevisar inte att åtkomst saknades.

## Återstående arbete

Ingen agentmätning har startats. Den första enskilda mätningen ska verifiera verkligt JSONL-format och bedömarens tolkning av verktygshändelser. Därefter kan de återstående körningarna startas. Inga konfigurationsfiler, hooks, behörigheter, produktionsfiler, skills eller tester ändrades.
