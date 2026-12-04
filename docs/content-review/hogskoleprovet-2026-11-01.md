# Högskoleprovet – svenska vuxenord

299 källkopplade ord och uttryck, 598 nyskrivna vuxenledtrådar, 36 lättare och 263 svårare ord. Båda ordnivåerna har direkt och indirekt ledtråd. Endast svenska ord och svenska ledtrådar. Separat kategori `hogskoleprovet-sv`, uttryckligen undantagen från Alla ord och ordklassval.

## Senaste block

20 nya ord från våren 2014, provpass 3 och 5: https://tvakommanollan.se/hogskoleprovet-ord/2014vt. Egna ledtrådar, inga dubbletter. Katalogrevision 100. Befintligt kontrollskript uppdaterat till 299 och passerar samtliga riktade kontroller. Ingen full appbyggnad eller Lovable-publicering.

## Täckning

- Våren 2014: 20/20.

- Hösten 2008: 40/40 ORD-uppgifter.
- Våren 2009: 39/40; ”moment 22” avvaktar eftersom det svenska bokstavstangentbordet saknar siffror.
- Hösten 2009: 40/40.
- Våren 2010: 40/40.
- Hösten 2010: 40/40.
- Hösten 2013: 20/20.
- Våren 2013: 20/20.
- Hösten 2012: 20/20.
- Våren 2012: 20/20.

Provord/avsedd betydelse kontrollerade mot https://ordlex.se/hogskoleprovet/2008-b/, https://ordlex.se/hogskoleprovet/2009-a/, https://ordlex.se/hogskoleprovet/2009-b/, https://ordlex.se/hogskoleprovet/2010-a/, https://ordlex.se/hogskoleprovet/2010-b/ och https://tvakommanollan.se/hogskoleprovet-ord/2013ht. Varje post har exakt prov- och frågehänvisning i source. Definitioner och kontextledtrådar är egna, inte kopierade svarsalternativ. Granskningen är AI-redaktionell, inte ett externt språkintyg eller fullständig kontroll mot original-PDF för varje prov.

Tidigare chattuppgift om 540 ord 2014–2026 kunde inte återfinnas i main, dess filstruktur eller de listade grenarna vid bas 575de25c00d8c73e1c943e24f78c9d0a8ab980a0. De räknas därför inte som sparade. Återstående arbete: återfinna/verifiera det blocket och täcka övriga provår. Detta är inte en komplett historik över alla högskoleprov.

## Implementation och verifiering

Katalog revision 98, ny shard entries-13.json; tidigare katalogposter bevarade. Totalt 12 753 källposter (12 430 publiceringsmarkerade och 323 utkast). Ordens grundformer/böjda provformer behålls. Högskoleprovsposter tillförs inte andra temakategorier eller språk.

`node --experimental-strip-types scripts/check-hogskoleprovet.mjs` passerar: paketvalidering, 279 unika ID:n/svar, svenska tecken, 558 olika ledtrådar med stor begynnelsebokstav/sluttecken, svarsläckor, verkliga filterfunktioner, verklig runtime-adapter och kategorimeny för nio språk. Menytestet använder det nya innehållsblocket som isolerad fixture. Vanliga ord förblir valbara i Alla ord.

Publicerade genererade filer byggs från katalogen av befintliga npm build/dev/pretest-kommandon. Den stora äldre published.json-snapshoten är inte manuellt redigerad. Full innehållsbyggnad, Vite, hela Vitest och visuell webbläsarkontroll är inte körda i denna miljö. Ingen Lovable-publicering.


Fortsättning på användarens begäran efter stoppet: senaste main 8d06a7118db4542b114d5b4f8e0f1c82011580d2 bevaras, inklusive mobiländringarna. Ytterligare 60 poster har källor https://tvakommanollan.se/hogskoleprovet-ord/2013vt, https://tvakommanollan.se/hogskoleprovet-ord/2012ht och https://tvakommanollan.se/hogskoleprovet-ord/2012vt. Nio-språkskravet har ett explicit undantag endast för svensk högskoleprovskategori. ExerciseKey skiljer vuxna provövningar från allmänna barnord med samma stavning.
