# Norska bokmål – block 1

Datum: 2026-11-06  
Bas: `87ebc3a06a69344a34db0393bd79a014d3ebdc87`

## Omfattning

Det första norska bokmålsblocket innehåller 120 individuellt granskade ord i tolv vardagskategorier: djur, mat, natur, färger, kroppen, handlingar, skola, familj, hemma, kläder, känslor och yrken. Varje kategori innehåller tio ord.

Varje norsk post är kopplad till ett uttryckligt svenskt källbegrepp. Inga kopplingar bygger på listposition eller mekanisk massöversättning. De norska svaren är unika inom blocket och varje post har två separat skrivna ledtrådar på bokmål.

## Nivåer

- Lätt: 107
- Medel: 12
- Svår: 1

Besluten ligger i `src/content/word-levels-norwegian-continuation.json` och kontrolleras mot exakt post-ID och exakt normaliserat svar. `difficulty` används bara som den äldre tvånivåkompatibiliteten; den nya trestegsnivån styrs av de uttryckliga besluten.

## Språk- och spelstöd

- Språkval: `Norsk bokmål` med norsk flagga.
- Locale: `nb-NO`.
- Tangentbord: A–Z samt Æ, Ø och Å i både alfabetiskt och norskt QWERTY-läge.
- Norska texter för huvudspel, nivåval, kategorimeny, ordklasser, silhuett, geografi, information och talsyntes.
- De 120 vanliga orden ingår i Alla ord och går att välja i sina tolv ordinarie kategorier.
- Bokmål är ett pågående språk. Äldre övningar erbjuds inte med norsk ledtråd förrän en norsk motsvarighet eller ledtråd faktiskt har publicerats.

## Verifiering

- Innehållsbygge: 16 487 publicerade poster och 323 utkast/granskningsposter.
- `node scripts/norwegian-bokmal-01.cjs`: 120 norska poster, 120 unika svar, 1 320 verkliga ledtrådsuppslag på elva språk och 1 200 explicita motsvarighetsuppslag.
- 18 riktade tester passerar: norskt runtime-/tangentbordstest, nivåpolicy, delad begreppssynk och tangentbordskontroll för samtliga publicerade svar.
- Produktionsbygget passerar med 2 360 transformerade moduler och genererad PWA.

Kända icke-blockerande byggvarningar är den befintliga stora bundle-storleken och gammal `caniuse-lite`-metadata. Ingen Lovable-publicering eller Lovable AI har använts.

## Status och nästa steg

Bokmål är startat men inte färdigt. Nästa stora block ska utöka ord- och temainnehållet mot de befintliga språken, fortsätta med individuella nivåbeslut och norska ledtrådspar samt därefter granska språkegna grammatikövningar. Danska påbörjas först när hela den överenskomna bokmålstäckningen är verifierad.
