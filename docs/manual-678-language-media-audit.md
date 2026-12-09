# Uppföljning efter #678: språktäckning och filmregister — 2026-12-08

Uppföljningsgren ui/compact-game-tools-followup-dec08 från publicerad main db7c0fa2f159db9805cac809dfb11510bbb988b4. Kodkandidaten är inte testkörd eller visuellt verifierad. Filmmetadata är återanvänd från tidigare inventering av 55e3faa57cc2ace4b4c543a0ee5ac263b7dbbb91; inga nya mediefiler. 12 aktiva ContentLanguage, 7 delar = 84 kombinationer. Text betyder att källa finns i koden, inte att språkgranskning eller webbläsarprov är klart.

## Faktisk filinventering

Git-trädet (inte trunkerat) innehåller tre MP4-filer och inga .vtt/.srt/.m4a/.webm. MP4-boxarna har lästs direkt från Base64-innehållet; alla tre har exakt en videotrack (AVC/H.264, 30 sekunder, språkmetadata und), **ingen ljud- eller textnings-track**. Inga bildrutor eller inbakade texter har verifierats visuellt. Befintliga filer ska bevaras.

| Fil | Byte | Bild | Ljud | Undertexter |
|---|---:|---|---|---|
| public/blomkampen-demo.mp4 | 38076 | 30 s, AVC | saknas | saknas |
| public/bornholmslek-demo.mp4 | 45379 | 30 s, AVC | saknas | saknas |
| public/lararlage-demo.mp4 | 48071 | 30 s, AVC | saknas | saknas |

WordGameDemo använder huvudspelsfilen även i åldersrutan; den är inte bekräftad som helhetsfilm. Språklekar använder LocalSoundDemo (sex steg, lokaliserade texter), inte bornholmslek-demo.mp4. Kandidaten behåller svensk originalfilm i första rutan med explicit lokaliserad språk- och ljudstatus; övriga informationsvägar ska inte erbjuda en svensk MP4 som om den var översatt. Svensk huvudspelsfilm och lärarfilm visas under respektive avsnitt; övriga språk behöver riktiga lokaliserade varianter. Språkleksanimationen märks uttryckligen som utan berättarröst.

## Matris

| Språk | Del | Läskälla | Bild/film | Tal | Undertexter | Verifiering/lucka |
|---|---|---|---|---|---|---|
| sv | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| sv | Huvudspel | aboutGame | SV original | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sv | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| sv | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sv | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| sv | Lärarläge | teacherInfo | SV original | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sv | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| en | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| en | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| en | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| en | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| en | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| en | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| en | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sr | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| sr | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sr | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| sr | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sr | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| sr | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| sr | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| de | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| de | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| de | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| de | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| de | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| de | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| de | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| es | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| es | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| es | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| es | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| es | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| es | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| es | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| zh-Hans | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| zh-Hans | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| zh-Hans | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| zh-Hans | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| zh-Hans | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| zh-Hans | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| zh-Hans | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ja | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| ja | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ja | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| ja | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ja | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| ja | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ja | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ko | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| ko | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ko | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| ko | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ko | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| ko | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| ko | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fr | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| fr | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fr | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| fr | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fr | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| fr | Lärarläge | teacherInfo | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fr | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fi | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| fi | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fi | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| fi | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fi | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| fi | Lärarläge | teacherInfo, ny översättning | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| fi | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| nb | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| nb | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| nb | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| nb | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| nb | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| nb | Lärarläge | teacherInfo, ny översättning | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| nb | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| da | Introduktion | aboutGame.intro | SV original (åldersruta; ej verifierad helhetsfilm) | saknas | saknas | EJ verifierad; granska samtliga spelvyer och helhetsinnehåll |
| da | Huvudspel | aboutGame | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| da | Nybörjare | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| da | Språklekar | aboutBornholmslek | lokaliserad sexstegsanimation | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| da | Teckenspråk | guides (kort) | saknas | saknas | saknas | EJ verifierad; utöka lästext, film krävs |
| da | Lärarläge | teacherInfo, ny översättning | saknas lokaliserad film | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |
| da | Inställningar | aboutGame, två avsnitt | saknas | saknas | saknas | EJ verifierad; granska text, bild, ljud och synk |

## Nästa steg och publiceringsspärr

