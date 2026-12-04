# Franska i Blomkampen – 2026-10-25

Franska är det nionde ord- och ledtrådsspråket i samma spelmotor, med FR-flagga,
franska menyer, alfabetiskt tangentbord/AZERTY, accenter, ligaturer, apostrofer,
uppläsningsprofil fr-FR och stöd i lärarens ordlistor/QR-länkar.

## Levererat innehåll

- 673 ord- och uttrycksposter: 246 i den gemensamma niorspråkiga banken och
  427 uttryckligen granskade kopplingar till äldre svenska/engelska/serbiska poster.
  Antalet är katalogposter, inte 673 unika betydelser: samma ord kan förekomma
  i flera ämnen och olika övningssammanhang.
- Alla publicerade svenska ordposters betydelser har en fransk motsvarighet.
  Undantaget är de 20 isolerade svenska tempusformerna, som ersätts pedagogiskt
  av franska meningsövningar. Svenskt teckenspråk behåller sin egen identitet.
- Samtliga äldre vanliga ämnen finns nu på franska, inklusive mat, natur,
  färger, saker, skola, familj, högtider, sport, geografi och kultur.
- Skillnader i äldre listor har fått skilda franska poster: exempelvis innebandy,
  baseboll och volleyboll; större älv och mindre vattendrag; tal och siffror;
  maternella släktingar och allmänna familjetermer. Kopplingarna görs inte efter
  listposition. Engelska/serbiska extra betydelser ingår också.
- Svenska särskrivningsuppgifter och engelska sammansättningstyper kopieras
  inte som franska grammatikregler. Deras betydelser finns i **Mots et expressions**.
- 47 franska grammatikövningar: artiklar, elision, sammandragningar,
  partitiv, regelbunden/oregelbunden plural, kongruens, färgadjektiv,
  presens, passé composé, imparfait, futur simple och negation.
  Instruktionerna finns på alla nio stödspråk; själva exempelmeningen är fransk.

## Ledtrådar och återstående bred synkning

Alla 673 franska ordposter har direkta och indirekta ledtrådar på **franska,
svenska och engelska**. De 246 gemensamma begreppen har ledtrådar på alla nio
språk. De 427 äldre utökningarnas stöd på serbiska, tyska, spanska, mandarin,
japanska och koreanska är **inte fullständigt**. Detta är kvar i den bredare
språksynkningen och får inte klarmarkeras bara för att franskan är införd.
Det finns inga kopierade svenska texter maskerade som andra språk.

`translationEntryIds` anger explicit granskade kopplingar där äldre poster har
olika begrepps-ID:n. Validatorn stoppar saknade mål, fel språk, opublicerade mål
samt kopplingar mellan språkegna grammatikövningar. En ny post kan ha en
översatt ledtråd utan att det finns ett motsvarande ord på det språket.

## Skrivregler

- É är inte E; accenter och Œ bevaras i både visning och rättning.
- Raka och typografiska apostrofer godtas som samma skiljetecken i helordssvar,
  men en saknad apostrof godtas inte. I bokstavsläget visas skiljetecken direkt.
- Färgadjektiv tränas efter franska regler: exempelvis *roses*, men *orange*
  och *bleu clair*. Svensk böjning kopieras inte.
- Franska substantiv har uttryckligt genus och numerus. Egennamn, verb,
  adjektiv, adverb och prepositionsuttryck klassas separat.

## Reproducerbar verifiering

- `npm run content:test-sync`: innehåll, gemensamma betydelser, ledtrådar,
  tangentbord och faktiska filter.
- `npm test`: 90 godkända tester, inklusive täckning av svenska ordposter,
  explicita språklänkar, trasiga länkar, skillnader mellan sporter,
  accentkänslighet, färgadjektiv och språkegna grammatikövningar.
- `npx tsc -p tsconfig.app.json --noEmit`: godkänd.
- `npm run build`: godkänd med originalmedier, inklusive PWA/offlinecache.
- `e2e/french.spec.ts`: sex webbläsartester; lösta ord med accenter/apostrofer,
  Œ, bibehållna gissningar vid ledtrådsbyte, grammatikrättning, språkbyte samt
  390-, 768- och 1180-pixelsvyer. Chromium simulerar vyerna; det är inte ett
  test på fysisk iPad eller telefon.
- 30 godkända webbläsartester totalt i franska- och den gemensamma spelserien.
- Innehållsimporterna är avsedda att kunna köras igen utan ändrade poster.
  Kör `sync-french-vocabulary.py`, `sync-language-practice.py` och
  `sync-french-legacy.py`, följt av innehållsbygget.

Italienska och den fullständiga synkningen av äldre ämnen till övriga språk
är fortsatt separata arbetssteg enligt användarens prioritering franska först.

## Språkligt underlag

- Académie française, accenter: https://www.academie-francaise.fr/questions-de-langue
- Académie française, färgadjektiv: https://www.dictionnaire-academie.fr/article/QDL024
- Officiellt licensierat Harry Potter-spel, franska namn:
  https://www.harrypotterhogwartsmystery.com/fr/
- Astrid Lindgren, Fifi Brindacier:
  https://www.astridlindgren.com/fr/characters/pippi-longstocking/varlden-runt

Innehållet har AI-granskats och testats maskinellt, inte certifierats av en
extern språkexpert. GitHub-sparning och publicerad drift ska verifieras separat.
