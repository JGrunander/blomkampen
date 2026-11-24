# :16 – skolteknikord: kinesiska, japanska, koreanska (2026-11-22)

Innehållsutbyggnad i **samma ordinarie Blomkampen-arbetslista**, inte ett nytt spelsätt. Källutkastet kompletterar [PR #86](https://github.com/JGrunander/blomkampen/pull/86), [PR #89](https://github.com/JGrunander/blomkampen/pull/89) och [PR #92](https://github.com/JGrunander/blomkampen/pull/92), och lägger till de sista tre planerade ledtrådsspråken för 16 isländska skolteknikbegrepp.

**Källidentitet:** `content/source/icelandic-23.json` från PR #86, exakt Git-blob `92ab39f2d78be7baf4b79569890ed4750591825c`. Varje rad länkar via entryId + conceptId + displayWord, INTE listposition. 16 × 3 = **48 nya par / 96 ledtrådstexter**; 0 ord publicerade.

**Särskilda begreppsgränser:** tangentbord ≠ pianotangenter; datormus ≠ djur; batteri (lagring) ≠ laddare (tillförsel); bildskärm ≠ pekskärm; en webbsida ≠ en hel webbplats; nätverksrouter ≠ enbart Wi-Fi; USB-minne ≠ säkerhetsnyckel; programvara ≠ enbart mobilapp. Även öronlurar, surfplatta, skrivare, smarttelefon och webbkamera har egna formuleringar.

## Verifiering och återhämtning

Kör `node --test scripts/audit-icelandic23-support-zh-ja-ko-20261122.test.cjs`. Testet är beroendefritt och granskar metadata, 16 exakta länkar, samtliga 96 texter, skriftform, dubbletter och svarets läckage. Om PR #86-källfilen läggs på dess rätta sökväg görs dessutom källjämförelse. Testfilen sparas som utkast; ett godkänt skripttest är INTE modersmålsgranskning.

**Införande:** 1. oberoende språkgranskning med verklig kinesisk/japansk/koreansk talare för varje par; 2. primärordbok och böjnings-/numerusgranskning av de isländska svaren, särskilt HEYRNARTÓL; 3. selektiv sammanfogning med PR #86/#89/#92 efter bas-SHA; 4. exakt ledtrådsuppslag i spelet för varje kombination, ordnivåbeslut, content:build, Vitest, TS och produktionsbygge, TTS och mobil/iPad; 5. skydda main med färsk SHA och delad låsvärd/ägarskap. Inga PR:er blindmergas.

**Separat blockerarlista inför 23 november:** språkacceptans saknas och isländsk lexikal genomgång återstår (PR #86 och denna PR); GitHub Actions startup_failure ([issue #78](https://github.com/JGrunander/blomkampen/issues/78)) påverkar automatiska checks; ingen ny behörighetsbrist konstaterad. Integration ägs av separat kvällskörning. :46, 23:30, 08:00 och scheman orörda.