1. Inventera bildrutor och inbakad text per original; tidskoda verkliga sekvenser och aktuella spelvyer. Behåll pedagogik och animationer där de stämmer. Ingen gissad tidskodning eller påstådd röst.
2. Skriv och språkgranska manus per film/språk, prioritera berättarröst för yngre barn. Spela in eller generera naturlig röst med uttalskontroll; separata språkspår och VTT med faktisk synk. Översätt inbakad text och gör om endast inaktuella sekvenser. Bygg helhetsfilm om den saknas, plus egna filmer för nybörjare, teckenspråk och inställningar. Spara originalen.
3. Koppla godkända tillgångar via språkmanifest med exakt ContentLanguage; inga dolda reservspråk. Spela upp och verifiera bild, tal, undertexter, synk och direkt språkbyte (svensk IP→sv→es, okänd IP→en, sent IP, QR-lås). Nuvarande kandidat har inga nya ljud- eller filmfiler.
4. 1: menyknapp finns, rubrik borttagen i overlay, inventering ovan; 2–3: flikar inkopplade, kandidat justerar 65% och Under 7 före sök via befintligt Språklekar-val; visuella mått och höjdregler kvar. 4: läskällor finns i alla 84 kombinationer, men korta och återanvända texter behöver pedagogisk granskning; mediekraven är inte uppfyllda. 5–6: lärarlänk och zoom finns; ny nordisk lärartext, kontrollera QR och delning. 7–9: kvarvarande borttagning/layoutmått, kontrollera gamla genvägar, krukväxling och bildzoom. 10: testmatris och verklig Cloudflare-produktionskontroll kvar.
5. #660 prioriteras, samordna HangmanGame.tsx med aktuell main och följ upp #679:s nya bas före publicering. Ingen konkurrerande CI eller merge utan verifierat ledigt fönster. Kräv båda obligatoriska checks, exakt regressionsbas och visuella prov. Inga ändrade testkrav eller grenskydd.


## Avstämning efter #678, 8 december

- Exakt föräldra-commit 0e4840b22e3c92ca32cce63ddb6ada4346084987, run 48116235304, artifact 16192149850: 14 103 tester, 13 952 godkända, 149 underkända, två pending. Main db7c0fa2, run 48123490401, artifact 16198016388: samma total, 13 950 godkända, 151 underkända, två pending. Jämförelse per fil och testnamn visar två nya fel (wordLevelNoticeFlow och sizeSettingsGame); ett tidigare fel i gameAboutRound byter namn från magnifier till menu men har samma fel på första transform-assertionen. Fem testnamn är ändrade totalt. Inget påstående om att övriga gamla fel är acceptabla eller att uppföljningen är grön.
- Rättat de två utpekade testfallen i uppföljningsgrenen: separata meny-/svårighetskontroller, zoomknapp i namngiven region, faktisk synlighet med realtid och waitFor. Bevarat tidigare assertions om ordklass/notis och zoom. Tre nya E2E-prov: åldersfilm uppspelning/stängning, svensk IP till spanska med lokaliserad text och animation samt okänt IP till engelska. Spansk huvudfilm saknas uttryckligen; animation är inte likvärdig med full filmacceptans. Inga prov körda på kandidaten.
- Återanvänt 174 lärargränssnittstexter och 33 lärarartikeltexter för fi/nb/da; lokaliserat tillgängligt menynamn och filmgränssnitt. Under 7 före Sök, flikbredd 65 % och stor filmknapp före åldersval förberedda. Inga gamla mediefiler borttagna. Inga nya berättarspår eller undertexter; 0/84 fullt verifierade audiovisuella kombinationer.
- Main: word-bank-qa och validate-and-test gröna; full regression röd. Produktionskörning 48123490537, jobb 147680134363: exakt db7c0fa2 före och efter åtta godkända helskärmsprov. Layoutkörning 48123490420 grön. Detta verifierar inte meny, film, språkbyte eller QR; visuell genomgång av befintliga layoutbilder visar att vissa fångats under animering. Direkt Cloudflare-åtkomst kunde inte etableras i denna körning.
- #679 har företräde och behöver synkroniseras mot ny main. Ingen ny lång testkörning, ingen merge och ingen paus. Uppföljningen är separat från redan sammanslagna #678.


## Språkleksanimation: förberedda synkroniserade textrepliker

