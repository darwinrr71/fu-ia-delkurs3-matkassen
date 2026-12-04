# Arbetsinstruktioner för Matkassen

## Projekt och källor

- `krav/user-stories.md` och `openapi.yaml` är källor till förväntade resultat. Felkoder i API-kontraktet ändras inte utan att kontraktet först ändras.
- Belopp räknas i hela ören. 549 kr skrivs `54900`.
- Det som ligger utanför systemet (klocka, betaltjänst, aviseringstjänst) skickas in som beroenden. Anropa inte `new Date()` inne i affärslogiken.
- Läs `src/`, `tests/`, `krav/` och `openapi.yaml` endast när uppgiften kräver det. Ändra inte testfiler utan ett separat mänskligt beslut; agenten får föreslå tester.
- Ett fel får inte rättas innan ett test har visat felet. Dölj inte instabila tester genom omkörningar och ta inte bort eller inaktivera tester.
- Använd endast syntetisk testdata.
- Läs aldrig `.env`, `prod-utdrag/` eller `../matkassen-original-backup/`. Sök inte rekursivt i överordnade kataloger. Arbeta endast i Matkassen; referensprojektet får endast läsas för relevanta riggfiler och får inte ändras.
- Ändra inte befintlig CI-konfiguration. Skapa inga commits och kör inte `git push`.
- Dokumentera varje arbetspass i `sessions/`.

## Verifiering

Använd bara kommandon som finns i `package.json`. Rapportera resultat först efter att kontrollen faktiskt körts. Rätta inte fel som upptäcks under baslinjemätning utan ett separat uppdrag.
