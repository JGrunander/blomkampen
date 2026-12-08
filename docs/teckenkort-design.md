# Mall för teckenkort i Blomkampen

Använd TACK som enda godkända designreferens för två steg och DELFIN som designreferens för tre steg. HAV räknas inte som ett färdigt kort enligt tvåstegsmallen. Stockholms universitets teckenspråkslexikon är referensen för själva tecknet. Kontrollera handform, handens riktning och hela rörelsen före illustration. Spegelvänd aldrig ett tecken för att få det att passa bildytan.

## Gemensam design

Använd samma flicka, vit bakgrund och ett kompakt utsnitt där hela handformen ryms. Håll figurens storlek och placering jämn mellan stegen. Spelet ritar det vita rundade kortet med tunn ljus kant. Exportera bilden utan inritad ram. Använd blå stegnummer och lila pilar mellan stegen när flera steg visas bredvid varandra. Visa aldrig svaret i själva spelbilden.

Bildkort och blomma centreras som en rad i den höjd som finns kvar mellan textledtråden och ordraden. En längre textledtråd flyttar radens mittpunkt till mitten av det kvarvarande utrymmet. Tangentbordet ligger längst ned. Förstoringsglaset har en egen tryckyta nere till höger och krysset i förstoringen en egen yta uppe till höger. Båda ska ligga fria från motivet.

## Två eller tre steg

| | Två steg | Tre steg |
| --- | --- | --- |
| Stor skärm | Båda stegen i en kompakt bild med pil emellan. | Alla tre stegen i en bred bild med en pil mellan varje steg. |
| Liten stående mobil | Båda stegen ryms sida vid sida i samma kort. | Ett steg i taget. Tryck på bilden för nästa steg eller välj 1, 2 eller 3 direkt. Aktivt steg är blått. |
| Förstoringsglas på mobil | Litet glas nere till höger med plats utanför själva motivet. | Separat rund knapp fäst precis utanför kortets nedre högra hörn. Reservera plats så att den går att trycka på utan att täcka bilden, stegvalen eller blomman. |
| Förstoring | Hela tvåbildskortet visas. | Alla tre steg visas på stor skärm. På mobil öppnas det aktiva steget, med 1, 2, 3 och pilar för att bläddra. |
| Visa en bokstav | När knappen visas får den plats till höger om blomman på samma rad. | Till höger om blomman på större skärm. På liten stående mobil visas den i mitten framför spelet med lätt nedtonad bakgrund. Tryck för att avslöja en bokstav och stänga rutan. |

## Bygg nästa kort

1. Välj tecknet i arbetslistan. Spara lexikonets länk eller tecken-ID och välj bildlägen som gör handformen och rörelsen tydliga.
2. Gör en bred WebP med två eller tre steg och lägg den i `public/sign-language/words/`. För tre steg, exportera också `public/sign-language/<bildnamn>-mobile.webp` med tre lika breda kvadratiska utsnitt på en rad. Lägg inga inritade stegnummer eller knappar i mobilfilen.
3. Koppla bildnamnet till rätt ord och tema i `src/content/media.ts`. För tre steg, lägg också till ordet i uppsättningen `threeStepSigns` i `src/components/SignLanguageCharacter.tsx` så att kortet återanvänder `ThreeStepSign`.
4. Prova kortet på stor skärm och liten stående mobil. Kontrollera alla händer och pilar, bildbyte, förstoring och att Visa en bokstav lämnar ordraden och tangentbordet på plats. Räkna kortet som klart först när motivet och visningen har kontrollerats.

Den [ursprungliga trestegsregeln](teckenkort-tre-steg.md) beskriver mobilmallen för DELFIN mer i detalj.