- 12 aktiva språk × sex scener = 72 separata lokaliserade textrepliker, även utkast till berättarmanus. Texten är kopplad till animationens faktiska scenindex (5 sekunder per scen, sista scenen hålls kvar), även vid manuell stegväxling och omstart. Språkbyte monterar om animationen så att gamla repliker inte ligger kvar.
- Exempel har justerats i finska (Lunta sataa), kinesiska (太阳 / 升起) och japanska (とても / 寒い). Koreanska räkneexemplet märks med två 어절 (mellanslagsavgränsade enheter). Dessa pedagogiska språkval och övriga repliker behöver fortfarande oberoende språkgranskning. Förkorta eller anpassa inför berättarinspelning vid behov.
- Förberett E2E-prov av spanska repliker vid manuell stegväxling; befintlig testtäckning bevaras. Ingen faktiskt körd browser- eller ljudverifiering. 12/84 kombinationer har nu förberedd synkroniserad text i befintlig Språkleksanimation; det är inte en MP4/VTT eller ett inspelat ljudspår. 0/84 fullt verifierade audiovisuella kombinationer. Svenska originalfiler orörda. Inga gissade tidskoder till originalfilmerna.

## Nästa kandidat — exakt main f5e34d93, 8 december

- Main har endast nya isländska innehållsändringar sedan db7c0fa2; inga överlapp med uppföljningsfilerna. #660 är separat (kandidat 265aa833) och måste samordnas före merge.
- Typade uppslag för alla 12 aktiva språk i GameStartChoice och WordGameDemo; tog bort onödiga dolda engelska reservtexter även i GameTools och lärarinformation. Menyflikarnas text använder mörkblå färg. Inga nya språk antas vara aktiva.
- Förberett tre E2E-prov: sent IP-svar efter aktivt spanskt språkval, sent IP-svar för verklig låst elevlista på spanska (inklusive dolda lärarvägar) och saknat landsfält från båda IP-källorna. Utökat befintlig lärar-/QR-matris från 9 till 12 språk (fi/nb/da). Ingen befintlig assertion borttagen, inga krav sänkta. Testerna är ännu inte körda.
- Tolv separata VTT-utkast i docs/media-drafts/sound-play, sex repliker per språk och faktiska 5-sekunders scenintervall. Avser planerad 30-sekunders export av den befintliga DOM-animationen, **inte** original-MP4. 72 tidsatta repliker. Ingen filmexport, ljudinspelning, språkgranskning eller synkkontroll påstås. Original-MP4 har vardera 150 bildrutor vid 5 fps och en sync-sample i början; bildinnehåll ännu inte granskat. 0/84 komplett verifierade medieversioner. Filerna ligger i docs, inte public, och erbjuds inte som färdiga filmer.
- Direkt åtkomst till produktionsmetadata misslyckades; ingen live-verifiering i denna avstämning. Ordinarie #679 run 48145993058 fortfarande pågående vid första kontroll; validate-and-test därefter success, full-regression failure. Ingen konkurrerande CI eller merge.


## Helhetsmanus och lästexter, 8 december — fortsatt uppföljning

- 12 × 7 lokaliserade, korta manusrepliker i src/content/overviewGuide.ts (84 texter). Scenordning: välkomstbild, huvudspel, nybörjare där det finns, Språklekar, svenska tecken, spelinställningar, lärarläge/delning. Manuset är **otidsatt** och avser en framtida helhetsfilm; bildrutor och inspelning måste först granskas. Det är inte en dubbning eller undertext till befintlig MP4.
- Introduktionsartikeln återanvänder nu helhetsmanuset, med separata rubriker för spellägena, inställningar och lärare (sistnämnda utelämnas i elevvyn). Nybörjar-, teckenspråks- och inställningstexter förtydligas. Tecknen anges uttryckligen som svenska även vid språkbyte. Stabilt avsnitts-ID i menyn ersätter positionsbaserad film- och artikelhantering; filmutbudet är oförändrat och fel språk erbjuds inte som verifierad film. Spanska introduktions- och QR-assertions kompletterade, ej körda.
- Exakt main f5e34d93, #679 run 48145993058 och #682 run 48153789445: båda ordinarie kandidater har word-bank-qa och validate-and-test gröna men full-regression failure. Deras publiceringsfönster är inte säkert ledigt; ingen merge, inga nya långa tester. Main responsive layout run 48140091709 success men bevisar inte uppföljningens layout eller filmer.
- Originalens MP4-metadata läst via GitHub; första bildprovet är 15084, 12639 respektive 12426 byte. Lokal hämtning av binärfiler från raw.githubusercontent.com saknar DNS-åtkomst, så bildrutor, ljud och faktisk synk är inte verifierade. 0/84 fullt verifierade audiovisuella kombinationer; 12/12 helhetsmanus i utkast, 12/12 språkleksmanus och VTT-utkast. Inga nya ljud- eller filmfiler, inga original ändrade.


