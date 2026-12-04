# Bornholmslek – fi-FI, avvikande första språkljud 2026-11-22

Andra självständiga innehållsblocket på samma isolerade draftgren: **34 trebildsövningar**. Två enkla, bekanta finska bildord har samma föreslagna inledande fonem och ett tredje annat. Synlig fråga **Mikä alkaa eri äänteellä?**, tre explicit valda ord, facit, avvikande ljud och egen finsk svarsförklaring per fråga. Tre olika existerande bildsymboler valda från `src/content/soundPlay/fi.json`.

**Verifierat i denna körning:** 205 V8-källassertioner, 0 fel. Alla 34 mål inom blocket är unika; inga identiska trior i `finnishOralChallenges.ts`, alla bildnycklar finns och varje trio har tre olika symboler. Den nedlagda Node-auditen är **författad men inte exekverad** i projektcheckout. Skriftens första tecken jämförs enbart för valda enkla finska ljudkontraster; det är en preliminär källkontroll och inte riktig ljudacceptans.

**Ej gjort:** modersmålsacceptans, faktisk fi-FI-TTS-avlyssning, kontroll av alternativbilders barnförståelse, Vitest, full typ-/appbyggnad, webbläsare och iPad. **0 nya verifierat spelbara**. Befintliga 16 Finnish oddOnset-rader anges som källreferens, inte ny runtimeverifiering. Inga nya bildfiler eller ljudklipp.

**Återhämtning:** Hämta färsk main, granska alla 34 ljud- och bildtrior, kör `node scripts/audit-fi-onset-draft-20261122.cjs` och relevanta projekt-/historiktester. Först efter godkända tester och verifierad ensam huvudskrivare med expected-SHA integrera de granskade delarna i finska `oddOnset`, skriv riktig sound-play-status och låt befintlig GitHub→Cloudflare-koppling arbeta. PR är inte en instruktion att slå ihop ofärdigt innehåll.

## Integrationsavstämning 2026-11-24 01:46
026 (rotta/rapu/kukka) är samma oordnade trio och facit som main fi-odd-onset-009; behåll main en gång. Övriga 33 rader har facitpositionerna 11/11/11 i källan. Bildordningen följer den upplästa ordningen och befintligt audit-skript kontrollerar oordnade trior mot main. Ursprungligt utkast med 34 rader bevarat på #96. Ingen aktivering.
