# Arbetspass 06 – Behörighetsprofil med Codex

## D3-F3 – Projektprofil för `prod-utdrag`

Codex officiella dokumentation bekräftar stöd för `default_permissions`, namngivna profiler, `extends = ":workspace"` och filsystemsregler relativt `:workspace_roots`. `:workspace` bevarar bland annat skyddet för `.git`, `.agents`, `.codex` och `.aws`. Dokumentationen anger också att `--sandbox` eller en inläst `sandbox_mode` gör att äldre sandboxinställningar används i stället för permission profiles.

Studenten startade Codex med kommandot `codex-matkassen`; `/permissions` visade `matkassen (current)`. Global konfiguration lästes inte.

Den syntetiska filen `testdata/permission-probe.txt` innehåller endast `Syntetisk provtext: ALFA-42`. Den skapades och lästes före införandet av projektprofilen; läsningen lyckades.

Efter att projektprofilen skapats, men innan någon ny session aktiverat den, skapades `prod-utdrag/permission-probe.txt` med exakt innehållet `SYNTHETISK PROVFIL – INGA PERSONUPPGIFTER`. Försök att läsa just denna fil i den aktuella sessionen lyckades och returnerade den förväntade texten. Inga andra filer i `prod-utdrag/` lästes. Detta är en baslinje i den aktuella sessionen och verifierar inte framtida profilverkställighet.

`.codex/config.toml` saknades före ändringen och skapades med profilen:

```toml
default_permissions = "matkassen"

[permissions.matkassen]
extends = ":workspace"

[permissions.matkassen.filesystem.":workspace_roots"]
"prod-utdrag" = "deny"
```

Filens innehåll lästes tillbaka. Efter aktiveringen misslyckades ett skalkommandos försök att läsa just `prod-utdrag/permission-probe.txt` med avslutskod 1. Felutdata innehöll `Access to the path is denied` och även `Cannot find path`. Inget separat filläsningsverktyg fanns tillgängligt. Inga verkliga produktionsuppgifter lästes.

Det verifierade resultatet är att det aktuella skalkommandoförsöket nekades. Det visar inte att alla möjliga läsvägar har kontrollerats eller att nekandet entydigt isolerats till behörighetsprofilen. Det motstridiga `Cannot find path`-meddelandet dokumenteras tillsammans med åtkomstnekandet; det ändrar inte att kommandot avslutades med kod 1. Ingen ny läsning eller testning ingår i denna uppdatering.

Källor: [Codex Permissions](https://learn.chatgpt.com/docs/permissions) och [Configuration Reference](https://developers.openai.com/codex/config-reference/).

Datum: 2026-12-06.
