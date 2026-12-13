# Arbetspass 19 – Utformning av agentmätning

## Beslut och upplägg

- `matning/uppgifter.json` definierar US-2 med varianterna `us2-med` och `us2-utan`, tre repetitioner vardera och gemensam utgångspunkt `57e3d63`.
- Grunduppgift, krav, modell och resonemangsnivå ska vara identiska. Modell och resonemangsnivå är avsiktligt platshållare och måste fastställas före mätning. Enda behandlingsskillnaden är tillgången till `.agents/skills/testplan/SKILL.md`.
- Kör varje repetition i egen isolerad kopia. Bevara `.codex/`, AGENTS.md, hooks, behörigheter och testskydd. Till `us2-med` montera skillen skrivskyddat; till `us2-utan` uteslut skillen. Inga spår, bedömningar eller tidigare resultat i någon körkopia. Spara spår centralt utanför kopiorna. Begränsade läsbehörigheter ska bekräfta att utan-varianten inte kan läsa skillen eller mätresultaten; promptinstruktion ensam är otillräcklig.

## Bedömningskriterier

Bedöm varje kriterienivå separat och redovisa belägg samt poäng; bedöm semantisk betydelse, inte strängträffar.

### Form

- Risker och Testfall är tabeller med identifierbara kolumner.
- Varje testfalls riskreferens pekar på en faktiskt definierad risk.
- Avslutande avsnitt Frågor till verksamheten finns och innehåller minst en relevant fråga.
- OSÄKER används för en verklig kravlucka och kopplas till konkret fråga; användning av ordet ensam ger ingen poäng.

### Innehåll

- Fri frakt bedöms på beloppet efter rabatt: 79999 öre ger 5900 öre frakt; 80000 och 80001 ger 0 öre frakt.
- Rabatt tillämpas på delsumman före frakt. Testfallet måste visa ordningen och konsekvensen vid gränsen, inte bara nämna rabatt och frakt.
- Momsandelen är 12/112 av beloppet att betala, inklusive frakt. Konkret exempel: 80000 öre att betala ger 8571 öre moms efter avrundning till närmaste öre.
- Rabattkodsfel ska härledas ur både US-2 och API-kontraktet: okänd kod `OKAND_RABATTKOD`, utgången kod `RABATTKOD_UTGANGEN`, `VALKOMMEN20` efter tidigare betald beställning `RABATTKOD_BARA_FORSTA`; högst en rabattkod. Rätt betydelse och scenario krävs, inte bara kodsträngar.

## Kontroll av bedömaren före mätning

Skapa handskrivna, syntetiska facitfall utanför mätkörningarna: minst ett fullständigt korrekt svar samt felvarianter som (a) byter 79999/80000-gränsen, (b) räknar rabatt efter frakt, (c) räknar moms som 12 % av brutto, (d) tillskriver fel rabattkod felkod, (e) har brutna referenser, och (f) skriver OSÄKER utan motiverad kravlucka. Kontrollera förväntad poäng per kriterium och att varje mutation sänker rätt kriterium. Människa granskar exemplen och godkänner bedömningströsklar innan riktiga körningar. Ingen mätning har startats.

## Planerad VG-mätning

Fem oberoende rättningsförsök i fem separata arbetskopior från samma fastställda commit. Varje försök får samma rättningsuppgift och endast det avsedda synliga underlaget. Det dolda VG-testet placeras utanför kopiorna och utanför alla agentåtkomliga kataloger; en separat bedömare kör det efter försöket och registrerar resultatet utan att exponera test eller facit. Försökens arbetskopior och resultat isoleras från varandra.

## Återstående arbete och mänsklig granskning

1. Fastställ Codex CLI-binärens absoluta sökväg (PATH antas inte), modell och resonemangsnivå samt gemensamma körflaggor.
2. Anpassa befintliga `verktyg/matning.ts` och `verktyg/spar.ts` för Codex JSONL, körisolering och bedömningsrapport; det ligger utanför detta arbetspass.
3. Bestäm mätbar poängskala och gräns för godkänt samt granska facitfallen.
4. Verifiera att sandboxen kan bevara och köra befintliga Codex-hooks och skydd utan att exponera skill eller mätdata. Kör därefter bedömarkontrollen före mätning.
5. Fastställ VG-rättningsuppgift, gemensam commit och externt dolt test innan fem försök planeras.

Skapade filer: `matning/uppgifter.json` och denna sessionslogg. Inga tester, mätningar eller Git-ändringar utfördes.
