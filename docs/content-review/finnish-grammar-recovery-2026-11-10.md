Historisk överlämning från föregående körning08:26UTC. Nuvarande säkra återhämtning redovisas separat som finnishGrammarExpansion01 i arbetsstatus och overview-historik.

# Finsk grammatik – isolerad återhämtning 10 november 2026

**Ingen GitHub-skrivning genomfördes.** Main ändrades under arbetet från `3bfc212e7a564c03510f7ea7760043e08330c322` till `ca70831c3e80e9fa25183a517d26162d5be98582`. Den konkurrerande ändringen gäller `src/components/DifficultySettings.tsx` (tydligare nivåmarkering). Skrivdelen avbröts enligt kollisionsskyddet. Detta dokument och innehållet är ett lokalt utkast, inte del av den gemensamma spelbanken.

## Återhämtning

Det ursprungliga utkastet finns kvar i `/workspace/scratch/e884c95e89d4/blomkampen` och har lämnats orört. Den isolerade kopian ligger i `/workspace/scratch/1d034de52893/blomkampen`. Den tidigare spärren `/tmp/blomkampen-content-run.lock` fanns inte; ingen okänd spärrägare förklarades avslutad och ingen spärr togs bort. Eget exklusivt OS-lås togs i `/workspace/scratch/.blomkampen-content.flock`, knutet till skrivande skalprocess. Låset släpps när skalet avslutas. Ingen processlista från annan miljö användes som bevis. Timschemat observerades aktivt och ändrades inte.

## Faktiskt innehållsarbete

De 48 bevarade utkastövningarna har lästs individuellt, granskats och integrerats i den isolerade kopians befintliga innehållsbygge. Tre meningar har förtydligats: pennor ligger på ett bord; väskans inre skiljs från utsidan; rörelse in i väskan preciseras. Sex lokalkasusövningar har explicit singularmetadata. Den återställda nivåbedömningen omfattar 32 Medel och 16 Svår, med separat motivering per post. Ett felaktigt Unicode-uttryck i utkastets svarsläckagekontroll har rättats.

| Träningsområde i utkastet | Nya övningar |
|---|---:|
| Presens, samtliga sex personer | 6 |
| Nekande verb, samtliga sex personer | 6 |
| Olla i imperfekt, samtliga sex personer | 6 |
| Nominativ plural | 6 |
| Genitiv singular | 6 |
| Adjektivets kasus- och numeruskongruens | 6 |
| Partitiv singular efter räkneord | 6 |
| Inre/yttre lokalkasus och rörelseriktning | 6 |

Detta är **48 nya övnings-ID:n men 47 nya svarsformer** jämfört med basbanken. LAPSET finns redan i en annan, meningsfull sångövning; pluralövningen tränar ett annat mål och är ingen utfyllnadsdubblett. De 96 granskade instruktionsparen (åtta områden gånger tolv språk) är stödtexter och räknas inte som 96 nya spelposter. De 576 verkliga ledtrådsuppslagen är 48 övningar gånger tolv språk; varje uppslag kontrollerar båda ledtrådsvalen och bevarad finsk övningsmening.

## Inventering och fortsatt mängdmål

GitHubs befintliga finska grammatik har 30 övningar: 24 substantiv-/kasusövningar och sex pronomenövningar. Det saknas särskilda verbböjningsövningar. Äldre språk har fler grammatikposter men omfattar också ordåterkallning: svenska 444 totalt, varav 200 ordåterkallning och 239 meningskompletteringar; engelska 547, varav 200 respektive 342, plus fem äldre övningar per språk. Totalsiffrorna är inte ett finskt kvantitetsmål.

Planen är 120 nya finska övningar inom befintlig övningsform, vilket skulle ge 150 grammatikövningar totalt. Efter det isolerade blockets 48 återstår 72: pronomenkasus 12, huvudverbets nekande form 12, andra verbtyper/dåtidsstammar 12, ordklasser/bindeord/adverb 12, possessivsuffix 6, postpositioner 6, frågepartiklar 6 och tydliga objektkontraster 6. Inga svenska genus-/artikelövningar ska mekaniskt överföras till finskan. De sex befintliga pronomenidentifieringarna behåller Lätt; nya böjningsövningar bedöms individuellt. Detta är en plan, inte en färdigmarkering eller ett fast blocktak.

## Verifiering och begränsningar

Basens innehålls- och produktionsbygge passerade. Utkastets innehållsbygge och produktionsbygge passerade. Sex riktade tester i `finnishGrammarExpansion.test.ts` och `newWordLevelPolicy.test.ts` passerade i en separat körning: runtime-ID:n, exakt nivå, alfabet/spelbara svar och oberoende ledtrådsspråk. Kontrollskriptet verifierar 576 verkliga uppslag, två olika ledtrådar, Unicode-svarsläckor och oförändrad tidigare bank/nivåtabell genom exakta baslinjesignaturer. Före/efter i den lokala banken: finska 1177→1225; finsk grammatik 30→78; hela banken 18697→18745. GitHub har inte fått dessa 48 poster.

En bredare regressionskörning rapporterade tio godkända testfall men ett menytest fick timeout efter 60000 ms och ett Vitest-RPC-fel inträffade. Den körningen är **inte godkänd** och upprepades inte. Verklig webbläsare, enhetsuppläsning, pekskärm och övriga tidigare uppskjutna kontroller är fortsatt öppna. Ingen full testsvit eller modersmålsgranskarcertifiering påstås. TypeScript-kontrollen `tsc --noEmit -p tsconfig.app.json` passerade separat med 6 GiB minnesbudget (exit 0).

## Nästa säkra körning

1. Läs färsk main och de obligatoriska arbetsdokumenten, kontrollera aktiva skribenter och ta eget exklusivt lås. Ingen överlagring av den konkurrerande UI-ändringen.
2. Återanvänd bara granskade innehållsfiler och den begränsade bygg-/nivåintegrationen, inte hela denna arbetskopia. Kontrollera de 48 ID:na, kategorilabels och baslinjesignaturerna mot den nya basen. Om innehållet ändrats, granska differensen; anpassa inte signaturer mekaniskt.
3. Vid en säker verifierad kontrollpunkt: för in avbrottsnotisen från `run-handoff.json` i bevarad overview-historik, för in det verkligt levererade blocket som separat rad och synka dess id med `languageContinuation.latestCheckpoint`. Avbrottsraden har noll nya GitHub-poster. Den framtida innehållsraden får bara räkna faktisk före/efter-differens i den då byggda banken.
4. Uppdatera arbetsstatus och arbetsgång med finska först, återhämtningsrutinen och GitHub-först-prioriteringen; därefter norska och bevarat danskt arbete. Använd färsk main-kontroll och förväntad SHA vid GitHub-sparning. Ingen force-push.
5. Fortsätt därefter de återstående 72 planerade finska grammatikövningarna och hela finska acceptansen innan norska kompletteringen påbörjas. Oförändrade miljökontroller hör till slutöversynen.

Cloudflare är uppskjutet till den separata kvällsautomatiken. Inga Cloudflare-prober gjordes och ingen publicering påstås.