## Enhetsröst som förhandsprov — 8 december, main 4ab586ae

- #682 är nu sammanslagen i main; dess nio isländska innehållsfiler överlappar inte uppföljningen. #679, run 48168626085: full-regression failure, word-bank-qa success, validate-and-test pågår vid kontroll. Inget säkert ledigt fönster, inga konkurrerande tester eller merges.
- Förberett ett uttryckligt, valfritt förhandsprov med enhetens talsyntes i befintlig Språkleksanimation (tolv språk), inte en inspelad berättarröst. Befintliga speakText väljer enbart matchande språk; scenen och textrepliken hålls minst fem sekunder och tills talet är klart. Vid saknad röst eller fel pausas uppspelningen med lokaliserad förklaring. Ingen dold växling till annat språk. Stängning, omstart, scenbyte eller språkbyte avbryter gammalt tal. Standardläget är fortsatt utan berättarröst. Separata paus-/spel-/omstartskontroller och större tryckytor för scenval. Förhandsprovets röstkvalitet och iOS-uppspelning är inte verifierade; inspelade berättarspår återstår för samtliga språk. Denna lösning ska inte räknas som färdig dubbning eller ersätta inspelade spår.
- Åldersrutans film behåller original-MP4 och svensk språk-/ljudstatus men den lokaliserade läsförklaringen innehåller nu alla sju delar från helhetsmanuset, inte endast huvudspelstext. Originalet är fortfarande inte verifierat som helhetsfilm. Tre riktade enhetstester för enhetsröst, felhantering och tyst uppspelning förberedda, ej körda. 0/84 fullt verifierade audiovisuella kombinationer.
- Direkt åtkomst till produktion saknas i aktuell miljö. Ingen visuell verifiering, filmexport, inspelning eller produktionspublicering i denna ändring. Originalfiler bevarade.


## Reproducerbar filmexport, 8/9 december — uppföljning

- Nytt manuellt verktyg `docs/media-drafts/export-sound-play.mjs` i commit 4d05537a. Det använder befintlig LocalSoundDemo i en lokal, tillfällig Vite-vy med samma komponent och CSS, hämtar sex scener och respektive lokaliserad text för varje av de tolv ContentLanguage, och förbereder separata MP4- och VTT-utkast. Med sex verkliga, separat inspelade WAV-klipp per språk förlängs scenerna utifrån uppmätt ljudlängd (minst fem sekunder, 25 bildrutor/s), och ett separat berättarspår samt muxad granskningsfilm kan skapas. Utkasten måste ligga utanför repot, är alltid märkta `draft-not-reviewed` och kopplas inte till produktionen. Verktyget startas endast manuellt, inte av CI. Ingen ändring av originalfilmer eller ordinarie tester.
- Ingen film har exporterats i denna körning: lokal miljö saknar åtkomst till GitHub-källfiler/installerad projektmiljö och godkända berättarinspelningar. Verktygets körning, bildrutor, röstkvalitet, språkkontroll och faktisk synk är inte verifierade. 0/84 fullt verifierade audiovisuella kombinationer, oförändrat. Manuella granskningssteg återstår för varje språk. Det nya verktyget ersätter inte originalfilmens innehållsgranskning.
- Main fortsatt 4ab586ae; #679 run 48168626085: word-bank-qa och validate-and-test success, full-regression failure. Inget bekräftat ledigt publiceringsfönster. Produktionsjobb 147826886123 avslutades med väntande verifiering: observerad f5e34d93, förväntad 4ab586ae. Direkt ny hämtning av produktionsmetadata misslyckades; ingen aktuell live-verifiering. Ingen ny CI, merge eller paus.


## Språkexakt filmregister — 9 december, fortsatt uppföljning

