# Skärmlayout och startval – 17 november 2026

Integrerar layoutgrenen och den svenska nybörjargrenen ovanpå byggreparationen a2b3b1e0cb1eb2492382c6389eb724c9c0850f91. Den detaljerade verifieringen finns i docs/content-review/ui-start-choice-screen-fit-20261117.json. Tidigare grenstatus är historisk.

## Startval

Första vanliga besöket visar ett frivilligt åldersval. Under 7 år föreslår Bornholmslek; 7 år eller äldre föreslår Blomkampen Lätt. Båda spelen går alltid att välja utan ålderssvar. Åldern sparas aldrig. Spelvalet sparas för fliken/sessionen; ett uttryckligt kryss kan komma ihåg spelet på enheten. Delade lärarspel och direkta övningslänkar går direkt till uppgiften. Startvalet finns på samtliga tolv befintliga språk.

## Layout och zoom

| Läge | Webbläsarzoom | Spelets storlek |
| --- | --- | --- |
| Mobil stående/liggande | 100 % | Befintlig mobilkomposition; vanligt spel behåller 90 % intern grundskala |
| Liggande iPad / kort datorfönster | 100 % | Automatisk mätning, normalt 100–135 %, två kolumner på breda korta skärmar |
| Högre datorfönster / stor skärm | 100 % | Centrerad stapel med automatisk förstoring upp till 135 % |
| Helskärm | 100 % | Räknas om efter verklig övergång; samma spelomgång bevaras |
| Eget storleksval | Valfri tillgänglighetszoom | Manuell spelstorlek kvarstår tills Anpassa till skärmen väljs |

Spelet mäter CSS-viewporten, inte marknadsnamnet iPad. Höjd och bredd styr layouten. Skalramen reserverar den faktiskt synliga höjden. Tangentbordets egna storleks-/radval bevaras. Exceptionellt långa ledtrådar eller stora manuella inställningar får rulla; läsbara knappar krymps inte godtyckligt för att hävda 100 % passning. Webbläsarens vanliga zoom och tillgänglighetsfunktioner blockeras inte.

## Integrerade tidigare önskemål

- Svenskt Blomkampen nybörjare sist i Bornholmslek: 50 ord med tre olika bokstäver, superlätt ledtråd och tre rätta plus två felaktiga tangenter på det befintliga ABC-tangentbordet. Tomma tangentpositioner är inerta. Fysiska tangenter filtreras mot samma fem synliga val, även svenska É-exkluderingen.
- Engelska 50 ord bevaras som granskningsutkast. Övriga språk aktiveras först efter en faktiskt granskad bank; inga färdiga språk påstås utifrån enbart översatta menyer.
- Ny uppgift läses automatiskt. Den långa instruktionen läses första gången i respektive kategori; följande uppgifter och återspelning använder den relevanta korta uppmaningen.
- Tydligare räkneknappar, ångra ett tryck, nollställning och stabil återkopplingsruta. Befintlig diskret rätt-ton bevaras och används även i nybörjarläget.
- Riktigt hundskall med kreditfil, lamm utan blomma/växt och tydligare hjälptexter.
- Senare main-förbättringar med större bildsvar, grön rättmarkering och Nästa med handen bevaras.

## Verifiering och gränser

Produktionsbygge och full app-TypeScript-kontroll godkända. 333 riktade Vitest-tester godkända, inklusive befintliga ljud-, storleks-, helskärms- och felräknartester. 18 Node-tester för bygghistorikskyddet godkända. Ett brett parallellt testförsök avbröts med exit137; det redovisas inte som godkänt.

Manuell Chromium-kontroll bekräftar startval, rekommendation, Bornholmslek-start, nybörjarlägets fem tangenter, fel/ångra/fysiskt tangentbord och räknare/ångra. Vanligt spel uppmätt vid1024×650,1180×720,1366×680 och1920×1080 utan horisontell överströmning. Produktionsbyggets nybörjarknappar ryms i den aktuella1363×936-vyn. Utvecklingsserverns HMR-flikar blev instabila; slutflödena provades därför i färdigbyggd version.

Fulla författade browsermatrisen, mobilrotation, fysisk iPad/Safari och verklig svensk talsyntes återstår. Testwebbläsaren saknar svensk röst. GitHub Actions har tidigare startup_failure utan testjobb; detta är inte godkänt CI. Cloudflare-publicering kontrolleras separat efter sparningen. Inga scheman, språkcheckpoint eller katalogräknare ändras.
