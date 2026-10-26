# Ordsynkning – publicerad katalog, 26 oktober 2026

Inventeringen avser hela unionen av publicerade ord, inklusive engelska,
serbiska och franska extraord. Den svenska listan är inte ensam referens.

| Del | Resultat |
|---|---:|
| Gemensamma ord-/uttrycksbetydelser | 652 på vart och ett av nio språk |
| Nya gemensamma betydelser i denna ändring | 300 |
| Svenska teckenövningar med samma bild och svar på alla gränssnittsspråk | 35 |
| Bevarade äldre övningsvarianter med översatta stödledtrådar | 116 |
| Språkegna grammatikövningar med stödtext på nio språk | 147 |
| Publicerade språkposter totalt | 6 446 |
| Direkta/indirekta språkuppslag att kontrollera | 58 014 |
| Kvarvarande publicerade poster utan stöd på något språk | 0 |
| Opublicerade utkast/granskningsposter | 323 |

652 × 9 + 35 × 9 + 116 + 147 = 6 446. De språkegna övningarna och
varianterna förklarar varför språkens antal poster inte är identiska.

## Vad ändringen gör

- Kompletterar mat, natur, saker, familj, högtider, sport, geografiska namn,
  Babblarna, Harry Potter, Frost, barnvisemotiv och ord/uttryck.
- Skiljer bland annat älv från bäck, korallrev från ett ospecificerat rev,
  innebandy från baseboll/volleyboll, skytte från bågskytte och landhockey från
  lacrosse/kajak. Mormor hålls skild från en ospecificerad farmor/mormor.
- Rättar bland annat svenska TROLLKARLAR till TROLL i Frost, VATTENPO till
  VATTENPOLO, samt en månledtråd som tidigare pekade på en björn.
- Bevarar ursprungliga övnings-ID, svårighetsnivåer och svenska/engelska regler
  för sammansättningar. `supportCluesFromEntryId` betyder en granskad koppling
  för stödledtrådar, inte att två grammatiska övningar är identiska.
- Beskriver varje äldre tempusforms faktiska källspråksgrammatik. Svensk
  SOVER kopplas exempelvis inte till engelsk SLEPT. Engelska ing-former
  kallas participformer, inte universellt presens; serbiska former har egna
  genus- och numerusbeskrivningar.
- Bevarar det svenska handalfabetet, de svenska ordteckenbilderna och svenska
  svar på alla nio gränssnittsspråk. Detta inför inte ASL eller andra länders
  teckenspråk. Bildernas identiteter och referensatlas ändras inte.
- Behåller originalbankens 323 opublicerade utkast utanför spelet.

## Storlek och offline

Redigeringskatalogen behåller de explicita granskade ledtrådarna. I publicerad
katalog utelämnas en dubblerad översättning endast när den unika motsvarigheten
kan leverera exakt samma direkta och indirekta ledtråd via `exerciseHint`.
Äldre varianter och språkegen grammatik behåller sina fristående översättningar.

Ordbanken byggs som en separat `published-vocabulary`-fil för att rymmas under
appens befintliga offlinegräns på 4 MiB. Gränsen höjs inte. Redigeringspanelen
är fortfarande undantagen från offlineförladdning.

## Reproducerbarhet och kontroll

Efter historiska importskript:

```sh
python scripts/sync-complete-vocabulary.py
npm test -- --testTimeout=60000 --maxWorkers=2
npm run content:test-sync
node scripts/check-complete-vocabulary.cjs
npm run build
```

Två kompletta synkkörningar gav identiska SHA-256 för redigeringskatalog och
publicerad katalog. 146 automatiska tester passerade; produktionsbygget och
PWA-genereringen passerade. `check-complete-vocabulary.cjs` jämför riktiga
runtimeuppslag med redigeringskatalogen efter storleksoptimeringen.

Maskinkontroller verifierar struktur, täckning, tangentbordstecken,
ledtrådsuppslag och betydelseseparation. Språk och ledtrådar är AI-granskade,
inte externt språkcertifierade. Babblarnas CJK-namn är explicita fonetiska
transkriptioner för träningen, inte påståenden om officiella lokaliserade namn.
Barnvisekategorin delar ord och motiv; den påstår inte att olika länder har
exakt samma sångtext. Skolnivåer som high school har landsspecifika åldrar och
behandlas inte som identiska nationella skolformer.

Kontrollkällor för betydelser som behövde särskild kontroll:

- https://babblarna.se/om-babblarna/
- https://www.disney.co.jp/movie/anayuki
- https://www.disney.co.jp/fc/anayuki/character/sven
- https://www.disneyplus.com/zh-sg/browse/entity-04c97b72-504b-47f2-9c6f-fe13d9aea82f
- https://www.harrypotter.com/fact-file/characters-and-pets/hermione-granger
- https://www.harrypotter.com/fact-file/characters-and-pets/hedwig
- https://www.rhs.org.uk/plants/18670/vaccinium-corymbosum-f/details
- https://www.spc-linz.at/srpske-slave/rodjenje-svetog-jovana-pretece-krstitelja-gospodnjeg-ivanjdan/
