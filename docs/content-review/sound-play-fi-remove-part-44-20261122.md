# Bornholmslek :46 – fi-FI, Ta bort en del – 44 källkandidater (22 november 2026)
## Genomfört
44 individuellt valda finska sammansättningar, var och en med exakt angivet borttaget för- eller efterled, kvarvarande ord, två valda distraktorer och tre avlästa existerande bildsymboler. Varje post har egen finsk instruktion och svarsförklaring. Facitfördelning 15/15/14. Källan är endast ett **isolerat utkast**, inte inkopplad i spelet. Befintliga 14 kodrader i `src/content/finnishOralChallenges.ts` berörs inte. Inga nya bild- eller ljudfiler.
## Exakt kontrollerat
V8-strukturtest före sparning: **529** assertvillkor, inga fel. Fem avsiktligt felaktiga mutationer testades och alla fem upptäcktes (felaktigt facit, samma val två gånger, fel ikon, fel borttagningsgräns, dubbel-ID). Kontrollerna verifierar att orddelen avlägsnas vid exakt teckengräns, käll-ID:n och sammansättningar är unika mot de 14 befintliga posterna, bildnycklar finns och tre bilder är olika samt att prompt och facit stämmer. **Detta är inte ett uttals-, semantik- eller barnbildstest.** En extra V8-kontroll efter GitHub-återläsning ska dokumenteras i körningsrapporten separat.
## Kvalitetsgrindar
Native fi-FI-granskning av ordbyggnad, barnanpassning och TTS inklusive genitivgränser (t.ex. taloryhmä, sekuntikello), semantisk acceptans av bildalternativen, Node-audit, Vitest, TypeScript/production build, webbläsare och iPad krävs före aktivering. Kategorier med olika liknande bilder och metaforiska ordled måste särskilt speltestas. **0 nya verifierat spelbara övningar**; ingen main-commit eller Cloudflare-publicering.
## Återhämtning / integration
1. Utgå från färsk main och granska detta utkast separat från PR #96, som innehåller fi-FI Räkna ord och avvikande första ljud. Ingen blindmerge.
2. Kör `node scripts/audit-fi-remove-part-draft-20261122-2000.cjs`, följt av relevanta content-/runtime-tester, native-speaker-/TTS-prov och enhetsacceptans. Scriptets närvaro är **inte** ett påstående att Node har körts.
3. Kontrollera att `finnishOralChallenges.ts` och bildkartan fortfarande matchar, att unik gemensam skrivägare/OS-lås bevisligen delas och att aktuell main matchar expected-SHA. För in endast godkända övningar; skriv korrekt sound-play-historik efter nödvändiga historikförtester.
4. Låt befintlig GitHub→Cloudflare auto-publicering ske. Kontrollera faktisk lyckad build och verkligt spel innan publicering får rapporteras som verifierad.
5. Integrationshinder, behörigheter och PR-länkar redovisas separat 23 november; fortsatt innehållsarbete får fortgå.
