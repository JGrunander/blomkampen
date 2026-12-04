# Likvärdig träning för åtta språk

Beslut enligt användarens förtydliganden 2026-10-25: samma spel och grundprinciper,
men språkskillnader ska hanteras även utanför ordklasser. Inga extra startsteg.

## Två slags innehåll

1. Ämnesord kopplas med en gemensam betydelse. Kategorier kan delas; svar,
   ordklass, skrivsätt, ledtråd och tillåtna former hör till respektive språk.
2. Språkövningar skapas efter varje språks regler. De har språkegna exerciseKey
   och ska aldrig få svaret eller grammatiken från en svensk motsvarighet.

Ordlistornas union är inventeringen, inklusive engelska och serbiska extraord.
Lika många poster är inte samma sak som likvärdig begreppstäckning. Homonymer
kan ha samma svar men olika begrepps-ID och ledtrådar, exempelvis japanska あし
för fot och ben. Släktskap, artnamn, kultur, fasta uttryck och geografiska namn
kräver betydelsekontroll. Svenska tecken fortsätter vara svenska tecken.

## Implementerat i denna etapp

- 84 nya gemensamma begrepp: 49 djur och 35 kroppsord. 420 nya poster för
  tyska, spanska, mandarin, japanska och koreanska. Befintliga post-ID bevaras.
- Korrigerade serbiska ord för hand/arm, tå, handled, kanin och flodhäst.
- MAGE/TUMMY avser bukområdet, inte specifikt magsäcksorganet.
- 40 nya språkegna luckövningar (fem per språk) i befintliga spelet.
- Alla 40 har instruktioner som kan visas med valfritt ledtrådsspråk.
  Själva meningen och eventuell grundform behålls uttryckligen på träningsspråket.
  Detta är lokaliserad instruktion, inte en fullständig översättning av den
  inbäddade grammatiska meningen.
- Träningskategorier visas när språket har innehåll för dem. Ingen omdirigering
  till separat översättningsspel, inget nytt spelsteg.

| Språk | Första träningsinnehållet | Fortsatt språkanpassning |
|---|---|---|
| Svenska | plural, bestämd form, presens, preteritum, adjektivkongruens | en/ett, sammansättningar |
| Engelska | plural, a/an, tredje person, oregelbundet preteritum, progressiv form | artiklar, olika sammansättningar |
| Serbiska | ackusativ, plural, genus, presens, perfektets particip | kasus, aspekt, reflexiva uttryck, kyrilliska |
| Tyska | der/die/das, presens, preteritum | kasus, kongruens, sammansättningar; versalövningar kräver eget skiftlägesstöd |
| Spanska | artiklar, plural, genusöverensstämmelse, presens | personböjning, numerus, accenter |
| Mandarin | måttord och pronomenplural | aspekt och ordföljd; inte svenska tempusböjningar |
| Japanska | objekt-, destinations-, plats-, ägande- och ämnespartiklar | kana, verbformer, i-/na-adjektiv, artighetsnivå |
| Koreanska | objekt-/subjektpartiklar efter slutljud, platspartikel | hangul, verb/adjektiv, artighetsnivå, orddelning |

## Begränsningar som återstår

Hela äldre ordbanken är inte synkad. Se ORDSYNKNING-TACKNING.md för antal per
kategori och språk. Det nya ämnespaketet har direkta och indirekta ledtrådar.
De indirekta är bredare och delar ibland en uttryckligt angiven betydelsegrupp.
MASK/WORM är ännu inte kopplat till en snävare daggmaskbetydelse. Språklig
kvalitet är AI-granskad, inte intygad av externa språkexperter.

Den gamla kategoribaserade reservvägen för ordklass finns kvar för äldre
ogranskade poster. Nya poster har explicit ordklass. Hela denna reservväg ska
ersättas först efter granskning av de äldre orden, inte genom massmärkning av
alla ord i en kategori. Tempus och sammansättningar ska behandlas som
träningsområden, inte universella ordklasser.

## Reproducerbar kontroll

- `python scripts/sync-subject-vocabulary.py`
- `python scripts/sync-language-practice.py`
- `npm run content:build`
- `node scripts/check-subject-vocabulary.cjs`
- `node scripts/check-language-practice.cjs`
- `python scripts/vocabulary-coverage.py`

Kontrollerna omfattar 5 376 korsvisa ämnesledtrådsuppslag, 320 träningsledtrådar,
unik begreppskoppling, kategori, svarstecken, skillnaden mellan hand och arm,
homonymer och grammatisk isolering. Importerna är idempotenta. Katalogen och
publiceringsbygget valideras med projektets befintliga validator.

Fullständigt appbygge och webbläsartester har inte körts i denna etapp.

## Betydelsekontroll – örn

Koreanska 수리 används för eagle, inte 독수리 (vulture i zoologisk betydelse).
Kontrollkälla: Ganghwa naturhistoriska museum,
https://www.ganghwa.go.kr/open_content/mayor/bbs/bbsMsgDetail.do?bcd=report&msg_seq=22127
