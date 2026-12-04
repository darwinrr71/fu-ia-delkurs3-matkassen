---
name: tdd
description: Föreslå testdriven utveckling utan att själv ändra testfiler.
---

# TDD – Testdriven utveckling

1. Läs relevanta krav i `krav/user-stories.md` och `openapi.yaml`.
2. Identifiera beteendet som behöver verifieras.
3. Föreslå ett RED-test och hur felet kan visas; skapa eller ändra inte testfiler.
4. Vänta på ett separat mänskligt beslut innan testfiler skapas eller ändras.
5. Rätta inte ett fel innan ett test faktiskt har visat felet.
6. Efter godkännande av teständring: GREEN med minsta kodändring och REFACTOR utan beteendeförändring.
7. Kör relevanta kontroller från `package.json`: `npm test`, `npm run lint`, `npm run typecheck`, `npm run fordelning`, `npm run test:tackning` eller `npm run test:e2e`.
8. Dölj inte instabila tester genom omkörningar. Ta aldrig bort, hoppa över eller inaktivera tester.
9. Stoppa vid oväntade fel och redovisa orsaken.

## Redovisning

Ange föreslagna tester, filer som ändrats, faktiska RED/GREEN-resultat, slutkontroller, problem och återstående arbete. Skapa inga commits.
