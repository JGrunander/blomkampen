# Stående mobilvy efter användarens skärmbild – 2026-11-01

Bas: `74578a2ce0aa274aaa3626baf5d398258bd3e246`. Användaren vill behålla den goda 16:9-vyn men förbättra stående mobil. Skärmbilden visar smal ledtrådsruta, kapad kategori, svårighetsrad som tränger ur sin knapp och liten blomma med stora visuella avstånd.

## Rättningar

- Stående telefoner upp till 767 CSS-pixlar börjar på 100 % i stället för 90 %. Det manuella storleksreglaget är kvar och respekteras. Liggande skärmars standard är oförändrad.
- Mobilens ledtrådsbehållare använder tillgänglig bredd utan den extra kombinationen zoom/transform/maxbredd. Texten får radbrytas naturligt; ingen ledtråd kapas eller döljs.
- Ordklass och kategori får egna rader till vänster om kontrollerna. Under 360 px läggs kontrollerna under för att undvika kollision. Kategorin använder radbrytning i stället för ellips.
- Svårighetsknappens höjd följer dess innehåll och båda raderna ryms. Språk- och ledtrådsval förblir tillgängliga; ledtrådsvalet placeras till höger ovanför texten.
- I vanliga ordomgångar ökas blomskalan från .4 till .6. Den synliga blomman får en egen 112 px hög behållare i stället för att det ursprungliga 256 px höga ritområdet styr avstånden. Ritområdets övre tomrum kompenseras separat. Tecken, Babblarna och geografi behåller sina särskilda bild-/blomrelationer.
- Mellanrummet före svar/tangentbord minskas. Bokstavstangenterna förminskas inte. Långa svar kan fortfarande radbrytas, och felräknaren har reserverad plats.
- All ny CSS är avgränsad till stående mobil. Ingen tvingad skärmrotation, ingen ändring av språkdata eller spelregler.

## Kontroll

Riktade regressioner omfattar ledtrådsvisning, geografirubriker, barnvisor, alfabet, specialkategorier samt storleksreglage/bevarad omgång. Produktionsbygge och TypeScript körs.

Webbläsartest har lagts till för 320×568, 390×844 och 430×932 samt en kontroll av oförändrad liggande ledtrådsskala. Testerna mäter ledtrådsbredd, radbrytning, blombehållare, avstånd till svaret och horisontell överströmning. De är ännu inte körda eftersom webbläsarbinär saknas i miljön. Inget visuellt godkännande på mobil påstås. Den bifogade bilden är användarens före-bild, inte en efter-verifiering.

Endast GitHub main; ingen separat Lovable-publicering. Tidigare lanseringsgranskningens kvarpunkter gäller fortfarande.

Slutresultat: 69 riktade tester passerar. Separat omkörning av de två omgångs-/skaltesterna passerar efter tillägg av mobilvillkoret: mobilstart är 100 %, manuellt 110 % bevaras även vid resize. TypeScript och produktionsbygge passerar. Webbläsarfallen är fortfarande okörda.

## Uppföljning efter användarens återkoppling

Användaren upplever ledtrådstexten som utdragen och de nya symbolerna som för stora, samt att i:et ligger fel mot sista bokstaven. En avgränsad CSS-justering för stående mobil gör blomknapparnas bilder 44 px (tryckytan är också 44 px), förstoringsglaset 18 px, lärarbokstaven 16 px före befintlig .85-skala och i-symbolen 15 px. I:et förankras med underkanten 3 px ovanför rubrikens hela radbox, högerställt över sista bokstaven, så det inte går ned över bokstaven. Glöden tonas ned proportionellt.

Ledtrådsrutan begränsas till högst 22rem med kompaktare inre avstånd. Ledtråden får högst 34ch läsbredd, 15px text och 1.3 radavstånd; språkvalet centreras. Hela texten och hela kategorin finns kvar. Blommans förbättrade placering, tangentbordet, storleksreglaget och 16:9-reglerna bevaras. Visuell kontroll på en faktisk telefon återstår; ändringen är inte visuellt intygad.
