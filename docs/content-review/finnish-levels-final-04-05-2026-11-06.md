# Finska nivåer – slutblock 04–05

Datum: 2026-11-06  
Bas på `main`: `3c7816bdad2d0367dbfaa8047bf16a9ec2d9849a`

## Resultat

- 246 tidigare saknade finska ordnivåer har bedömts individuellt.
- Block 04 omfattar 175 poster: 93 geografi, 55 kända byggnader och 27 populärkulturfrågor.
- Block 05 omfattar de sista 71 vanliga posterna: 67 ordfrågor och 4 barnviseluckor.
- De sex Babblarna-posterna har avsiktligt **ingen** Lätt/Medel/Svår-nivå. De följer den separata Babblarna-regeln och räknas inte som luckor.
- Alla 1 171 vanliga publicerade finska poster har nu ett exakt, svarsmatchande nivåbeslut: 517 Lätt, 447 Medel och 207 Svår.
- Samtliga 1 177 publicerade finska poster har giltiga kategorier, spelbart finskt tangentbord och två olika ledtrådar på vart och ett av de tio tillgängliga ledtrådsspråken.

Bedömningen gjordes per svar utifrån finsk elevfamiliaritet, ortografi, böjnings- eller frasbörda, igenkänningskrav och längd. Ingen automatisk längdgräns eller mekanisk översättning användes.

## Verifiering

- `node scripts/build-content.cjs`: 16 367 publicerade, 323 utkast/granskning.
- `node scripts/finnish-levels-04.cjs`: 175 beslut och 1 750 verkliga ledtrådsuppslag.
- `node scripts/finnish-final-completion-06.cjs`: 1 177 finska poster, 1 171 exakta nivåbeslut, 6 separata Babblarna-poster och 11 770 verkliga ledtrådsuppslag.
- Geografi-, kart-, byggnads- och populärkulturtest: 32 av 32 passerar.
- Slutlig finsk runtime-, tangentbords- och nivåsvit: 55 av 55 passerar.
- `npm run build`: passerar; 2 359 moduler och PWA genererad.

En bredare menytestkörning visar äldre avvikelser i `categoryMenu`, `categoryPickerInteraction` och `easyOnlyCategories`, främst kring det syntetiska filtret `person-names`, äldre test-fixturer och tidsgränser för andra språk. Nivåblocket ändrar inga menyer eller kategorier. De två tidigare dokumenterade svenska/engelska avvikelserna i `wordLevelEditorialReview` är också separata och kvarstår. Dessa brister rapporteras men räknas inte som ofärdig finsk språk- eller nivåsynk.

## Status och nästa steg

Finskan är färdig för den överenskomna språkordningen och har full verifierad täckning i den aktuella publicerade katalogen. Nästa språk är norska bokmål (`nb`). Den automatiska uppgiften ska fortsätta vara aktiv tills norska, danska, isländska och sist italienska är helt klara och verifierade.
