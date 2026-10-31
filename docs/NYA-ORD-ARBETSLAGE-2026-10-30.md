# Blomkampen – aktuellt arbetsläge

Aktivt: ord och ledtrådar i befintlig speldel. Memory är pausat; lärarläget får starta först när hela ordarbetet är klart.

Startpunkt: docs/BLOMKAMPEN-ARBETSGANG.md och docs/content-review/current-workstream.json.

Block 13: Mali/Bamako och Niger/Niamey, 36 nya poster på nio språk. Nionde katalogsharden inkluderas nu i inläsningen. Totalt 8020 poster, 7697 published och 323 bevarade utkast. 75 av 195 geografiska mål har nio språk; 120 återstår. 1350 geografiposter har flagg-/kartkoppling, 675 stadsfrågor har punkt inom kartvyn. Bygget, fem innehållskontroller och kartkontrollen passerar. 324 nya språkval fungerar. Full Vite/Vitest och webbläsar-QA återstår. Endast GitHub main.

Block 14 (2026-10-31): Burkina Faso/Ouagadougou och Guinea-Bissau/Bissau. 36 nya poster på nio språk, med självständiga lätta/svåra ordnivåer och direkta/vaga ledtrådar. Totalt 8056 poster, 7733 publiceringsmarkerade och 323 bevarade utkast. 77 av 195 landmål täcks, 118 återstår. Föregående 13 block och alla befintliga poster är bevarade. Grundfakta kontrollerade mot DFAT, Burkina Fasos presidentsida, FN och serbiska utrikesministeriet. Ingen ny kartbild eller Lovable-publicering. Fullt lokalt innehållsbygge, Vitest och visuell QA har ännu inte körts för detta block. 

Nästa block: Cabo Verde/Praia och Elfenbenskusten/Yamoussoukro; kontrollera skillnaden mot Abidjan före tillägg.

Block 15 (2026-10-31): Cabo Verde/Praia och Elfenbenskusten/Yamoussoukro. 36 nya poster i nio språk. Yamoussoukro markeras som politisk huvudstad; Abidjan anges som ekonomiskt centrum, inte som landets huvudstad i spelet. Totalt 8092 poster, 7769 med katalogstatus published, 323 bevarade utkast. 79 av 195 landmål har nu nio språk; 116 återstår. Datakontroll: 36 av 36 poster har unika ID:n, komplett direkt/vag ledtråd, rätt språkinmatning och godkända kinesiska pinyin-enheter. Befintliga kartpunkter används. Alla tidigare ord bevarade. Full lokal npm/Vite/Vitest/Playwright, modersmåls- och visuell verifiering återstår. GitHub main; ingen Lovable-publicering.

Nästa geografiblock: ytterligare luckor i Västafrika, efter kontroll av geografitäckning, medan pedagogisk ledtrådsgranskning fortsätter.

Barnvisor 2026-10-31: Ny funktion under Musik, 18 visor på nio språk, 36 ordluckor DIREKT I hela synliga textrader. Enskilda ord maskeras, inte hela rader; de fylls bokstav för bokstav med ordnivå, ledtrådsnivå och sex tillåtna fel. Två felaktiga ledtrådar rättades. Grundtestspec finns. Full Vite/Vitest/Playwright, språkgranskning och publicering återstår. Inga ändringar i födelsedagssångernas regelmotor.

Populärkultur 01 (2026-10-31): Tre nya spelbara underkategorier: Disney – Lejonkungen och Pixar – Toy Story under Film samt Paw Patrol under TV-serier. 54 nya ordposter (sex karaktärer på nio språk): Simba, Mufasa, Woody, Buzz, Chase, Skye. Egen lätt/svår ordnivå och direkt/indirekt ledtråd. Katalog 8 146 poster, varav 7 823 med published-status och 323 utkast. Karaktärsbilder är ännu INTE kopplade; alltså textfrågor, inte bildfrågor. Lokal modersmålsgranskning, fullständig bygg- och webbläsartestning återstår. GitHub main; ingen ny Lovable-publicering.

Populärkultur block 02 (2026-10-31): Tre till karaktärer – Timon (Lejonkungen), Jessie (Toy Story) och Marshall (Paw Patrol) på nio språk. 27 nya ordposter med båda ledtrådsnivåerna; de tre nya kategorierna innehåller nu tre karaktärsord per språk. Totalt 8 173 poster, varav 7 850 published, 323 utkast. Inga figurbilder eller nya spelsätt ingår. Namn och ledtrådar har gjorts språkvis men kräver fortsatt modersmåls- och spelbarhetsgranskning. Endast GitHub main.

### Karaktärsbildfrågor: 18 figurer på nio språk (2026-10-31)

Två block (9 ursprungliga + 9 ytterligare figurer) har nu egna bildidentifieringsfrågor av typen "Vem är denna karaktär?", med vanlig bokstavs-/teckengissning. 162 nya frågor på nio språk, en per figur och språk, inom befintliga Disney – Lejonkungen, Pixar – Toy Story och Paw Patrol. Texter och tidigare frågor finns kvar. Totalt 8 335 katalogposter, varav 8 012 med status published och 323 utkast. Varje bildfråga har ett eget stabilt media-ID och ett schema-godkänt `character-image` exerciseType. Visningen använder **18 nyskapade, schematiska SVG-illustrationer** inuti komponenten CharacterPortrait.tsx (inte officiella bilder/filmrutor). Rätt bild-ID kopplas utifrån ID, aldrig svarstext/ordningsindex. Svarsnamn finns inte i bildens alt-text. Om bilderna ska bytas till officiella foton/pressbilder krävs rättighets- och igenkänningskontroll.

Drag och släpp är nu i HangmanGame uttryckligen begränsat till Babblarna och Teckenspråk Alfabet. Övriga kategorier, inklusive bildfrågor, använder vanliga bokstavstangentbordet. Nya bildfrågor och dragspärren behöver TypeScript-/Vitest-/Playwright-verifiering på mobil/iPad/dator. Lovable har inte publicerats.

## Senaste beslut – Barnvisor i huvudspelvyn (2026-10-31)

Den tidigare separata Barnvisor-sidan och det dubbla valet i Musik är **ersatta** av en enda vanlig kategori under Musik. Varje omgång visar en igenkännbar sångrad med exakt ett utvalt ord maskerat. Huvudspelets tangentbord, blommans felräknare, ordnivåer och direkta/vaga ledtrådar används; födelsedagssångernas separata spel påverkas inte. 18 källvisor (två per språk), 36 nya ordposter på nio språk i `content/source/nursery-main-game-2026-10-31.json`. Äldre Barnvisor-ord utan luckrad visas inte i denna kategori och är exkluderade från "Alla ord", men bevaras i katalogen. Gammal `/barnvisor` går nu till `/`. Katalog revision 85: 8 371 poster, 8 048 published, 323 utkast. Se `docs/BARNVISOR-ORDLUCKOR-2026-10-31.md` för aktuell design, rättighetsbegränsningar och tester. Full bygge/visuell QA återstår; ingen Lovable-publicering är startad.
