# Befintligt innehåll – granskning 26 oktober 2026

**Status: PÅGÅR. Hela den språkliga granskningen är inte klar. Ingen ny ordbank eller nya spelfunktioner ingår.**

## Omfattning och bevis

Hela publicerade ögonblicksbilden har kontrollerats strukturellt: 6 446 poster, nio språk, 41 befintliga kategorier. Ursprunglig blob: `996752ec6b21fa3d428a2092a183f739c49d5488`.

Ordets nivå bedöms separat från ledtrådens nivå. Tillgängliga ledtrådar betyder inte att de är språkligt eller pedagogiskt godkända. Ingen post märks som fullständigt semantiskt granskad enbart för att den passerar ett programtest.

Det aktuella förslaget rättar **903 befintliga poster och 956 innehållsfält**, inklusive lagrade stödöversättningar. Delmängderna överlappar: **500 nivåändringar**, **207 kategorikompletteringar** och **13 rättade svar/visningsord**. Ledtrådsändringar tillkommer, bland annat konkreta indirekta färgledtrådar, rättad svenska och svarsläckage.

| Språk | Poster | Lätta / svåra före | Lätta / svåra efter | Poster med föreslagen ändring |
|---|---:|---:|---:|---:|
| sv | 742 | 404 / 338 | 439 / 303 | 105 |
| en | 754 | 425 / 329 | 476 / 278 | 95 |
| sr | 730 | 415 / 315 | 456 / 274 | 85 |
| de | 692 | 365 / 327 | 420 / 272 | 106 |
| es | 692 | 365 / 327 | 418 / 274 | 104 |
| zh-Hans | 692 | 365 / 327 | 429 / 263 | 114 |
| ja | 692 | 365 / 327 | 423 / 269 | 108 |
| ko | 692 | 365 / 327 | 434 / 258 | 118 |
| fr | 760 | 410 / 350 | 454 / 306 | 68 |

## Bedömningsgrund

- Lätta ord: välbekanta konkreta vardagsbegrepp med hanterbar stavning/inmatning i det aktuella språket. Fler lättillgängliga hem-, familje-, mat- och handlingsord har fått lätt nivå.
- Svåra ord: mindre vanliga begrepp, särskilt krävande stavning, långa sammansättningar eller specialistnamn. Bekant betydelse gör inte automatiskt exempelvis SJUKSKÖTERSKA lätt att stava.
- Bedömningarna är redaktionella för detta bokstavsgissningsspel. De är **inte individuellt certifierade CEFR-, HSK-, JLPT- eller TOPIK-nivåer** och inte en åldersnormerad läsbedömning.
- Kinesiska bedöms inte efter antalet skrivtecken ensamt. Japanska bedöms med kana och aktuella svarsenheter. Koreanska bedöms med hangul och sammansättning. Svenska nivåer kopieras inte mekaniskt till andra språk.
- Enkel ledtråd: tydligt språk och konkret igenkänning. Svår ledtråd: indirekt men användbar information om samma avsedda svar. Allmänna kategoripåminnelser räknas som granskningsbehov.
- Kategorier: befintliga ord får relevanta befintliga ämneskategorier, samtidigt som medlemskap i ”Ord och uttryck” bevaras. Inga nya kategorier skapas.

## Verifierade typer av rättningar

- Engelska FIELDTRIP → FIELD TRIP, WATERPOLO → WATER POLO, NEWYEAR → NEW YEAR och EASTEREGG → EASTER EGG. SKYBLUE ändras till adjektivformen SKY-BLUE. Inga nya inmatningstecken eller spelregler behövs.
- Serbiska hopskrivna flerordsuttryck säras och ofullständiga substantivfraser kompletteras, exempelvis БАТЕРИЈСКА → БАТЕРИЈСКА ЛАМПА.
- Den föråldrade uppgiften att Kina är folkrikast ersätts med huvudstaden Peking/Beijing.
- ”Snabbaste djuret” preciseras till landdjur på korta löpsträckor. VAL beskrivs som ett däggdjur, inte som om varje val vore världens största djur.
- Svenska grammatikfel och missvisande ledtrådar rättas, inklusive finger, bakverk, bär, vrist, betyg, ögonfrans, rodd och flöjt.
- Familjebeskrivningar får inte bygga på att släktingar alltid bakar, är starka eller ser likadana ut. Hittills korrigerade exempel ingår i ändringsfilen; hela familjeområdet är inte färdiggranskat.

## Kontroller som har körts

