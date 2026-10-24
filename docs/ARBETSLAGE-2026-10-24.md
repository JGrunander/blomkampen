# Blomkampen – genomförd teknisk etapp

Denna etapp inför den gemensamma ordbanken och kontrollpanelen via GitHub. De nya språken och teckenspråksmaterialet kräver fortsatt innehållsgranskning.

## Färdigt

- Katalog med 2 453 poster: 1 988 äldre poster och 465 pilotposter. 1 883 äldre poster används i spelet. 105 teckenspråksposter och 465 pilotposter ligger som utkast.
- Åtta språk i innehållsverkstaden: svenska, engelska, serbiska, tyska, spanska, mandarin (förenklade tecken), japanska och koreanska.
- Kontrollpanelens tre ingångar: Innehåll, Design och Testa. En panel visas endast i en editor-iframe på tillåten värd; elevsidan visar spelet.
- Antal per språk/kategori/status, sökning, sidindelning, översättningsmatris för kopplade begrepp, ordredigering, nya ord och kategorier samt kategorinamn på åtta språk.
- Stabila post-ID:n, import med granskning före införande, lokala utkast, JSON-export och import via CLI utan Lovables bygg-AI.
- Ändring av en godkänd post återgår till utkast. Godkännande är ett separat aktivt val. Importerade poster blir utkast. Teckenspråk kan inte godkännas innan korrekt media har granskats.
- Spelet och dokumentationen genereras från samma publicerade katalog. Nya publicerade kategorier blir valbara i spelet vid nästa bygge.
- Rätt startord för valt språk, skydd mot sent IP-språkbyte, översatta kategorifilter, säkert tomt urval, tillgängliga bokstäver och korrigerat serbiskt tangentbord.
- 189 äldre poster har kopplats genom uttryckliga begreppslänkar. Övriga ledtrådsöversättningar markeras som saknade i stället för att hämtas från samma listposition.
- Explicit ordklass kan ersätta kategorins standard. NIGHTMARE och КОШМАР behandlas som substantiv.
- Gemensam kartgeometri för 29 länder/landenheter och separat karta för hela Förenade kungariket. England och Förenade kungariket har skilda kartor och flaggor.
- Fem nordiska huvudstäder har stadspunkter. Länder markeras med gula polygoner. Kartor och flaggor använder lokala resurser utan externa kart-iframe.
- Färgval och hörnradie kan provas lokalt och exporteras. Språk-/enhetstest använder samma spelkomponent.
- Provövningar för de fem nya språken använder hela svar. IME-komposition avslutas före rättning. NFC, tyska ß/ẞ, spanska Ñ/accenter, pinyin-toner, kana och moderna hangulblock hanteras uttryckligen.
- Elevdata skiljs från redigeringsmaterialet. Kartor och redigeringspanel laddas separat. En enda genererad service worker används.

## Validering

50 enhetstester, TypeScript-kontroll och produktionsbygge har passerat. Tio Chromium-tester har passerat för panelåtkomst, ordredigering, godkännande, import/export, kategorier, kartor, huvudstäder, koreansk IME, design och responsiva skärmstorlekar. Även produktionskontrollen med avstängt nät har passerat: spelet, kartorna och de lokala flaggorna laddas från den genererade service workern. Lint har inga fel; äldre React-hook-/Fast Refresh-varningar kvarstår.

Detta är Chromium-tester med simulerade skärmstorlekar, inte ett påstående om test på en fysisk iPad eller genom Jamf. Bygget varnar fortsatt för stora datakataloger/JavaScript-chunkar.

## Nästa obligatoriska produktetapp – ännu inte klar

Se [den prioriterade att-göra-listan](../roadmap.md), uppdaterad efter önskemålet 24 oktober.

1. Samma Blomkampen-design och sammanhängande spelmiljö för alla åtta språk.
2. Träning mellan språk i båda riktningar med verifierade begreppskopplingar.
3. Språkspecifika skriv-, grammatik- och inmatningsregler i den gemensamma spelmiljön.
4. Systematisk granskning och faktisk rättning av äldre kategorier, ord och bilder.

Detta ska genomföras före bred aktivering av pilotmaterialet. Dagens separata provövningar och tillfälligt avstängda teckenspråksbilder är delsteg, inte en färdig lösning på dessa krav.

## Separat kvarvarande innehållsarbete

1. Språkkunnig granskning av 465 pilotposter före publicering. Nya språk är hela-ord-övningar; de har ännu inte egna alfabet-/draglägen i det äldre bokstavsspelet.
2. Sakkunnig granskning och korrekta licensierade bilder/filmer för de 35 svenska tecknen. Handform, riktning och rörelse måste stämma. Inga nya AI-gissade tecken har publicerats.
3. Fortsatt begreppskoppling och ordklassgranskning av äldre innehåll. Äldre publicerad status betyder tidigare spelinnehåll, inte ny språkgranskning.
4. Provkörning på skolans fysiska iPads, inklusive ljud, pekinmatning, PWA-uppdatering och Jamf-regler.

## Publicering

Kod i main synkas till Lovables förhandsvisning. Den publika webbplatsen uppdateras via Lovables Publish-flöde. Git-synk innebär inte att lokala panelutkast automatiskt förs till GitHub eller att externa databasändringar deployas.
