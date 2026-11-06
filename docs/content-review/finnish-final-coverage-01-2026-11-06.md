# Finska – bred täckningskontroll 01, 2026-11-06

Bas: `9ebc83ca54bc4df7a5ae7a95955b8a9e40f8a709`.

## Granskat block

- 24 publicerade frågor utanför provkategorierna fick två självständiga finska ledtrådar. Blocket omfattar en engelsk tempusfråga och 23 språkegna barnviseluckor på svenska, engelska, tyska, franska, spanska, serbiska, förenklad kinesiska och koreanska.
- 34 saknade ledtrådsuppslag för Melodifestivalen, Wild Kids/Survivor och The Voice fylldes på de språk som saknades.
- Den finska direkta ledtråden för `LUKU` skrevs om så att svaret inte längre står i frågan.
- Tre äldre Lätt/Svår-konflikter rättades för `СТО`, `백` och `DEUXIÈME`. Deras individuellt granskade Lätt/Medel/Svår-nivå är fortsatt Medel.
- Barnvisetestet omfattar nu även finska och följer beslutet att barnviseluckor ska kunna ingå i Alla ord.

## Verifiering

- Innehållsbygge: 16 367 publicerade poster, 323 utkast/granskningsposter.
- 15 268 verkliga finska ledtrådsuppslag utanför provkategorierna: inga saknade eller identiska ledtrådspar.
- Ordfrågeaudit: 99 879 ledtrådsuppslag, 0 saknade, 0 svarsläckor och 0 olösta nivåkonflikter.
- Den tidigare kinesiska svarsläckan är fortsatt stängd och finsk motsvarighet för förälders bror fungerar på samtliga tio ledtrådsspråk.
- 70 riktade tester för finskt spel, tangentbord, barnvisor, populärkultur, ledtrådar, svarsalternativ och nivåregler passerade.
- Produktionsbygget passerade. Den enda byggvarningen gäller redan kända stora Vite-paket.

## Kända öppna punkter

- `src/test/wordLevelEditorialReview.test.ts` har två redan befintliga fel eftersom den äldre svenska/engelska granskningsrapporten och den aktuella nivåtabellen inte längre överensstämmer. De två felen reproducerades efter att 70 relevanta tester passerat. Rapporten ändras inte mekaniskt i ett finskt block.
- 40 långa svar är fortfarande flaggade för separat spelbarhetskontroll.
- Finskan är inte slutmarkerad. Nästa steg är en full kontroll av språkegna finska övningar, kategorier, tangentbord och alla återstående breda tester innan norska bokmål påbörjas.
- Granskningen är redaktionell AI-granskning och inte extern språkcertifiering av modersmålstalare.
