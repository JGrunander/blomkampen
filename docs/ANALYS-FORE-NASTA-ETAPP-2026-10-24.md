# Blomkampen – analys före nästa utvecklingsetapp

Datum: 24 oktober 2026.
Granskad GitHub/Lovable-version: 8ffb408b69e7dcae9d6ff7c1049504609c207b96.
Kodbasen efter 0eebbc996757379c66ed69e62cb37931797ecbbf har endast ändrats i tre planeringsdokument; jämförelsen mot main kontrollerades i GitHub.

## Bedömning

Den införda innehållsgrunden fungerar tekniskt och är användbar för fortsatt utveckling. Målet om en sammanhängande, språkmedveten spelmiljö för åtta språk är ännu inte uppnått. Prioritera innehållskvalitet, robust överföring och en gemensam spelmodell före stora nya ordpaket. Behåll fungerande spel och kartor.

Detta är en teknisk analys av hela katalogens struktur och utvalda pedagogiska problem, inte ett intyg att varje ledtråd och varje språk har blivit sakkunnigt granskat.

## Verifierat denna gång

- GitHub och Lovable hade samma SHA ovan.
- 50 enhetstester i tio testfiler passerade.
- TypeScript-kontroll och produktionsbygge passerade.
- ESLint: noll fel, 19 varningar, bland annat hook-beroenden och exportstruktur. Varningarna är inte i sig bevis på observerade spelfel.
- Alla elva befintliga webbläsartester passerade mot det lokala produktionsbygget: panel, redigering/godkännande, import/export, nya kategorier, kartor, huvudstadspunkt, koreansk IME-komposition, designförhandsvisning, mobil/iPad-bredd och offline.
- Publicerad startsida öppnades i Chromium i mobilstorlek. /ovningar visade åtta språk och meddelandet att inga granskade övningar publicerats för standardvalet tyska. /lander hade 29 gula landskartor och inga externa iframe-kartor. /teckensprak visade pausmeddelandet.
- Publicerad HTML och JS hämtades separat via HTTP. Produktionsfilens namn skiljer sig från det lokala bygget; fullständig identitet mellan de två byggartefakterna är inte verifierad.
- Skolans fysiska iPads, Safari, ljudröster och Jamf-filter har inte verifierats. Ett service-worker-certifikatfel uppstod genom granskningsmiljöns HTTPS-proxy; det visar inte att vanliga besökare har samma fel. Offlinefunktionen verifierades lokalt, inte genom denna proxy på publicerad sida.

## Faktiska mängder

Antalen avser övningsposter, inte unika ord eller färdiga språk.

| Språk | Alla poster | Publicerade | Utkast | Kategorier med publicerade poster |
|---|---:|---:|---:|---:|
| Svenska | 720 | 616 | 104 | 28 |
| Engelska | 750 | 646 | 104 | 30 |
| Serbiska | 725 | 621 | 104 | 27 |
| Tyska | 69 | 0 | 69 | 0 |
| Spanska | 69 | 0 | 69 | 0 |
| Mandarin, förenklade tecken | 40 | 0 | 40 | 0 |
| Japanska | 40 | 0 | 40 | 0 |
| Koreanska | 40 | 0 | 40 | 0 |

Totalt 2 453 poster, 1 883 publicerade och 570 utkast. 35 kategori-ID:n finns i katalogen. Utkasten består av 105 äldre teckenspråksposter och 465 pilotposter fördelade över åtta språk.

72 grupper av publicerade svar återkommer inom samma språk. Samma stavning kan avse olika betydelser, nivåer eller övningar; dessa ska granskas, inte raderas automatiskt.

## Vad som blivit bättre

En gemensam katalog matar spel och ordlistor. Stabilt post-ID används vid import så att orelaterade poster bevaras. Ny import blir utkast; redigering upphäver tidigare godkännande. Felaktiga svarstecken och saknade medier kan stoppas i bygget.

Panelen har fungerande sökning, språk-/kategori-/statusfilter, antal, kategoriändringar, JSON-import med förhandsgranskning, export och provövning. Designval kan provas lokalt.

