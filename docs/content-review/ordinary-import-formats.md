# Import av redan författat innehåll till huvudspelet

Referenserna nedan är kontrollerade mot main `a076b1f7f7ec3122b6b4923efc249ede55834943` och den byggda ordkatalogen. `scripts/build-content.cjs` bygger `src/content/published.json` från katalogens källor. Spelkön går via `src/content/runtime.ts` och urvalet i `src/content/categoryMenu.ts`. Hänvisa till källan och stabilt uppgifts-ID i #118. Räkna samma ID en gång över källan, katalogen och båda webbvägarna.

| Format | Verklig referens och facit | Källväg och krav vid inkoppling | Kontroll |
| --- | --- | --- | --- |
| Vanliga ord | `legacy.sv.0016` · ELEFANT · `animals` · `noun` | `src/content/catalog/entries-00.json`. `schemaVersion: 1`, `entryId`, `conceptId`, ordspråk, `inputAlphabetId`, facit, ordklass, kategori, `hint` och `vagueHint`. Bevara översättningslänkar till granskade begrepp. Explicit spelad nivå kommer även från projektets nivåbeslut. | `src/test/newWordLevelPolicy.test.ts`, `e2e/sharedWordEntry.spec.ts` |
| Grammatik | `practice.sv.plural` · KATTER · `practice-number` | `content/source/language-practice.json` med `scripts/sync-language-practice.py`. `exerciseKey` markerar rätt övningsvariant. Bevara frasens lucka och facit. Delade betydelseledtrådar använder `supportClueKey` när formatet kräver det. | `scripts/check-language-practice.cjs` |
| Sångluckor | `nursery.lyric.sv-lamm.1.sv` · ULL | `content/source/nursery-main-game-2026-10-31.json`. Bevara `lyricPrompt`, `lyricSongTitle`, ordning, källbelägg och dolt facit. | `src/test/nurseryRhymes.test.tsx` |
| Bildfrågor | `pop.image.simba.sv` · SIMBA · `pop.character.simba` | `content/source/popculture-image-questions-2026-10-31.json`. `requiredMediaId` matchas mot `src/content/media.ts`. Kontrollera att bild, facit och kategori motsvarar varandra. `building-image` använder separat byggnads-ID, exempelvis `building.eiffel.sv`. | `src/test/characterImageQuestions.test.tsx`, `src/test/norwegianBuildingClues.test.ts` |
| Lokala provord | `exam.en.001` · TRACE · `sat-en` | `content/source/exam-vocabulary-2026-11-02.json`. Bevara provkategori och `exerciseKey`. Landsspecifika undantag följer `src/content/examProfiles.json`. | `scripts/check-exam-vocabulary.mjs`, `src/test/examCategories.test.ts` |
| Teckenspråk, ord | `legacy.sv.0616` · HEJ · `sv-word-sign.HEJ` | `src/content/catalog/entries-00.json` och `src/components/SignLanguageCharacter.tsx`. Håll stabilt medie-ID, ordteckenbild och övningsnyckel ihop. | `e2e/hand-alphabet-menu.spec.ts` |
| Teckenspråk, alfabet | `legacy.sv.0622` · A · `sv-handalphabet.A` | Samma katalogfil och `public/sign-language/alphabet/manifest.json`. Manifestet pekar på `/sign-language/alphabet/a.png`. `src/content/handAlphabet.ts` läser bildreferensen. Kontrollera även att en felaktig bokstav bedöms först när den släpps. | `src/test/handAlphabet.test.ts`, dragprovet i Alla ord-utkastet |
| Isländsk dold källbank | `is.ordinary.03.27` · befintligt käll-ID | `content/source/icelandic-03.json`, i dess `rows`-format. Kontrollera ledtrådar mot samma stabila ID. Språkaktivering och både språkvalen har egna krav. | `scripts/icelandic-source-01.cjs`, ledtrådsproven i katalogutkastet |

## Första adaptern för vanliga ord

```sh
node scripts/plan-ordinary-import.cjs incoming.json
node scripts/plan-ordinary-import.cjs incoming.json --candidate > candidate.json
node --test scripts/plan-ordinary-import.test.cjs
```

Standardläget visar ändringar, identiska ID och avvisningar. En godkänd plan kan exporteras till en separat kandidatfil. Nya rader får granskningsstatus `draft`. Ett befintligt ID med ändrad betydelse eller ledtråd kräver granskning av skillnaden. Samma normaliserade huvudsvar under två ID kräver beslut om dubblett eller skild betydelse. Befintliga kategorier, språkdefinitioner och ledtrådssamlingar skyddas mot tysta ersättningar. Granska ordnivå och faktisk spelväg separat före integration. Specialformaten i tabellen behöver egna adaptrar.
