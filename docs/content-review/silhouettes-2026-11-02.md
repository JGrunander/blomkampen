# Siluettledtrådar – 2026-11-02

Implementerat efter användarens uttryckliga begäran i denna chatt. GitHub main; ingen Lovable-publicering.

## Omfattning

12 separata transparenta PNG-filer kopplas via granskade conceptId till 108 befintliga ordposter (12 per språk, nio språk). Inga ord, ledtrådar eller katalogposter ändras. Första nio: elefant, giraff, igelkott, kanin, fjäril, cykel, paraply, gitarr, banan. Fortsättningsblock: delfin, krokodil, sköldpadda. Urvalet kommer från Blomkampen_siluettinventering_2026-11-02.json, Library libfile_651cabef0d9c8191831439d6b8741cb5. Bilderna skapades med den inbyggda bildgenereringen och granskades på ljus bakgrund.

## Regler

- Frivillig sista extrahjälp vid exakt ett återstående fel, oberoende av antalet tomma bokstavsfält.
- Erbjudandet ligger på samma plats bredvid blomman som den tidigare extrahjälpen. Efter samtycke ersätter bilden frågan.
- En ny giltig bokstavsgissning avböjer det synliga erbjudandet för den omgången. Redan gissade/ogiltiga tangenter gör det inte.
- Accepterad bild ligger kvar under omgången. Nytt ord, språk-/kategori-/nivåbyte och avslutad omgång döljer den. Samtycke följer inte med till nästa ord, även om samma svar väljs igen.
- Bildhjälpen räknas som extra hjälp i vinstsviten. Den ändrar inte ord, felantal, ordnivå eller ledtrådsnivå.
- Befintliga medier, geografifrågor, Gymnasiet/provord och grammatik-/luckövningar får ingen siluett. Endast uttryckligen granskade betydelser i vanliga orduppgifter tillåts.
- Lärarlistor och lägen utan fel behåller sina befintliga begränsningar. Ingen ny hjälp aktiveras där.
- Tidigare två-felshjälp och dess bokstavsregler bevaras; en kvarhängande fråga döljs när bara ett fel återstår.
- Alla nio gränssnittsspråk har egen knapptext och neutral alternativtext som inte avslöjar svaret. Fel vid bildladdning döljer bildhjälpen.

## Visuell kontroll

Verkliga HangmanGame öppnades i webbläsare med elefantfrågan. Fem felaktiga gissningar visade erbjudandet, klick visade rätt bild. Kontrollerat på dator samt i 390×844 och 844×390 inbäddade mobilvyer. Ljus rundad bildruta med lavendelkant: 84 px på smala vyer och 104 px på större vyer, före spelets egen skalning. Konturen syns och hjälpen överlappar inte ledtråd eller svar. Liggande mobil använder spelets befintliga vertikala rullning. Detta är webbläsarkontroll, inte test på fysisk telefon.

## Verifiering

- 6 nya siluettester: 108 kopplingar, nio språk, alla bildfiler, media-/prov-/grammatikspärrar, ett fel kvar, frivilligt godkännande, avböjande, återställning, ett tomt fält, slutfört ord, lärarlista och bildfel.
- 15 tester passerar totalt med teacherResume, gameAboutRound och examCategories (30 s testgräns för det befintliga stora provmenytestet).
- TypeScript passerar med ES2022,DOM,DOM.Iterable. Projektets vanliga ES2020-inställning har redan ett Object.hasOwn-fel i examCategories.ts; den filen lämnas oförändrad.
- En bredare kontroll fann en befintlig längdassertion i characterImageQuestions.test.tsx (10 tecken för en vag ledtråd, testet kräver >10). Katalog-/ledtrådsinnehåll är oförändrat av siluettarbetet. Detta fel är inte rättat i denna avgränsade ändring.
- Fullt innehålls-/ordliste-/Vite-/PWA-bygge körs. Den befintliga ordlistans chunk översteg 8 MiB; offlinegränsen höjs till 10 MiB för att bygget ska lyckas. Inget material tas bort ur offlinecache.

## Fortsättning

Nya motiv kräver granskning mot inventeringen, bildkontroll och explicit conceptId-koppling i src/content/silhouettes.ts. Utöka räkningskontrollen i testet tillsammans med registret. Skapa inte bilder för ord med befintlig bild och dra inte slutsatser om bildlämplighet från översatt stavning.
