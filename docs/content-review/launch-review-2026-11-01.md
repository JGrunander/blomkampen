# Lanseringsgranskning och informationsvy – 2026-11-01

Bas i GitHub: `41265b62c6f16840ebf994e8da5da5789f6daaf7`.
Användaren har aktiverat granskning inför bredare spridning och en lugn textvy via spelets rubrik. Detta är inte en aktivering av Memory, fler språk eller Lovable-publicering.

## Levererat

- Rubrikens befintliga färgade bokstäver fungerar som knapp till en textbaserad informationsvy på nio språk. Inga extra menyrutor läggs till. En diskret understrykning vid hover, synlig tangentbordsfokus och tillgängligt namn anger funktionen.
- Informationen beskriver spelgång, oberoende ord-/ledtrådsspråk, svårighetsval, specialkategorier, lärarlistor och återgång. Svenska tecken förblir svenska även vid annat textspråk. Lokal lagring av lärarlistor anges; ingen kontosynkning utlovas.
- Dialogen ligger i en body-portal ovanför spelets fasta hörnkontroller, med egen rullning, säkerhetsmarginaler för skärmkanter och alltid synlig tillbaka-knapp. Den använder Radix fokusfälla och återför fokus till rubriken.
- Spelet avmonteras inte. Ord och gissningar bevaras. Fysiska tangenttryckningar ignoreras av spelet medan läsvyn är öppen.
- Kategorierna Lejonkungen, Toy Story och Paw Patrol använder stabila kategori-ID:n även på svenska, engelska och serbiska. Äldre strängfilter kunde ge tomt urval. Orddata och övriga specialfilter ändras inte.
- Två föråldrade testförväntningar har rättats: lärarens ledtråd får numera avslutande punkt; det mockade återgångsankaret ska inte räknas in i testets ord-/inställningstext.

## Kontroller och begränsningar

- Produktionsbygge och TypeScript kontrolleras. Detaljerad slutstatus anges nedan.
- Nya komponenttester provar öppning/stängning och rubrik på alla nio språk, Escape samt en verklig HangmanGame-omgång: gissa, öppna, skriv utan att påverka svaret, stäng och fortsätt samma ord.
- Lärarlistornas 16 enhetstester och testet för att lämna/återöppna delad lista passerar. Dessa är inte en verklig QR-skanning eller test av molninloggning.
- Alla 11 kategorimenytester passerar, inklusive spelbart urval för varje synligt val och exakt 22 talord per språk. Alla 6 grammatikgrundtester och 9 tester för specialkategorier med enbart lätta ord passerar.
- Kartans 9 renderingstester, 4 identitets-/ordkopplingstester samt alfabetets 36 layouttester passerar.
- Arbetsströmskontroll passerar: 12 151 publiceringsmarkerade poster, 68 481 ledtrådsuppslag, 6 446 bevarade första- och 6 043 andragranskningar, 198 talordsgranskningar och 13 långa svar kvar för visuell kontroll. Detta är strukturell/signaturbaserad kontroll, inte ny semantisk granskning av alla ord.
- Skrivregelskontrollen passerar inom sin deklarerade omfattning: 12 040 poster och 104 194 textfält. Den mindre omfattningen jämfört med aktuell katalog ska inte döljas.
- Playwright-test för 390, 820 och 1440 px har lagts till men INTE körts. Chromium saknas och installationen misslyckades med trasig/tom nedladdning. Ingen visuell QA eller verklig mobil-/iPadkontroll påstås.
- Ingen Lovable-publicering eller kontroll av den publika sajtens deploy har gjorts.

## Fynd att lösa före bred lansering

1. **Verkligt innehållsfynd:** `wordclass.20261101.zh-Hans.adverb.003.0` har svaret `更` i ledtråden `比以前更多`. Gemensamt betydelsestöd `more` i `content/source/wordclass-support-2026-11-01.json` måste granskas i alla berörda sammanhang och ändras med korrekta granskningssignaturer. Inte rättat eller gömt genom att sänka testkravet här.
2. **Lärarkrav:** `Larare.tsx` sparar listor i `localStorage`. Ingen lärarinloggning/molnsynkning hittades i det granskade flödet. QR/länk innehåller en delad listversion. Tidigare önskemål om kontoinloggning är därför inte intygat färdigt.
3. **Visuell spelbarhet:** 13 långa svar, tangentbord, skalning, den nya läsvyn och delad elevlista ska provas på mobil, iPad och dator. Prova även uppläsningsröster på faktiska enheter.
4. **Testunderhåll:** `french.test.ts` förväntar exakt 47 grammatikövningar trots dagens 559; `sharedVocabulary.test.ts` kräver svenska motsvarigheter till lokala tyska barnvisor. Dessa antaganden matchar inte den nuvarande språkegna modellen. Uppdatera avgränsningar efter innehållsinventering, inte genom att ta bort språkegen pedagogik.
5. **Övriga signaler:** Bildfrågetestet kräver fler än 10 tecken i varje vag ledtråd; gemensamma ledtrådstestet kräver fler än 4. Det kan vara missvisande för korta CJK-texter och kräver språkvis kontroll. Två äldre födelsedagstester fallerar i den borttagna spelvägen; återaktivera inte födelsedagsläget för att få dem gröna.
6. **Prestanda:** Flera menytester tar tiotals sekunder över nio språk. Under standardmässig parallell belastning uppstod tidsgränsfel. Profilera verkligt första besök och menyöppning på en skoliPad; testtider är inte mätta användarlatenser. PWA-bygget precachar cirka 26 MB.
7. **Redaktionell kvalitet och avsändare:** Fortsätt pronomen/bindeord och den etablerade innehållskön. Extern modersmålsgranskning, pilot med lärare samt slutliga kontakt-/integritetsuppgifter är inte utförda i denna tekniska runda. Inga kontaktuppgifter eller policylöften har hittats på.

## Nästa återstart

Läs denna rapport och den gemensamma arbetsgången. Läs aktuell main före skrivning. Återimplementera inte informationsvyn eller de tre kategorifiltren. Prioritera svarsläckan och korrekt avgränsade innehållstester, därefter verklig enhets-/webbläsar-QA. Fortsätt språkegna pronomen och bindeord enligt tidigare kö; inga nya spelsätt aktiveras.

## Slutresultat för denna arbetsomgång

- `npm run build`, slutligt `npx tsc --noEmit -p tsconfig.app.json` och `npx vite build`: passerar.
- Bred körning `npx vitest run --maxWorkers=2 --testTimeout=20000`: 249 passerade, 9 fallerade av 258 tester (48 filer). Körningen omfattade informationsvyns 10 komponenttester; det separata testet med verklig spelomgång kördes därefter.
- Två av de nio felen var tidsgränser i barnvise-/populärkulturinventeringen. Separat omkörning med en arbetare och 60 sekunders testgräns: alla 6 tester i de två filerna passerar. Inga innehållskrav sänktes.
- Separat slutkontroll av informationsvyn: 11 av 11 passerar, inklusive verklig spelomgång. Lärarlistor/återgång: 17 av 17 passerar.
- Sju kvarvarande icke-tidsgränsfynd: två födelsedagstester, en bildledtrådslängd, ett franskt fast antal, en gemensam ledtrådslängd, en språkegen barnvisekoppling och en kinesisk svarsläcka. Full svit är alltså inte grön; rapporten är inte ett lanseringsgodkännande.
