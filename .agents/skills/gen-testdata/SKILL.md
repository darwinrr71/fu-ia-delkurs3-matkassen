---
name: gen-testdata
description: Generera och redovisa syntetiska kunder och beställningar för testning.
---

# Generera testdata

1. Kör `npx tsx verktyg/gen-testdata.ts --antal <antal> --seed <seed>`. Standardvärden är 200 kunder och seed 42.
2. Kontrollera generatorns rapport och att minst fem procent av kunderna är kantfall. Om andelen är lägre ska du stoppa och redovisa avvikelsen.
3. Redovisa rapporten och den seed som användes.
4. Ändra inte kasse- eller antalvikterna utan att redovisa ändringen.
5. Använd endast syntetiska data. Hämta aldrig uppgifter från riktiga kunder och läs aldrig produktionsutdrag eller `.env`.

Filen skrivs till `testdata/data.json`, som är ignorerad av Git.
