# Gemensam ordbank: första utökningen

De fem nya språken har 79 publicerade ord vardera (tidigare 10).
78 begrepp har en uttrycklig koppling i samtliga åtta språk, totalt 624 poster.
Det separata befintliga fjärilspaketet behåller sina åtta ledtrådsöversättningar.
345 ytterligare poster blev spelbara: 120 befintliga utkast och 225 nya poster.
Den fullständiga äldre ordbanken är **inte** färdigöversatt.

## Innehåll och språkregler

- 30 kärnbegrepp, 25 handlingar, 20 känslor och tre tidigare separata
  startbegrepp (jordgubbe, paraply, cykel) har kopplats efter betydelse.
- Befintliga svenska, engelska och serbiska post-ID:n behålls. Matchning sker
  med kontrollerade ord/kategorier eller uttryckliga ID:n, aldrig listposition.
- Varje publicerad ny post har egen ordklass, direkt och indirekt ledtråd.
  Stödledtrådar hämtas från motsvarande begrepp. Byte av ledtrådsspråk ändrar
  varken svarsspråk eller svar.
- Ordklass hör till svarets språk: japanska おなかがすく är ett verbalt uttryck,
  medan svenska HUNGRIG och koreanska 배고프다 klassificeras som adjektiv.
- Uppslagsformer används för allmänna handlingar. Koreanska fraser behåller
  mellanrum. Serbiska СМЕЈАТИ СЕ och ПЕЊАТИ СЕ behåller reflexivpartikeln.
- Risbegreppet avser okokt ris: 大米 / こめ / 쌀. Cow/ko har preciserats till
  honligt nötkreatur och kinesisk fårpost till 绵羊, så att get inte blandas in.
- Tyska displayWord behåller normal substantivversal och små bokstäver i verb.
  Spelets gemensamma tangentbord/ordrutor använder fortfarande versaler.
- Språkspecifika böjningsövningar, artiklar och pinyintoner är fortsatt utkast.
  De har inte masspublicerats som om svensk grammatik gällde för alla språk.
- Handalfabet och ordtecken behåller sina befintliga bilder och språkidentitet.

## Tangentbord

Japanska stöder både hiragana och katakana. Kinesiska och koreanska paletter
byggs av alla publicerade svar, oberoende av rundans hemliga ord. Paletter delas
i sidor med högst 48 tecken. Samma val av 3–6 rader, storlek, två ordningar och
markerade gissningar finns kvar över sidbyten. Inga systemtangentbordsfält används.

## Källfiler och fortsatt arbete

`content/source/shared-verbs.psv` och `shared-feelings.psv` innehåller explicita
ordkopplingar och språkens egna ledtrådar. `indirect-hints.psv` innehåller de
indirekta ledtrådarna. `category-labels.psv` innehåller kategorirubriker.
Importera med `python scripts/expand-shared-vocabulary.py` och bygg med
`npm run content:build`. Importören stoppar vid saknade/otydliga kopplingar.

Återstående äldre djur, färger, mat, natur, föremål, kroppsdelar, skola, familj,
högtider, geografi, sport, kläder, yrken, hem och kulturinnehåll behöver egna
översättningar och betydelsekontroller innan hela banken har samma täckning.
Svenska sammanskrivningar, engelska sammansättningar och tempus måste anpassas
som separata språkövningar. Inget saknat ord ersätts med en felmärkt svensk kopia.

Språkstödet i detta paket är AI-granskat, inte intygat av externa språkgranskare.
Bakgrundskällor för språkmodellen, inte en källa till kopierade orddefinitioner:

- IDS, officiella tyska stavningsregler §55: https://grammis.ids-mannheim.de/rechtschreibung/6193
- RAE, Nueva gramática (adjektivkongruens): https://www.rae.es/sites/default/files/Sala_prensa_Dosier_Gramatica_2009.pdf
- Japan Foundation, Irodori: https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf
- National Institute of Korean Language, inlärningsordbok: https://krdict.korean.go.kr/eng

## Verifiering

TypeScript och produktionsbygge passerade. 80 enhetstester och 31 webbläsartester
kontrollerar bland annat alla svarstecken, åtta språk, korsvisa ledtrådar,
ordklassfilter, katakana, koreanska fraser, tangentbordssidor och bevarade teckenbilder.
Mobil- och surfplattelayouter kontrollerades vid 390, 768 och 1024 px.
Testmiljön saknar CJK-typsnitt, så den visuella formen på dessa glyfer har inte
kunnat bedömas i dess skärmbilder; textinnehåll och tangentfunktion är testade.
