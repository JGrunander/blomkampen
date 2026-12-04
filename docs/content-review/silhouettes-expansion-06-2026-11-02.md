# Siluetter – 38 motiv, 2026-11-02

Bas: 254553e067010904a3833981ad028d28228a79da. Sex nya bilder till 54 befintliga publicerade ordposter. Totalt 38 motiv/342 poster, 38 per språk på nio språk.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s33.png | Päron | legacy.sv.0105 |
| s34.png | Morot | core.carrot |
| s35.png | Stol | legacy.sv.0184 |
| s36.png | Bil | legacy.sv.0192 |
| s37.png | Båt | legacy.sv.0194 |
| s38.png | Helikopter | legacy.sv.0208 |

Alla 54 publicerade betydelselänkar kontrollerade på nio språk, utan requiredMediaId. Morotens tre äldre utkast räknas inte som spelbara poster och publiceras inte. Koreanskans 배 för päron respektive båt får olika bilder genom de befintliga betydelse-ID:na, aldrig matchning på svarstext. Inga ord eller ledtrådar ändras.

## Bildarbete

Inbyggd bildgenerering, en bild per motiv. Slutliga filer: public/silhouettes/s33.png–s38.png. Gemensam prompt: en svart platt siluett på verkligt transparent bakgrund, tydlig vid 76 px, centrerad med fria marginaler och utan text, skuggor eller miljö. Motivspecifikationer: päron med bred nederdel, smal hals, skaft och blad; morot med spetsig rot och tre bladflikar; enkel stol sedd snett med fyra ben och öppningar i ryggstödet; personbil i sidoprofil med två hjul; liten roddbåt med korsade åror; helikopter i sidoprofil med huvudrotor, stjärtrotor och landningsmedar.

Samtliga sex granskade stort och vid 76 px på ljus bakgrund. Stolens ben/ryggöppningar och helikopterns rotorer förblir urskiljbara. Alla filer har riktig alfakanal 0–255 och synliga konturer helt inom bilden. Ingen ny webbläsarkörning: komponent och layout är oförändrade från tidigare verifierad implementation.

## Verifiering

Alla sex siluettester passerar, inklusive 342 kopplingar på nio språk. Fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar. Frivillig hjälp vid ett fel kvar och undantag för befintliga bilder, prov, geografi och grammatik bevaras. Endast GitHub main; ingen Lovable-publicering.
