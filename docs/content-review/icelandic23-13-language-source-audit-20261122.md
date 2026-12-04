# 13-språkstäckning för isländska skolteknikord – :16, 2026-11-22

Oberoende källkontroll för [PR #86](https://github.com/JGrunander/blomkampen/pull/86), [PR #89](https://github.com/JGrunander/blomkampen/pull/89), [PR #92](https://github.com/JGrunander/blomkampen/pull/92) och [PR #95](https://github.com/JGrunander/blomkampen/pull/95). **Alla fyra är utkast, inte färdig spelbank.**

## Faktiskt genomförd JavaScript/V8-kontroll

Inlästa GitHub-källblobbar i ordning:
- Isländsk primärkälla PR #86: `92ab39f2d78be7baf4b79569890ed4750591825c`
- sr/de PR #89: `fb4c1edc395daed3de48761fc2d62ad93e517ffc`
- es/fr PR #89: `a1d6f738eab63b92f13df986e0ec623ee37bd893`
- fi/nb/da PR #92: `ab86baccc12b1a2ba440c79f28532ca97f08fd2e`
- zh-Hans/ja/ko PR #95: `11a511cdbcb1230e1c5ff46d466e305df31c56f3`

För alla 160 kompletterande par verifierades länken till ursprungskällans entryId, conceptId och displayWord. 16 ord × 13 språk ger **208 direkta/vaga par = 416 texter** inklusive källans is/sv/en. Samtliga språk fanns med 16 par var: is, sv, en, sr, de, es, fr, fi, nb, da, zh-Hans, ja och ko. Ingen oidentifierad post, avvikande länk, identisk direkt/vag formulering eller ordagrann läcka av isländskt målord hittades i detta källurval. Detta var en **V8-kontroll av text och struktur**, inte ett node:test, en lexikal kontroll eller en verklig språk-/enhetsacceptans.

## Grindar inför integration

Bekräfta fortfarande aktuell käll-SHA, modersmålskompetent individuell granskning av var och en av de 208 paren, isländsk ordboks- och böjningskontroll för varje ord, exakt ordnivå/facit, samt körbar runtime-lookup för 16 × 13 kombinationer. Bygg och kör därefter relevanta innehålls-, TypeScript-, Vitest-, tal- och skärmtester. Main ska inte skrivas från denna PR utan verifierad gemensam låsning, nytt expected-SHA och rätt :16-ägarskap. Separata integrationskörningen samlar detta. Ingen ny behörighet identifierad. Github Actions-startfelet finns i [issue #78](https://github.com/JGrunander/blomkampen/issues/78).

**Resultat:** 208 källpar täckta av underlagen, men **0 verifierat spelbara eller publicerade nya ord**.