- Nytt typat register för exakt ContentLanguage × avsnitt. En inspelad lokaliserad film blir valbar i Om spelet och första åldersrutans filmväg först efter dokumenterad visuell, språklig, berättar-, undertext- och synkgranskning. Registerposten hänvisar till MP4 med muxad berättarröst, separat master och VTT. Ingen annan språk- eller avsnittspost används som reserv. Åldersrutans redan befintliga, uttryckligen svenskmarkerade original behålls när verifierad helhetsfilm saknas.
- Gemensam native video-komponent laddar språkets MP4 och VTT och monterar om vid språk-/avsnittsbyte. Registret är avsiktligt tomt: 0/84 fullt verifierade audiovisuella kombinationer. Inga nya filer har spelats in eller godkänts. Fyra enhetstestfall för exakt matchning, dubbla poster och ogiltiga/ej granskade resurser är förberedda, ej körda. Den nya filmvägen behöver även fullständig uppspelnings- och språkbytesverifiering med verkliga godkända filer. Svenska original och Språkleksanimation bevaras med sin faktiska status.
- Main 4ab586ae; ordinarie run 48199865301 pågår vid kontroll. Direkt produktionsmetadata kunde inte hämtas. Ingen konkurrerande CI, merge eller paus.


## Teknisk exportkontroll — 9 december

- Korrigerat ett konkret fel i exportverktyget: MP4/M4A kräver ISO 639-2-språktagg för ljudspåret (t.ex. spa, swe, zho), inte användargränssnittets BCP 47-kod (es, sv, zh-Hans). Lokalt ffmpeg/ffprobe-prov visade att de korta koderna inte blev bevarade. Samtliga 12 korrekta ISO-taggar provades med separata korta AAC-testspår och återlästes korrekt, 12/12. Koden märker nu både berättarmaster och muxad film, och avvisar felaktig språkmetadata, extra spår eller individuella spår som avviker mer än 100 ms från scenplanen. BCP 47 bevaras i språkregister och undertextval. Ändringen är i 2e1520bad5c3f997461e4ff62b3189dca1ad8a65.
- Faktiskt isolerat lokalt muxprov med de sex befintliga spanska manusreplikerna, eSpeak es vid 125 ord/min som **syntetisk teknisk testfixtur**, sex numrerade testbilder (inte spelets visuella innehåll), 25 fps och ffmpeg. Uppmätta berättarlängder: 2,380 / 2,370 / 1,923 / 2,888 / 3,954 / 4,326 s. Varje scen blev 5 s; VTT-intervall 0–5, 5–10, 10–15, 15–20, 20–25, 25–30 s. Video, muxat ljud och separat ljudmaster var vardera exakt 30,000 s enligt ffprobe; ljudtagg spa i båda behållarna. Ingen repliktid överskred sin scen. Detta provar kodens mux- och metadataalgoritm i en separat Python/ffmpeg-fixtur, inte hela Vite/Playwright-exportskriptet. Ingen av testbilderna eller eSpeak-inspelningarna är godkänd film eller publicerad till repot.
- Inspelad naturlig berättarröst och faktiska spelbilder måste fortfarande granskas per språk. 0/84 fullt verifierade audiovisuella kombinationer. De svenska originalfilerna är oförändrade. Inga nya projekt-/regressionstester körda.
- Main 4ab586ae; #660:s förberedda kandidat 75562b4e jämförd mot main: ahead 6, behind 0, exakt fyra UI-filer. Knappgren 47629038: ahead 3, behind 0, fem filer. Båda oförändrade i denna körning. #679:s två required gröna (run 48168626085), full-regression failure; gemensam kö #118 bekräftar kvarvarande ordinarie acceptansprov och :16 återaktiverad. Produktionsjobb 147826886123 bekräftar att f5e34d93 fortfarande observerades vid den tidigare körningens slut; direkt ny hämtning av aktuell build-info misslyckades. Driftvaktens redan dokumenterade Cloudflare-buildhinder kvarstår utan ny verifierad status. Ingen ny merge, konkurrerande testdispatch eller paus.


## Deterministiska filmrutor — 9 december

