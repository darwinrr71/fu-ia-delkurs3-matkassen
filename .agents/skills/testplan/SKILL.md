---
name: testplan
description: Ta fram en kravbaserad testplan för en angiven Matkassen-user story.
---

# Testplan

Ta fram en testplan för angiven user story i `krav/user-stories.md`. Läs kraven, `openapi.yaml` och den kod/test som kraven gäller för kontext, men ändra inga filer. Koden är inte facit för förväntat resultat; härled det från kraven och API-kontraktet.

1. Lista riskerna: vad kan gå fel, för vem och hur märks det? Dela in dem i teknik, data, säkerhet och användning.
2. Bedöm varje risk med sannolikhet 1–3 och konsekvens 1–3 och motivera kort.
3. Lista indata med gränser och ange gränsvärden.
4. Föreslå testfall med id, riskreferens, indata och bestämt förväntat resultat från kravet. Räkna inte ut resultatet med koden.
5. Markera sådant som inte kan avgöras ur kraven med `OSÄKER` och formulera frågan till verksamheten.

## Svar

Svara med två tabeller: **Risker** och **Testfall**. Avsluta med **Frågor till verksamheten**. Föreslå tester, men skapa eller ändra aldrig testfiler.
