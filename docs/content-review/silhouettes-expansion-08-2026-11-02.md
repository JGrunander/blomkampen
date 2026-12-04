# Siluetter – 62 motiv, 2026-11-02

Bas: a92fa923b36352f7abcae64524e4cccb69b94051. Användaren har bett om större block. Detta block innehåller 18 nya motiv till 162 befintliga publicerade ordposter. Totalt 62 motiv/558 poster, 62 per språk på nio språk. Fortsatt riktmärke är 18 motiv per granskat block.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s45.png | Byxor | subject.clothing.trousers |
| s46.png | Strumpor | subject.clothing.socks |
| s47.png | Klänning | subject.clothing.dress |
| s48.png | Keps | subject.clothing.cap |
| s49.png | Stövlar | subject.clothing.boots |
| s50.png | Kravatt | subject.clothing.necktie |
| s51.png | Shorts | subject.clothing.shorts |
| s52.png | Tröja | subject.clothing.sweater |
| s53.png | Väst | subject.clothing.waistcoat |
| s54.png | Hängslen | subject.clothing.suspenders |
| s55.png | Mus | subject.animal.mouse |
| s56.png | Myra | subject.animal.ant |
| s57.png | Björn | subject.animal.bear |
| s58.png | Säl | subject.animal.seal |
| s59.png | Träd | core.tree |
| s60.png | Löv | legacy.sv.0152 |
| s61.png | Blomma | core.flower |
| s62.png | Bord | legacy.sv.0186 |

Alla 162 publicerade betydelselänkar kontrollerade på svenska, engelska, tyska, spanska, kinesiska, japanska, koreanska, franska och serbiska. Ingen har requiredMediaId. Inga ord eller ledtrådar ändras; bilderna kopplas via betydelse-ID.

## Bildarbete

Inbyggd bildgenerering användes separat för varje motiv. Originalbilderna kopierades oförändrade till public/silhouettes/s45.png–s62.png. Gemensam prompt: svart platt siluett, verkligt transparent bakgrund, helt motiv med fria marginaler, tydligt vid 76 px, utan text, skugga eller miljö.

Alla 18 slutbilder granskades i tre kontaktkartor, stort och vid 76 px mot ljus bakgrund. Byxornas långa ben skiljs från shorts; strumpornas mjuka form från stövlarnas höga skaft, sulor och klackar. Klänning, tröja och väst har olika ärmar, hals och nederkant. Kepsens skärm skiljer den från den tidigare mössan. Hängslens öglor, korsning och spännen förblir urskiljbara. Musens långa svans, myrans sex ben och två antenner, björnens fyra ben och sälens fenor kontrollerades. Träd, löv, blomma och bord har tydliga huvudformer. Alla bilder godkändes utan omgenerering. Alfakanal 0–255 i samtliga filer; synliga konturer helt inom bildytan. Kontaktkartorna användes endast för QA och ändrar inte originalen.

Ingen ny webbläsarkörning i detta block; komponent och layout är oförändrade från tidigare verifiering.

## Verifiering

Alla sex siluettester passerar, inklusive 558 kopplingar på nio språk. Fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar. Frivillig hjälp vid ett fel kvar samt undantag för befintliga bilder, prov, geografi och grammatik bevaras. Endast GitHub main; ingen Lovable-publicering.
