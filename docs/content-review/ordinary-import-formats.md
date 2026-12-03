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

Standardläget visar ändringar, identiska ID och avvisningar. En godkänd plan kan exporteras till en separat kandidatfil. Nya rader får granskningsstatus `draft`. Ett befintligt ID med ändrad betydelse eller ledtråd kräver granskning av skillnaden. Samma normaliserade huvudsvar under två ID kräver beslut om dubblett eller skild betydelse. Befintliga kategorier, språkdefinitioner och ledtrådssamlingar skyddas mot tysta ersättningar. Katalogens granskade ledtrådssamlingar används som valideringsunderlag. De materialiseras inte i en export av den råa katalogen. Granska ordnivå och faktisk spelväg separat före integration. Specialformaten i tabellen behöver egna adaptrar.

## Isländsk källbank i två språkriktningar

Bygg aktuell katalog med `npm run content:build` för att få den publicerade ordlistan och alla aktiva ledtrådsspråk. Kör sedan `node scripts/plan-icelandic-ordinary-import.cjs selection.json content/source/icelandic-01.json content/source/icelandic-02.json`. `selection.json` är en JSON-lista med redan författade stabila ID:n. Standardläget läser katalogen och källorna och skriver enbart en granskningsrapport till stdout. Verktyget och testerna behöver samma `scripts/content-tools.cjs` och katalogstruktur som den vanliga importplaneraren.

Referensraden `is.ordinary.01.11` från `content/source/icelandic-01.json` har facit EPLI, kategori `food`, ordklass substantiv och nivå Lätt. Den mappar till en ordrad med granskningsstatus `draft` och till den befintliga svenska ordposten `legacy.sv.0087` med samma begrepps-ID `core.apple`. Första språkriktningen läser svenska ledtrådar från den isländska källraden. Den andra redovisar en föreslagen ändring för isländska ledtrådar på den svenska posten. Det behövs ingen bild eller ljudfil för typen `vocabulary`. Ord- och ledtrådsval, tangentbord, röst och frågekö följer aktiveringskraven i #378 och #385. Den vanliga katalogens validering tillåter ännu inte `is` som språk eller tangentbord.

Planen visar källradens SHA-256, föreslagna före-/eftervärden, oförändrade ID, avvisade ID med skäl och öppna krav. Samma ID eller normaliserade huvudsvar kan inte läggas till två gånger. Tvetydiga svenska begreppslänkar och befintliga isländska ledtrådar med annat innehåll avvisas för individuell granskning. Källraderna bevaras i sin ursprungliga form. Rapporten ändrar varken katalogfiler, spelmeny, granskningsbeslut eller aktivering.

En urvalsfil med `entryIds` och `swedishLinks` kan också ange en uttryckligt vald svensk motpart för ett stabilt ID. Planeraren kontrollerar att källbegrepp, publicerat svenskt ord-ID, svenskt begrepp och primärsvar matchar beslutets referensvärden. Den svenska och isländska posten ska ha samma ordklass. Den föreslår länken i båda riktningarna med bibehållna begrepps-ID:n. `translationLinkChanges` anger språknyckeln som ska läggas till på den svenska posten. Övriga länkar bevaras. En befintlig isländsk länk till ett annat ID eller en ändrad referenspost avvisas.

Det sparade urvalet återanvänder #403:s 21 granskade begreppslänkar. Det omfattar verb, adjektiv och ett substantiv. Kör förhandsprovet på byggd katalog enligt nedan. TALA väntar på en granskad svensk ordpost. Ingen språkaktivering görs av kommandot.

```sh
node scripts/plan-icelandic-ordinary-import.cjs docs/content-review/icelandic-ordinary-swedish-links.json content/source/icelandic-03.json content/source/icelandic-04.json content/source/icelandic-06.json
node --test scripts/check-icelandic-ordinary-pilot.cjs
```

Kör `node --test scripts/plan-icelandic-ordinary-import.test.cjs` för båda språkriktningarna, schemafält, idempotens och avvisningar. De åtta första befintliga orden i #378:s granskningsurval användes i en förhandskontroll med svenska referensposter ur byggd katalog. Språkaktivering och oberoende granskning är fortsatt öppna.

Separata `translations`-filer kan anges efter källbanken. Planeraren matchar stabilt ID, begrepp och visningsord. En andra fil får inte skriva över en ledtråd med annan text. För `icelandic-23.json` hör fyra stödfiler till samma 16 ord. Källinventeringen matchade 160 par på tio språk. Förhandskontrollen placerade alla 16 ID:n `is.ordinary.23.01`–`is.ordinary.23.16` i rättningskön eftersom den byggda katalogen saknar verifierade svenska ordposter med exakt samma begrepps-ID. Nästa steg är att pröva varje svensk begreppskoppling före ett nytt importförsök.

### Reproducera de åtta referensposterna

```sh
npm run content:build
node scripts/plan-icelandic-ordinary-import.cjs docs/content-review/icelandic-ordinary-pilot-ids.json content/source/icelandic-01.json content/source/icelandic-02.json
node --test scripts/check-icelandic-ordinary-pilot.cjs
```

Pilotprovet använder den byggda katalogen och spelets verkliga uppslag för både svensk ledtråd till isländskt svar och isländsk ledtråd till svenskt svar. Det verifierar åtta bestämda svenska ID, facit och att en andra import ger noll ändringar. De isländska posterna får publicerad status enbart i testets minne för att pröva den omvända uppslagningen. Den publika språkgrinden, källfilerna och den byggda katalogen påverkas inte av provet.

### Betydelse och ordkoppling för SALAT och TALA

SALAT (`is.ordinary.18.11`) är belagt som neutrum i nominativ singular. Ordboken skiljer växten *Lactuca sativa* från den beredda rätten. Den isländska och den svenska källans ledtrådar beskriver bladen på växten. Det motsvarar svenska SALLAD (`legacy.sv.0122`) i den byggda katalogen. Den svenska postens befintliga stavning, det gemensamma begrepps-ID:t och båda källparens ordalydelser bevaras. Förhandskontrollen på `c2562136383862363d112832fa444812953046ea` gav en föreslagen post, ett omvänt ledtrådspar och noll dubbletter. Ett minnesprov bekräftade båda betydelse- och ledtrådsuppslagen. En andra import gav noll ändringar. Källradens SHA-256 är `f13d8cf15e6aa324f45963c3a674c471a331bf4e32805e3330ea5a598ba2e2b8`. [Íslensk nútímamálsorðabók via Yrða](https://yrda.is/salat/no-hk) · [Árnastofnuns termbank](https://idord.arnastofnun.is/leit/salat/order/NOB)

TALA (`is.ordinary.03.27`) avvisas fortfarande med `Swedish vocabulary link needs an explicit decision`. Det svenska svaret PRATA finns i grammatikkatalogen (`wordclass.20261101.sv.verb.010.0`). Nästa steg är att finna eller granska en svensk ordpost för samma samtalsbetydelse. SALAT:s ordboksbelägg och det tekniska provet lämnar #403:s oberoende språk-, röst- och enhetsprov öppna.
