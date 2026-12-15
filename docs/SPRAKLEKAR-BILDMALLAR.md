# Bildmallar för Språklekar

Utgå från spelets befintliga bildrutor. Samma godkända bildfil ska visas för
samma betydelse på dator och iPad. Återanvänd den också på andra språk när
motivet betyder samma sak. Exempelvis behöver djuret mus och datormusen två
olika begrepps-ID:n.

| Bildtyp | Mall |
| --- | --- |
| Djur, föremål och instrument | Ett komplett, tydligt motiv på rent vit bakgrund. Varm, matt färg, sparsam textur och jämn upplevd storlek i rutan. |
| Handlingar och meningar | En tydlig rörelse eller kroppsställning. Lägg till miljö där den behövs för att tolka handlingen. |
| Bildpar och bildserier | Återanvänd figur, färg och perspektiv. Skillnaden mellan alternativen ska synas även i spelets minsta bildruta. |

## Bildregister och granskning

1. Sök på betydelse i bildbanken innan ett nytt motiv tas fram.
2. Använd befintligt begrepps-ID när betydelsen stämmer. För *Lyssna på ljud*
   används ljudklippets stabila ID från `objectSoundPlay.ts`, oberoende av språk.
3. Ta fram saknade motiv efter rätt mall. Visa nuvarande bild och förslag i
   samma omgång på dator och liggande iPad. Kontrollera motiv, beskärning,
   kontrast och igenkänning vid den faktiska bildstorleken.
4. Spara godkänd kvadratisk WebP som
   `src/assets/bornholmslek/bildbank/spraklekar-<begrepps-ID>.webp`.
   Spelet slår upp filen via `soundPlayPictureBank.ts`. Det befintliga motivet
   används när ett begrepp ännu saknar en fil.

Börja i *Lyssna på ljud* och gå vidare övning för övning. Inventera de
svenska bildarken, språkvisa illustrationer och emoji i bildval,
meningsledtrådar och bildserier. Koppla dem till uttryckliga begrepps-ID:n
under granskningen så att likstavade ord och språkberoende betydelser kan
behålla olika bilder.

## Mall för att skapa ett nytt motiv

Använd hunden, katten eller pianot i bildbanken som visuell referens. Byt ut
hakparenteserna i instruktionen mot det ord och den betydelse övningen avser.

> Illustrera [motiv och betydelse] för en bildruta i Språklekar. Visa
> [detaljer som gör motivet lätt att känna igen] med tydlig siluett.
> Använd en varm, matt och lätt texturerad sagoboksstil på en helt vit
> bakgrund (#FFFFFF), utan papperston eller bakgrundstextur. Centrera hela motivet i kvadratisk bild och lämna
> jämn luft till kanterna. Håll bilden fri från ord, bokstäver, dekorativ ram och
> rekvisita som inte behövs för övningen. Motivet ska gå att känna igen även som
> en liten miniatyr på 64 × 64 pixlar. För flera steg, använd samma figur,
> skala, riktning och miljö genom hela serien.

### Vit bildyta i befintlig spelruta

Illustrationen har en egen opak vit bildyta (#FFFFFF) bakom motivet.
Den ytan visas ovanpå kortets befintliga bakgrund, även när kortet byter färg.
Behåll bildytans mått och placering, motivets proportioner och kortets responsiva beteende.
Byt även bakgrunden i tidigare illustrationer i bildbanken. Behåll respektive
bild-ID och motivets färger, storlek och placering. Granska särskilt ljusa motiv
så att de fortfarande har tydliga konturer. Kontrollera vit bakgrund både i
bildfilen och i spelets vanliga kort samt när kortet markerats.

### Från illustration till spel

- Exportera en kvadratisk WebP på **384 × 384 pixlar**. Behåll motivets
  proportioner när det skalas. Lägg bildens luft inom filen, så att
  spelrutans mått och utsnitt förblir som tidigare.
- För svenska bildval, lägg in ordets exakta värde och bildens ID i
  `src/content/swedishSoundPlayPictureIds.ts`. Exempelvis hämtar
  `mus: "mouse-animal"` filen `spraklekar-mouse-animal.webp`.
  Ersätts bilden senare med en ny version av samma motiv, behåll ID:t.
- För nya ljudmotiv, använd det befintliga ljudklippets ID och samma
  filnamnsmönster. Översatta etiketter använder då automatiskt samma fil.
  När andra övningar kopplas in, länka betydelser uttryckligen per språk.
- Kontrollera registreringen med
  `npx vitest run src/test/swedishSymbolReview.test.tsx`. Testet kontrollerar
  alla registrerade svenska ordmotiv genom samma bildkomponent som spelet.
  Jämför samma omgång före och efter på dator och liggande iPad.
  Kontrollera både motivets läsbarhet och bildrutans mått och placering.
