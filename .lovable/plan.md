# Teknisk granskning – Utvecklingspanel etapp 1

Endast granskning. Ingen kod ändras förrän planen godkänns.

## 1. Risker, brister och korrigeringar

Verifierade fynd i nuvarande kod:

1. **`?edit=1` gör ingenting.** `TitelPreview` lägger till `&edit=1` vid låst/helskärm, men ingen fil läser parametern. Korrigering: ta bort den eller dokumentera den som reserverad. Bygg inte panelfunktioner på den.
2. **"Välj som standard" fungerar inte.** `selectAsDefault` sparar `blomkampen.language` i localStorage, men spelet läser aldrig det värdet. Språket kommer i stället från `?lang=` eller geo-IP, sedan webbläsarspråk och sist standardspråket. Funktionen anropas inte heller i gränssnittet. Korrigering: panelens språkväxling ska bara använda `?lang=` i iframe-adressen och aldrig lova en sparad standard. Det publicerade spelets geo-logik lämnas orörd.
3. **Geo-anrop i förhandsvisningar.** Förhandsvisningar med `?lang=` hoppar över geo-anropet, vilket är korrekt. Om panelen öppnar en iframe utan `?lang=` gör varje iframe ett anrop till ipapi/ipwho, med risk för begränsning av antalet anrop och språkhopp. Regel: alla iframes i panelen får alltid `?lang=`.
4. **Villkoret för iframe är grovt.** `window.self !== window.top` gäller för alla iframes, inte bara Lovable-editorn, till exempel om sidan bäddas in hos en skola. Då visas översikten i stället för spelet. Korrigering i etapp 1: kräv iframe **och** att adressen inte är den publicerade `blomkampen.lovable.app`, eller ett uttryckligt `?dev=1`. Det publicerade spelet ska alltid ge `<HangmanGame />`.
5. **Rekursiva iframes.** Innanför panelens iframe är `isInLovableEditor` också sant. Utan `?preview=1` skulle översikten ladda sig själv i varje nivå. Varje förhandsadress måste därför innehålla `preview=1`. Det ska skyddas med en gemensam hjälpfunktion för adresser och ett test.
6. **`postMessage` med `"*"` och utan kontroll av avsändare.** `toggle-lock` och `set-muted` tas emot från vilket fönster som helst. Det är låg risk eftersom meddelandena bara påverkar visningen, men korrigeringen är enkel: skicka till `window.location.origin` och kontrollera `e.origin === location.origin` i panelen. `set-muted` i spelet lämnas orört i etapp 1, eftersom spelet inte ska ändras.
7. **Delad localStorage mellan iframes.** Alla förhandsvisningar har samma ursprung och delar därför ljud av/på, ljudintroduktionen, inställningen som döljer storlekstexten och liknande. Testförhandsvisningen påverkar alltså även din egen enhet. Panelen ska tydligt märka detta och inte skriva något till localStorage.
8. **Skärmbredd och iPad liggande.** Miniatyrerna renderas i 1280×800 skalat till 0,24, alltså inte iPad-mått. Den nya regeln `@media (min-width:1024px) and (orientation:landscape) and (max-height:840px)` och `title-menu-group` med `space-evenly` reagerar på **iframens** mått, inte skärmens. Testförhandsvisningen behöver fasta storlekar (1024×768, 1180×820, 1366×1024, 768×1024 och 390×844) i en skalad ram, så att `orientation` och `max-height` slår till precis som på enheten. Panelen får inte själv vara inuti `.game-content`, så att dubbelskalning undviks.
9. **Panelens bredd i liggande iPad-läge.** En sidopanel på 1024 px gör iframen mindre än 1024 px, och då slår iPad-reglerna inte till. Därför ritas förhandsvisningen i sin nominella storlek och skalas ner med transform, aldrig genom att iframen trycks ihop.
10. **Sökbara inställningar kan bli inaktuella.** Om dokumentationen skrivs för hand kommer den att glida isär från koden. Korrigering: en enda statisk katalogfil som pekar på befintliga nycklar (localStorage-nycklar, URL-parametrar, CSS-klasser), plus ett test som kontrollerar att nycklarna faktiskt finns.

## 2. Filer att ändra i etapp 1 (exakt lista)

Nya filer:
- `src/pages/dev/DevPanel.tsx` – skal med navigering: Översikt, Design, Språk, Spelregler, Test, Hjälp
- `src/pages/dev/devSettingsCatalog.ts` – statisk, sökbar katalog över befintliga inställningar, endast läsning
- `src/pages/dev/previewUrl.ts` – en gemensam hjälpfunktion för förhandsadresser, alltid `lang` och `preview=1`
- `src/pages/dev/PreviewFrame.tsx` – iframe med fast enhetsstorlek och nedskalning
- `src/test/devPreviewUrl.test.ts`, `src/test/devSettingsCatalog.test.ts`, `src/test/editorGate.test.ts`

Ändrade filer:
- `src/pages/Index.tsx` – skärpt editorvillkor (punkt 4), visar `DevPanel` i stället för `TitelPreview`
- `src/pages/TitelPreview.tsx` – används som innehåll i fliken Översikt, använder `previewUrl`, tar bort `edit=1` och den döda `selectAsDefault`, och skickar/tar emot `postMessage` med kontroll av ursprung
- `AGENTS.md` – regel: utvecklingspanelen är endast läsning och alla förhandsvisningar går via `previewUrl`

Rörs inte: `HangmanGame.tsx`, `index.css`, `App.tsx` (`/` finns redan), `Larare`/`Spela`/QR-flödet, ordlistor, `vite.config` och PWA, `package.json`.

## 3. Regressionstester

Automatiska (vitest):
- `previewUrl` innehåller alltid `preview=1` och en giltig `lang`. Okänt språk ger ett fel, inte en tom parameter.
- Editorvillkoret: utan iframe blir det spelet; iframe på den publicerade adressen blir spelet; iframe på förhandsadressen blir panelen; `?preview=1` blir spelet.
- Katalogen: varje localStorage-nyckel och URL-parameter i katalogen finns i källkoden (sökning av text i `src`), och sökningen hittar poster på svenska, engelska och serbiska.
- Befintliga 20 tester ska fortfarande passera.

Manuellt eller med Playwright:
- Publicerad adress och direkt besök på `/` visar spelet oförändrat. `/larare` och `/spela?…` med QR fungerar som förut.
- Panelen: alla sex flikar går att öppna. Språkbyte laddar om förhandsvisningen med rätt `lang`, och inga geo-anrop syns i nätverksloggen.
- Testförhandsvisning i 1024×768, 1180×820, 1366×1024, 768×1024 och 390×844: avståndet mellan titel och meny är 14–19 px som tidigare, Ö-tangenten syns, ingen vågrät scroll.
- Låsknappen växlar fortfarande låst läge. Meddelanden från ett annat ursprung ignoreras.
- Ingen ny nyckel skrivs till localStorage när panelen används.

## 4. Uppskattad kreditkostnad (ej garanti)

- Etapp 1 enligt ovan: cirka 4–8 meddelanden, uppskattningsvis 6–15 krediter, beroende på hur mycket finslipning av Playwright-kontrollerna som behövs.
- Om iPad-ramarna kräver extra justering: plus 2–4 krediter.
- Den faktiska förbrukningen syns under Inställningar → Användning.

## Tekniska antaganden att bekräfta

- Panelen ska bara synas i Lovable-editorn, aldrig på den publicerade adressen.
- Det trasiga "Välj som standard" tas bort i etapp 1 i stället för att lagas, eftersom en lagning kräver ändring i spelet.
