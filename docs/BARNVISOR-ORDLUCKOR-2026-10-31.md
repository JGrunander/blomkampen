# Barnvisor: enbart ordluckor i den synliga sångtexten

**Användarbeslut 2026-10-31:** Barnvisor skiljer sig från födelsedagssånger. I barnvisor visas **alla textrader från början**. Några enskilda ord saknas och ersätts med bokstavsluckor *inne i respektive rad*. Inget ord-för-ord-byggande av hela sången. Födelsedagssångernas separata spellogik ändras inte.

## Spelregler
- Musik → Barnvisor; flagga väljer sångspråk och en lista väljer en av de två sångerna på varje språk.
- Alla rader syns. Bara det aktuella eller ännu olösta målordet täcks av bokstavsplatser. När eleven gissar rätt bokstav fylls den i direkt i luckan. När hela ordet är löst står hela originalordet där.
- Om svarsordet upprepas i sången maskeras samtliga förekomster tills det ordet är löst, så att eleven inte kan läsa svaret från en annan rad.
- Samma principer som i vanliga ordspelet: egen **ordsvårighetsgrad** (Alla/Lätta/Svåra) och separat **ledtrådssvårighet** (Tydlig/Vag); sex felaktiga bokstavsgissningar innan försök på nytt; Visa en bokstav enbart när minst två fält kvarstår; språkets befintliga tangentbord används.
- Lätta/svåra ord klassificeras utifrån respektive språks ordform. Om den valda svårighetsgraden inte har några luckor i en sång visas en upplysning i stället för att byta till orelaterade ord.
- Ledtrådarna är skrivna på respektive sångspråk. **Separat val av annat ledtrådsspråk och modersmålskontrollerade översättningar är ännu inte infört i barnviseläget**. Detta återstår för full likvärdighet med huvudordspelsläget.
- Ingen poäng-/elevspårning eller publicering införs.

## Första datasamlingen
18 korta sångversioner på nio språk (två olika per språk), 36 individuella ordluckor. Varje lucka har egen direkt och vag ledtråd och en lätt/svår-klassning. Svenska/engelska/tyska/franska/spanska använder korta traditionella/historiska exempel; serbiska/kinesiska/japanska/koreanska har nyskrivna, språkegna övningsvisor. Nyskrivna exempel får inte marknadsföras som etablerade traditionella visor. Kontrollera samtliga äldre texters rättigheter, exakt lokal textvariant och pedagogiskt språk mot relevanta referenser före bred distribution.

Koden: `src/content/nursery/songs.json`, `engine.ts`, `locale.ts`, `src/pages/NurseryRhymes.tsx`. Menyn ligger under Musik och routen är `/barnvisor`.

## Kvalitetssäkring
- Datakontroll av alla 36 luckors ord, originalrad, språk, svårighetsgrad och båda ledtrådsnivåerna. Två läckande ledtrådar rättades.
- `src/test/nurseryRhymes.test.tsx` innehåller tester för alla nio språk, tangentbord, upprepade mål i en sång, ordluckor inom hela rader, partiellt ifyllda bokstäver, svårighets- och ledtrådsval, sex felsvar, omstart och språkbyte.
- GitHub Actions-konfiguration finns, men ingen fullständig Vite-/Vitest-/Playwright-körning eller visuell QA är verifierad i denna chatt. Kodstatus är sparad i GitHub main, **inte publicerad via Lovable**.
- Memory och orelaterade nya spelsätt förblir pausade.
