# Ordinarie Blomkampen :16 – matpluraler på tre ytterligare språk

**Isolerat källutkast 2026-11-22, inte aktiverat.** Detta paket kompletterar [PR #100](https://github.com/JGrunander/blomkampen/pull/100), låst mot källblob `29800acaedc7f9f1e30165516947b3fdbcf5c06f`. Samma 18 isländska singular/plural-kandidater får 54 nya ledtrådspar på norska bokmål, tyska och spanska (108 skilda direkta/vaga formuleringar). **0 nya ord, 0 nya spelbara övningar, 0 publicerat.** Alla 18 koncept, svar och ID:n lämnas oförändrade.

V8 kördes före sparning: 633 assert-anrop inklusive fem muterade negativa testfall; 5/5 avsiktliga fel avvisades. Testet `node --test scripts/audit-icelandic24-food-hints-nb-de-es-20261122.test.cjs` är sparat men Node har inte körts här. Efter sparning ska GitHub-innehållet läsas tillbaka och valideras en gång till; slutresultat redovisas i körningen. Full Node22-miljö/npm ci, TypeScript/Vitest/bygge, BÍN/morfologi, oberoende språkgranskning, verklig ljuduppläsning, mobil och iPad återstår.

## Integrationsordning och konkret blockerarlista inför 23 november
1. **Semantik:** Kontrollera PR #100:s 18 böjningspar individuellt i BÍN samt mot aktuella kumulativa isländska Library-paket; hindra dubbletter. Eventuell användarbehörighet: ej konstaterad.
2. **Ledtrådskvalitet:** Granska och provläs ny nb/de/es per ord och justera otydliga ledtrådar. Resterande språk för PR #100: sr/fr/fi/da/zh-Hans/ja/ko. Blanda inte detta block med PR #86/89 eller :46-bank.
3. **Test och integration:** Återställ fullständig Node22-repomiljö, kör sparat Node-test, bygg och riktad nivå-/ledtrådskontroll. Säkerställ gemensam faktisk låsvärd med eget exklusivt OS-flock och färsk expected-SHA innan någon main-skrivning; annars behåll utkast. GitHub Actions startup_failure följs separat i [issue #78](https://github.com/JGrunander/blomkampen/issues/78). Ingen blindmerge och ingen extra Cloudflare-deploy.

Detta paket är *enbart källa*; ingen :16-/ :46-automation, arbetshistorik eller main har ändrats.
