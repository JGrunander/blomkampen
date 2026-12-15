# Riskstyrd QA — godkänd riktning 15 december 2026

#731 behåller central mergeägare, P1/P2-spärrar, obligatoriska checks, kostnadstak och publiceringskontroll. Denna kandidat kopplar testurvalet till exakt Git-diff i stället för att bara logga risknivå. Endast verifierade smala kontrakt får användas för release.

| Påverkan | Kontroll | Införandestatus |
|---|---|---|
| Endast direkt/vag ledtrådstext i befintliga vanliga svenska/engelska ord | Global innehållsvalidering, ord-bank-QA, utvalda katalog/runtime-enhetstester, varje exakt ändrat ID i webbläsare på bas och kandidat | Diagnostik 49671389266 godkänd (2m35s); ordinarie releaseväg måste verifieras |
| Bild-/ljudersättning | Avkodning, format, manifest/målkoppling och relevant övning | Full QA tills kontrakt verkligen verifierats |
| Isolerad design | Berörd komponent, relevanta skärmstorlekar och beroenden | Full QA tills kontrakt verkligen verifierats |
| Gemensamma komponenter, okända vägar, schema, nya/borttagna filer, ändrat facit, språk eller ID | Full QA | Säker standard |

Planen härleds från faktisk diff på exakt bas och testad kandidat; inga PR-etiketter eller önskemål kan välja lägre kontroll. Blandade ändringar faller tillbaka till full kontroll. Ett smalt webbläsartest måste faktiskt godkännas på både bas och kandidat, inte bortprioriteras som P4. För bred kontroll behålls befintlig jämförelse. Alla obligatoriska sammanfattningsjobb måste lyckas. Nya profiler får aktiveras först när positiva/negativa prov, beroendeanalys och riktig körning bevisat täckningen.

Källmedveten kontroll: rå katalogtext får inte vara skuggad av auktoritativa korrigeringar. Ändringar av befintlig sv/en-granskning och append-only svenska launch-revisioner föreslår smalt scope först efter exakt bas/kandidat-build och jämförelse av faktisk runtime samt lagrade ledtrådar över alla publicerade poster. Okända effekter eskaleras till full QA; utebliven avsedd ändring blockerar. Bevis: 49671389266, 1073a66, verklig granskad SNÖ-post som runner-lokal kandidat. #741 måste klara hela ordinarie QA innan central :16 får publicera. Smal scope kräver även full-regression och full-browser gröna (de kör utvalda tester); båda obligatoriska checknamnen behålls. Diagnostikworkflow är inte en produktionsväg.
