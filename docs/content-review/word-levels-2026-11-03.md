# Tre ordnivåer – 2026-11-03

## Användarbeslut
Ordinarie spelet får Lätt, Medel och Svår. Normal start är alltid Lätt. Alla sju icke-tomma kombinationer stöds via tre flervalsknappar och Alla nivåer. Minst en nivå måste vara vald. ”3–4 ord” tolkas som korta ord med upp till fyra bokstäver, inte en lista med bara fyra ord. Kortare nybörjarord behålls.

Högskoleprov och andra nationella prov, Babblarna och teckenspråk behåller uttryckligt separat kategorival och går förbi de vanliga nivåerna. Alla nivåer breddar inte kategorivalet. Ordsvårighet och direkt/indirekt ledtråd är oberoende. Lärarlistor och tidigare delade kategorilänkars låsta nivåbeteende bevaras.

## Implementation
src/content/word-levels.json innehåller en första språkvis indelning av befintliga publiceringsmarkerade poster. Varje beslut är bundet till ordspråk, post-ID och exakt normaliserat svar. Ändrade eller nya svar faller till Medel i väntan på bedömning. Katalogens ursprungliga easy/hard och historiska granskningssignaturer lämnas oförändrade.

src/utils/wordLevels.ts är ordnivåernas gränssnitt. eligibleGameplayWords delar ordvalet mellan vanliga och uttryckligt valda undantag. Vanliga kategorier följer nu nivåerna; tidigare gick alla kategorier förbi ordnivåvalet. Ett tomt urval breddas aldrig till alla ord. Vid kategori-/språkbyte väljs första tillgängliga nivå om den befintliga inte finns.

## Bedömningsstatus
Detta är en första regelbaserad språkvis sortering med befintliga redaktionella nivåer som bas, inte en ny individuell modersmålsgranskning av varje post. Svenska har dessutom en riktad ombedömning av vanliga djur, vardagsord och korta stavningssvåra ord. Exempel: ÄLG → Lätt, BJÖRN → Medel, KINA → Medel, SKÖLDPADDA → Svår. Grammatiska luckövningar börjar på Medel även när svaret är kort; deras uppgift är svårare än ren ordigenkänning.

Lätt: tidigare lättbedömda korta ord; latinska/kyrilliska språk upp till fyra bokstäver. Kinesiska upp till två tecken, japanska upp till fyra kana utan kanji, koreanska upp till två hangulblock. Dessa är försiktiga första gränser och ska följas av språkvis granskning, inte beskrivas som jämförbara språktestnivåer. Kort stavningssvår engelska/franska har särskilda undantag. Geografi börjar på Medel. Tidigare svåra ord behåller normalt Svår, med riktade svenska ombedömningar. Långa ord flyttas upp enligt respektive språkprofil.

| Språk | Lätt | Medel | Svår | Separata undantag |
|---|---:|---:|---:|---:|
| sv | 158 | 789 | 348 | 340 |
| en | 133 | 737 | 537 | 141 |
| sr | 136 | 676 | 463 | 147 |
| de | 115 | 704 | 526 | 141 |
| es | 87 | 737 | 521 | 141 |
| fr | 85 | 709 | 618 | 141 |
| zh-Hans | 389 | 371 | 471 | 141 |
| ja | 362 | 441 | 436 | 141 |
| ko | 308 | 549 | 385 | 141 |

Antalen gäller poster, inte unika stavningar eller exakt startpool. Tidigare kategorispärrar (exempelvis barnvisor) bevaras.

## Verifiering
- 9033 kontroller mot hämtade katalogposter: samtliga sju kombinationer i nio språk, inga prov-/teckenspråks-/Babblarna-läckor till Alla, explicit spelbarhet för undantag, inga geografiposter i Lätt och svenska lätta svar högst fyra bokstäver.
- Fem riktade Vitest-tester: exakta nivåpooler, inga tysta reservurval, ändrat svar/språk, ledtrådsoberoende, knappkombinationer, Alla nivåer och sista nivåns spärr.
- TSX-transpilering av båda ändrade komponenterna passerar.
- Fullt produktionsbygge, hela testsuiten och visuell mobilgranskning är inte körda. Inga påståenden om fullständig språkgranskning eller Lovable-publicering.

## Fortsatt arbete
Fördjupa först svenska Medel/Svår postvis, därefter engelska, serbiska, tyska, spanska, franska, kinesiska, japanska och koreanska. Granska särskilt abstrakta korta ord, namn, kontextövningar, oregelbunden stavning samt kana/kanji och hangul. Revidera manifestet per språk, bevara svar och ledtrådar, testa nivåurval och uppdatera status. Ingen ny Lovable-publicering utan uttrycklig beställning.
