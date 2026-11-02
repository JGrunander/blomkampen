# Siluetter – 32 motiv, 2026-11-02

Bas: f7dbbda396ff96d3124b811960c361daeecb7990. Sex nya bilder till 54 befintliga publicerade ordposter. Totalt 32 motiv/288 ordposter, 32 per språk på alla nio språk.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s27.png | Bäver | subject.animal.beaver |
| s28.png | Uggla | subject.animal.owl |
| s29.png | Papegoja | subject.animal.parrot |
| s30.png | Orm | subject.animal.snake |
| s31.png | Tupp | subject.animal.rooster |
| s32.png | Val | subject.animal.whale |

Alla 54 betydelselänkar kontrollerades i katalogen på svenska, engelska, tyska, spanska, kinesiska, japanska, koreanska, franska och serbiska. Ingen post har requiredMediaId. Befintliga undantag för media, prov, geografi och grammatik behålls.

## Bildarbete

Inbyggd bildgenerering användes separat för varje motiv; PNG-filerna finns i public/silhouettes/s27.png–s32.png. Gemensam prompt: en svart, platt, centrerad siluett på transparent bakgrund utan text, interna detaljer, mark eller skugga; tydlig vid 76 px. Motivinstruktioner: bäver i profil med bred platt svans; uggla i profil med stort runt huvud utan örontofsar och tydlig liten nedåtböjd näbb; papegoja i profil med stor krokig näbb och lång stjärt; orm ovanifrån med slingrande kropp; tupp i profil med kam, slör och böjda stjärtfjädrar; stor bardval i profil med tung kropp och bred stjärtfena.

Första ugglan framifrån underkändes som för anonym. En ny profilbild genererades och granskades separat. Endast profilbilden kopplas till spelet.

Alla slutliga bilder har riktig transparens (alfa 0–255) och synliga konturer som ryms i bilden. Visuell kontroll stort och vid 76 px mot spelets ljusa bakgrund. Bilderna är ledtrådar i kombination med ordets övriga information, inte ett test av entydig artbestämning. Ingen ny webbläsarkörning; komponent och layout är oförändrade från tidigare verifiering.

## Verifiering och omfattning

Alla sex siluettester passerar, inklusive 288 kopplingar på nio språk. Fullständigt innehålls-/ordliste-/Vite-/PWA-bygge passerar. Frivillig hjälp vid ett fel kvar, avböjande genom gissning och återställning per omgång bevaras. Endast GitHub main, ingen Lovable-publicering.
