# Alla nio språk: 400 unika spelbara Lätt-svar, 2026-11-04

Målet är uppnått i varje språk, räknat med spelets faktiska väljare för Lätt och Alla. Varje språks stavning, betydelse och skrivsystem har bedömts separat för barn 6–8 år och nybörjare. Detta är AI-redaktionell granskning, inte extern modersmålsgranskning eller ett användartest.

| Språk | Unika Lätt-svar | Spelbara Lätt-poster |
| --- | ---: | ---: |
| sv | 400 | 405 |
| en | 400 | 424 |
| sr | 400 | 411 |
| de | 400 | 408 |
| es | 400 | 408 |
| fr | 400 | 405 |
| zh-Hans | 400 | 409 |
| ja | 400 | 414 |
| ko | 400 | 414 |

Fler poster än svar beror på att samma stavning kan förekomma i flera betydelser eller i barnvisor. Det är inte fler unika ord.

## Genomförda ändringar

- 282 nya självständiga betydelsefrågor: tyska 40, spanska 51, franska 73, förenklad kinesiska 22, japanska 67 och koreanska 29. Många svarsformer fanns tidigare enbart i grammatikuppgifter; dessa är nya betydelsefrågor, inte ett påstående om 282 tidigare helt oanvända stavningar.
- Språkvis ombedömning av befintliga vardagsord till Lätt. Urval och exakt post/svar/nivå finns i respektive JSON-fil i `content/source/beginner-400-review/`. Inga svenska nivåer har automatiskt kopierats.
- 201 äldre grammatikposter har fått uttrycklig Medel-mappning i nivåtabellen, i linje med deras redan befintliga Medel-nivå i spelet. Böjnings- och meningsövningar kommer inte in i Lätt.
- 16 befintliga barnviseposter har fått saknade översatta betydelseledtrådar. Sångrader, sångtitlar, svar och nivåer bevarade. De uttryckliga semantiska källorna och manuella översättningarna finns i `nursery-clues.json`.
- Alla 13 828 tidigare publicerade poster finns kvar. 13 812 är exakt oförändrade i runtime; endast ledtrådsöversättningarna i de 16 barnviseposterna har kompletterats. Svenska, engelska och serbiska nivåtabeller är exakt bevarade. 323 utkast bevarade.

## Språkvisa avvägningar

Tyska behåller omljud och ẞ; vanliga stavningsmönster som sch och dubbelkonsonanter bedöms tillsammans med ordets vardagsbetydelse. SCHMETTERLING ligger kvar över Lätt. Franska behåller accenter, ligaturer och vanliga stumma slut; CYGNE och mer krävande reflexiva uttryck används inte för att fylla målet. Spanska behåller accenter och ñ, medan lånestavningen JERSEY ligger kvar på Medel. Kinesiska har förenklade tecken med pinyin och kontrollerade teckenenheter; 重 läses zhòng i betydelsen tung. Japanska använder den faktiska kanaformen, med små kana och längdtecken; はな som blomma hålls semantiskt skilt från näsa, och きれい är na-adjektiv. Koreanska bedöms utifrån hangul och vardagsbetydelse; bland annat 얇다 och flera mer krävande ord får ligga kvar över Lätt.

## Verifiering

35 riktade tester i sex testfiler kontrollerar faktiska ordpooler, nio ledtrådsspråk, två olika ledtrådar, kategorifilter, grammatikundantag, språkegna nivåskillnader och inmatningsmetadata. Alla sex nya språk når exakt 400; de tidigare tre 400-ordspoolerna passerar sina regressioner. 22 122 ledtrådsspråksuppslag kontrolleras för de sex nya poolerna (44 244 ledtrådstexter). Innehållsbygget passerar. Första-/andragranskningssignaturer samt stödledtrådsgranskning passerar; inga saknade uppslag eller olösta gamla nivåkonflikter.

Fullt produktionsbygge (Vite och PWA): godkänt. Ingen visuell webbläsargranskning. Ingen Lovable-publicering.

Ordutbyggnaden till 400 per språk är klar. Denna ändring aktiverar inga nya spellägen.

## Synkverifiering 2026-11-04

Aktuell GitHub-bas: e85ac42f97a5e63f1978dbc7943a11e6c7610719. De tidigare 79 serbiska och 36 tyska orden var redan synkade där. Det senare lokala paketet har nu återkontrollerats med aktuell tabellkod och byggts om från katalogdelarna. Alla nio språk har 400 unika Lätt-svar; 35 tester och fullt produktionsbygge passerar. Alla 13 828 äldre publicerade poster bevaras; 16 får endast kompletterade ledtrådsöversättningar. Inga andra gamla postfält eller svenska/engelska/serbiska nivåbeslut ändras.