- Samtliga 903 mål finns med rätt post-ID, begrepps-ID och ursprungligt visningsord.
- Migreringen är idempotent och validerar alla mål innan någon fil sparas.
- Antal poster, kategori-ID:n, begreppsidentiteter, läsningar och CJK-svarsenheter bevaras. Endast uttryckligen angivna svar/nivåer/kategorier ändras.
- Schemat och publiceringsvalideringen passerar för den rättade publicerade ögonblicksbilden med befintliga inmatningslägen och medieregister.
- **58 014 anrop till den verkliga exerciseHint-funktionen** har kontrollerats: inga saknade direkta ledtrådar, och inga saknade indirekta ledtrådar för uppgifter som ska ha dem.
- Tester för upprepad körning, fristående grammatikövningar, översättningskopplingar och fullständigt svarsläckage i CJK-ledtrådar passerar.
- Hela npm-/Vite-byggnaden och en faktisk driftsättning är inte verifierade. Den större redigerbara katalogens utkast har inte kunnat läsas; granskningen gäller publicerat innehåll.

Kör i komplett checkout: `npm run content:build`, `node scripts/check-editorial-review.cjs` och ordinarie tester/byggnad. Inventeringen kan återskapas med `node scripts/audit-existing-content.cjs` efter innehållsbyggnaden.

## Kvarvarande granskningsbehov – ingen färdigstämpel

- **2 443 poster** har fortfarande en indirekt ledtråd som återanvänds minst fem gånger inom språket. Detta är en granskningsflagga, inte 2 443 bevisade fel. Många konkreta exempel är rena kategoripåminnelser.
- **24 svar** innehåller möjliga alternativ som ett enda långt svar, exempelvis MORMOR ELLER FARMOR. De behöver ersättas med språkligt och semantiskt konsekventa spelbara svar; de har inte ändrats godtyckligt.
- **16 långa svar** behöver spelbarhetsbedömning.
- **73 grupper** har samma skrivna svar men olika svårighetsnivåer. Skilda betydelser och sammansättningsövningar kan motivera detta; inga blinda massändringar görs.
- Hela betydelse-, stavnings-, kategori- och ledtrådsgranskningen på alla språk återstår utöver de dokumenterade delbedömningarna. Säkerhetstester ersätter inte denna läsning.

Inventeringsskriptet kan återskapa en granskningspost för varje publicerad post i `docs/EXISTING-CONTENT-AUDIT.json`. Sammanställningen för denna körning sparas i `docs/content-review/summary.json`. `technicalCheck` anger strukturell kontroll. `semanticReview` anger bara partiell granskning eller att den inte är klar. `correctedFields` visar exakt vilka fält som omfattas. Pågående status får inte användas som intyg om att allt är rätt.

## Externa källor och deras användning

- [Europarådet – CEFR global skala](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale): övergripande grund för bekant vardagsspråk, inte ordspecifika svårighetsintyg.
- [SPSM – ljudenliga ord](https://www.spsm.se/laromedel/lektionstips-sprakstorning/alla-lektionstips/svenska/svenska-arskurs-13/leta-ljudenliga-ord-1/): svensk koppling mellan ljud, bokstav och stavning.
- [British Council – A1–A2-ordförråd](https://learnenglish.britishcouncil.org/free-resources/vocabulary/a1-a2): vardagliga temaområden på engelska.
- [Goethe-Institut – A1 för barn och ungdomar](https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A1_Fit1_Wortliste.pdf): tysk referens för grundläggande ordförråd.
- [Instituto Cervantes – A1–A2](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_inventario_a1-a2.htm): spanska teman och begrepp inom familj, mat och vardag.
- [JLPT – nivåbeskrivningar](https://www.jlpt.jp/about/levelsummary.html): japanskt vardagsspråk och grundläggande läsning. Ingen påstådd officiell ordlista per post.
- [Korean Learners' Dictionary](https://krdict.korean.go.kr/m/eng/searchDetailWords): språkegen ordklass- och nivåindelning som referens vid osäkerhet.
- [Chinese Testing International](https://www.chinesetest.cn/HSK/1?lang=en): referens för grundläggande kinesiska. Ingen massmappning efter antalet tecken eller påstått HSK-intyg.
- [Le Robert – grand-mère](https://dictionnaire.lerobert.com/definition/grand-mere) och [RAE – sobrino](https://dle.rae.es/sobrino): kontroller av släktskapsbetydelser; språkens släktskapsord är inte alltid ett-till-ett.
- [Cambridge – field trip](https://dictionary.cambridge.org/dictionary/english/field-trip), [water polo](https://dictionary.cambridge.org/dictionary/english/water-polo), [sky blue](https://dictionary.cambridge.org/dictionary/english/sky-blue?topic=less-common-colours), [Easter egg](https://dictionary.cambridge.org/dictionary/english/easter-egg) och [New Year](https://dictionary.cambridge.org/us/dictionary/english/new-year): engelska stavningsformer.
- [RTV:s språkspalt](https://www.rtv.rs/sr_ci/vojvodina/novi-sad/jezikomanija-srecna-vam-nova-godina%21_1300715.html): serbiska helgdagsnamn. Detta är språkvägledning, inte en fullständig akademisk granskning av hela serbiska banken.
- [FN/UNCTAD](https://unctad.org/system/files/official-document/tdstat49_en.pdf) och [UNData](https://data.un.org/legacy/en/iso/cn.html): befolkningspåståendet och Kinas huvudstad.
