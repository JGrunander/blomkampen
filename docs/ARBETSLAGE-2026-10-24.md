# Blomkampen – arbetsversion, pausad

Denna gren är en påbörjad implementation. Den ska inte slås ihop eller publiceras innan återstående granskning är klar. Arbetet pausas enligt önskemålet att spara veckokapacitet; ChatGPT kan inte avläsa användarens återstående procent.

## Genomfört i arbetsversionen

- Gemensam versionshanterad katalog med 1 988 befintliga poster och 465 pilotposter för åtta språk.
- Kontrollpanel med Innehåll, Design och Testa; sökning, språk/kategori/status, antal, ordredigering, lokala utkast och JSON-import/export.
- Spelet och dokumentationen läser samma publicerade katalog. Import uppdaterar stabila ID:n och behåller övrigt innehåll.
- Kategorimatchning över befintliga språk, rätt språk vid start, skydd mot sent geografiskt språkbyte, korrekt tomt läge, tillgängliga inmatningstecken och borttagen extra serbisk tangent.
- Kontextbundna översättningslänkar ersätter osäker positionsmatchning. Ledtrådar utan länk markeras som saknade.
- Tyska, spanska, mandarin med förenklade tecken, japanska och koreanska finns som utkast. Provövningar tar hela svar med stöd för IME-komposition och språkspecifik normalisering.
- 29 lokala landskartor med gula polygoner och omgivning, baserade på Natural Earth. Tidigare externa kart-iframe används inte.
- 105 teckenspråksposter är kvar som utkast men avstängda i elevspelet; felaktiga bilder visas inte som referens.
- Befintlig låsfil uppdaterad för att motsvara beroendena.

## Återstår före sammanslagning

1. Visuell granskning av hela kontrollpanelen och import/redigering/export i riktig webbläsare och på iPad.
2. Granska alla 29 förenklade kartor, inklusive små öar och kartans världsöversikt. Huvudstädernas punktkartor återstår; de visar tills vidare att övningen granskas. Byt Englands flagga från brittisk till engelsk.
3. Säkerställ tydlig koppling mellan kategoriernas lokala etiketter, stabila ID:n och befintliga spelfilter vid nya kategorier. Förbättra redigering av kategoriernas åtta språktexter.
4. Granska pilotorden och grammatikövningarna med språkkunniga innan de publiceras. De nya språken är inte färdiga alfabetlägen i det gamla bokstavsspelet.
5. Sakkunnig granskning och korrekta licensierade teckenspråksbilder/filmer, inklusive rörelse. Inga AI-gissade ersättningsbilder ska återaktiveras.
6. Testa dialogflödet för godkännande, ändring efter godkännande, CJK-enheter, återställning och fel vid full lokal lagring. Lokala utkast uppdaterar inte server eller GitHub automatiskt.
7. Komplettera ledtrådsöversättningar och ordklassgranskning. Äldre publicerad status betyder att innehållet fanns i appen, inte att ny språkgranskning har utförts.
8. Dela upp den stora JavaScript-bunten och verifiera PWA-uppdatering/offline. Ingen verifierad Jamf-kioskgranskning ännu.
9. Slutlig kontroll av hela ändringen innan huvudgrenen och publiceringen uppdateras.

## Verifiering vid pausen

Produktionsbygget har passerat. TypeScript-kontroll har passerat före sista kontrollen. Befintliga 33 tester har passerat; nya katalogtester tillagda och resultat anges i pull request. Browser/iPad-kontroller har inte körts.

## Arbeta vidare utan Lovables bygg-AI

Ändra src/content/catalog.json för ord, kategorier och språk; kör npm test och npm run build. Kontrollpanelens exportfil ersätter samma katalog efter kodgranskning. Designexport ersätter src/content/design.json. För in via separat gren och pull request. Git-synk ersätter inte databasdrift eller publicering.