- Språkleksanimationens femte scen visar nu uppdelningen och antalet ord; först sjätte scenen visar rätt svar och Nästa. Detta skiljer de två pedagogiska momenten som tidigare hade identisk bild. Befintliga knapparkulörer och interaktiv uppspelning i övrigt bevaras. För den manuella exporten används en uttryckligt vald, fast scen i samma React-komponent, utan timer, interaktiva kontroller eller enhetsuppläsning. Exportören öppnar varje scen separat och kontrollerar språk, index, kontrollernas frånvaro och resultatsteget före skärmbilden; scenen kan inte råka bytas medan bilden fångas. Undertexten hämtas från samma scen, men döljs i bilden för separat VTT.
- Källändringar b7b1ee6b och b67a6abe; nytt riktat enhetstest 550c3049 för fast spanskt bildsteg, utebliven automatisk växling, tystnad och skilda räkne-/resultatsteg. JavaScript-syntaxen för exportskriptet kontrollerad i V8 (importdeklarationerna uteslutna, ingen exekvering). React-/Vitest-test och verklig Vite/Chromium-export ej körda. Inga nya godkända film-, ljud- eller textspår; fortsatt 0/84 fullt verifierade audiovisuella kombinationer.
- Main 4ab586ae oförändrad, #679 har fortsatt företräde (head 8393cc8f, run 48168626085: båda required success, full-regression failure). Uppföljning och knappgren bygger på exakt aktuell main; #660 kräver fortsatt samordning. Inget bekräftat ledigt publiceringsfönster. Direkt Cloudflare-åtkomst misslyckades; ingen ny faktisk produktionsverifiering, merge, ny CI eller paus.


## Avstämning 9 december – exakta tillgångsnamn och samordning

- Filmregistret kräver nu att film, VTT och berättaroriginal följer samma exakta sökvägsstam `media/<avsnitt>/<ContentLanguage>` med .mp4, .vtt respektive .wav/.m4a. Detta spärrar felkopplade tillgångar mellan språk och avsnitt, men ersätter inte faktisk innehållsgranskning. 84 korrekta och 20916 korskopplade poster kontrollerades genom att köra den isolerade uppslagsfunktionen efter avlägsnande av TypeScript-typannoteringar i V8; alla godkända respektive avvisade. Motsvarande Vitest-test tillagt, ej kört i projektet. Inga nya godkända mediefiler. 0/84 fullt verifierade audiovisuella kombinationer.
- Main 47513e4c9be89541472f445afa5d865d892801d6. Produktionsjobb 148139758225, run 48256591195: exakt SHA observerad före och efter 62 godkända isländska browserprov, senast 9 december 09:17:30 svensk tid. Detta är inte verifiering av den nya manuella UI- eller filmkandidaten. Direkt hämtning av build-info misslyckades (DNS/webbåtkomst).
- #660:s tidigare fyra UI-filer överförda oförändrade till ny förberedd kandidat e2f2d2ee8a0ca41de4429ffb3008a609621d1cca mot exakt main, behind 0; inget överlapp med mellanliggande ordinarie ändringar. PR-grenen ändrades inte för att undvika ny CI.
- #687 finns redan öppnad för knappändringen, head 5e9ab89ed51fcfb7d8ebc024c679f66ad6a76d44. Återanvänd denna PR, öppna inte en dubblett från manual/round-action-heights-1209. Båda obligatoriska kontroller success, layout success, full-regression failure (run 48261960678, rapport 16264935370). Exakt basrapport 16261656858. Den förberedda separata grenens mått- och återställningsprov saknas i #687; jämför CSS-regler inklusive KeyboardLayoutToggle och integrera återstående täckning först i ledigt testfönster. #688 också öppnad, båda required och layout gröna men full-regression röd. Ordinarie #679 och #686 fortfarande öppna med underkänd full regression. Ingen ny CI, merge eller paus.

