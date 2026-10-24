# Uppföljning efter analysen – 24 oktober 2026

Bas: GitHub/Lovable 7b7f0df41bbdc1d7d8edcbf515c1493770754d71. Katalogrevision 3. Den tidigare analysen beskriver läget före dessa ändringar.

## Genomförd rättning

Äldre lokala utkast behåller sin ursprungliga basrevision efter sparande. Vanlig helkatalogexport spärras vid versionsskillnad. En återställningskopia kan alltid sparas. Jämför med senaste visar ord och kategorier sida vid sida; endast markerade lokala poster förs över till senaste katalogen. Nya gemensamma poster bevaras. Överförda lokala ord blir utkast. Saknas en nödvändig kategori stoppas sparandet av valideringen tills även den valts.

Ingen automatisk tredelad sammanslagning påstås: utan tillförlitlig historisk bas behöver användaren uttryckligen välja alla avvikande lokala poster. Importdialogen visar också konkreta ord-/kategoriskillnader. Exportens baseRevision kontrolleras i CLI-importen om fältet finns. En gammal export utan sådan metadata kräver fortsatt manuell diffgranskning före GitHub-ändring.

Panelens status heter nu Godkänd för bygge. Registrerade språk och kategorier skiljs från godkända poster; inläst spelbank och publicering beskrivs separat. Det är fortfarande lokala utkast med export; panelen skriver inte direkt till GitHub eller delad databas.

24 Babblarna-poster har korrigerade konkreta/vaga ledtrådar och ordklass egennamn. Serbiska kyrilliska och latinska namnvarianter har samma färger och egenskaper. Källa: https://babblarna.se/om-babblarna/. Detta är en text-/kopplingsrättning, inte ett nytt avtal för bildanvändning. Sju osäkra ko/får/ris-pilotposter har egna gransknings-ID:n så att olika betydelser inte kopplas som verifierade motsvarigheter.

## Återupptagen att-göra-lista

En gemensam helordsövning nås på /?mode=words&lang=en och via språkvalets Träna mellan språk. /ovningar fungerar också som alias. Samma blomkomponent, titelblommor och tema används i spelet och panelens provövningar.

Svarsspråk, stödspråk, kategori och nivå är separata val. Byte av stödspråk behåller påbörjat svar. Språk-/riktningsbyte använder verifierade publicerade conceptId-kopplingar och kompatibel övningsvariant. Samma begrepp och urval behålls när de finns; annars krävs ett uttryckligt nytt ord. Tomt material ersätts aldrig med ett annat språk. Gissningar och fel återställs vid byte av svar. Hela svar kontrolleras med NFC, språkspecifik normalisering och IME-skydd.

Schema stödjer hintTranslations, exerciseKey och caseSensitive. Grammatikövningar kan ha översatt instruktion med målspråkets exempelmening: SLEPT har svensk instruktion för She ___ well last night. Det kopplas inte till svensk presens. CAT har egen svensk betydelseledtråd. Saknad översättning får ett tydligt besked. Uppläsning använder endast ledtråden och stödspråkets röst. Ingen röst eller garanti om uttalskvalitet levereras med appen; tillgängliga röster beror på enheten.

## Kvarstående arbete

- Alla fem nya språk har fortsatt noll publicerade poster. 465 pilotposter och 105 teckenspråksposter ligger kvar som utkast. En meny med åtta språk betyder inte åtta färdiga materialbanker.
- Ordinarie bokstavsspel är fortfarande svenska/engelska/serbiska. Lägesnavigering, storlekskontroller och full gränssnittslokalisering ska förenas vidare. Denna etapp markerar inte hela designkravet som färdigt.
- Språkspecifika grammatikkategorier, fler verifierade ledtrådar och ordklasser återstår. Befintliga kategorischabloner är inte en språkgranskning av allt äldre material.
- Korrekt licensierat teckenspråksmaterial och fortsatt bildgranskning återstår. Nuvarande kartor behålls.
- Bildoptimering, fysisk iPad/Safari/Jamf, faktiska röster och publicerad offlineuppdatering återstår att verifiera.
- Kodändringar via GitHub använder inte Lovables bygg-AI. Ingen publicering av elevsidan ingår i denna etapp.

## Verifiering

57 enhetstester och TypeScript-kontroll godkända. Produktionsbygge och lint utan fel; lint har kvar 19 varningar. Webbläsarproven täcker tidigare flöden samt bestående versionsvarning, uttrycklig överföring, språkbyte, riktningsbyte, tomt språk, grammatikinstruktion och uppläsning utan svarsord. Det exakta slutresultatet registreras i PR-beskrivningen efter körning. Detta är Chromium-prov, inte fysisk Safari/Jamf-verifiering.
