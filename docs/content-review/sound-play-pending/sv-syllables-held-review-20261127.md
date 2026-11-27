# :46 – svensk segmentgranskning och sakljuds-QA, 2026-11-27 22:46

Pending-källa: `sv-syllables-source-20261119-20`, blob `be6b71dabcafd597a5a2308c70389c5ce662cad6`, exakt förälder `b98fa4306fe41cd8a6c4970d37ab7ef16ff30cb2`. Uppföljning av #405 kommentar 7224887988. Ingen ny uppgift, inga ändrade källrader, inga godkännanden. 72/72 JS-källkontroller av status, 500 unika ID/ord och de 17 specifika radernas antal, rekonstruktion och skriven vokal per del.

| ID-suffix | Befintlig visning | Antal | Lokal eSpeak sv IPA (ej provlyssning) | Redaktionell slutsats |
|---|---|---:|---|---|
| 108 | sock-or | 2 | sˈɔkːuːr | Behåll ck sammanhållet |
| 166 | vägg-klock-an | 3 | vˈɛɡɡklɔkːˌan | Behåll ck och sammansättningsfog |
| 169 | vin-ter-jack-an | 4 | vˈɪntərjˌakːan | Behåll ck |
| 176 | rit-block-et | 3 | rˈɪtblɔkət | Behåll ck |
| 178 | skol-böck-er | 3 | skɔlbˈœkːər | Behåll ck |
| 188 | ost-mack-a | 3 | ˈɔstmakːˌa | Behåll ck; enstaka a är avsiktlig klappstavelse, inte radavstavning |
| 205 | jack-or-na | 3 | jˈakːuːrnˌa | Behåll ck |
| 308 | nyck-el | 2 | nˈykːəl | Behåll ck |
| 312 | pjäx-or | 2 | pjˈɛːksuːr | x motsvarar /ks/; skrivtecknet kan inte delas, behåll ordets korrekta stavning |
| 383 | myr-stack-en | 3 | mˈyʂtakːən | Behåll ck |
| 485 | böck-er-na | 3 | bˈœkːərnˌa | Behåll ck |
| 148 | skol-bib-li-o-tek | 5 | skˈɔlbɪblˌiːuːtˌeːk | Separata vokalkärnor i denna röst |
| 292 | ak-va-ri-um | 4 | ˈakvarˌiːʉm | Separata vokalkärnor i denna röst |
| 326 | ka-ka-o | 3 | kˈakaˌuː | Separata vokalkärnor i denna röst |
| 337 | bib-li-o-tek | 4 | bˈɪbliːˌuːteːk | Separata vokalkärnor i denna röst |
| 354 | trot-to-a-ren | 4 | trˈɔtːuːˌarən | Separata vokalkärnor i denna röst |
| 462 | muf-fin-sen | 3 | mˈɵfɪnsən | Muffinsen är en rekommenderad bestämd singularform |

Körbar IPA-screening: `espeak -q --ipa -v sv "$word"` på respektive exakt spokenPrompt. De 17 antal stöds av syntesens fonemtranskription; den är inte bevis på appens sv-SE-röst eller ordens faktiska hörbarhet. En skriven färggräns är pedagogisk ortografi, inte ett fonetiskt påstående om exakt konsonantgräns. Avstavningsregler för tryck är inte klappregler; svensk ck-regel stöder bibehållet grafem (https://spraktidningen.se/tips/sflundra-ar-inte-en-smaksak/). Böjningen muffinsen stöds av Språkrådet (https://frageladan.isof.se/faqs/20802). Håll hela banken pending; riktig sv-SE-röst och visuell facitkontroll kvarstår, särskilt vokalmöten och x. Förslag: behåll alla 17 ID och facit tills faktisk röst visar annat.

## Sakljud – två testfiler

På #408 full QA jobb 140665316744 faller de 12 språkfallen i soundChallengeModeRouting på gammalt 10-ljudskrav; objectSoundPlay.test har samma äldre kvantitetskrav. På föräldern och main är `src/content/objectSoundPlay.ts` blob `c31607d96d826c53ee9b30ca49ed821631a6f53e` identisk och har nio aktiva källor efter borttagning av dörren. Uppdaterade testförväntningar till exakt nio ID, förbjuder återkomst som mål eller distraktor och behåller övriga kontroller. Ingen ersättande katt eller ändring av ljudkällan.

Avgränsat V8-prov körde faktiska källfunktioner efter borttagning av TypeScript-annoteringar: 1044/1044 assertions över 12 språk, 108 rundor, exakt clip-ID, unika svar, korrekta klipp, tre distinkta val, telefon/alarm/siren-kontrast, uteslutna fyra källor. Inte Vitest, TSC eller ljudacceptans. Kör `npx --no-install vitest run src/test/objectSoundPlay.test.ts src/test/soundChallengeModeRouting.test.ts` i komplett projektkopia på slutlig SHA. 24 äldre röda fall riktas av dessa två teständringar men inga räknas lösta innan verkligt omtest. Inga testgrindar har tagits bort.

Actions: budgetblockering enligt #118 7227393149. Ingen manuell start, inga ändrade runner- eller betalinställningar. Full QA och Workers på slutlig SHA fortfarande obligatoriska. Alla 1739 tidigare uppgifter räknas en gång; ingen godkänd bank, main-skrivning eller publicering.