Kartor är lokala SVG:er med gemensam geografi. England använder egen geometri och flagga. Fem nordiska huvudstäder har stadspunkter; 102 publicerade geografiövningar hänvisar till 29 lands-ID:n och fem huvudstads-ID:n. Kartorna har testats strukturellt och granskats visuellt på referenssidan. Detta ersätter inte en framtida granskning av varje geografisk detalj och allt utökat material.

Felaktigt teckenspråksmaterial hålls utanför elevspelet. Det förhindrar felaktig undervisning under arbetet, men är inte en färdig ersättning.

## Brister att lösa före stor utbyggnad

### 1. Innehållsstatus och versionsskydd

Panelens ord Publicerad betyder status i katalogen/lokala utkastet, inte att ordet redan finns i den publicerade appen. Språkantalet åtta beskriver registrerade språk, inte åtta färdiga spel. Kategoriantalet per språk omfattar även utkast. Skilj dessa uppgifter tydligt.

Ett konkret versionsfel har reproducerats i webbläsare: lägg ett lokalt utkast med baseRevision 1 mot katalogrevision 2, öppna panelen och spara en post. Varningen om äldre utkast syns före sparande men försvinner efteråt. ContentPanel.save skriver katalogens aktuella revision som ny bas utan att jämföra och slå ihop det gamla utkastet. Gamla data har då inte blivit aktuella genom en faktisk sammanslagning.

Åtgärd: bevara ursprunglig bas tills skillnader jämförts, visa ändrade/tillagda poster, hantera konflikter och hindra oavsiktlig ersättning med en gammal helkatalog. Importdialogen bör även visa konkreta ändringar, inte enbart antal. Skilj registrerad, granskad, godkänd för bygge och verifierad i publicerad version.

### 2. Pedagogisk kvalitet och ledtrådar

1 821 av 1 883 publicerade poster saknar uttrycklig partOfSpeech. Bara 62 har ett explicit värde; en separat partOfSpeechReviewed-flagga finns på två poster. Flaggorna är inte ett fullständigt granskningsprotokoll. Koden gissar fortfarande mycket ordklass från kategorin. Temat Känslor gör inte automatiskt alla svar till adjektiv.

Alla publicerade poster har vagueHint, men fältets existens garanterar inte att ledtråden är sann, lagom svår eller entydig. Äldre generiska reservmallar finns dessutom kvar; serbiska kan få engelska reservkategorier. Det är en kodrisk vid framtida material, inte ett påstående att alla nuvarande serbiska ledtrådar visar engelska.

Svenska ledtrådar till engelska ord fungerar för delar av materialet. Bara 63 publicerade begreppsgrupper, sammanlagt 189 poster, är kopplade mellan språk: cirka tio procent av publicerade poster. Övriga får uttryckligt besked om att granskad översättning saknas. En fullständig svensk ledtrådsbank till alla engelska övningar finns alltså inte.

HintLanguageHelper väljer en annan språkposts standardledtråd efter conceptId och helst nivå. Det finns ännu ingen separat koppling för grammatisk variant och övningssyfte. SOVER och SLEPT ska inte kopplas som samma grammatikuppgift. För tempus ska svensk instruktion kunna omge en engelsk luckmening.

Bekräftade innehållsproblem i katalogen: Babba kopplas till musik och Dadda till läsning/berättande. Babblarnas officiella presentation beskriver Babbas läsande/pratande och Daddas naturintresse. Kvarvarande färg-/figuruppgifter ska granskas samtidigt i alla språk.

Källa: https://babblarna.se/om-babblarna/

### 3. En gemensam spelmodell

LanguageSelector, HangmanGame, HintCard och ledtrådshjälpen är fortfarande begränsade till svenska, engelska och serbiska. /ovningar är en separat enklare helordsövning och uppfyller inte samma designkrav.

Språkbyte väljer ett nytt ord och återställer gissningarna. Det behåller inte automatiskt samma begrepp för träning mellan språk. Detta kräver en gemensam övningsmodell med svarsspråk, stödspråk, gränssnittsspråk, begrepp, övningssyfte, grammatisk form och inmatningssätt.

Behåll blomma, ledtrådsruta och igenkännbar navigation. Anpassa svarsdelen till respektive skriftsystem. Visa endast språkpar och övningar med verkligt granskat innehåll.

### 4. Språkregler: bra grund men inte färdig språkdidaktik

