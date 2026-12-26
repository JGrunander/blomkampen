# Bildlista för Språklekar

Beställd av Joakim 26 december 2026. Bara bilder på den här listan får göras.

| Nr | Filnamn | Motiv | Status |
|---:|---|---|---|
| 1 | spraklekar-ball | Boll, enkel och färgglad, inte fotboll eller badboll | att göra |
| 2 | spraklekar-knife | Bordskniv med rundad spets, inget vasst | att göra |
| 3 | spraklekar-xylophone | Xylofon med två klubbor | att göra |
| 4 | spraklekar-harmonica | Munspel | att göra |
| 5 | spraklekar-tambourine | Tamburin | att göra |
| 6 | spraklekar-ukulele | Ukulele, liten, fyra strängar, tydligt olik gitarren | att göra |
| 7 | spraklekar-truck | Lastbil | att göra |
| 8 | spraklekar-car-pass | Bil som kör förbi, med fartstreck | att göra |
| 9 | spraklekar-fire | Liten lägereld med ved | att göra |
| 10 | spraklekar-swing | Gunga på ställning | att göra |
| 11 | spraklekar-children-laughing | Två barn som skrattar | att göra |
| 12 | spraklekar-drinking | Barn som dricker ur ett glas | att göra |
| 13 | spraklekar-football-kick | Fot som sparkar en fotboll | att göra |
| 14 | spraklekar-snow-footsteps | Stövlar som går i snö, med fotspår | att göra |
| 15 | spraklekar-pencil-writing | Hand som skriver med penna på papper | att göra |
| 16 | spraklekar-chalkboard | Hand som skriver med krita på tavla, utan läsbar text | att göra |
| 17 | spraklekar-keyboard-mouse | Tangentbord och datormus | att göra |
| 18 | spraklekar-book-pages | Öppen bok där en sida vänds | att göra |
| 19 | spraklekar-water-drops | Vattendroppar som droppar från en kran | att göra |
| 20 | spraklekar-blocks | Träklossar som staplas | att göra |

## Krav

- Samma stil som bilderna i `src/assets/bornholmslek/bildbank`. Titta på spraklekar-guitar, spraklekar-pencil och spraklekar-car.
- 384 x 384 pixlar, WebP utan kvalitetsförlust, verkligt genomskinlig bakgrund.
- Ett tydligt motiv i mitten. Hela motivet syns och går att förstå på en liten mobil.
- Ingen text, inga bokstäver, siffror, märken, kända figurer eller verkliga personer.
- Bindestreck i filnamnen, aldrig understreck.

## Så går det till

1. Varje körning gör högst fem bilder, uppifrån i listan.
2. ChatGPT visar en översiktsbild med namnen under.
3. Joakim säger ja eller vad som ska göras om. Bara ändrade bilder görs om.
4. Efter ja: en ZIP med WebP-filerna och ett manifest med filnamn och sha256.
5. Joakim ger ZIP-filen till Claude, som kontrollerar, uppdaterar status här och lägger in bilderna.

Väntar tio bilder på svar görs inga nya. Är listan tom görs inget alls.