- Hämtade och öppnade de tre kompletta Vitest ZIP-rapporterna 16261656858 (main), 16264935370 (#687) och 16265650942 (#688). Samtliga: 14 103 tester, 13 954 godkända, 147 underkända, 2 pending, 596 testsviter. Jämförelse per fil och fullständigt testnamn (inklusive multiplicitet): 0 nya fel, 0 lösta fel, 0 borttagna/tillagda testnycklar i båda kandidater. Första felraden identisk i samtliga 147 befintliga fel; #687 fem avvikande råa stacktexter, #688 inga. Full-regression misslyckas fortfarande och dess fullständiga Playwright-steg kom inte igång. Riktade nya knappmått och faktisk återställning är inte verifierade i #687.
- Läste senaste kökommentarerna i #118: :46 avslut 09:48:47 bekräftar kvarvarande #679 röst-/fontacceptans och slutkandidat mot aktuell main; :16 #686 har sex färdiga ID i utkast, väntande main/produktionsacceptans. Ingen bekräftad publicering av dem och inget säkert manuellt publiceringsfönster. Använd befintliga artefakter i stället för att starta om testjobb. Ingen förändring av ordinarie köer.


## Avstämning 9 december – publicerade UI-ändringar

- #687 är sammanslagen i 0997d4b03c5925986465d95df815dd11ab47148f. Produktionsjobb 148197753034 observerade exakt SHA före och efter åtta godkända browserprov för ledtrådsbilder/handalfabet (10:45 svensk tid). Det är inte ett riktat prov av knappmått. #688 sammanslagen i 397c8e268ec9dbc6843335df0a1125ed3dc165cd; ingår i denna main-historik. Main c166bc80097746f6e3a8fec48bdaa653f9233b72 innehåller också #689:s 20 % lägre stängda flikar. Responsive layout QA 48275833016 success, Blomkampen QA 48275833062 pågår. Full regression för #687:s merge är fortsatt röd; ingen ny full testkörning startad.
- Uppföljningen bevarar alla sex mellanliggande UI-filer, inklusive #689:s 2,2 rem min-h i stängd flik tillsammans med uppföljningens mörkblå text och breddregel. #688:s två strokeWidth-värden behålls i HangmanGame. #679 och #686 har fortsatt ordinarie acceptansarbete. Inga nya mediefiler eller verifierade filmer, 0/84. Ingen merge till main eller paus.


## Avstämning 9 december – bevarad ny tecken- och ledtrådslogik

- Main 87fc514dea221b580e482f85297a525bff230582. Samtliga åtta ändrade filer sedan c166bc80 överförda: sex oförändrade blobbar från main och nio entydigt matchade patchhunks i HangmanGame.tsx och index.css. Bevarar senaste stängnings-/tangentbordslogik för bokstavsledtråd, trestegskort och mobil blomskala samtidigt som språk- och menyuppföljningen kvarstår. Ingen ny CI startad. Kodsamordningen ersätter inte funktionstest.
- Produktionsjobb 148229054768, run 48282665971: exakt 87fc514d före och efter åtta godkända browserprov kl. 11:37:53 svensk tid. Responsive layout QA 48282665912 success, Blomkampen QA 48282665972 failure. Detta är inte ett separat prov av knappmått eller de opublicerade filmfunktionerna. #679 och #686 fortfarande öppna; senaste ordinarie kökommentar 10:54:34 UTC beskriver kvarvarande röst/fontacceptans och #686:s företräde. Ingen manuell merge eller paus. Ingen ny verifierad medietillgång; 0/84 fullt verifierade.


## Avstämning 9 december – granskningsunderlag för originalfilmer

- Nytt manuellt verktyg `docs/media-drafts/inspect-originals.mjs` för de tre bevarade originalfilmerna. Det kontrollerar att varje originalfil matchar exakt git-blob i källcommitten, extraherar en bild per sekund plus slutprov och skapar en separat granskningsrapport med SHA-256, filmspår, bildfiler och begärda tidspositioner. Utdata ligger utanför repot, samtliga innehållsgranskningar förblir false. Granska hela originalet och de verkliga sekvensgränserna innan manus och klipp tidsätts.
- Lokalt prov med tre syntetiska 2-sekunders MP4-fixturer vid 5 fps: 9 extraherade PNG-bilder, 3 rapporter med korrekta videospår och samtliga granskningsfält false. Manipulerad källfil avvisades. Node-syntaxkontroll godkänd. Detta är inte granskning av spelbilderna. Lokal git-hämtning från GitHub misslyckades på DNS; inga verkliga originalbilder, inspelningar eller färdiga språkfilmer i denna körning. 0/84 komplett verifierade.
- Main 781832bd66f29ec3008d732f4a9cea57cd8b69be: 11 mellanliggande ordinarie innehålls-/testfiler utan överlapp med uppföljningens 33 filer. Bevarade ordagrant. Main QA 48294432524: båda required success, full-regression failure. Layout 48294432569 success. Produktionsjobb 148269993277 pågick vid kontroll. #679 fortfarande öppnad, head 78c86813; inget säkert ledigt fönster. Ingen manuell merge, ny CI eller paus.
