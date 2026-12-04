# Aktuell osparad överlämning – semantik91

GitHub-skrivningen förblir avbruten efter konkurrerande main. Senast observerad main111f14a898e5c679452e2d66e1dccae80e37e03f innehåller både e460578:s mobiljustering och därefter tangentbordets ljusa glöd. Ingendera ingår i det lokala bygget;ingen ny remote-bas har övertagits och inget nytt skrivförsök har gjorts. Det är fortfarande ingen GitHub-leverans. Senast sparade språkcheckpoint är331d10a.

Efter den första isolerade kontrollpunkten har6 nya ordövningar integrerats enbart lokalt:PEN,SØSKENDEBARN,SKRIVEREDSKAB,verb-KLIPPE,GLIMMER ochJULESKINKE.3 Medel/3 Svår,5 nya primära stavningar,0 nya grammatikövningar i detta delblock. KLIPPE har en ny verbbetydelse;äldre substantiv för brant sten bevaras. Kandidaten KNÆKKE avvisades som redan befintlig med samma betydelse. Dess utkast ligger i rejectedDrafts och räknas inte som ny post eller färdiggranskat publicerat par. Använd den granskade JSON-källan;det historiska författningsskriptet med7 kandidater får inte köras över den.

72 individuellt författade direkt/vag-par:6 inhemska och66 främmande stödpar.18 gamla svenska7/engelska6/serbiska5 kontextpar återlästa med separata beslut i danish-semantic-context-review-draft.json. Ingen runtime-länk har skapats. SØSKENDEBARN preciserar kusinbetydelsen2,inte alternativ betydelse nevö/niece. SKRIVEREDSKAB är en överordnad klass,inte tyst synonym till varje PENNA/ОЛОВКА. Sax-KLIPPE och kniv-SKÆRE separeras. GLIMMER avser dekorativa partiklar;DDO tillåter både genus,så valfria entydiga genus- och räknefält utelämnas med motivering. JULESKINKE preciserar finskt/svenskt bord och påstår inte ett danskt standardjulbord. Källor finns radvis/i källans sources;egen formulering,ingen extern modersmålsattest.

Faktisk jämförelse mot basbanken ger31 nya lokala runtime-ID:n:25 grammatikövningar+6 ordövningar och27 nya unika primära stavningar.13 äldre rader ändras enbart i genusfält;alla andra språk är identiska. Totalt1517 danska poster,1511 ordinarie och6 separata Babblarna. Kanoniska nivåer417 Lätt/616 Medel/478 Svår;standardurval Alla ord/Lätt400 poster400 unika svar.140 grammatikövningar. Detta är lokala banktal,inte GitHub-sparade eller Cloudflare-publicerade tal.

Isolerat från bas331d10a:innehålls-/produktionsbygge,TypeScript6GB,23 riktade tester i9 filer,25 historiska bevarandekontroller,nytt6-postersblock och18 kontextprotokoll passerar.18204 faktiska ledtrådsuppslag för1517 danska poster,varav72 för6 nya ordövningar. Extra äldre ordtester:22 godkända/1 underkänt i10 filer;danishVocabularySupport.test.ts har en äldre sandwichförväntan som även avviker i exakt basprojektion före alla lokala tillägg. Totalt45 godkända och1 underkänt test i19 filer,inte en godkänd fullsvit. Bred parallell teststart fick exit137;berörda tester kördes med en arbetare. Offlinebank17569797/20971520 byte,cachad utan DevPanel. Ingen GitHub-sparning eller aktuell-main/UI-verifiering.

Öppet test är konkret belagt i run16-retry-inherited-support-test-failure.json:legacy.sr.0590 får den senare danska frågan om fyllning mellan två eller flera brödskivor,medan gamla70/71-fixturen väntar en äldre formulering. Samma avvikelse kvarstår efter borttagning av samtliga lokala block och restaurering av bas331d10a. Ändra inte facit mekaniskt till runtime;granska vilket historiskt kontrakt testet ska kontrollera vid slutöversynen. Testet är underkänt,inte ommärkt godkänt. Nytt block och bevarande är oberoende verifierade.

Nästa säkra körning:följ återupptagningspunkterna nedan,läs färsk main och status,bevara båda UI-ändringarna,jämför alla tre utkastblock och revidera rapporthistoriken före sparning. Ny verklig checkpoint ska räkna faktiskt sparade nya poster;utkastets0-rader är inga levererade ord. Bär in denna avbrutna körnings historiska notis vid en säker checkpoint. Danskan och senare språk är inte klara. Röst-/enhets-/Chromium-/meny-/fullsvitkontroller fortsätter vara öppna;Cloudflare separat och inte provat. Egen delad flock är redan dokumenterat släppt;ingen främmande spärr borttagen.

---

## Första isolerade kontrollpunkten (historik före sexpostersblocket)

# Körning16 – bevarat utkast efter konkurrerande main

