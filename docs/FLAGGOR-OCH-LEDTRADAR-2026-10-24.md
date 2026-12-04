# Flaggor, ledtrådar och nästa navigeringsetapp

24 oktober 2026. Bas: 22d6cf28708e6a8469b85605a594b29f44aac1cf. Katalogrevision 4.

## Genomförd prioritet

Alla åtta språk finns nu som flaggor i den ordinarie ordmenyn och i ledtrådsmenyn: svenska/SE, engelska/GB, serbiska/RS, tyska/DE, spanska/ES, mandarin med förenklade tecken/CN, japanska/JP och koreanska/KR. Den befintliga lokala flaggserien återanvänds. KR kommer från samma flag-icons-projekt och omfattas av public/flags/LICENSE (MIT). En flagga är en igenkänningssymbol för språkvalet, inte ett påstående att språket endast hör till ett land.

Menyerna använder ett gemensamt register och samma pekvänliga komponent. Menyn stängs efter val. Ledtrådsmenyn markerar när en granskad ledtråd saknas för den aktuella posten. Den ersätter inte svarsspråk eller pågående svar. Uppläsning följer ledtrådens språk och läser bara själva ledtråden.

## Avgränsat användbart startpaket

Katt, hund, äpple, sol och måne har nu en godkänd post i vart och ett av de åtta språken, med separata konkreta ledtrådar på alla åtta språk. Det ger 40 spelbara språkposter för fem gemensamma begrepp, varav 25 nyligen aktiverade. Befintliga svenska, engelska och serbiska utkastdubbletter har inte aktiverats. 15 äldre publicerade poster har fått samma kontrollerade ledtrådar och uttrycklig substantivklassning.

| Begrepp | Tyska | Spanska | Mandarin | Japanska svar | Koreanska |
|---|---|---|---|---|---|
| Katt | Katze | gato | 猫 · māo | ねこ | 고양이 |
| Hund | Hund | perro | 狗 · gǒu | いぬ | 개 |
| Äpple | Apfel | manzana | 苹果 · píngguǒ | りんご | 사과 |
| Sol | Sonne | sol | 太阳 · tàiyáng | たいよう | 태양 |
| Måne | Mond | luna | 月亮 · yuèliang | つき | 달 |

Övningarna tränar betydelse och hela svar. Tyska substantivs normala versaler visas i displayWord; detta paket bedömer inte genus, artikel eller korrekt versalisering. Japanska uppgifter anger kana som svarssätt. Mandarin använder tecken med pinyin som separat läsning, koreanska hela hangulblock. Läsningen visas först via det uttryckliga hjälpvalet. Accenter och betydelseskiljande tecken bevaras. Pågående IME-komposition får avslutas före rättning.

Ledtrådarna använder enkla betydelser utan krav på språkens grammatiska motsvarigheter: husdjur som jamar/skäller, rund frukt med rött eller grönt skal, stjärnan som ger dagsljus och en naturlig himlakropp runt jorden. Den tidigare kinesiska äppelledtråden innehöll själva svaret; det gör den nya inte.

Detta är ett avgränsat innehållspaket, inte sakkunnig granskning av hela appens språkbank. Övriga 440 pilotposter och 105 teckenspråksposter är fortsatt utkast. Totalt finns 1 908 godkända poster och 545 utkast av 2 453 poster.

## Återgång till att-göra-listan

Navigeringen har byggts vidare samtidigt: tre befintliga språk har ingång till Hela ord från sitt ordval. Val av något av de fem nya språken öppnar samma helordsläge med motsvarande begrepp när det finns. Om det saknas, visas ett besked och användaren måste aktivt välja nytt ord. Det sker ingen tyst övergång till exempelvis katt.

Återgång till Bokstäver för svenska/engelska/serbiska behåller samma entryId och ledtrådsspråk. Gissningshistoriken börjar om vid lägesbyte. Nya skriftsystem tvingas inte in i ett svenskt tangentbord. Helordsläget har lokal textstorlek i normalt sidflöde; kontrollerna skalas inte utanför skärmen. Detta förenar delar av navigeringen, men ersätter ännu inte samtliga äldre storleks- och spellägeskontroller.

Testkommandot bygger nu spelkatalogen före enhetstesterna för att undvika prov mot en gammal generated published.json. Inga nya externa runtime-tjänster, databaser eller bygg-AI-anrop behövs.

## Nästa större etapp

Utöka de granskade begreppen stegvis och bygg språkens egna grammatikkategorier, separerade från gemensamma teman. Fortsätt ordklass-, ledtråds- och bildkön. Korrekt teckenspråksmaterial och rättigheter återstår. Fysisk iPad/Safari/Jamf, riktiga röster, full gränssnittslokalisering och publicerat uppdateringsflöde behöver separat verifiering.

Verifieringens slutresultat anges i GitHub-ändringen. Ingen publicering av elevsidan görs genom detta kodsteg.