NFC, bevarade diakritiska tecken, spansk Ñ och hangulkomposition har tekniskt stöd. Japanska svar har explicita kanaenheter; mandarin har läsning och tecken-/pinyinläge. IME-prov testar att pågående komposition inte rättas vid Enter.

Detta är en grund för inmatning och exakt jämförelse. Det är ingen allmän grammatikmotor. Rättningen saknar övningsspecifik policy för exempelvis tysk substantivversal, genus/artikel, böjning och partiklar. Tysk versalnormalisering är lämplig för vissa ordgissningar men kan inte samtidigt kontrollera korrekt användning av stor bokstav.

Piloternas gemensamma begrepp behöver semantisk granskning: ko kontra generell benämning på nötkreatur, får kontra vidare djurbenämningar samt ris som råvara kontra kokt ris. Befintliga core.rice-poster visar skillnaden konkret i ledtrådarna. Publicera inte alla pilotposter samtidigt.

### 5. Bilder, teckenspråk och design

Teckenspråk: 105 språkposter representerar 29 bokstäver och sex ordtecken i tre språkversioner, inte 105 unika bilder. Ersätt med granskade resurser för handform, orientering, betraktarvy och rörelse. Kontrollera rättigheterna för varje faktisk resurs. En svensk teckenövning blir inte ett annat lands teckenspråk vid språkbyte.

Babblarna behöver samlad kontroll av figur, namn, färg, egenskap och bildrättigheter. Kartorna ska behålla sin gemensamma renderare vid nya länder och huvudstäder.

Designpanelen styr huvudfärg, bakgrund och hörnradie. Äldre komponenter innehåller fortfarande hårdkodade färger och gradienter; panelen är därför inte ett heltäckande designverktyg. För över godkänd befintlig design till gemensamma inställningar före större omritning.

Mobilpanelens tabeller har intern horisontell rullning. Testet för sidans totala bredd passerar men bevisar inte att varje kolumn är direkt lättillgänglig. Prioritera korta sammanfattningar, tydliga granskningsköer och färre avancerade knappar i första vyn. Kinesiska/japanska/koreanska tecken och röster behöver separat kontroll på skolans enheter; granskningsmiljön saknar vissa typsnitt.

### 6. Laddning och driftsprov

Produktionsbygget ger huvud-JS cirka 1,23 MB före komprimering, kontrollpanelen cirka 1,05 MB och kartmodulen cirka 298 kB. Den genererade offlinecachen listar cirka 7,6 MiB, inklusive stora Babblarna-PNG:er.

Minska bildstorlekar, ladda kategoriinnehåll vid behov och granska vilka resurser som ska förladdas. Mät på en fysisk skol-iPad innan ändringarna bedöms som snabba. Den nuvarande paketvalideringen har en gräns på 20 000 poster; stora framtida utbyggnader behöver planeras, men gränsen blockerar inte dagens material.

## Rekommenderad ordning

1. Rätta versionsvarningen och förtydliga panelens status, antal och konkreta importdiff.
2. Rätta bekräftade gamla sakfel och granska ordklass/ledtråd för ett avgränsat första begreppspaket.
3. Inför gemensam övningsmodell och samma speldesign med separata språkval för svar och stöd.
4. Verifiera ett litet paket hela vägen: CAT med svensk ledtråd, en tempusuppgift med engelsk luckmening, saknad översättning, riktningsbyte och byte mitt i övning.
5. Lägg till ett granskat språk eller skriftsystem i taget i den gemensamma vyn. Aktivera endast det testade materialet.
6. Ersätt teckenspråksmaterial och slutför bildspåret parallellt, med egen resultatlista.
7. Mät laddning, kontrollera riktiga iPads/Jamf och verifiera publicerad version och uppdaterad offlinecache.

En punkt ska markeras klar först när dess beteende har provats i rätt vy. Att finnas i JSON, vara godkänd för bygge, finnas i Lovables förhandsvisning och vara synlig på den publicerade elevsidan är fyra olika tillstånd.

## Avgränsning för detta arbete

Denna analys ändrar inte spelkod eller publicerar nytt innehåll. Den föreslår ordningen ovan som förtydligande av roadmap. Genomförda tester gäller befintlig kod, inte ännu planerade egenskaper.