Ingen GitHub-kontrollpunkt skapades i denna körning. Föregående språkcheckpoint är331d10a3bf4b20a8785e6ed52cfd49ba80423f93. Vid kontroll före uppladdning hade main ändrats till e460578b0fc66d5aec9665855b1fcaf44aae238b (mobil-CSS,2026-11-10T20:31:11Z). Inga blobbar,träd,commits eller referenser skrevs. Ingen automatisk sammanslagning eller nytt skrivförsök gjordes.

Det isolerade utkastet bygger på331d10a,med osparat genus90 och grammatik04. Den konkurrerande mobiländringen ingår inte i detta bygge och är inte verifierad här. Det delade arbetsläget är bevarat,inte städat eller återställt.

Genus90:17 enskilda sammanhang granskade,13 valfria genusfält kompletterade,4 avsiktliga undantag.0 nya poster och inga ändringar av svar,nivåer,nummer eller ledtrådar. Genuskällor och varje före/efter-post finns i content/source/danish-90.json.

Grammatik04:25 nya lokala verbformsövningar,10 nutid och15 datid,17 Medel och8 Svår.22 nya unika svarsformer;LØB,SANG ochTOG återanvänder stavningar från andra ordklasser med nya grammatiska uppgifter. Varje sats,form och nivå har egen bedömning.12 befintliga granskade instruktionspar återanvänds,inte300 nyförfattade översättningspar.300 faktiska uppslag kontrollerade. Inget nytt spelläge.

59 äldre direkt/vag-källpar på svenska20,engelska19 ochserbiska20 har jämförts funktionellt med konkreta danska uppgifter. De är varken59 nya ord eller59 exakta översättningskopplingar. Dansk finite nutid,egen datid och oregelbundna former används;engelsk -ing och serbisk genus/aspektmorfologi har inte mekaniskt överförts. Befintlig dansk sånglucka SOVER återanvänds som nutidsbelägg;serbisk förfluten sömn jämförs med SOV. Inga nya automatiska språk-länkar skapade.

Lokalt isolerat:innehålls-/produktionsbygge,21 riktade tester i8 filer (20/21 först;felaktigt rapporttest rättat och dess2 tester omkörda godkänt),24 historiska bevarandekontroller,18132 verkliga ledtrådsuppslag för1511 danska poster,varav300 för25 nya grammatikövningar,tangentbords-/nivåkontroller och offlinebank passerar. TypeScript först minnesfel vid standardgräns,cirka2 GB;omkörning med6 GB passerar. Gäller bas331d10a+osparat genus90+grammatik04,inte färsk main e460578. Ingen GitHub-leverans.

Den isolerade banken har1511 danska poster,varav1505 ordinarie och6 separat valda Babblarna;417 Lätt,613 Medel och475 Svår i de ordinarie posterna. Standardurvalet Alla ord/Lätt behåller400 poster med400 unika svar.140 grammatikuppgifter jämfört med115 i GitHub-basen. Dessa1511/25 får inte beskrivas som GitHub-publicerat innehåll. /oversikt-filerna är endast lokala,med0 GitHub-levererade nya poster och tydlig utkaststatus;de ska omarbetas till en sann sparad kontrollpunkt vid nästa säkra körning.

## Återupptagning

1. Läs färsk main,AGENTS,arbetsgång ochcurrent-workstream. Om en annan skribent är aktiv eller okänd:skriv inte. Skaffa atomiskt eget livstidsbundet lås på verifierad gemensam värd.
2. Bevara färsk main inklusive e460578:s mobil-CSS och eventuella senare ändringar. Jämför utkastet individuellt mot nya källor och nivåbeslut;kopiera inte hela gamla arbetskopian över main. Konkurrens i en ny körning stoppar dess skrivdel igen.
3. Återgranska genus90 ochgrammatik04 mot färsk main,kör nödvändiga innehålls-,nivå-,tangentbords-,ledtråds-,kod- och produktionskontroller. Använd NODE_OPTIONS=--max-old-space-size=6144 för TypeScript.
4. Skapa faktisk /oversikt-rad och current-workstream med korrekt före/efter-bank,sparade nya runtime-ID:n och0 överdrivna stödspråksantal. För in denna avbrutna körnings historiska notis först vid en säker GitHub-kontrollpunkt. Spara endast med oförändrad förväntad main-SHA.
5. Fortsätt resterande dansk betydelse-/tematäckning;400 Lätt och ett tempusblock slutför inte hela danskan. Isländska och senare språk väntar. FI120 ochNB98 innehållsutökningar är tidigare sparade;öppna verkliga röst-/enhets-/Chromium- och fullprodukttester ligger kvar till slutöversynen. Cloudflare är separat kvällsuppgift;inga prober gjordes.

Eget OS-flock släppt2026-11-10T20:38:13Z genom ägarskalets normala exit,sedan oberoende icke-blockerande låsprov exit0. Låsfilen behållen. Host dd457beb208d,låssökväg /workspace/scratch/.blomkampen-content.flock. Ingen främmande spärr borttagen. Originalutkastet e884c95e89d4 är bevarat.

Timschemat är verifierat aktivt och oförändrat via Automation_9fac65b768fc8191b80ee11714eaf55e. Det senaste automatiska resultatet tillhör föregående körning och är inte bevis för denna leverans. Ingen slutmarkering eller avstängning.
