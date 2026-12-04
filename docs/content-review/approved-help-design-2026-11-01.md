# Godkända hjälpknappar och skärmanpassning – 2026-11-01

Bas i GitHub: `3bd476373ec88ce94f0963661cf139b142be3151`.
Användaren har nu uttryckligen godkänt genomförandet av de visade designförslagen, inklusive lätt glöd på informationsknappen. Förstoringsglaset ska fortsätta öppna spelets storleksinställningar.

## Genomfört

- Vit förstoringsglasikon med mörk skugga ersätter plusset i vänster blomma. Blomstorleken, befintlig knapp, knappnamn, referens och `toggleSizeSettings` behålls. Helsida, rader och bokstäver ändras i samma panel som tidigare. Den separata påminnelsetextens funktion är kvar.
- Ett blått i med vit symbol och mjuk, statisk blå glöd ligger ovanför rubrikens sista bokstav. Rubriken och symbolen är en gemensam knapp med tillgängligt namn; ingen blinkning eller puls införs.
- Lärarblomman öppnar två val: information om lärarläget och direktlänk till `/larare?lang=…`. Valen följer samtliga nio språk. Popupen kan stängas utanför eller med Escape, placeras inom skärmen och följer sin knapp via Radix Popover.
- Informationssidorna använder samma helskärmskomponent med fast rubrik/stängkryss och tillbaka-knapp. Bara lästexten rullar; textbredden begränsas till 68ch. Fokus återgår till rubriken respektive lärarblomman.
- Pågående ord och gissningar bevaras. Tangenttryckningar och storleksändring med mushjul blockeras för själva spelet medan någon informationsvy är öppen; texten går fortfarande att rulla.
- Lärarinformationen beskriver skapande, ord-/ledtrådsspråk, felgräns, ledtrådsnivå, QR/länk, delade ögonblicksbilder och lokal lagring/export/import. Kontoinloggning eller automatisk synkning utlovas inte.

## Skärmanpassning

Liggande 16:9 är den primära utgångspunkten, men ingen skärm låses till en viss proportion eller orientering. Vid första öppningen används 100 % spelskala på breda skärmar (minst 960×600 och proportion minst 4:3), annars befintliga 90 %. Därefter respekteras spelarens manuella storleksval. CSS anpassas när fönstret ändras eller enheten roteras.

Spelområdet får upp till 1360 px bredd på breda skärmar. Smala skärmar får kompaktare rubrikbokstäver och lärarval; låga skärmar får tätare avstånd och naturlig rullning. Informationsvyerna fyller viewporten med 100dvh (100vh som reserv), med safe-area-marginaler och läsbar enkelspalt. Utseendet är helskärm inom sidan; det tvingar inte webbläsaren till Fullscreen API-läge.

## Verifiering

- 30 riktade Vitest-tester passerar: informationsvy på nio språk, lärarval på nio språk, Escape/fokusåtergång, direktnavigering, bevarad spelomgång, storleksreglage samt befintliga tester för panelstängning/påminnelse/återgång från elevlista.
- Förstoringsglasets integrationstest öppnar storlekspanelen, väljer Helsida och ändrar reglaget till 110 %. Testet bekräftar `scale(1.1)` och att samma ord finns kvar.
- TypeScript och produktionsbygge passerar. Byggets befintliga varning för stora innehållsfiler kvarstår.
- Playwright-fallen är utökade till 320×568, 390×844, 820×1180, 1180×820, 1280×720, 1920×1080 och 2560×1080. De är INTE körda: webbläsarbinär saknas och föregående installation misslyckades. Ingen visuell skärmtestning eller fysisk iPad-testning påstås.
- Orddata, granskningssignaturer, språkregler och spelregler ändras inte i detta block. Tidigare lanseringsrapportens innehållsfynd kvarstår.
- Endast GitHub main. Ingen Lovable-publicering eller AI-beställning.
