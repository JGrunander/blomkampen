# Pronomen och bindeord – påbyggnad 2026-11-03

Bas: `3ddf01cc47e078784b93c76901fc7d1d87d6729a`. Nästa uttryckliga punkt i den gemensamma arbetslistan: bygg vidare på språkegna pronomen och bindeord.

## Levererat

- 90 nya meningsövningar, tio per språk: svenska, engelska, serbiska, tyska, spanska, förenklad kinesiska, japanska, koreanska och franska.
- 54 pronomenövningar: fyra mottagarkontexter och två frågande pronomen per språk. Exempel: svenska mig/dig/oss/dem/vem/vad, franska moi/toi/nous/eux/qui/que och kinesiska 我/你/我们/他们/谁/什么.
- 36 nya användningssammanhang för befintliga bindeord: tillägg, val, kontrast och orsak. Detta är nya övningar, inte 36 nya lexem.
- Sex nya betydelseuppsättningar med direkt och indirekt ledtråd på nio språk. Tillsammans med de fyra befintliga bindeordsuppsättningarna ger blocket 810 ledtrådspar/1 620 upplösta ledtrådstexter. Antalet är uppslagningar, inte unika skrivna texter.
- 63 lätta och 27 svåra ordövningar. Båda ledtrådsnivåerna finns för varje ordnivå. Den lokala meningen ligger kvar på ordspråket när stödledtrådens språk byts.
- Kinesisk teckeninmatning utökad med 什/shen, 么/me och 谁/shei.
- Katalogrevision 104: 13 340 publicerade poster, 323 bevarade utkast, totalt 13 663 poster inklusive granskningslagret.

Övningarna tillhör den befintliga ordklasskategorin. Svenska orsaksordet ligger under subjunktioner; koreanska sammanbindande ord förblir adverb. Grammatikens identiteter är språkegna, utan påhittade översättningslänkar mellan meningar. Japanska tilltal och japanska/koreanska berättande tredjepersonskontexter är uttryckliga. Nya mottagarkontexter ger olika böjningsformer där språket kräver det; kinesiska, japanska och koreanska får inte konstgjorda europeiska kasusformer.

## Inventering efter blocket

| Språk | Pronomenövningar före → efter | Konjunktionsövningar före → efter |
|---|---:|---:|
| Svenska | 6 → 12 | 3 → 6, samt subjunktioner 1 → 2 |
| Engelska | 10 → 16 | 4 → 8 |
| Serbiska | 6 → 12 | 4 → 8 |
| Tyska | 6 → 12 | 4 → 8 |
| Spanska | 6 → 12 | 4 → 8 |
| Kinesiska | 6 → 12 | 4 → 8 |
| Japanska | 6 → 12 | 4 → 8 |
| Koreanska | 6 → 12 | Ingen konjunktionsklass; fyra nya adverbkontexter |
| Franska | 6 → 12 | 4 → 8 |

Detta avslutar inte hundramålet. Exakta antal unika svar, kontexter och kvarvarande kontexter per grupp finns i den intilliggande JSON-rapporten. Slutna ordklasser ska fyllas med meningsfulla användningssammanhang, inte hundra påhittade olika pronomen. Fortsätt därefter med andra pronomenfunktioner och fler språkegna samband; granska alternativa möjliga svar och tilltalsregister.

## Export och reproducerbarhet

Källpaket: `content/source/pronoun-connectors-2026-11-03.json`. Import: `node scripts/import-pronoun-connectors.cjs`. Importen kontrollerar befintliga identiteter och ledtrådar och ändrar ingenting vid en identisk andra import. Den skriver endast sista befintliga katalogdelen och metadata; gamla poster och utkast lämnas kvar.

Ordlistornas export använder nu samma grammatiska granskningslager som katalogredaktören och innehållsbygget. Tidigare utelämnades startmaterialet som endast finns i granskningslagret. Svenska, engelska och serbiska exporter är ombyggda och deras radantal kontrollerade mot publiceringen, med samma befintliga undantag för teckenspråksövningar.

## Kontroller

- `node scripts/build-content.cjs`: godkänd publiceringsvalidering för hela innehållet.
- `node scripts/check-pronoun-connectors.cjs`: alla 90 poster, 810 språkpar, båda ledtrådar, menykategorier, inmatningsenheter, språkegna identiteter, dold målstaving och negativ kontroll för saknad betydelseuppsättning.
- `node scripts/check-wordclass-capacity.cjs`: befintliga hundramål, homografer, ledtrådskopplingar och import-/valideringsregressioner godkända.
- `node scripts/check-workstream-content.cjs`: 6 446 första och 6 043 andra granskningssignaturer samt 198 räkneordsgranskningar bevarade; inga nya saknade ledtrådar eller olösta nivåkonflikter. De tidigare 13 långa svaren kvarstår.
- Identisk andra import ger inga ändringar. Alla gamla poster i sista katalogdelen och alla tidigare betydelseuppsättningar jämförda och bevarade.
- Fullt appbygge och webbläsartest har inte körts i denna omgång. Ingen Lovable-publicering.

Kontrollerna ersätter inte oberoende modersmålsgranskning. Uppgifterna använder den befintliga ordgissningens bestämda målord; de är inte en uttömmande bedömning av alla synonymer som kan passa i en fri lucktext.

Referenser vid kontroll av pronomenfunktioner: [Cambridge – personal pronouns](https://dictionary.cambridge.org/grammar/british-grammar/pronouns-personal-i-me-you-him-her-etc), [National Institute of Korean Language – 누구 och 누가](https://www.korean.go.kr/front/mcfaq/mcfaqView.do?mcfaq_seq=8780&mn_id=217&pageIndex=1), [Korean Basic Dictionary – 무엇](https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=17199). Övriga språk följer de språkprofiler och referensramar som redan finns i `grammar-foundation-2026-11-01.md`.
