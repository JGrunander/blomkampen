# Generiska bildledtrådar, 2026-11-03

## Resultat

De 18 befintliga karaktärsfrågorna (sex vardera i Paw Patrol, Toy Story och Lejonkungen) visar egna allmänna föremål/djur i stället för porträtt. 162 språkposter har fått ny frågerubrik och 324 direkta/indirekta ledtrådar. Frågan och ledtråden följer valt ledtrådsspråk; svaret följer ordspråket. Inga svar, accepterade stavningar, nivåer, kategorier, inmatningsuppgifter eller stabila media-/koncept-ID:n ändras.

## Bildregler och motiv

Inga originalbilder, externa bildkällor, logotyper eller avritade kostymdetaljer. Samtliga SVG-banor är ritade för generiska motiv. Det är texten tillsammans med bilden som identifierar karaktären. Äldre komponentnamnet CharacterPortrait och media-ID:n behålls för kompatibilitet.

| Fråga | Allmänt motiv |
|---|---|
| Chase | Blå skärmmössa utan emblem |
| Marshall | Brandhjälm och slang |
| Skye | Flygarglasögon och helikopter |
| Rubble | Bygghjälm och grävskopa |
| Zuma | Flytväst och livboj |
| Rocky | Verktyg och återvinningsbehållare |
| Woody | Cowboyhatt och vanlig sheriffstjärna |
| Jessie | Cowboyhatt och lasso |
| Buzz | Allmän rymdhjälm, stjärna och planet |
| Bo Peep | Får och herdestav |
| Rex | Allmän dinosaurie |
| Hamm | Vanlig spargris och mynt |
| Simba | Lejonunge |
| Nala | Lejonhona |
| Mufasa, Scar | Samma vuxna lejon, avsiktligt utan särskilda filmkännetecken |
| Timon | Surikat |
| Pumbaa | Vårtsvin |

Totalt 18 frågekopplingar och 17 olika illustrationer. Bilden ensam behöver inte ge ett unikt svar: tillhörande textledtråd ska användas. Tillgänglighetstexten frågar efter karaktären som passar ledtrådarna, inte efter en påstått avbildad karaktär. Namn visas inte inuti SVG-bilderna.

## Innehåll och publicering

Källan `content/source/popculture-image-questions-2026-10-31.json` och dess 162 poster i `src/content/catalog/entries-08.json` uppdateras tillsammans. `characterClues.ts` tillämpar samma granskade ledtrådar vid runtime även när den incheckade genererade `published.json` ännu är äldre. Vanliga innehållsbygget genererar senare publikationsfilen från den uppdaterade katalogdelen. Den genererade filen har inte handredigerats.

Runtime-uppdateringen matchar exakt entryId, conceptId, språk, exerciseType och requiredMediaId. Andra frågor och lärarens egna ordlistor berörs inte. Uppdateringen är idempotent. Vid framtida redigering av dessa frågor ska både källan och katalogposterna hållas synkroniserade.

## Verifiering

- Åtta Vitest-tester passerar: fyra befintliga bildfrågetester och fyra nya ledtrådstester.
- 18 × 9 ordspråk × 9 ledtrådsspråk × 2 nivåer = 2 916 kontroller av verkligt övningsuppslag, formatering och nivåval.
- Alla 162 svar, alternativa svar, ordnivåer, alfabet, CJK-läsningar och media-ID:n jämförda med originalkällan och bevarade.
- Alla 324 ledtrådar kontrollerade mot respektive accepterade svar; inga svarssubsträngar återstår.
- Publiceringsschema validerat för samtliga 162 poster med de nio aktiva språken.
- Strikt isolerad TypeScript-kontroll av bildkomponent och ledtråds-/format-/nivåfunktioner passerar.
- Alla 18 kopplingar renderade till SVG och granskade visuellt vid 232 px och 76 px; marginaler och läsbarhet kontrollerade.
- Befintligt Playwright-test har uppdaterad förväntan på tillgänglighetstexten men är inte kört.

Fullständig appbyggnad, hela testsviten, live-webbläsarkontroll och extern modersmålsgranskning är inte utförda. Ingen Lovable-publicering eller Lovable-AI-användning.

Detta är en ändring av dessa frågors utformning, inte ett juridiskt intyg eller en fullständig rättighetsgranskning av spelet.
