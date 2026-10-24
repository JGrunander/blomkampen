# Svenska handalfabetet efter användarens foto

24 oktober 2026. Katalogrevision 5. Denna rättning prioriterades före nästa uppgift enligt användarens instruktion.

## Underlag och bildarbete

Användarens foto 51597.jpg visar ett svenskt handalfabet i sex kolumner och fem rader. Foto-SHA256: a765bea7ba33bbe56ce2106f89dfc2dded3417c8ce1560ccead267883402d768.

Bildverktyget användes för en renodlad atlas: räta upp affischen, ta bort rummet och bevara samma handformer, bokstavskopplingar och rörelsepilar. Resultat: public/sign-language/swedish-handalphabet-reference.png, 1536×1024, SHA256 e83979d26b2726e8775603a9d59c61f32477dcbb68989e538051ed546d516ace. Prompten krävde uttryckligen att fingrar, tumme, handorientering och pilar inte skulle ersättas av exempelvis amerikanskt handalfabet.

Alla 29 positioner jämfördes visuellt med fotot. Detta är inte en oberoende sakkunnig certifiering av varje handform eller utföranderörelse. AI-renodling kan förändra detaljer; därför finns en tydlig översikt och källhänvisning för vidare granskning före elevpublicering. Affischens synliga källtext är ”Världensalfabet..”; ingen ny öppen licens för originalillustrationerna antas. Bilden används efter användarens uttryckliga begäran att använda just fotot i appen.

Officiellt jämförelse-/utförandeunderlag: https://teckensprakslexikon.su.se/files/handalfabetet.pdf och https://www.isof.se/svenskt-teckensprak/laromedel-och-utbildningsmaterial/det-svenska-teckensprakets-grammatik/teckenbildning/handalfabetet. Inga bilder eller filmer kopierades från dessa källor.

## Bokstavskopplingar

| Rad | Celler från vänster |
|---|---|
| 1 | A B C D E F |
| 2 | G H I J K L |
| 3 | M N O P Q R |
| 4 | S T U V W X |
| 5 | Y Z Å Ä Ö |

handAlphabet.ts ger varje bokstav en egen fast cell. HandAlphabetLetter renderar cellen ur samma atlas i både övning och referensöversikt. Översikten skriver sin rubrik separat. Den ursprungliga tryckta svarsbokstaven döljs även där, så att exakt samma handbild kan granskas som i spelet.

Maskerna är täta kring de tryckta glyferna. En första bred mask skar i I:s handkontur och ersattes med en snävare. M och W har bredare tryckta bokstäver; Ä-masken hålls till höger om rörelsepilen. J och Y:s bågrörelser samt Å:s cirkel, Ä:s högerrörelse och Ö:s uppåtrörelse finns kvar i bilden. Ingen ny utförandeanimation har uppfunnits.

## Införande

87 alfabetposter är aktiverade: 29 bokstäver i svenska, engelska och serbiska gränssnitt. Alla använder inputAlphabetId sv, rätt media-ID och samma svenska handform. De är av typen swedish-fingerspelling. Därmed återaktiveras inte de sex vanliga ordtecknen, vars 18 språkposter fortsatt är utkast av typen swedish-sign.

Den gamla SignLanguageCharacter-stubben är ersatt för alfabetet och referenssidan /teckensprak har alla 29 bokstäver med en direkt övningslänk. Helordsövningens komponent visar samma bild om en bokstav provas där. Ledtrådar innehåller en neutral fråga och läser inte upp svarsbokstaven.

Totalt finns efter både språkpaketet och handalfabetet 1 995 godkända poster och 458 utkast. De gamla alfa_*.png-filerna används inte av någon renderer. Ingen bild kopplas efter listposition mellan språk.

## Verifiering

64 enhetstester, TypeScript och produktionsbygge godkända. 27 Chromium-tester godkända, inklusive 29 unika bokstavsceller, maskning av alla tryckta svar, hämtning av atlasen och verklig spelvisning för Å. Visuell kontroll av hela översikten och spelvyn genomförd. Maskjusteringen för I verifieras med omkörning av de två berörda webbläsarproven.

Detta verifierar bildkopplingar och renderingen, inte att en elev utför tecknen korrekt. Fysisk iPad/Safari/Jamf och oberoende teckenspråksgranskning återstår. Ingen publicering av elevsidan görs genom detta kodsteg.
