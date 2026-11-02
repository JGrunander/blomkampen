# Siluetter – utbyggnad 2026-11-02

Fortsättning på den användargodkända implementationen i commit 578cdeb7e02857b010780aa3204cb4c6798b97e3. Åtta nya transparenta bilder till åtta granskade betydelser i inventeringen Blomkampen_siluettinventering_2026-11-02.json.

| Bild | Motiv | Betydelse-ID | Ordposter |
|---|---|---|---:|
| s13.png | Ekorre | subject.animal.squirrel | 9 |
| s14.png | Haj | subject.animal.shark | 9 |
| s15.png | Häst | core.horse | 9 |
| s16.png | Känguru | subject.animal.kangaroo | 9 |
| s17.png | Pingvin | subject.animal.penguin | 9 |
| s18.png | Spindel | legacy.sv.0449 | 9 |
| s19.png | Svan | subject.animal.swan | 9 |
| s20.png | Älg | subject.animal.moose | 9 |

Totalt efter blocket: 20 motiv, 180 ordposter, 20 per språk på svenska, engelska, serbiska, franska, tyska, spanska, kinesiska, japanska och koreanska. Inga nya ord eller ledtrådar tillförs och tidigare bildkopplingar bevaras.

Bilderna genererades separat med inbyggd bildgenerering. De granskades på samma ljusa bakgrund som hjälprutan, både stort och vid 76 px bildstorlek. Kontrollpunkter: hajens spetsiga nos och lodräta stjärtfena skiljer den från delfinen; spindeln har åtta åtskilda ben; älgen har breda skovelhorn; ekorrens yviga svans, känguruns bakben och svans, svanens långa hals och pingvinens kropp/korta fötter är igenkännliga. Alla åtta filer har riktig alfakanal och marginal på samtliga sidor. Ingen bildtext eller svar avslöjas.

Alla 72 nya poster saknar requiredMediaId och använder vanliga orduppgiftstyper. Den befintliga spärren mot media, geografi, grammatik och Gymnasiet/prov består. Spelregler och layout är oförändrade: frivillig sista hjälp vid ett fel kvar, avböjande genom giltig gissning, återställning för nästa omgång.

Verifiering: samtliga sex siluettester passerar, inklusive 180 kopplingar/nio språk/bildfiler, undantag, samtycke, avböjande, en tom svarsruta, omgångsslut, lärarlistor och bildfel. Fullt innehålls-, ordliste-, Vite- och PWA-bygge passerar. Ingen ny webbläsarkörning behövs för oförändrad komponent/layout; föregående block verifierade dator och stående/liggande mobil. Denna omgångs nya bildkontroll är en separat visuell granskning, inte ett användartest.

Sparas endast på GitHub main. Ingen Lovable-publicering.
