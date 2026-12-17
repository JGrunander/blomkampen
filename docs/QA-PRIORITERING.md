# Gemensam QA-policy P1–P4

Gäller Blomkampens main, :16, :46, manuell materialuppladdning och den enda centrala publiceraren (#731/#740). Ingen ändring av grenskydd, scheman, tokenbehörigheter eller pausad Cloudflare-bildgenerering.

- P1: kritiskt bygg-, innehålls-, säkerhets- eller integritetsfel, eller ogiltigt/ofullständigt testunderlag. Stoppa. Behåll obligatoriska validate-and-test och word-bank-qa utan undantag.
- P2: nya/ändrade regressionsfel, saknade eller nyss bortkopplade tester, okänd webbläsarregression. Utred direkt; ingen automatisk publicering innan verifierad.
- P3: en explicit verifierad kosmetisk testavvikelse. Endast matchande exakt test-ID och diagnos som redan dokumenterats i main:s scripts/qa-approved-minor.json med granskningsreferens får vara icke-blockerande. Inga breda wildcard-undantag, ingen ny tillåtelse från kandidatens egen kod. Startar tomt. Verkliga funktionsfel får aldrig sättas här.
- P4: fullständig jämförelse visar samma basfel med samma test-ID/status/normaliserade diagnos (inte bevis att felet är oviktigt). Registrera som befintlig testskuld och prioritera upp separat om faktisk funktion påverkas. Oförändrade fel får inte ensamma stoppa en i övrigt godkänd leverans; obligatoriska riktade tester är fortfarande hårda grindar.

Risknivå 1–4 för filändringar är separat från felprioritet P1–P4. Full Vitest-jämförelse använder exakt PR-bas (push: tidigare SHA), kandidatrevision och fullständiga rapporter. Bred browser-QA är fortsatt strikt tills exakt jämförelse/explicit granskning finns; misslyckad browser-QA får inte maskeras. Saknas rapport eller exakt SHA-bevis: håll kandidaten.

Varje QA-körning skriver en prioriterad JSON-artefakt blomkampen-qa-follow-up och bevarar de två fullständiga rapporterna. :16/:46 och intake ska läsa exakt artefaktpar och uppdatera en gemensam uppföljning i #731, deduplicerad med testidentitet+diagnos, samt ange länk, head/base, prioritet, ansvarig och nästa åtgärd. Befintliga fel registreras en gång, markeras lösta först efter grön kontroll. Den centrala publiceraren måste behålla nuvarande obligatoriska checks och exakta bas/kandidat-bevis; ingen blind merge om nytt P1/P2 finns eller underlag saknas. Inga automatiska omklassificeringar av gamla browserfel. Kräv riktig fil/integrationsmanifest och slutlig Cloudflare/spelverifiering innan material avräknas.
