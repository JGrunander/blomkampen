# Siluetter – 26 motiv, 2026-11-02

Fortsättning från 2b54c813b65c49149b66571db4eccc59c8151cae. Sex nya bilder länkas till 54 befintliga publicerade ordposter, nio språk per betydelse. Totalt 26 motiv och 234 ordposter, 26 per språk.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s21.png | Anka | subject.animal.duck |
| s22.png | Flygplan | legacy.sv.0207 |
| s23.png | Groda | subject.animal.frog |
| s24.png | Noshörning | subject.animal.rhino |
| s25.png | Kamel | subject.animal.camel |
| s26.png | Flamingo | subject.animal.flamingo |

Alla 54 poster har kontrollerats mot publicerad katalog: rätt betydelse på svenska, engelska, tyska, spanska, kinesiska, japanska, koreanska, franska och serbiska; ingen requiredMediaId. En separat äldre svensk flygplansvariant har inte automatiskt kopplats via stavningen.

## Bildframtagning och granskning

Inbyggd bildgenerering användes, en bild per motiv. Filer: public/silhouettes/s21.png–s26.png. Gemensam prompt: en centrerad svart platt siluett på verkligt transparent bakgrund, ingen text, skugga, mark eller interna detaljer, tydlig kontur vid 76 px. Motivspecifika instruktioner: anka i profil med bred näbb/kort hals/simfötter; passagerarflygplan rakt ovanifrån med symmetriska vingar; groda ovanifrån med fyra utställda ben; noshörning i profil med två noshorn; tvåpucklig kamel i profil; flamingo i profil med S-hals och ett uppvikt ben.

Granskade i kontaktkarta stort och vid 76 px mot spelets ljusa bakgrund. Samtliga motiv igenkännliga och alla synliga delar ryms. Alla PNG-filer har riktig alfakanal (0–255). Noshörningsfilen har en nästan osynlig alfapixel (1/255) vid vänsterkant; den synliga djurkonturen har fri marginal och är inte beskuren. Originalens transparens bevaras.

Komponent, layout och spelregler är oförändrade. Ingen ny webbläsarkörning; layouten verifierades i första implementationen. Frivillig hjälp vid ett fel kvar, avböjande genom gissning och återställning per omgång bevaras, liksom undantagen för befintliga bilder, geografi, prov och grammatik.

## Verifiering

Sex siluettester passerar inklusive 234 ordkopplingar/nio språk, bildfiler och spelregression. Fullt innehålls-, ordliste-, Vite- och PWA-bygge passerar. Endast GitHub main, ingen Lovable-publicering.
