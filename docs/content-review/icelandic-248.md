# Isländska ord vid vatten – block 248

Stora arbetslistan – xx:16. Pass 23 november 2026 kl. 20:16 svensk tid. Köpunkt `is.easy.coverage.nature.waterside.248`. Sex nya vokabulär-ID:n, 78 nyskrivna direkt/vagt-par på 13 ledtrådsspråk. [Köval i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7111674041)

| Ord | Nivå | Innehåll i ledtrådarna |
|---|---|---|
| ALDA | Lätt | En våg vid stranden och vattnet som rullar mot fötterna. |
| TJÖRN | Lätt | Stilla vatten större än en regnpöl, med grodor och växter vid kanten. |
| FLÓÐ | Lätt | Vatten som täcker torr mark när en å går över sina kanter. |
| DÝPI | Lätt | Avståndet från vattenytan till botten och en konkret jämförelse med pinnens längd. |
| FJÖRÐUR | Medel | En lång, smal havsvik, ofta med branta sidor. |
| FARVEGUR | Medel | Fåran som ån följer, synlig även när vattnet torkat bort. |

BÍN-belägg för obestämd nominativ singular och genus följer alla sex poster. Jämförelsen omfattade 1 847 källposter till och med 247 och färska läsningar av 80 isländska rader i main och 16 skolteknikposter i #86. Inga exakta ID-, begrepps-ID- eller facitkrockar i det lästa urvalet. SJÓR fördes åt sidan eftersom HAF redan täcker havsbetydelsen, liksom BÁRA på grund av överlapp med ALDA och VOGUR på grund av VÍK. TJÖRN beskriver stilla vatten och skiljs med storlek från regnpölen i 246. FARVEGUR beskriver fåran i marken, medan LÆKJARBAKKI beskriver marken utmed bäcken. Utkastet kan granskas och föras vidare självständigt. [BÍN](https://bin.arnastofnun.is/) · [Jämförd main](https://github.com/JGrunander/blomkampen/commit/8cd1a6bdc0f2c4bb701572e99b2458e792f45670) · [Källutkast 246–247](https://github.com/JGrunander/blomkampen/pull/126)

## Verifiering och återupptagning

- `node --test --test-reporter spec scripts/icelandic-248.test.cjs`. 15 fall, varav åtta avsiktliga felmutationer. För block 246–248 tillsammans passerade 49 fristående fall. Sju riktade kompilator- och ledtrådsadapterfall för 248 passerade på en isolerad testbank med provregistrerat prefix.
- Före säker synk jämförs posterna med hela aktuella katalogen. Registrera 248 enligt aktuell katalogkompilator om det behövs och kör katalogbygget och relevanta speltester. Hela projektbygget, oberoende språkgranskning, TTS, webbläsare och fysisk iPad återstår. 0 nya i main, 0 spelbara, 0 publicerade.
