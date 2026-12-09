# Bildmallar för Språklekar

Utgå från spelets befintliga bildrutor. Samma godkända bildfil ska visas för
samma betydelse på dator och iPad. Återanvänd den också på andra språk när
motivet betyder samma sak. Exempelvis behöver djuret mus och datormusen två
olika begrepps-ID:n.

| Bildtyp | Mall |
| --- | --- |
| Djur, föremål och instrument | Ett komplett, tydligt motiv på lugn bakgrund. Varm, matt färg, sparsam textur och jämn upplevd storlek i rutan. |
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
