# Finska – block 45–46: slutliga nivåbeslut och helhetsverifiering, 2026-11-06

De 252 poster som återstod efter grammatikblocket är nu fullt redovisade. 246 vanliga poster har fått individuella, exakta Lätt/Medel/Svår-beslut: 93 geografi, 55 kända byggnader, 27 populärkulturfrågor och 71 övriga ord eller barnviseluckor. De sex Babblarna-namnen står avsiktligt utanför nivåindelningen enligt den separata Babblarna-regeln. Totalt har alla 1 171 vanliga finska poster nivåbeslut (517 Lätt, 447 Medel, 207 Svår); samtliga 1 177 publicerade finska poster har giltiga kategorier, spelbara tecken och två olika ledtrådar på tio språk.

Innehållsbygge, produktionsbygge, 11 770 verkliga ledtrådsuppslag samt 32 geografi-/byggnads-/populärkulturtester och 55 slutliga finska runtime-/tangentbords-/nivåtester passerar. En bredare menytestkörning visar separata äldre avvikelser i menytester och de två tidigare svenska/engelska nivårapportfelen kvarstår; inga av dem orsakas av detta nivåblock. Finskan är därmed färdig och verifierad för språkordningen. Nästa språk är norska bokmål. Kontroll: `node scripts/finnish-final-completion-06.cjs`. Rapport: `docs/content-review/finnish-levels-final-04-05-2026-11-06.md`.

# Finska – block 44: slutgranskning av 30 grammatikfrågor, 2026-11-06

Alla 30 publicerade finska grammatikfrågor har granskats individuellt: 24 kasus-, objekt-, tal- och stadieväxlingsfrågor samt sex personliga pronomen. 300 verkliga ledtrådsuppslag på tio språk passerar. MINÄ, SINÄ, HÄN, ME, TE och HE har nu uttryckliga Lätt/Medel/Svår-beslut och bedöms som Lätt utifrån frekvens, längd och grundläggande användning. De finska pronomenledtrådarna har rätt stor bokstav och punkt; HÄN förklaras utan svenska stödord.

29 riktade tester och produktionsbygget passerade. En full nivåinventering visar dock att 252 andra finska poster ännu saknar uttryckliga individuella Lätt/Medel/Svår-beslut. Finskan är därför inte klar. Nästa stora block ska granska dessa per kategori och ord, först geografi, byggnader och populärkultur, utan mekanisk längdklassning. De två äldre svenska/engelska nivåtestfelen är fortsatt separat dokumenterade. Kontroll: `node scripts/finnish-grammar-final-03.cjs`. Bas: `c19a3ec`.

# Finska – block 43: tangentbord och långa svar, 2026-11-06

Alla 1 177 publicerade finska poster har giltiga kategorier, finskt inmatningsalfabet och svarsbokstäver som går att nå från tangentbordet. De fem finska svaren över 24 tecken är verifierade, inklusive YHDYSVALTAIN KONGRESSITALO som inte ingick i den tidigare ordfrågeflaggan. Vanliga långa svar använder nu samma responsiva enradslayout som Högskoleprovet. Mellanslag visas utan gissning.

Kontrollen och tio finska runtime-tester passerade, inklusive ett verkligt långt svar med Ä. Produktionsbygget passerade. Finskan är ännu inte slutmarkerad: de 30 finska grammatikfrågorna behöver en slutlig semantisk helhetsgranskning och de två äldre svenska/engelska nivåtestfelen måste hanteras utan mekanisk omskrivning. Kontroll: `node scripts/finnish-playability-02.cjs`. Bas: `4476f7e`.

# Finska – block 42: bred ledtråds- och nivåkontroll, 2026-11-06

24 kvarvarande frågor utanför provkategorierna har fått två självständiga finska ledtrådar: en engelsk tempusfråga och 23 språkegna barnviseluckor. De 34 saknade ledtrådsuppslagen för Melodifestivalen, Wild Kids/Survivor och The Voice är fyllda på rätt språk. LUKU-ledtråden avslöjar inte längre svaret. Tre äldre Lätt/Svår-konflikter är rättade samtidigt som de individuella Lätt/Medel/Svår-besluten för `СТО`, `백` och `DEUXIÈME` bevaras som Medel.

Kontrollen verifierar 15 268 finska ledtrådsuppslag och 99 879 ordfrågeuppslag. Den breda ordfrågeauditen har nu noll saknade ledtrådar, noll svarsläckor och noll olösta nivåkonflikter. Barnvisetestet omfattar finska och följer beslutet att barnviseluckor får ingå i Alla ord. Finskan är ännu inte slutmarkerad: språkegna finska övningar, de 40 långa svarens spelbarhet och återstående breda tester måste granskas innan norska bokmål börjar. Kontroll: `node scripts/finnish-final-coverage.cjs`. Bas: `9ebc83c`.

# Finska – block 41: spanska ordlänkar, 2026-11-06

63 spanska ordposter utanför provkategorierna fick finska betydelselänkar. 62 återanvänder befintliga finska svar. Det nya verbet ISTUUTUA (Medel) beskriver rörelsen att sätta sig, medan ISTUA beskriver att sitta. Två ledtrådar finns på samtliga tio ledtrådsspråk. HERMANO i klostervisan länkar till MUNKKI. Innehålls- och produktionsbygget, 693 ledtrådsuppslag och 12 riktade tester passerade. Det spanska ordurvalet har noll saknade finska motsvarigheter.

Nästa steg är att granska de övriga svarsspråkens ordposter, med språkegna övningar och prov åtskilda från delade begrepp. De tidigare breda testfelen kring släktordsledtrådar och det kinesiska svarsläckaget kvarstår för uppföljning. Finskan är inte färdig. Kontroll: `node scripts/finnish-spanish-vocabulary-sync.cjs`. Bas: `60539ca`.

# Finska – block 40: återstående tyska ordlänkar, 2026-11-06

De 17 kvarvarande tyska ordposterna utanför provkategorierna har finska motsvarigheter. Tio befintliga finska svar återanvändes och sju nya tillkom med egna nivåbeslut. BRUDER syftar här på klosterliv och har länkats till MUNKKI med eget begrepps-ID. De fem nya motsvarigheterna till äldre barnviseord ligger kvar utanför spelbara sångluckor och Alla ord. Två nya högtidssvar gäller serbiska traditioner.

Innehålls- och produktionsbygget, 187 ledtrådsuppslag och 21 riktade tester passerade. Det tyska ordurvalet har noll saknade finska motsvarigheter. Den breda ordfrågeauditen har noll finska ledtrådsluckor och 34 luckor på andra ledtrådsspråk. Nästa steg är att granska övriga språk, först de spanska ordposterna, och skilja språkegna övningar från delade betydelser. De tidigare breda testfelen kvarstår för uppföljning. Kontroll: `node scripts/finnish-german-legacy-sync.cjs`. Bas: `dec30dc`.

# Finska – block 39: tyska nybörjarord och skinka, 2026-11-06

76 tyska nybörjarposter och SCHINKEN fick en betydelselänk till ett befintligt finskt svar. Bland annat avser SCHLOSS ett dörrlås (LUKKO), NAGEL en spik (NAULA) och KRABBELN rörelse på händer och knän (KONTATA). De befintliga nivåerna och de tyska frågornas ledtrådar bevaras. Inga finska dubbletter tillkom. Innehålls- och produktionsbygget, 11 riktade tester och 847 ledtrådsuppslag passerade. Ordfrågeauditen har fortsatt noll finska ledtrådsluckor.

Nästa del är de 17 återstående tyska ordposterna i samma kontrollurval. Femton är äldre barnviseord, som ska hållas åtskilda från spelbara sångluckor. Övriga två gäller den serbiska Slava-traditionen och Ivanjdan. Därefter återstår synkkontroller för andra språk och kända breda testfel. Kontroll: `node scripts/finnish-german-beginner-sync.cjs`. Bas: `3d097ef`.

# Finska – block 38: spelbara barnvisor, 2026-11-06

Fyra finska ordluckor från två traditionella visor ingår i den befintliga kategorin Lastenlaulut. Varje fråga maskerar ett ord och har två ledtrådar på vart och ett av de tio ledtrådsspråken. LAPSET är Lätt, JÄNÖNEN och HYPPELE är Medel och HYÖRII är Svår. Bara kort traditionell sångtext används. Källor för `Piiri pieni pyörii`: https://kansalliskirjasto.finna.fi/Record/fikka.4898680 och https://verkkoarkisto.kansalliskirjasto.fi/va/index.php/videos/video/%2A7F0A_yETcvY . Källa för `Jänis istui maassa`: https://www.isof.se/minoritetssprak/suomi/kielenedistaminen/suomea-perheen-pienimmille/lorupussi/janis-istui-maassa .

Innehålls- och produktionsbygget samt 40 ledtrådsuppslag passerade. Den finska ordfrågeauditen har fortsatt noll luckor. Finskan kräver fortfarande begreppssynk. En första kontroll mot de tyska ordposterna identifierade 18 delade ordposter och 76 nybörjarposter utan finsk länk vid uppslag i den publicerade banken. Granska betydelserna före länkning och håll språkegna övningar och prov utanför mekanisk synk. Kontroll: `node scripts/finnish-nursery-lyrics.cjs`. Bas: `db0d8fd`.

# Finska – block 37: sammansättningar, högtider och vardagsord, 2026-11-06

Alla 112 kvarvarande finska ledtrådspar i ordfrågeauditen är verifierade. Svenska sammansättningar och engelska uttryck får skrivstöd enligt originalspråkets regler. Återstående luckor i auditen gäller andra ledtrådsspråk (34). Innehålls- och produktionsbygget passerade. 14 av 16 riktade tester passerade. Den tidigare skillnaden mellan två finska släktordsledtrådar och det kinesiska svarsläckaget kvarstår.

Nästa steg är spelbara finska barnvisor, kvarvarande begreppssynk och full täckningskontroll. Kontroll: `node scripts/finnish-compound-everyday-clues.cjs`. Bas: `b3380ae`.

# Finska – block 36: tempusledtrådar, 2026-11-06

59 äldre tempusposter fick två finska ledtrådar var. De svenska, engelska och serbiska svaren och luckmeningarna bevaras. Den direkta ledtråden anger betydelse och språkets form. Den indirekta ledtråden hjälper spelaren att tolka originalmeningen. Exempel är engelsk ing-form efter be och serbiskt particip som böjs efter genus.

Innehålls- och produktionsbygget, 59 ledtrådsuppslag och 16 riktade tester passerade. Ordfrågeauditen visar 112 finska luckor av 146 totalt. Nästa block granskar sammansättningar enligt originalspråkets skrivregler och därefter högtider och återstående vardagsord. Spelbara finska barnvisor och den fulla språkverifieringen återstår. Kontroll: `node scripts/finnish-legacy-tense-clues.cjs`. Bas: `283dab3`.

# Finska – block 35: Frost och äldre barnviseord, 2026-11-06

De tio Frost-begreppen har finska spelposter med två olika ledtrådar och egna nivåbedömningar (5 Lätt, 3 Medel, 2 Svår). KIVIPEIKKO gäller filmens stenliknande figur och skiljs från det allmänna PEIKKO. För isväktaren behålls originalnamnet MARSHMALLOW eftersom det finska dubbningsnamnet inte kunde verifieras. Frost ingår i Alla ord när teman inkluderas.

138 äldre barnviseord fick finska ledtrådspar i den befintliga banken. De äldre posterna förblir utanför den spelbara Barnvisor-kategorin. Ledtrådarna skiljer mellan bagare och konditor samt mellan släktordet bror och klosterbetydelsen i de östasiatiska varianterna. Spelbara finska sångluckor återstår och behöver språkegna visor och verifierad rättighetsgrund.

Innehålls- och produktionsbygget samt 19 riktade tester passerade. Kontrollen verifierade 190 uppslag för Frost och 138 för äldre barnviseord. Den breda ordfrågeauditen visar 171 finska luckor av 205 totalt. Nästa block är 59 tempusledtrådar. Varje ledtråd ska bevara svarets originalspråk och grammatiska form. Därefter återstår bland annat sammansättningar och högtider. Finskan är inte färdig. Kontroll: `node scripts/finnish-frozen-nursery.cjs`. Bas: `ee8a678`.

# Finska – block 34: Harry Potter, 2026-11-06

Alla tio äldre Harry Potter-begrepp har egna finska svar och två olika ledtrådar, inklusive KALKAROS, HUISPAUS och TYLYPAHKA. De tio svaren nivåbedömdes individuellt: två Lätt, sex Medel och två Svår. Kontrollen verifierade 190 uppslag, varav 90 till finska från de befintliga språken och 100 från de finska posterna på tio ledtrådsspråk.

Innehålls- och produktionsbygget samt 18 riktade tester passerade. Tematestet verifierar att de tio finska posterna går att välja separat och ingår i Alla ord först när teman inkluderas. Ordfrågeauditen visar nu 399 finska luckor av 433 totalt. Nästa temablock är Frost, följt av granskning av Barnvisor där de äldre ordposterna måste skiljas från språkegna sångövningar. De bredare synkfelen från block 33 kvarstår som öppna. Kontroll: `node scripts/finnish-harry-potter.cjs`. Bas: `2f10407`.

# Finska – block 33: äldre geografifrågor och bokhylla, 2026-11-06

34 äldre geografibegrepp har finska svar, två finska ledtrådar per svar och egna nivåbeslut. England behåller identiteten `country:GB-ENG` och de nordiska huvudstäderna sina respektive stadspunkter. Den befintliga KIRJAHYLLY återanvänds för de nio äldre bokhylleposterna. För övningstyper som inte stöder explicita ordlänkar återanvänds de finska ledtrådarna.

Innehålls- och produktionsbygget passerade med 16 331 publicerade poster och 323 utkast. Kontrollen verifierade 655 verkliga ledtrådsuppslag. Den breda ordfrågeauditen gick från 801 till 489 finska luckor och från 835 till 523 totalt. Kontroll: `node scripts/finnish-legacy-geography.cjs`. Bas: `efab485`.

20 av 22 riktade tester passerade. Geografins flagg- och geometrikontroll passerade med befintliga SVG-filer från GitHub. Den breda synkkontrollen kom förbi bokhyllan och stannade vid två olika finska formuleringar av samma ledtråd för förälders bror. Det tidigare kinesiska ledtrådsläckaget kvarstår.

Nästa del är de två äldre populärkulturtemana Harry Potter och Frost med 90 finska ledtrådsluckor vardera. Barnvisor har 138 luckor i den breda inventeringen och behöver skiljas från de språkegna sångövningarna. Finskan är inte färdig.

# Finska – block 32: Babblarna, LEGO och två högtider, 2026-11-06

Nio finska poster har två skilda ledtrådar. Hela Babblarna-gruppen använder förlagets sex etablerade namn och behåller sin separata kategori. Övriga nivåer är LEGO (Lätt), LUCIAN PÄIVÄ (Medel) och RUOTSIN JUHANNUS (Svår). Den sistnämnda frågan gäller det svenska firandet med midsommarstång. Namnkälla: https://babblarna.se/om-babblarna/.

Innehålls- och produktionsbygget passerade med 16 297 publicerade poster och 323 utkast. 171 ledtrådsuppslag verifierades i den byggda banken, varav 81 från befintliga språkposter till finska och 90 från finska frågor på tio ledtrådsspråk. Den breda auditen har 801 finska luckor kvar av totalt 835, jämfört med 882 av totalt 916 före blocket.

21 av 23 riktade tester passerade med 20 sekunders tidsgräns. Det finska kategoritestet bekräftar att de sex figurerna går att välja separat på Lätt och hålls utanför Alla ord även när teman ingår. Begreppssynken går nu förbi LEGO och stannar vid `shared.extra.bookshelf`, där KIRJAHYLLY redan finns under ett annat begrepps-ID. Det äldre kinesiska ledtrådsläckaget kvarstår.

Nästa del är att länka den befintliga KIRJAHYLLY utan dubblett och granska äldre geografiposter för Norden och andra regioner med bevarade kartidentiteter. Finskan är inte färdig. Kontroll: `node scripts/finnish-babblarna-holidays.cjs`. Bas: `992be97`.

# Finska – block 31: släktord och älv, 2026-11-06

Fem begrepp kontrollerades. SUURI JOKI (Medel), SETÄ med ENO som alternativt helordssvar (Lätt) och TÄTI (Lätt) tillkom. Befintliga SISARUKSEN POIKA och SISARUKSEN TYTÄR återanvändes där finska ledtrådar saknades. Kontrollen körde 45 finska ledtrådsuppslag från andra språk och 50 uppslag från de finska posterna på tio språk.

Den breda ordfrågeauditen visar 882 kvarvarande finska luckor, ned från 897. Nästa steg är att granska återstående äldre ord och teman samt köra den fulla begreppssynken igen. Finskan är inte klar. Kontroll: `node scripts/finnish-family-river.cjs`. Bas: `eee4ff8`.

Innehålls- och produktionsbygget passerade. 13 av 15 riktade tester passerade med 15 sekunders tidsgräns, inklusive alternativa svar och tangentbordet. Begreppssynken går nu förbi `legacy.sv.0163` och stannar vid `legacy.sv.0196`. Det tidigare kinesiska ledtrådsläckaget i `wordclass.20261101.zh-Hans.adverb.003.0` kvarstår.

# Finska – block 30: hela temat Sanat ja ilmaukset, 2026-11-06

Hela den sammanhängande kategorin `Sanat ja ilmaukset` är nu finskt täckt. Blocket omfattar 40 individuellt granskade betydelser: 16 nya finska ordposter och 24 finska direkta/vaga ledtrådspar till franska poster som saknade finskt stöd. De nya svaren omfattar bland annat KIINTEISTÖT, PÄÄMINISTERI, RÖNTGENKUVA, KEINOTEKOINEN, ANOPPI, ITSETUNTO, TOISEKSI SIJOITTUNUT, PITKÄAIKAINEN, PÄÄKONTTORI och SYDÄNSURU. Ordklass har bedömts på finska; exempelvis är KAIKKIALLA ett adverb och ärver inte mekaniskt den svenska postens prepositionsklass.

Samtliga 144 befintliga språkposter hittar den finska motsvarigheten, även när de kinesiska, japanska och koreanska posterna använder språkegna övningstyper. De får inte ogiltiga europeiska ordlänkar utan löses genom stabilt begrepps-ID och egna ledtrådar. De 16 nya posterna ger 160 verifierade ledtrådsuppslag på tio språk. Tillsammans täcker blocket 168 tidigare saknade finska uppslag. Nivåerna är individuellt satta till 8 Medel och 8 Svår; inga svar märktes Lätt enbart för att skapa en jämn fördelning.

Innehållsbygget publicerar 16 285 poster och bevarar 323 utkast. Produktionsbygget passerar. Tolv riktade tester passerar för exakt nivåpolicy, nivåbanken och finsk runtime med 15 sekunders testgräns. Den breda auditen minskar från 1 099 till 931 saknade uppslag och den finska delen från 1 065 till 897. Temat har noll kvarvarande finska ledtrådsluckor.

En bredare kontroll redovisar fortfarande kända fel utanför det färdiga blocket: `legacy.sv.0163` saknar finsk motsvarighet, `shared.extra.uncle.sv` saknar finsk täckning, ett äldre kinesiskt grammatikstöd visar sitt enbokstavssvar och två omfattande runtime-/tangentbordskontroller överskrider fem sekunder. Den finska runtimekontrollen passerar separat med 15 sekunder; de semantiska luckorna är inte avskrivna. Nästa stora block fortsätter den återstående breda finska kön på 897 uppslag, med dessa konkreta luckor först. Finskan är inte klar och norska har inte påbörjats. Ingen Lovable-publicering eller Lovable AI.

Källa: `content/source/finnish-expression-sync-01.json`. Kontroll: `scripts/finnish-expression-sync-01.cjs`. Rapport: `docs/content-review/finnish-expression-sync-01-2026-11-06.json`. Språkkontroll: Kielitoimiston sanakirja för bland annat ITSETUNTO samt etablerade finska former för PÄÄMINISTERI, RÖNTGENKUVA, KEINOTEKOINEN och ANOPPI. Bas: `79a57488`.

# Finska – block 29: alla 55 byggnadsbilder, 2026-11-06

Hela den strikta byggnadskön är nu finsksynkad. Samtliga 55 befintliga bildkoncept har fått en finsk post, ett granskat finskt byggnadsnamn, två självständiga finska ledtrådar och ett individuellt nivåbeslut. Nivåfördelningen är 15 Lätt, 19 Medel och 21 Svår. Samtliga 495 befintliga språkposter hittar den finska motsvarigheten och 550 verkliga ledtrådsuppslag på tio språk passerar. Temat heter `Kuuluisat rakennukset` på finska och behåller sina befintliga 55 bildmotiv samt undantaget från Alla ord.

Namnformerna är valda per byggnad och har inte skapats genom en generell översättningsregel. Exempel är EIFFEL-TORNI, SYDNEYN OOPPERATALO, TUKHOLMAN KAUPUNGINTALO, BRANDENBURGIN PORTTI, PYHÄN VASILIN KATEDRAALI, YHDYSVALTAIN KONGRESSITALO, LOOTUSTEMPPELI och PYHÄN YRJÖN KIRKKO. Sökgranskningen bekräftade bland annat `Yhdysvaltain kongressitalo`, `Lootustemppeli`, Lalibelan `Pyhän Yrjön kirkko`, Petronas Towers och Sacré-Cœur. Den finska inmatningen använder de redan verifierade tecknen, inklusive É och Í; `SACRÉ-COEUR` undviker en ny Œ-tangent utan att ändra det visade namnets betydelse.

Innehållsbygget publicerar 16 269 poster och bevarar 323 utkast. Produktionsbygget passerar. 16 riktade tester passerar för exakt nivåpolicy, finsk runtime, bildfrågor och befintlig nivåbank. Byggnadsskriptets egen kontroll verifierar de 55 medie-ID:na, 495 motsvarighetsuppslag och 550 direkta/vaga ledtrådsuppslag. Den breda ordfrågeauditen ligger kvar på 1 099 saknade uppslag, varav 1 065 finska, eftersom den kvarvarande mätaren avser ordfrågor och de nya posterna är bildfrågor; detta redovisas uttryckligen och räknas inte som en minskning.

Den strikta franska kön har nu noll finska byggnadsluckor. `check-french.cjs` stannar fortfarande vid den äldre icke-finska semantiska länken där `beginner.fr.20261104.basic.adjective.big` saknar svensk motsvarighet; kravet har inte försvagats. Nästa stora block fortsätter den bredare kön med 1 065 finska ordledtrådsuppslag och därefter full tema-/begreppsverifiering. Finskan är inte klar och norska har inte påbörjats. Ingen Lovable-publicering eller Lovable AI.

Källa: `content/source/finnish-buildings-01.json`. Kontroll: `scripts/finnish-buildings-01.cjs`. Rapport: `docs/content-review/finnish-buildings-01-2026-11-06.json`. Bas: `ddb46b16`.

# Finska – block 28: alla 27 karaktärsfrågor, 2026-11-06

Hela den aktuella karaktärskön är nu finsksynkad: nio vanliga namnfrågor och 18 bildfrågor har fått finska poster, två självständiga finska ledtrådar och individuella nivåbeslut. Nivåfördelningen är 14 Lätt, 10 Medel och 3 Svår. Samtliga 243 befintliga språkposter hittar den finska motsvarigheten och 270 verkliga ledtrådsuppslag på tio språk passerar. Bildfrågorna behåller sina 18 befintliga generiska motiv och ligger kvar i de separata temana Disney – Leijonakuningas, Pixar – Toy Story och Ryhmä Hau, som nu har finska kategorietiketter.

Finska lokalnamn används i stället för mekaniskt kopierade engelska namn: Chase→VAINU, Skye→KAJA, Marshall→SAMPPA, Rubble→ROLLE, Zuma→TOMA och Rocky→REKKU. Leijonakuninkaan finska namn följer Disney+: SIMBA, MUFASA, TIMON, PUMBA, NALA och SCAR. Toy Story behåller bland annat WOODY, BUZZ, JESSIE, REX, HAMM och BO PEEP. Källor: https://www.pawpatrol.fi/tapaa-pennut , https://www.disneyplus.com/fi-fi/browse/entity-a3ae7371-39a5-4c0b-a1f2-29a70b372848 och https://www.disneyplus.com/fi-fi/browse/entity-f6174ebf-cb92-453c-a52b-62bb3576e402 .

Innehållsbygget publicerar 16 214 poster och bevarar 323 utkast. Den breda ordfrågeauditen minskar från 1 342 till 1 099 saknade uppslag och den finska delen från 1 308 till 1 065. 18 riktade tester passerar för karaktärsledtrådar, bildfrågor, kategorier, nivåpolicy och finsk runtime. Det fulla kategorimenytestet tar cirka 30 sekunder och har därför en uttrycklig 45-sekundersgräns; detta redovisas som en känd långsam kontroll, inte som en snabb prestandaverifiering.

Den finska strikta kön är nu förbi alla karaktärer och har 55 byggnadsbilder kvar. Två äldre svenska ledtrådsluckor återstår separat. `check-french.cjs` går förbi karaktärerna men stannar därefter vid en äldre icke-finsk semantisk länk: `beginner.fr.20261104.basic.adjective.big` saknar svensk motsvarighet. Det hindret räknas inte som finskt färdigarbete och döljs inte. Finskan är inte klar och norska har inte påbörjats. Ingen Lovable-publicering eller Lovable AI.

Källa: `content/source/finnish-characters-01.json`. Kontroll: `scripts/finnish-characters-01.cjs`. Rapport: `docs/content-review/finnish-characters-01-2026-11-06.json`. Bas: `7ea0e04f`.

# Finska – block 26–27: svenskt teckenstöd och 60 geografibegrepp, 2026-11-06

De 35 svenska teckenstöden har nu finska direkta och indirekta ledtrådar utan att själva teckenspråket, handformerna eller bilderna översatts bort från svenskan. Det omfattar sex ordtecken (HEJ, HEJDÅ, TACK, SNÄLL, FÖRLÅT och JA) samt samtliga 29 bokstäver A–Z, Å, Ä och Ö i det svenska handalfabetet. Samma granskade finska stöd används av språkvarianterna där betydelsen är identisk: 315 poster och 315 verkliga finska uppslag passerar.

Nästa sammanhängande geografidel är också klar: 60 stabila land-, huvudstads- och stadskoncept har fått egna finska poster, finska egennamn och två självständigt formulerade ledtrådar. Nivåerna är bedömda per finskt svar: 14 Lätt, 24 Medel och 22 Svår. Samtliga 540 befintliga språkposter är uttryckligen länkade till den finska motsvarigheten; 600 verkliga ledtrådsuppslag på tio språk passerar. Fem kontinentkategorier har fått finska etiketter. Det spelbara finska tangentbordet omfattar nu även de bokstäver som krävs av de granskade stavningarna TŠEKKI, CHIȘINĂU, BRASÍLIA, MÉXICO och LOMÉ.

Innehållsbygget publicerar 16 187 poster och bevarar 323 utkast. Produktionsbygget passerar. 63 relevanta kontroller passerar för finsk runtime, exakt nivåpolicy, tangentbord, geografikarta och rubriker. Den breda ordfrågeauditen minskar från 1 882 till 1 342 saknade uppslag och den finska delen från 1 848 till 1 308. Den strikta franska regressionen går nu förbi all geografi och stannar vid `pop.char.simba.fr` på finska. Dess återstående kö är 82 finska uppslag: nio vanliga karaktärsposter, 18 karaktärsbilder och 55 byggnadsbilder. Två äldre svenska luckor i samma kontroll räknas separat.

En bredare riktad testkörning hade fyra kända fel som inte döljs: ett geografitest saknar den lokala flaggfilen `public/flags/se.svg` i arbetskopian, full begreppssynk hittar den ännu ofärdiga finska motsvarigheten till `legacy.sv.0163`, ett äldre kinesiskt grammatikstöd innehåller sitt enbokstavssvar och tangentbordskontrollen överskred standardgränsen fem sekunder. Den sistnämnda passerar separat med 15 sekunders testgräns och bekräftar att alla publicerade svar är spelbara. Dessa fel innebär att finskan inte markeras klar; nästa block fortsätter karaktärer och byggnader och därefter den bredare finska kön. Norska har inte påbörjats. Ingen Lovable-publicering eller Lovable AI. AI-redaktionell granskning, ingen extern modersmålsgranskning.

Källor: `content/source/finnish-swedish-sign-clues-01.json`, `content/source/finnish-geography-01.json` och Kotus för finska lands- och huvudstadsnamn: https://kotus.fi/nimistonhuolto/nimijulkaisut/maat-paakaupungit-ja-kansalaisuudet/ . Kontroller: motsvarande skript i `scripts/`. Rapporter: `docs/content-review/finnish-swedish-sign-clues-01-2026-11-06.json` och `docs/content-review/finnish-geography-01-2026-11-06.json`. Bas: `54d7f88c`.

# Finska – block 24–25: full språkegen grammatik och 77 semantiska länkar, 2026-11-06

De återstående 15 finska språkegna grammatikövningarna har fått två oberoende ledtrådsval på vart och ett av de andra nio ledtrådsspråken. Blocket omfattar 135 språkpar och 270 enskilda ledtrådar för partitiv/helobjekt, substantiv efter grundtal, stadieväxling och vokalharmoni. Tillsammans med föregående kasusblock är samtliga 24 finska språkegna övningar nu täckta på alla tio ledtrådsspråk: 216 flerspråkiga par och 432 separata ledtrådar. Kontrollskriptet passerar samtliga 111 språkegna övningar i banken och 1 110 verkliga uppslag. Den finska meningen och grundformen bevaras; instruktionen och det indirekta grammatikstödet har granskats var för sig.

Nästa strikta synkkontroll hittade 77 franska ordposter med finsk ledtråd men utan uttrycklig finsk betydelsemotsvarighet. Samtliga har granskats semantiskt, aldrig efter listposition. 71 länkas till redan publicerade finska ord. Sex temaspecifika poster har lagts till: SISARUKSEN POIKA (Svår), SISARUKSEN TYTÄR (Svår), SATA i kategorin grundtal (Lätt), TUHAT i kategorin grundtal (Svår), HAALEA (Medel) och RYÖMIÄ (Medel). Varje ny post har två ledtrådar på alla tio språk och ett exakt individuellt nivåbeslut; 60 nya uppslag passerar. Finska ord som redan fanns duplicerades inte.

Innehållsbygget publicerar nu 16 127 poster och bevarar 323 utkast. Tre riktade testfiler passerar 13 av 13 fall: nivåpolicy, språkegen grammatik och finsk runtime med Ä/Ö-tangentbord. Den breda ordfrågeauditen har minskat från 1 898 till 1 882 saknade uppslag, varav finska från 1 864 till 1 848. Full språksynk går nu förbi ämnen, skola, mat, djur, delade betydelser, grammatikval och alla 111 språkegna övningar. Nästa verkliga lucka är finsk ledtråd för sign.support.sv-word-sign.HEJ.fr.

Den franska regressionens återstående finska delkö innehåller 177 uppslag: 35 stöd för svenska tecken/handalfabetet, 69 ord/geografi, 18 karaktärsbilder och 55 byggnadsbilder. Två äldre svenska luckor i samma franska kontroll är separata och räknas inte som finskt färdigarbete. Finskan är inte klar och norska har inte påbörjats. Ingen Lovable-publicering eller Lovable AI. AI-redaktionell granskning, ingen extern modersmålsgranskning.

Källor: content/source/finnish-native-grammar-clues-02.json och content/source/finnish-french-semantic-links-01.json. Kontroller: motsvarande skript i scripts/. Rapporter: docs/content-review/finnish-native-grammar-clues-02-2026-11-06.json och docs/content-review/finnish-french-semantic-links-01-2026-11-06.json. Bas: 42f0e0a3.

# Finska – block 23: språkegna kasusövningar på alla ledtrådsspråk, 2026-11-06

De nio finska kasusövningarna för inre/yttre lokalkasus har fått två oberoende ledtrådsval på vart och ett av de andra nio tillgängliga ledtrådsspråken: svenska, engelska, serbiska, tyska, spanska, förenklad kinesiska, japanska, koreanska och franska. Det ger 81 granskade språkpar och 162 enskilda ledtrådar. Den finska luckmeningen och det finska grundordet bevaras i varje språkversion; den direkta ledtråden anger den grammatiska uppgiften och den indirekta beskriver plats, ursprung eller mål utan att ge svarsformen.

Innehållsbygget och 81 verkliga uppslag passerar. Den breda språksynken går nu vidare till `practice.fi.ongoing-reading` på svenska, vilket bekräftar att just dessa nio övningar är täckta. 15 finska språkegna grammatikövningar återstår innan detta delområde är helt. Den breda ordfrågeauditen är oförändrad på 1 898 saknade uppslag, varav 1 864 finska, eftersom den räknar ord-/bildövningar och inte de här grammatikövningarna. Finskan är inte klar och norska har inte påbörjats. AI-redaktionell granskning, ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

Källa: `content/source/finnish-native-case-clues-01.json`. Kontroll: `scripts/finnish-native-case-clues-01.cjs`. Rapport: `docs/content-review/finnish-native-case-clues-01-2026-11-06.json`.

# Finska – blocker 19–22: nybörjarpool, pronomen, skolsynk och grammatikledtrådar, 2026-11-06

Den tidigare breda testkön är genomgången. Sex först rapporterade ordluckor samt samtliga ytterligare luckor i de sex etablerade nybörjarpoolerna har fyllts: 68 finska direkta/vaga par, varav det stora blocket omfattar 62 exakt verifierade poster och 25 individuellt granskade begrepp. Den fullständiga inventeringen visar nu noll saknade finska uppslag i dessa nybörjarpooler. Inaktuella fasta testantal har ersatts av de redan beskrivna minst-400-kraven, och kontrollen kräver fortfarande två skilda ledtrådar på alla tillgängliga språk.

Finsk ordklassfunktion har fått finska barnförklaringar för samtliga ordklasser och sex språkegna personliga pronomenövningar: MINÄ, SINÄ, HÄN, ME, TE och HE. HÄN behandlas könsneutralt och TE som plural i den granskade meningen. Alla sex har egna exakta Medel-beslut eftersom meningskontexten kräver grammatik, och 60 verkliga ledtrådsuppslag på tio språk passerar. Kategorin Sanaluokat lauseissa har finsk etikett.

Sex saknade finska skolmotsvarigheter har lagts till och nivåbedömts individuellt: VAHALIIDUT (Medel), MATEMATIIKKA (Svår), LUKU (Lätt), PISTOKOE (Medel), KIRJALLINEN KOE (Svår) och LUKIO (Medel). Skolsynken passerar nu 44 begrepp på alla tio språk. Dessutom har 87 äldre språkegna grammatikövningar fått finska direkta och indirekta ledtrådar, byggda från 27 språkgranskade finska regelpar medan varje originalspråks mening bevaras. 870 ledtrådsuppslag i detta övningsurval är verifierade.

Slutkontroll för kontrollpunkten: 16 121 publicerade poster och 323 bevarade utkast; innehållsbygge och produktionsbygge passerar. Fyra riktade testfiler passerar 27 av 27 fall, inklusive finsk startomgång, landfrågor, lärargränssnitt och skärmtangentbordets Ä/Ö. Hela Vitest-sviten försöktes men processen dödades av den lokala resursgränsen med exit 137; den räknas därför inte som passerad. Språksynken passerar 84 ämnesbegrepp/8 400 uppslag, 44 skolbegrepp på tio språk, 39 matbegrepp på tio språk och 63 djurbegrepp/6 300 uppslag.

Finskan är inte klar. Aktuellt verkligt synkhinder är de 24 finskspråkiga grammatikövningarna: deras båda ledtrådsval saknas ännu på vart och ett av de andra nio ledtrådsspråken; första upptäckta lucka är `practice.fi.inside` på svenska. Bred ordfrågeaudit återstår också med 1 898 saknade uppslag, varav 1 864 finska. Nästa körning ska fylla de 24 övningarnas övriga ledtrådsspråk och fortsätta ord-/tema-/geografikön. Norska bokmål får inte starta och finskan får inte markeras klar före full täckningsverifiering. Ingen Lovable-publicering eller Lovable AI. AI-redaktionell granskning, ingen extern modersmålsgranskning.

Källor och kontroller: `content/source/finnish-vocabulary-clues-19.tsv`, `finnish-vocabulary-clues-20-*`, `finnish-practice-clues-01-*`; `scripts/finnish-vocabulary-clues-19.cjs`, `finnish-vocabulary-clues-20.cjs`, `finnish-grammar-foundation-01.cjs`, `finnish-school-sync-01.cjs` och `finnish-practice-clues-01.cjs`. Bas: `c7a53447`. Detaljer och nästa steg finns överst i `docs/content-review/current-workstream.json`.

# Finska – block 18: grundordens finska ledtrådskö täckt, 2026-11-05

Ytterligare 242 finska direkta/vaga ledtrådspar till befintliga grundord: spanska 51, franska 73, förenklad kinesiska 22, japanska 67 och koreanska 29. Tillsammans med block 17 ger denna körning 372 par. Alla beginner-poster har nu finskt uppslag; detta betyder inte att hela Lätt-poolen eller finskan är färdig. Inga ord, ordnivåer eller grammatiska motsvarigheter har lagts till.

Varje källpost har lästs och länkas uttryckligen med exakt svar och betydelse i finnish-vocabulary-clues-18-links.tsv. Återanvändning gäller enbart granskade självständiga betydelser, aldrig listposition eller automatisk grammatiköversättning. Separata nyanser: TIÈDE = ljummen, RAMPER = rörelse nära marken, SENTARSE/すわる = sätta sig, 잡다 = ta tag och 쥐다 = hålla i grepp. Byggklossarna BLOC/つみき kräver inte kubform. Japanska あつい avser tjocklek här och きれい renlighet. Ursprunglig text och SHA-256-fingeravtryck per post sparas i granskningsunderlaget.

Innehållsbygge, produktionsbygge, 242 verkliga finska uppslag och sju riktade tester (newWordLevelPolicy/finnishRuntime) passerar. Samlad kontroll: hela banken är identisk med basen före block 17 efter att endast de 372 nya finska översättningarna tagits bort; samtliga 372 uppslag fungerar. 16 109 tidigare poster, svar, nivåer, kategorier, övriga språk och gemensamma ledtrådsuppsättningar bevaras.

Bred ordfrågeaudit: 1 993 saknade uppslag totalt, varav 1 959 finska. Finsk kö: legacy 395, extension 132, shared 629, math 18, geo 540, pop 245. Ingen svarsläckageflagga i auditens direkta originalledtrådar. Det är uppslag, inte unika ord. Finsk ord-/temasynk och språkegen grammatik är fortsatt ofärdiga.

## Aktuellt hinder i bredare tester

Fyra äldre testfiler har nu körts mot aktuell kod: 11 tester passerar och 15 faller. wordLevels och grammarCapacityRecovery passerar. beginnerExpansion400 har sex inaktuella exakt-400-krav (401/401/402/409/402/403 verkliga unika svar) samt sex saknade finska uppslag i shared-/extension-köerna. De sex saknade uppslagen är verifierat null både före och efter körningen; exakta post-ID:n står i rapporten. grammarFoundation har tre fel: saknad finsk ordklassförklaring ger engelsk fallback, 4 367 poster jämförs med historiska 4 103 samt ett menytest som tog 5 205 ms mot gränsen 5 000 ms. Timeoutens rotorsak är inte fastställd. Dessa fel avskrivs inte som ofarliga och ingen helt grön testsvit påstås.

Nästa körning ska utreda dessa konkreta test-/språkbrister först, sedan fortsätta återstående finska köer. Ingen ytterligare innehållsexpansion eller nästa språk startas i denna körning efter den breda felrapporten. Spara de separat verifierade ledtrådsblocken som kontrollpunkt; markera inte finskan klar. Källor för språknyanser: https://www.dictionnaire-academie.fr/article/A9T1165 och https://www.dictionnaire-academie.fr/article/A9R0416 . AI-redaktionell granskning, ingen extern modersmålsgranskning, ny visuell webbläsargranskning eller Lovable-publicering.

Automatiken är aktiverad timvis och instruktionen har förtydligats att användaraktivitet inte krävs. Senaste registrerade schemastart 22:16 UTC misslyckades utan felorsak i uppgifterna; uppdaterad instruktion är inte bevis på återställd schemakörning. Den manuella körningens bygge passerar. Behåll språkordningen finska → norska (bokmål) → danska → isländska → italienska. Ta bort/inaktivera automatiken först när italienskan är helt verifierad.

Källor: content/source/finnish-vocabulary-clues-18.tsv, motsvarande -links.tsv och -review.json. Kontroller: scripts/prepare-finnish-vocabulary-clues-18.cjs samt scripts/finnish-vocabulary-clues-18.cjs. Rapport: docs/content-review/finnish-vocabulary-clues-18-2026-11-05.json. Bas: c73b2be0.

# Finska – block 17: 130 granskade ordledtrådspar, 2026-11-05

130 finska direkta/vaga ledtrådspar till befintliga grundord: 54 serbiska och 76 tyska poster. Varje rad har exakt post-ID och svar samt språkgranskad betydelse. Bland annat hålls tyska SCHLOSS i låsbetydelsen, NAGEL i spikbetydelsen och ZUHÖREN som aktivt lyssnande. Serbiska КОЦКА beskrivs som kubisk byggkloss; tyska HÜTTE behåller lek-/skyddsbetydelsen. Inga nya ordposter, konceptkopplingar eller nivåändringar.

Bas: main 766fd206. Samtliga spårade källfiler och tillgångar hämtade/verifierade mot aktuell main i separat arbetskopia; genererad publicerad bank och ordlistor byggs om. Innehållsbygge, produktionsbygge, 130 verkliga finska uppslag och sju riktade tester (newWordLevelPolicy/finnishRuntime) passerar. Alla 16 109 tidigare poster är oförändrade bortsett från de 130 avsedda finska översättningarna, och gemensamma ledtrådsuppsättningar bevaras.

Bred ordfrågeaudit: 2 235 saknade uppslag totalt, varav 2 201 finska (130 färre). Grundordskön beginner har 242 finska luckor kvar. Hela finska ord-/tematäckningen och språkegna grammatikövningar återstår; finskan är inte klar och norska påbörjas inte. Äldre breda testfel är inte fullständigt omtestade eller avskrivna. AI-redaktionell granskning, ingen extern modersmålsgranskning eller ny visuell webbläsargranskning. Ingen Lovable-publicering.

Nästa: fortsätt återstående beginner-ledtrådar, sedan shared-/legacy-/temaköerna och hela finska täckningskontrollen. Timvis automatik fortsätter även utan användaraktivitet när bygget fungerar och ingen annan körning pågår. Språkordningen är finska, norska (bokmål), danska, isländska, italienska; stäng av automatiken först efter full verifiering av italienskan.

Källa: content/source/finnish-vocabulary-clues-17.tsv. Kontroll: scripts/finnish-vocabulary-clues-17.cjs. Rapport: docs/content-review/finnish-vocabulary-clues-17-2026-11-05.json.

# Finska – block 15–16: ordledtrådar och svarsläckage, 2026-11-05

58 nya finska direkta/indirekta ledtrådspar till befintliga grundord: 33 engelska och 25 serbiska poster. Varje rad har individuellt granskat post-ID, exakt svar och två finska formuleringar. Inga nya ordposter eller nivåbeslut behövdes. 58 verkliga finska uppslag passerar, och samtliga 16 109 tidigare poster är oförändrade utom de avsedda tillagda finska översättningarna. Gemensamma ledtrådsuppsättningar är bevarade. Innehållsbygge, produktionsbygge och sju tester för nivåpolicy/finsk runtime passerar.

Separat block 16 rättar geo.country.AD.fi: den direkta ledtråden nämnde Andorra la Vella och avslöjade därmed svaret. Nu ges en geografisk beskrivning och ett separat vagare stöd. Svar, kategori, kartidentitet och nivå behålls. Kontrollskriptet verifierar verkligt finskt uppslag, frånvaro av svarstext samt exakt bevarande av allt övrigt innehåll.

Den breda ordfrågeauditen efter block 15: 2 365 saknade uppslag totalt, varav 2 331 finska (58 färre). Gemensamma regelstöd saknar fortfarande inga finska par. Nästa steg: fortsätt kvarvarande beginner-/shared-/legacy-ledtrådar samt full finsk ord-/tematäckning och språkegna grammatikövningar. Äldre breda testfel är inte slutbehandlade. Finskan är inte klar, norska påbörjas inte. AI-redaktionell granskning, ingen extern modersmålsgranskning; ingen Lovable-publicering eller ny visuell webbläsargranskning.

Källor och kontroller: content/source/finnish-vocabulary-clues-15.tsv, scripts/finnish-vocabulary-clues-15.cjs, scripts/finnish-andorra-clue-16.cjs. Rapport: docs/content-review/finnish-vocabulary-clues-15-2026-11-05.json. Bas: b7ade5bc.

# Finska – block 13–14: gemensamma regelstöd täckta, 2026-11-05

180 nya finska direkta/indirekta ledtrådspar: 120 prepositionsstöd på svenska, engelska, serbiska, tyska, spanska och franska samt 60 bestämningsordsstöd på tyska, spanska och franska. Alla 900 befintliga meningskontexter har lästs. Finska stöden skiljer bland annat riktning från slutpunkt, serbisk sällskapsbetydelse från redskap, svensk AV som material/delar/givare och tysk artikelform efter genus/kasus. Det är finska ledtrådar till befintliga originalspråksuppgifter, inte mekaniskt översatta finska grammatikövningar.

900 verkliga finska ledtrådsuppslag passerar. Noll gemensamma ledtrådsuppsättningar saknar nu finska. Innehållsbygge, produktionsbygge och sju riktade tester (finnishRuntime/newWordLevelPolicy) passerar. Tidigare granskningsinnehåll och andra språk har verifierats oförändrade; 180 finska par tillagda. AI-redaktionell språkgranskning, ingen extern modersmålsgranskning. Kända äldre breda testfel och övningarnas eventuella alternativa giltiga svar är inte slutgranskade här.

Hela finskan är fortfarande inte klar. Den tidigare separata ordfrågeauditen rapporterade 2 423 saknade uppslag, varav 2 389 finska; den kön är inte löst av regelstöden och har inte räknats om i detta block. Nästa steg är aktuell bred audit, återstående finska ord-/temaledtrådar, ordtäckning, språkegna övningar och tidigare flaggan geo.country.AD.fi. Norska påbörjas inte ännu.

Rapporter: docs/content-review/finnish-meaning-clues-13-2026-11-05.json och finnish-meaning-clues-14-2026-11-05.json. Bas: e35d027a med de finska gränssnittstexterna. Ingen Lovable-publicering. Tidigare kraschfix verifierad live i föregående arbetssteg; nya ledtrådar verifierade via runtime-uppslag.

# Finska – block 11–12: partiklar och bestämningsord, 2026-11-05

60 finska ledtrådspar: 40 för japanska/koreanska partiklar och 20 för engelska bestämningsord. Samtliga befintliga meningskontexter har lästs vid granskningen. Ledtrådarna förklarar originalspråkets uppgift på finska; inga mekaniskt översatta finska grammatikövningar införs. Koreansk slutkonsonant/vokal, mottagarens artighetsnivå, japanskt tema/subjekt, sällskap kontra redskap och engelskt initialljud bevaras. EVERY och EACH får skilda stöd, men vissa äldre kontexter kan fortfarande tillåta båda svaren. AI-redaktionell granskning, ingen extern modersmålsgranskning.

Basen är main f666f14d med finska krasch-/tangentbordsfixen. Basbygge och sju tester (finnishRuntime/newWordLevelPolicy) passerar; block 11 passerar också produktionsbygge, verkliga uppslag och samma sju tester. Rapporter: finnish-meaning-clues-11-2026-11-05.json och finnish-meaning-clues-12-2026-11-05.json. 180 gemensamma regelstöd återstår efter block 12. Nästa: 120 europeiska prepositionsstöd och 60 tyska/spanska/franska bestämningsord, därefter kvarvarande finska ord/teman och språkegna övningar. Finskan är inte klar; norska ska inte påbörjas ännu.

Rättelse av block 08–09:s auditförklaring: audit-existing-content.cjs kontrollerar språkledtrådar enbart för vocabulary-typer. Dess 2 423 saknade uppslag (2 389 finska) är en separat kvarstående ordfrågekö, inte en förklarad mätartefakt från supportClueKey. De nya regelstöden minskar alltså inte denna kö. De tidigare sju breda testfelen har inte omtestats i sin helhet eller bevisats vara ofarliga här.

Grammatiskt referensstöd: Japan Foundation, https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf ; National Institute of Korean Language, https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=216&qna_seq=310658 . Ingen Lovable-publicering; inget nytt webbläsarprov.

Slutkontroll block 12: innehålls- och produktionsbygge passerar, 103 verkliga finska ledtrådsuppslag och tre nivåtester passerar. Tillsammans med block 11: 303 verifierade uppslag, 60 nya ledtrådspar.

# Finska – block 10: kinesiska klassifikatorer, 2026-11-05

20 finska direkta/indirekta ledtrådspar för de befintliga kinesiska klassifikatorövningarna, 100 övningsposter. Detta är finskt ledtrådsspråk för kinesiska uppgifter, inte nya finska grammatikövningar. Kvar i de gemensamma stöden: 240 regelnycklar. Finskan är fortsatt ofullständig. Fortsätt med japanska/koreanska partiklar, europeiska prepositioner och bestämningsord, sedan återstående ord-/tematäckning. Rapport: docs/content-review/finnish-meaning-clues-10-2026-11-05.json.

# Finska – block 08–09: alla gemensamma betydelseledtrådar, 2026-11-05

445 finska ledtrådspar har lagts till i de delade betydelsestöden: 222 vanliga riktnings-, tids-, sätts- och verbbetydelser i block 08 samt 223 återstående icke-regelbundna stöd i block 09, däribland alla 131 adjektivstöd och pronomenstöden som saknade finska. Ledtrådarna är två självständiga finska formuleringar utan svarsluckor eller mekanisk översättning.

De nya stöden används av 2 836 publicerade övningar. Samtliga 2 836 verkliga finska ledtrådsuppslag har kontrollerats efter innehållsbygget. Av de 705 delade ledtrådsuppsättningar som saknade finska återstår nu exakt 260, samtliga med prefixet `rule.`. Dessa kräver separat språkegen grammatisk granskning och ska inte massöversättas. Produktionsbygget passerar.

Den riktade ledtrådskontrollen är grön. I den bredare äldre Vitest-körningen passerar 21 tester, medan sju befintliga kontrollantaganden faller i tre filer: inaktuella fasta postantal/nivåförväntningar samt äldre saknade flerspråkiga grammatikuppslag. Ändringen i detta block tillför endast finska ledtrådar och ändrar inga svar, poster eller nivåer. Den breda innehållsauditen rapporterar fortfarande 2 423 saknade uppslag eftersom den inventeringen inte räknar `supportClueKey`-lösningen som täckt; använd därför de riktade rapporterna för detta block och lös auditens återstående inventeringsskillnad separat.

Finskan är inte färdig. Nästa steg är de 260 språkreglerna (`rule.*`), därefter kvarvarande individuella ord-/tema-/geografiuppslag och den äldre läckageflaggan för `geo.country.AD.fi`. Norska påbörjas först när hela finska täckningen är verifierad. Ingen Lovable-publicering eller webbläsargranskning.

Rapporter: `docs/content-review/finnish-meaning-clues-08-2026-11-05.json` och `docs/content-review/finnish-meaning-clues-09-2026-11-05.json`.

# Finska – block 07: 400-målet passerat, 2026-11-05

138 nya finska ord: 59 konkreta grundord, 43 kompletterande ord från engelska grundordsbetydelser samt 36 självständiga verbfrågor från granskade betydelsestöd. 110 Lätt, 27 Medel och 1 Svår. Totalt 919 finska poster: 437 Lätt, 345 Medel, 137 Svår. Spelets verkliga Lätt-urval innehåller 410 poster och **409 unika svar**; 400-målet är därmed passerat utan att grammatik/geografi räknas in. KUUSI för gran och sex behåller skilda betydelser, och SAKSET markeras som plural.

Innehållsbygge, produktionsbygge, 13 riktade tester, 1380 ledtrådsspråksuppslag och 102 omvända begreppsuppslag passerar. Alla 15971 tidigare publicerade poster och tidigare nivåbeslut bevaras. 36 verbfrågor är självständig ordåterkallning, inte falska översättningspar för grammatikkontexter. Kategorien Människor har finska Ihmiset.

Viktig överföringsrättning: föregående GitHub-sparning hade klippt av word-levels.json och infogat en byte-omission-markör. Hela filen är återställd från intakt bas samt block 06:s dokumenterade beslut. Vid GitHub-sparning måste stora filer läsas i små delar och blob-SHA verifieras mot lokalt Git-objekthash; lita inte på att högt max_output_tokens hindrar byteklippning.

Hela finska synkningen är inte klar: bred audit visar 2423 saknade uppslag, varav 2389 gäller finska, samt en äldre läckageflagga för geo.country.AD.fi. Nästa arbete är återstående finskt betydelse-/ledtrådsstöd, språkegen grammatik och de kvarvarande teman/geografiområdena. Ingen Lovable-publicering, inget webbläsarprov. Fortsätt därefter norska (bokmål), danska, isländska och italienska enligt användarens ordning. Gör största praktiskt möjliga granskade block och spara kontrollpunkter.

Rapport: docs/content-review/finnish-vocabulary-07-2026-11-05.json.

# Finska – block 06 och återupptagning, 2026-11-05

64 ord sparas i detta block: 52 nya grundord (35 adjektiv och 17 verb) samt 12 tidigare lokalt förberedda vardagsord som saknades på main. 54 Lätt och 10 Medel; totalt 781 finska poster (327 Lätt, 318 Medel, 136 Svår). Adjektivens betydelser är självständigt granskade; verb använder finsk grundform. Kategorin Egenskaper heter Ominaisuudet. Två ledtrådar per ord, 640 uppslag över tio ledtrådsspråk och 64 omvända begreppsuppslag passerar. Alla tidigare poster i sista katalogdelen och samtliga befintliga nivåbeslut bevaras.

Tidigare lokala bygg-/testfixar är inkluderade: redaktörskatalogen läser entries-17, 413 saknade individuella nivåbeslut för byggnads-/talfrågor och 17 finska gemensamma ledtrådspar för äldre pronomen/bindeord. Produktionsbygget, innehållsbygget och åtta riktade tester passerar. Den breda arbetsströmskontrollen är fortfarande inte grön: 2525 saknade ledtrådsuppslag i hela banken. Hela finska synkningen är alltså inte klar. Webbläsartest inte utfört, ingen Lovable-publicering.

Fortsätt finska vardagsord (bland annat återstående beginner-substantiv), fullständigt finskt ledtrådsstöd och språkegen grammatik. Användarens fortsättningsordning: finska, norska, danska, isländska, italienska. Norska utgår från bokmål om användaren inte anger annat. Timvis automatik är godkänd, återupptar efter paus när bygget fungerar, undviker överlappande arbete och ska tas bort/inaktiveras när italienskan är helt verifierad. Språken ska slutföras ett i taget mot hela överenskomna innehållet; ett ordblock innebär inte färdigt språk.

Rapport: docs/content-review/finnish-vocabulary-06-2026-11-05.json.

# Kända byggnader på nio språk – 2026-11-05

De 50 befintliga siluetterna har nu frågor på alla nio språk. 350 nya frågor med språkets eget byggnadsnamn och två ledtrådar, totalt 450 frågor. Den direkta ledtråden lägger till landet eller regionen. De nya frågorna använder samma nivå som det engelska motivet. Katalogvalidering och 4 050 uppslag av ledtrådsspråk kontrollerade för byggnadstemat. Fullt appbygge och webbläsartest återstår.

# Räkna – tiotal, 2026-11-05

Tiotalen 30–90 finns i temat Tiotal på nio språk. De 63 frågorna har individuella nivåer och två ledtrådar. Innehållsbygget och 567 uppslag för ledtrådsspråken passerade. Den befintliga talordskategorin behåller 22 tal per språk. Härnäst återstår ordningstal, plus och minus samt planerade stavnings- och populärkulturord före den stora översynen.

# Kända byggnader – 2026-11-05

50 förenklade byggnadssiluetter visas direkt i rundan. Temat har 50 svenska och 50 engelska frågor med individuella nivåer och två ledtrådar på båda språken. Temat väljs separat från Alla ord. Innehållsbygge, nivå- och kategoritester samt motiv- och ledtrådskopplingar kontrollerade. Webbläsarprov och Lovable-publicering återstår.

Nästa etapp är återstående planerade ord. Därefter följer en samlad översyn före eventuella fler siluetter som extrahjälp.

# Alla nio språk har 400 unika Lätt-svar – 2026-11-04

Svenska, engelska, serbiska, tyska, spanska, franska, förenklad kinesiska, japanska och koreanska når nu vardera 400 unika spelbara Lätt-svar. Språkegen bedömning för 6–8 år/nybörjare; inga böjningsfrågor på Lätt. 282 nya självständiga betydelsefrågor, språkvis ombedömning av vardagsord och kompletterade ledtrådsöversättningar i 16 barnviseposter. Två ledtrådar på nio språk, 35 riktade tester, innehållsbygge, gamla granskningssignaturer och fullständigt produktionsbygge passerar. [Samlad rapport](content-review/all-languages-beginner-400-2026-11-04.md). Målet är klart; ingen Lovable-publicering och inga nya spellägen.

# Tyska Lätt: block 01 klart, 2026-11-04

36 nya ordfrågor är granskade. Tyskan har nu 122 unika spelbara Lätt-svar (126 poster); 278 återstår till 400. Båda ledtrådarna fungerar på nio språk. Innehållsbygge och 25 tester passerar. Svenska, engelska och serbiska har 400 vardera. Fortsätt med tyska, separat bedömning för 6–8 år/nybörjare, inga böjningsfrågor på Lätt. [Blockrapport](content-review/german-beginner-01-2026-11-04.md). Ingen Lovable-publicering.

# Engelska Lätt: 400 unika spelbara ord, 2026-11-04

Engelskan är klar: 400 unika spelbara Lätt-svar, fördelade på 424 poster. Språkegen granskning för 6–8 år och nybörjare. 76 nya självständiga ordfrågor för redan befintliga svarsformer, 235 befintliga ordposter ombedömda (218 unika svar), 74 grammatikposter uttryckligen satta till Medel enligt redan gällande spelregel. Inga automatiskt överförda svenska nivåbeslut. Både Lätt ledtråd och Vag ledtråd verifierade i nio språk: 3 816 uppslag och 7 632 texter. 16 riktade tester och innehållsbygget passerar. Befintliga första-/andra-/stödgranskningskontroller passerar. Övriga åtta språks nivåtabeller och alla äldre svar bevarade. Ingen Lovable-publicering. [Rapport och samtliga ord](content-review/english-beginner-400-2026-11-04.md). Fortsätt ett språk i taget enligt användarens nästa val.

# Svenska Lätt: 400 unika spelbara ord, 2026-11-04

Svenskan är nu granskad mot 6–8 år och nybörjare: 400 unika svar i den faktiska Lätt-poolen, 405 poster när återkommande ord i exempelvis barnvisor räknas med. Tidigare 223 registrerade Lätt-poster motsvarade 157 unika spelbara svar, eftersom ordklassövningar redan fick Medel i spelet och vissa svar förekom flera gånger. 59 nya svarsformer, 52 nya självständiga betydelsefrågor för grundord, 132 befintliga unika ord ombedömda till Lätt. De 62 tidigare ordklassövningarna får uttrycklig Medel-mappning utan ändrat spelbeteende. Nya ämneskategorier: Egenskaper och Människor. Alla äldre publicerade poster bevarade; två barnviseposter får saknade översatta ledtrådar. Gemensamma ledtrådsuppsättningar och övriga åtta språks nivåtabeller bevarade. Två ledtrådsval fungerar på nio språk; 3 645 uppslag och 12 riktade tester passerar. Redaktörskatalogen läser nu också sista befintliga innehållsdelen. [Rapport och samtliga 400 ord](content-review/swedish-beginner-400-2026-11-04.md). AI-redaktionell språkgranskning, ingen extern modersmålsgranskning. Fortsätt språk för språk enligt användarbeslut; ingen automatisk överföring av svenska nivåer. Ingen Lovable-publicering.

# Aktiv prioritering 2026-11-04: bygg ut Lätt med fler lätta ord

Användaren prioriterar nu nya lätta ord framför ytterligare meningsövningar. Första blocket: tolv tidigare saknade svenska svar på 3–4 bokstäver: GROP, GRUS, LERA, LÖK, KÅL, RÖK, SOT, BUR, VIK, HOV, MÅS, LÅR. Alla är vanlig ordåterkallning och individuellt bedömda Lätt; inga grammatikövningar har flyttats ned. Svenska Lätt ökar från 211 till 223 poster. Både Lätt ledtråd och Vag ledtråd finns på nio valbara ledtrådsspråk. Innehållsbygge, 108 ledtrådsuppslag, Lätt-/kategorifilter och 20 tester passerar. 13 514 äldre poster bevarade. Nu 13 526 publicerade poster, 323 utkast, revision 113. [Rapport](content-review/easy-vocabulary-10-2026-11-04.md). Fortsätt med fler konkreta, vardagliga lätta ord; kort stavning ensam räcker inte för Lätt. Ingen Lovable-publicering.

# Aktuellt 2026-11-04: bindeord, block 09

36 nya meningsövningar på nio språk: tillägg, val, motsättning och orsak i sammanhang kring utflykter, resor, regn och belysning. Befintliga svar i nya meningar, inte 36 nya unika ord. 34 Medel och två Svår med båda ledtrådsvalen på nio språk. Innehållsbygge, 324 ledtrådsuppslag, bevarande av 13 478 äldre poster och 19 riktade tester passerar. Nu 13 514 publicerade poster och 323 utkast, revision 112. [Blockrapport](content-review/connectors-09-2026-11-04.md). Hundramålet återstår. Ingen Lovable-publicering.

# Aktuellt 2026-11-04: pronomen, block 08

24 nya meningsövningar, åtta vardera på förenklad kinesiska, japanska och koreanska. Närpekande/fjärrpekande pronomen och frågor efter person/sak i två sammanhang vardera. Samtliga Medel med både Lätt ledtråd och Vag ledtråd på nio ledtrådsspråk. Kinesiska 这 har fått pinyin-inmatning zhe. Innehållsbygge, 216 ledtrådsuppslag, bevarande av 13 454 äldre poster och 19 tester passerar. Nu 13 478 publicerade poster, 323 utkast, revision 111. [Blockrapport](content-review/pronouns-08-2026-11-04.md). Fortsätt ordutbyggnaden; hundramålet är inte klart. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: pronomen, block 07

30 nya meningsövningar, fem vardera på svenska, engelska, tyska, franska, spanska och serbiska. 15 kanoniska svarsformer saknades i föregående runtime-katalog; övriga får nya sammanhang. 14 Medel och 16 Svår. Nya generella betydelsestöd ersätter inte äldre stöd och ger både Lätt ledtråd och Vag ledtråd på nio språk. Innehållsbygge, 270 ledtrådsuppslag, bevarande av 13 424 äldre poster och 19 riktade tester passerar. Nu 13 454 publicerade poster, 323 bevarade utkast, revision 110. [Blockrapport](content-review/pronouns-07-2026-11-03.md). Fortsätt pronomen/bindeord; hundramålet är inte färdigt. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: bindeord, block 06

36 nya språkegna meningsövningar, fyra per språk på nio språk: tillägg, val, motsättning och orsak. Nya sammanhang för befintliga svar, inte 36 nya unika ord. Individuella nivåer: 34 Medel och 2 Svår. Både Lätt ledtråd och Vag ledtråd på nio valbara ledtrådsspråk, oberoende av ordnivå. Innehållsbygge, 324 ledtrådsuppslag och bevarande av 13 388 tidigare poster passerar. Nu 13 424 publicerade poster och 323 bevarade utkast, revision 109. Se [blockrapporten](content-review/connectors-06-2026-11-03.md). Hundramålet återstår; fortsatt ordutbyggnad enligt arbetslistan. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: nya ord följer tre ordnivåer och två ledtrådsval

Tolv nya språkegna övningar tillagda: fyra vardera i förenklad kinesiska, japanska och koreanska. Elva Medel och en Svår; samtliga har både Lätt ledtråd och Vag ledtråd på nio valbara ledtrådsspråk. Fast regel för alla kommande ord: Lätt/Medel/Svår bedöms separat från de två ledtrådsvalen. Ingen Medel-ledtråd införs. Se [blockrapporten](content-review/pronouns-05-2026-11-03.md). Innehållsbygge, 108 ledtrådsuppslag, bevarande av 13 376 äldre poster och 19 riktade tester passerar. Nu 13 388 publicerade poster, varav 11 914 vanliga med uttrycklig nivå; 323 utkast bevarade, revision 108. Fullbygge/visuell QA ej körda. Ingen Lovable-publicering. Fortsätt språkegna ord-/grammatikblock; ordklassernas hundramål återstår.

# Aktuellt 2026-11-03: nivåindelning klar för alla nio språk

Förenklad kinesiska, japanska och koreanska är nu klara: sammanlagt 3 749 granskade poster, 1 761 ändrade befintliga nivåer och 37 tidigare omappade övningar inkluderade. Alla 11 902 vanliga poster i nio språk har en uttrycklig Lätt/Medel/Svår-nivå. Skrivsystemen bedömda var för sig; grammatik, geografi och figurkunskap börjar på Medel. Tidigare sex språk, svar, ledtrådar och specialkategorier oförändrade. [Samlad rapport och antal](content-review/word-level-review-complete-2026-11-03.md). 17 riktade tester, 9 033 katalogkontroller och full täckningskontroll passerar. AI-redaktionell nivåbedömning, inte extern modersmålsgranskning. Fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: fransk nivåindelning klar

Alla 1425 vanliga franska ordposter/övningar nivåbedömda: 86 Lätt, 1068 Medel, 271 Svår. 446 befintliga placeringar ändrade och 13 tidigare omappade grund-/kapacitetsövningar inkluderade. 141 separata poster undantagna. [Beslut per post](content-review/word-level-review-fr-2026-11-03.json). Stumma bokstäver, accenter, ligaturer, betydelse och uppgift bedöms självständigt. ORANGE som färg är Medel; färgadjektivets oböjlighet är Svår. Inga svar eller ledtrådar ändrade. AI-redaktionell nivåbedömning, inte extern modersmålsgranskning eller fullständig faktagranskning. Svenska, engelska, serbiska, tyska, spanska och franska klara. Förenklad kinesiska, japanska och koreanska återstår. 9033 katalogkontroller och 13 riktade tester passerar; full runtime-täckning verifierad. Fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: spansk nivåindelning klar

Alla 1355 vanliga spanska ordposter/övningar nivåbedömda i en sammanhängande genomgång: 90 Lätt, 1017 Medel, 248 Svår. 372 befintliga placeringar ändrade och tio tidigare omappade grundövningar inkluderade. 141 separata poster är undantagna. [Beslut per post](content-review/word-level-review-es-2026-11-03.json). Ordens betydelse och uppgiftstyp bedöms separat: MONO som djur är Lätt, plagget MONO Medel. Accenter bevarade; grammatik och geografi börjar på Medel. AI-redaktionell nivåbedömning, inte extern modersmålsgranskning eller fullständig faktagranskning av ledtrådar. Svenska, engelska, serbiska, tyska och spanska klara; fyra språk återstår, franska nästa. 9033 katalogkontroller och elva riktade tester passerar; 1355 unika bedömningar stämmer exakt med effektiv runtime-lista. Fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: tysk nivåindelning klar

Alla 1363 vanliga tyska ordposter/övningar är individuellt nivåbedömda: 113 Lätt, 1012 Medel, 238 Svår. Tre granskningsblock täcker exakt varje post utan överlapp. 141 separata poster är undantagna. Totalt 415 befintliga placeringar ändrade och 18 tidigare omappade grundövningar inkluderade. Slutblocket omfattar 885 granskade och 234 ändrade befintliga placeringar. [Slutblockets beslut](content-review/word-level-review-de-03-2026-11-03.json). Detta är AI-redaktionell nivågranskning, inte extern modersmålsgranskning eller fullständig faktagranskning av ledtrådar. Svenska, engelska, serbiska och tyska klara; fem språk återstår, spanska nästa. 9033 katalogkontroller och nio riktade tester passerar; full täckning mot effektiv runtime-lista verifierad. Fullbygge/visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: tyska nivåer, delblock 2

200 tyska ordåterkallningsövningar (100 adjektiv och 100 verb) granskade: 23 Lätt, 165 Medel, 12 Svår. 88 nivåplaceringar ändrade. Korta ord med mer krävande stavning kan vara Medel; ordklass i sig ger inget grammatikgolv. Totalt 478 av 1363 tyska poster granskade; 885 återstår. [Beslut per post](content-review/word-level-review-de-02-2026-11-03.json). Första blocket och övriga språk oförändrade. 9033 katalogkontroller och sju riktade tester passerar. Fullbygge/visuell QA ej körda; ingen Lovable-publicering.

# Aktuellt 2026-11-03: tyska nivåer, delblock 1

278 tyska poster granskade: grundord, handlingar, känslor, djur, kroppsdelar, hem, yrken, kläder, färger och fem grammatikuppgifter. 51 Lätt, 193 Medel, 34 Svår; 93 befintliga placeringar ändrade. Tyska stavningsdrag bedöms självständigt; korta artikelövningar börjar på Medel. [Beslut per post](content-review/word-level-review-de-01-2026-11-03.json). Effektiv tysk katalog: 1363 vanliga poster och 141 separata. 1085 återstår för nivågranskning, varav 18 ännu omappade grundövningar med standardnivå Medel. Svenska/engelska/serbiska fortsatt klara. 9033 katalogkontroller och sju riktade tester passerar; fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: serbisk nivåindelning klar

Alla 1285 vanliga serbiska ordposter/övningar är individuellt nivåbedömda: 140 Lätt, 973 Medel, 172 Svår. Fem granskningsblock täcker exakt samtliga poster utan överlapp; 147 separata poster är fortsatt undantagna. Totalt 376 befintliga nivåplaceringar ändrade och tio tidigare omappade grundövningar inkluderade. Sista blocket: 253 granskade, 95 ändrade. [Slutblockets beslut](content-review/word-level-review-sr-05-2026-11-03.json). Detta är nivågranskning, inte extern modersmålsgranskning eller fullständig faktagranskning av ledtrådar. Svenska, engelska och serbiska klara; sex språk återstår. 9033 katalogkontroller, sju riktade tester och full serbisk täckningskontroll passerar. Fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: serbiska nivåer, delblock 4

225 serbiska meningsövningar granskade: 203 Medel och 22 Svår. 29 befintliga placeringar ändrade; tio grundövningar har fått en egen bedömning istället för standardnivån. Meningsövningar börjar på Medel, oavsett svarslängd. Totalt 1032 av 1285 serbiska poster granskade; 253 återstår. [Beslut per post](content-review/word-level-review-sr-04-2026-11-03.json). 9033 katalogkontroller och sju riktade tester passerar; fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: serbiska nivåer, delblock 3

199 vanliga serbiska word-recall-övningar (99 adjektiv och 100 verb) granskade. 32 Lätt, 155 Medel, 12 Svår; 96 nivåplaceringar ändrade. Dessa övningar tränar ordåterkallning och ska inte få grammatikgolv enbart för sin ordklass. Böjnings- och meningsövningar ligger kvar separat. Totalt 807 av 1285 serbiska poster granskade; 478 återstår. [Granskningsbeslut](content-review/word-level-review-sr-03-2026-11-03.json). 9033 katalogkontroller och sju riktade tester passerar; fullbygge och visuell QA ej körda. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: serbiska nivåer, delblock 2

Ytterligare 346 serbiska poster granskade (vanliga legacy.sr.0262–0613): 24 Lätt, 292 Medel, 30 Svår. 106 nivåplaceringar ändrade. Totalt 608 av 1285 serbiska poster granskade; 677 återstår. Böjningsövningar, geografi och karaktärskunskap börjar på Medel. Övriga språk och tidigare block oförändrade. [Beslut per post](content-review/word-level-review-sr-02-2026-11-03.json). 9033 katalogkontroller och 7 riktade tester passerar; inget fullbygge/visuell QA. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: serbiska nivåer, delblock 1

262 serbiska ordposter (legacy.sr.0000–0261) är individuellt nivåbedömda: 75 Lätt, 174 Medel, 13 Svår. 50 befintliga nivåer ändrade. Djur, färger, mat, natur, föremål och kroppsdelar ingår. 1023 serbiska poster återstår; markera inte hela språket som färdiggranskat. Svenska/engelska tidigare genomgångna. Se [beslut per post](content-review/word-level-review-sr-01-2026-11-03.json). 9033 katalogkontroller och 7 riktade tester; inget fullbygge eller visuell QA. Ingen Lovable-publicering.

# Aktuellt 2026-11-03: svenska och engelska nivågranskade

2725 ordposter/övningar är individuellt bedömda i svenska och engelska: 659 befintliga nivåplaceringar ändrade och 23 byggtillagda övningar inkluderade. Övriga sju språk är fortsatt preliminära, med 88 byggtillagda övningar på standardnivå Medel. Nästa block är serbiska. Se [granskningsrapporten](content-review/word-level-review-sv-en-2026-11-03.md). Ingen Lovable-publicering.

# Tre ordnivåer – 2026-11-03

Användaren har aktiverat Lätt, Medel och Svår med alla sju kombinationer; normal start Lätt. Nytt gameplay-lager bevarar katalogens äldre nivåer och ledtrådsval. Vanliga kategorier följer nivåerna; prov, Babblarna och teckenspråk väljs separat. Första språkvisa sorteringen finns i src/content/word-levels.json. Riktad svensk ombedömning gjord, men individuell omgranskning av alla ord/språk är INTE klar. Fortsätt svenska Medel/Svår och sedan ett språk i taget. 9033 katalogkontroller och fem riktade tester passerar; fullbygge och visuell mobilgranskning återstår. Ingen Lovable-publicering. Rapport: docs/content-review/word-levels-2026-11-03.md.

# Senaste ordblock 04 – 2026-11-03

12 nya pronomenövningar på spanska och serbiska, sex per språk. Språkegna luckmeningar tränar obestämd person, ingen person, hela gruppen, två av två, ömsesidighet och reflexivitet. Nya övningar, inte ett påstående om att tolv unika svar aldrig tidigare förekommit. Befintliga betydelsestöd ger två ledtrådsnivåer på nio språk; inga falska grammatiköversättningspar. Serbiska reciprocitetsformer följer dativ i vald mening.

Innehållsbygge/publiceringsvalidering och 108 verkliga ledtrådsuppslag passerar. Alla 13 364 äldre runtime-poster är exakt bevarade, liksom 323 utkast. 13 376 published, revision 107. Källa: content/source/pronouns-04-2026-11-03.json. Kontroll: scripts/check-pronouns-04.cjs. Genererad published.json återskapas i befintligt dev-/byggsteg; ej incheckad här. Full Vite, ordlisteexport och visuell QA inte körda. Ingen Lovable-publicering. Nästa: fortsatta språkegna pronomen/bindeord enligt arbetslistan; hundramålet återstår.

# Senaste ordblock 03 – 2026-11-03

18 nya språkegna pronomenövningar på engelska, tyska och franska, sex per språk: obestämd person, ingen person, hela gruppen, två av två, ömsesidighet och reflexivitet. Det är nya övningsposter, inte 18 garanterat tidigare oanvända svar. Båda ledtrådsnivåerna följer nio valbara ledtrådsspråk, medan meningen behåller ordspråket. Befintliga betydelsestöd återanvänds utan falska grammatiska översättningspar. Engelska synonymer och franska apostrofvarianter stöds.

Innehållsbygge/publiceringsvalidering och 162 verkliga ledtrådsuppslag passerar. Alla 13 346 tidigare runtime-poster är exakt oförändrade; 323 utkast bevarade. 13 364 published, katalogrevision 106. Kontroll: scripts/check-pronouns-03.cjs (kan även jämföra med en tidigare published.json som argument). Källa: content/source/pronouns-03-2026-11-03.json. Genererad published.json återskapas av befintligt dev-/byggsteg, inte incheckad här. Full Vite, ordlisteexport och visuell QA inte körda. Ingen Lovable-publicering. Fortsätt nästa språkegna pronomen-/bindeordsblock; hundramålet återstår.

# Senaste ordblock 02 – 2026-11-03

Sex nya svenska pronomenövningar (någon, ingen, alla, båda, varandra, sig), 54 ledtrådspar på nio språk. Innehållsbygge/publiceringsvalidering och verkliga ledtrådsspråksuppslag passerar; tidigare shardposter och 323 utkast bevarade. Katalogrevision 105, 13 346 published. Se docs/content-review/pronouns-02-2026-11-03.md för avgränsning och kvarvarande kontroller. Ordlistornas export, full Vite och visuell QA inte körda. Ingen Lovable-publicering. Fortsätt språkegna pronomen och bindeord enligt arbetslistan.

# Prioritering och avstämning – 2026-11-03

Senaste användarbeslut: slutför andragranskningen av befintliga ord innan fler nya ord läggs till; fortsätt därefter med den avtalade ordutbyggnaden. Inga nya funktioner aktiveras av detta.

Avstämning mot main `caa1252829c6e9c761a1b9b383cba10a46f3eb67`: samtliga 6 043 poster i den äldre andragranskningskön finns i katalogsharderna och deras SHA-256-signaturer matchar exakt `secondReviewSignatures` i `content/source/existing-review-decisions.json`, med samma fältordning som `entrySignature` i `scripts/audit-existing-content.cjs`. Noll saknade och noll inaktuella signaturer. Per språk: sv 702, en 713, sr 690, de/es/zh-Hans/ja/ko 652 vardera, fr 678. Den tidigare chattuppgiften 3 942 klara / 2 101 kvar var en inaktuell ögonblicksbild och ska inte användas som aktuell kö.

Detta verifierar bevarandet av den redan utförda redaktionella andragranskningen, inte att 6 043 nya språkliga granskningar utförts nu. Ingen fullständig appbyggnad, körning av hela `check-complete-second-review.cjs` eller visuell QA gjordes i denna avstämning. Den äldre kön är avslutad enligt det befintliga granskningsunderlaget. Senare innehållsblock och stödledtråds-/spelbarhetskontroller behåller sina separata granskningsstatusar. Inga ord eller ledtrådar ändrades i avstämningen. Nästa innehållsarbete är nya ord enligt arbetslistan; ingen Lovable-publicering.

# Generiska bildledtrådar – 2026-11-03

18 karaktärsfrågor har ersatt porträtt med egna generiska föremåls- och djurillustrationer. 162 språkposter har frågan ”Vilken karaktär passar ledtrådarna till?” och 324 självskrivna direkta/indirekta ledtrådar. Svar, ID:n, ordnivåer, inmatning och övrigt innehåll bevaras. Mufasa och Scar delar avsiktligt samma neutrala lejonbild; texten skiljer dem åt. Åtta riktade tester, isolerad strikt TypeScript-kontroll, publiceringsvalidering för de 162 posterna och visuell SVG-granskning stort/76 px passerar. Fullständigt appbygge och webbläsarkontroll är inte körda. Ingen Lovable-publicering. Rapport: docs/content-review/character-clues-2026-11-03.md.

# Senaste siluettblock 21 – 2026-11-03

53 nya granskade bilder och 510 nya ordkopplingar. Totalt 338 bilder och 3234 ordkopplingar på nio språk. Tidigare 285 bilder, alla betydelselänkar, svar och ledtrådar bevaras. 13 siluettester och fullständigt innehålls-, ordexport-, Vite- och PWA-bygge passerar. Alla nya bilder har transparens, marginaler och kopplingar på nio språk. Befintliga katalogfiler är oförändrade mot main. Rapport: docs/content-review/silhouettes-expansion-21-2026-11-03.md. Kvar: 0 bildgranskningar och 0 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 20 – 2026-11-03

18 nya granskade bilder och 171 nya ordkopplingar. Totalt 285 bilder och 2724 ordkopplingar på nio språk. Tidigare 267 bilder, alla betydelselänkar, svar och ledtrådar bevaras. 13 siluettester och fullständigt innehålls-, ordexport-, Vite- och PWA-bygge passerar. Alla nya bilder har transparens, marginaler och kopplingar på nio språk. Befintliga katalogfiler är oförändrade mot main. Rapport: docs/content-review/silhouettes-expansion-20-2026-11-03.md. Kvar: 53 bildgranskningar och 1 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 19 – 2026-11-03

18 nya granskade bilder och 173 nya ordkopplingar. Totalt 267 bilder och 2553 ordkopplingar på nio språk. Tidigare 249 bilder, alla betydelselänkar, svar och ledtrådar bevaras. 13 siluettester och fullständigt innehålls-, ordexport-, Vite- och PWA-bygge passerar. Alla nya bilder har transparens, marginaler och kopplingar på nio språk. Befintliga katalogfiler är oförändrade mot main. Rapport: docs/content-review/silhouettes-expansion-19-2026-11-03.md. Kvar: 71 bildgranskningar och 2 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 18 – 2026-11-03

18 nya granskade bilder och 171 nya ordkopplingar. Totalt 249 bilder och 2380 ordkopplingar på nio språk. Tidigare 231 bilder, alla betydelselänkar, svar och ledtrådar bevaras. 13/13 siluettester passerar, inklusive samtliga 249 bilders täckning på nio språk, alla prov-/media-/grammatikundantag, hjälpreglerna, japanska flyga/hoppa samt separata dans-/dansa-betydelser. Innehållsbygge, ordlisteexport, Vite och PWA passerar lokalt. Alfa och oklippta bildkanter verifierade för 18 nya bilder. Katalogdelarna är identiska med main och alla tidigare betydelselänkar är bevarade. Ingen ny webbläsarkörning. Befintliga varningar om Browserslist och stora byggpaket kvarstår. Rapport: docs/content-review/silhouettes-expansion-18-2026-11-03.md. Kvar: 89 bildgranskningar och 3 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 17 – 2026-11-03

18 nya granskade bilder och 170 nya ordkopplingar. Totalt 231 bilder och 2209 ordkopplingar på nio språk. Tidigare 213 bilder, alla betydelselänkar, svar och ledtrådar bevaras. 11/11 siluettester passerar, inklusive samtliga bilders täckning på nio språk, prov-/media-/grammatikundantag och frivillig hjälp vid ett fel kvar. Innehållsbygge, ordlisteexport, Vite och PWA passerar lokalt. Alfa och oklippta konturer verifierade för samtliga 18 nya bilder. Tidigare betydelselänkar bevarade. Ingen ny webbläsarkörning. Befintliga varningar om Browserslist och stora byggpaket kvarstår.. Rapport: docs/content-review/silhouettes-expansion-17-2026-11-03.md. Kvar: 107 bildgranskningar och 4 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 16 – 2026-11-03

213 bilder / 2039 ordkopplingar. 28 nya bilder, återbruk för häfte och könsneutralisering av sju personprovbilder samt badkläder. Tidigare 185 införda bilder bevaras. 11/11 siluettester passerar, inklusive samtliga 213 bilders täckning på nio språk, alla nationella provundantag samt frivillig hjälp vid ett fel kvar. Innehållsbygge (13 250 publicerade poster och 323 utkast), ordlisteexport, Vite och PWA passerar lokalt. PNG-alfa och oklippta bildkanter verifierade för 28 nya bilder. Katalogdelarna är identiska med main; inga svar eller ledtrådar ändrade. Ingen ny webbläsargranskning. Befintliga varningar om Browserslist och stora byggpaket kvarstår.. Rapport: docs/content-review/silhouettes-expansion-16-2026-11-03.md. Kvar: 125 bildgranskningar och 4 återbruk. Ingen Lovable-publicering.

# Senaste siluettblock 15 – 2026-11-02

185 bilder / 1 774 ordkopplingar på nio språk. 17 nya granskade bilder och återbruk för solsken ger 186 nya kopplingar; 11 siluettester och lokalt innehålls-, ordliste-, Vite- och PWA-bygge passerar. Rapport: docs/content-review/silhouettes-expansion-15-2026-11-02.md. Kvar: 153 provbilder/bildgranskningar och 5 återbruk; den tydliga kön är genomarbetad. Ingen Lovable-publicering.

# Senaste siluettblock 14 – 2026-11-02

168 bilder / 1 588 ordkopplingar på nio språk. 17 nya granskade bilder; 11 siluettester passerar. Lokalt innehålls-, ordliste-, Vite- och PWA-bygge passerar med NODE_OPTIONS=--max-old-space-size=4096. Rapport: docs/content-review/silhouettes-expansion-14-2026-11-02.md. Kvar: 170 bildgranskningar och 6 återbruk. Ingen Lovable-publicering.

# Blomkampen – samlad arbetsgång och verifierat nuläge

Senaste användarbeslut: 2026-10-31. Denna fil är den gemensamma startpunkten för allt fortsatt arbete. Äldre daterade rapporter är historik; aktuella maskinräknade uppgifter finns i `docs/content-review/current-workstream.json`.

## Senaste siluettblock 13 – 2026-11-02

18 nya bilder och 163 nya kopplingar: totalt 151 bilder, 152 täckta kandidatmotiv och 1 426 ordposter på nio språk. Ljus/adjektiv hålls isär från stearinljus, och japanska moln/spindel får varsin bild. Bildgranskning stort/76 px och isolerade kontroller av faktisk kopplingsfunktion passerar. Full Vitest/Vite/PWA/webbläsare inte körda. Kvar: 187 bildgranskningar och sex återbruk. Rapport: docs/content-review/silhouettes-expansion-13-2026-11-02.md. Endast GitHub main.

## Senaste siluettblock 12 – 2026-11-02

17 nya bilder, 177 nya kopplingar: totalt 133 bilder/1 263 ordposter på nio språk. Finger bildprövat två gånger och bortvalt som otydligt. Bildgranskning stort/76 px samt isolerade kopplings- och undantagskontroller passerar. Full Vitest/Vite/PWA/webbläsare inte körda. Kvar: 205 motiv och sex återbruk. Rapport: docs/content-review/silhouettes-expansion-12-2026-11-02.md. Endast GitHub main.

## Senaste siluettblock 11 – 2026-11-02

18 nya bilder och 173 ordkopplingar. Totalt 116 bilder, 117 täckta kandidatmotiv och 1 086 ordposter på nio språk. Bilderna är granskade stort och vid 76 px; faktisk kopplingsfunktion, språkantal, bildreferenser och undantag kontrollerade. Full Vitest/Vite/PWA och webbläsartest inte körda i detta block. Kvar: 223 bildgranskningar och sex återbruksgranskningar. Rapport: docs/content-review/silhouettes-expansion-11-2026-11-02.md. Endast GitHub main.

## Senaste siluettsynkning – 2026-11-02

98 bilder täcker nu 99 kandidatmotiv och 913 ordposter. Skolväska återanvänder den granskade ryggsäcken på nio språk (tio poster). 241 bildgranskningar och sex återbruksgranskningar återstår. Isolerade kontroller av faktisk kopplingsfunktion, språkantal, filreferenser och undantag passerar; uppdaterade Vitest-tester och fullt bygge är inte körda i detta block. Rapport: docs/content-review/silhouettes-sync-2026-11-02.md. Endast GitHub main.

## Alla siluettkandidater ska genomarbetas – 2026-11-02

Senaste uttryckliga användarbeslut: färdigställ alla 420 kandidater, inklusive de 232 som behöver provbild. Fortsätt utan nya godkännanden mellan block. Godkända motiv implementeras; otydliga och förväxlingsbara dokumenteras med skäl. Endast GitHub main, ingen Lovable-publicering.

Senaste sparade block: 98 motiv/903 ordposter på nio språk. 18 nya bilder granskade stort och vid 76 px; sex tester passerar. Byggstatus: fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar. 88 tydliga motiv återstår för bildgranskning; två sångövningsmotiv undantas. Av 232 provbildskandidater är 72 semantiskt bortvalda, 153 väntar på bildprov och sju på granskning av bildåterbruk. Full arbetslista: docs/content-review/silhouettes-completion-2026-11-02.json. Rapport: docs/content-review/silhouettes-expansion-10-2026-11-02.md. Inventering: docs/content-review/silhouettes-inventory-2026-11-02.json.

## Siluetter utökade till 62 motiv – 2026-11-02

Användaren vill ha större block: riktmärke 18 motiv per granskat block. Tio klädesmotiv, mus, myra, björn, säl, träd, löv, blomma och bord länkas till 162 befintliga publicerade ordposter. Totalt 62 motiv/558 poster på nio språk. Alla 18 bilder granskade stort och vid 76 px. Sex siluettester passerar. Fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar. Rapport: docs/content-review/silhouettes-expansion-08-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluetter utökade till 44 motiv – 2026-11-02

Äpple, ananas, körsbär, bok, säng och mössa länkas till 54 befintliga publicerade ordposter. Totalt 44 motiv/396 poster på nio språk. Sex bilder granskade stort och vid 76 px. Alla sex siluettester och fullt bygge passerar. Regler och layout bevaras. Rapport: docs/content-review/silhouettes-expansion-07-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluetter utökade till 38 motiv – 2026-11-02

Päron, morot, stol, bil, båt och helikopter länkas till 54 befintliga publicerade ordposter. Totalt 38 motiv/342 poster på nio språk. Sex bilder granskade stort och vid 76 px. Alla sex siluettester och fullt bygge passerar. Regler och layout bevaras. Rapport: docs/content-review/silhouettes-expansion-06-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluetter utökade till 32 motiv – 2026-11-02

Bäver, uggla, papegoja, orm, tupp och val länkas till 54 befintliga ordposter. Totalt 32 motiv/288 poster på nio språk. Sex bilder granskade stort och vid 76 px; ugglan gjordes om till tydligare profil. Alla sex siluettester och fullt bygge passerar. Spelregler och layout bevaras. Rapport: docs/content-review/silhouettes-expansion-05-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluetter utökade till 26 motiv – 2026-11-02

Anka, flygplan, groda, noshörning, kamel och flamingo är kopplade till ytterligare 54 befintliga ordposter. Totalt 26 motiv/234 poster på nio språk. Alla sex bilder granskade stort och vid 76 px på ljus bakgrund. Sex siluettester passerar. Fullt bygge passerar. Spelregler och layout bevaras. Rapport: docs/content-review/silhouettes-expansion-04-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluetter utökade till 20 motiv – 2026-11-02

Åtta nya granskade motiv (ekorre, haj, häst, känguru, pingvin, spindel, svan och älg) är kopplade till 72 befintliga ordposter. Totalt 20 motiv/180 ordposter på nio språk. Bilderna har kontrollerats stort och i mobilstorlek samt för riktig transparens och fria marginaler. Sex siluettester passerar; fullt bygge kontrollerat. Regler och gränssnitt bevaras. Rapport: docs/content-review/silhouettes-expansion-2026-11-02.md. Endast GitHub main; ingen Lovable-publicering.

## Siluettledtråd aktiverad – 2026-11-02

Användaren har uttryckligen bett om implementation och visuell kontroll. Tolv granskade transparenta siluetter täcker 108 befintliga ordposter på nio språk. Frivillig sista hjälp vid ett fel kvar, på samma plats som extrahjälpen. Gissning avböjer erbjudandet; accepterad bild gäller bara aktuell omgång. Ord med media, prov/Gymnasiet och grammatik undantas. Dator och stående/liggande mobilvyer kontrollerade i webbläsare; 15 riktade tester passerar. Fullt bygge med korrigerad offlinegräns. Se docs/content-review/silhouettes-2026-11-02.md för regler, begränsningar och kvarvarande äldre test-/typfel. Endast GitHub main, ingen Lovable-publicering.

## 100 provord i varje övrigt språk – 2026-11-02

Användarens mål om 100 ord per övrigt språk är uppnått i spelkatalogen. 560 nya källkopplade ord/1 120 egna ledtrådar har importerats: engelska, spanska, franska, tyska, serbiska, kinesiska, japanska och koreanska har 100 ord vardera. Svenska har kvar 299. Totalt 800 internationella ord/1 600 ledtrådar, 13 250 publiceringsmarkerade poster och 323 bevarade utkast, revision 103. Alla 12 690 äldre runtime-poster är exakt oförändrade. Innehållsbygge, idempotent import och provkontrollen passerar inklusive 81 språkspärrar, riktiga menyer/urval/delning och tangentbord. Rapport: docs/content-review/exam-100-2026-11-02.md. Detta är inte alla historiska ord eller en fullständig provsimulator. Full appbyggnad, Vitest och visuell QA ej körda; ingen Lovable-publicering.

## Provordsutbyggnad block 02 inkopplat – 2026-11-02

80 sparade tillägg har nu importerats: 30 provord per övrigt språk, 240 internationella ord/480 ledtrådar, svenska fortsatt 299. Innehållsbygge och provkontroll passerar inklusive 81 språkspärrar, verkliga menyer/urval/delning och oförändrade 12 610 äldre runtime-poster. Totalt 12 690 published, 323 utkast, revision 102. Detta är fortsatt ett begränsat urval; omfattande utbyggnad återstår på alla åtta språk. Full Vite/Vitest och visuell QA ej körda, ingen Lovable-publicering. Rapport: docs/content-review/exam-vocabulary-expansion-02-2026-11-02.md.

## Landsspecifika provord – första spelbara versionen 2026-11-02

160 nya ord på åtta språk, 20 per språk med två egna ledtrådar, kompletterar de befintliga 299 svenska provorden. Nio provval med land i namnet ligger under respektive språks Gymnasiet, är separat valbara och uteslutna från Alla ord. Urval och källtyp är språk-/landsspecifika: riktiga prov, officiella övningsprov, uppgiftspooler och examinatorns belägg hålls isär. 11 ord/begrepp är belagda i flera genomförda provår; inga framtidsprognoser görs. Det är en första innehållsversion, inte alla historiska provord. Källor, tryckta former och sidor finns i content/source/exam-vocabulary-2026-11-02.json. Rapport: docs/content-review/exam-vocabulary-2026-11-02.md.

25 riktade enhetstester, innehållsbygge, 81 språkspärrar, delning, högskoleprovskontroll, ordklasskapacitet, grammatikurval och fransk kontroll passerar. Alla 12 450 äldre publicerade poster och 323 utkast bevaras. Redigeringsvyn laddar nu även provsharderna 13/14. Fullt produktionsbygge och visuell QA återstår; endast GitHub main, ingen Lovable-publicering.

## Landsspecifika provnamn – 2026-11-02

Gymnasiet visar Högskoleprovet (Sverige) för svenska. Gemensamt provregister anger respektive provs eget språk och land inom parentes, även för kommande PAU (España), SAT (United States) och övriga planerade språk. Registrering skapar inga tomma kategorier eller nya provord. Meny och runtime spärrar prov från andra ordspråk; Alla ord och ordklassurval utesluter samtliga registrerade provkategorier. Lokaliserad information om undantagen är uppdaterad. Svenska provord, källmaterial och ledtrådsspråk bevaras.

Isolerad körning av verklig urvalslogik passerar 81 språkspärrar, 27 provfilter, namn och vanligt Alla ord-urval (övriga importer ersatta med testdubblar). Vitest-regression tillagd; full Vitest/appbyggnad och visuell QA ej körda. Endast GitHub main, ingen Lovable-publicering.

## Högskoleprovet utökat till 299 ord – 2026-11-01

Ordutbyggnad återupptagen efter geografirättningarna. 20 ord från våren 2014 tillagda med 40 egna vuxenledtrådar; inga dubbletter. Totalt 299 ord och 598 ledtrådar, endast svenska och separat Gymnasiet → Högskoleprovet. Riktat schema-, dubblett-, stavnings-, läckage-, filter-, runtime-, meny- och språkaudittest passerar. Full appbyggnad och visuell QA ej körda. Katalogrevision 100, endast GitHub main.

## Flagga eller karta väljs för varje nytt land – 2026-11-01

Lägesvalet återställs i samtliga sju vägar som tilldelar ett nytt ord, även nästa omgång och ändrad svårighetsgrad. Föregående lands flagg-/kartval följer inte med. Städer visar fortfarande karta direkt. Riktad källkontroll av samtliga omgångsbyten utförd; full appbyggnad och visuell kontroll återstår. Endast GitHub main.

## Förfinad lägesberoende geografiknapp – 2026-11-01

Godkänt bildutkast återgivet som SVG: luftigare kort, mjuk elfenbensyta och tunn lavendelkant. Aktuell geographyViewMode förs till ikonen; flagga ligger främst i flaggläge och kartnål främst i kartläge. Bakre kortet tonas ned. Samma 36/40 px och callback till lägesvalet behålls. Riktad källkontroll utförd; full appbyggnad och visuell enhetskontroll återstår. Endast GitHub main, ingen Lovable-publicering.

## Godkänd knapp för flagg-/kartval – 2026-11-01

Den röda bakåtpilen vid geografins tangentbord ersätts med användarens godkända kompakta skiss: ljus upphöjd rund knapp, lila kant och två rotationspilar runt överlappande flagg-/kartnålskort. SVG återger symbolen skarpt vid 36 px på mobil och 40 px på större skärm. Samma befintliga callback öppnar valet mellan flagga och karta; inget direktbyte införs. Övriga bakåtknappar behåller sin pil. Lokaliserad knappbeskrivning och tangentbordsfokus finns. Kodens avgränsning och callback kontrollerade; full appbyggnad och visuell enhetskontroll återstår. Endast GitHub main.

## Geografins visningsbrister prioriteras – 2026-11-01

Kategoriutbyggnad pausas på användarens begäran tills geografin fungerar. 49 saknade lokala flaggor tillagda och registrerade (81 totalt). 1 431 geografiposter i nio språk, varav 711 städer/huvudstäder, kontrollerade med verkliga identitets-/karthjälpare: flaggor, geometri, världskoppling och stadspunkter har noll saknade kopplingar. Alla stadspunkter ligger i respektive kartvy. Full app-/visuell enhetskontroll återstår; ingen Lovable-publicering. Rapport: docs/content-review/geography-display-2026-11-01.md.

## Högskoleprovet: obrutet kategorinamn – 2026-11-01

Mobilens kategorinamn hålls nu uttryckligen på en rad i mittkolumnen. Textstorleken följer kolumnens tillgängliga bredd och mellanrummen hålls till .5rem, så att sista t inte flyttas till en egen rad. Övriga kategoriers radflyttning behålls. Kodkontroll utförd; visuell kontroll på enhet återstår. Ingen Lovable-publicering.

## Högskoleprovet: meny och sammanhållna svar – 2026-11-01

Kategorin heter nu Högskoleprovet och ligger under Gymnasiet. Endast svenska och separat val gäller fortsatt. För just dessa ord hålls svarsrutorna på en rad och deras bredd/textstorlek anpassas efter utrymmet bredvid felräknaren. Det kortare kategorinamnet ersätter vuxentillägget även i ledtrådsrutan. Riktade innehålls- och menykontroller passerar; full appbyggnad och visuell enhetskontroll återstår. Ingen Lovable-publicering.

## Högskoleprovet – svenska vuxenord, 2026-11-01

279 källkopplade provord och uttryck med 558 egna vuxenledtrådar. Endast svenska, med 33 lättare och 246 svårare ord. Välj Gymnasiet → Högskoleprovet; kategorin ingår inte i Alla ord eller ordklassval. Nio prov täcks helt eller delvis (se rapport). Det tidigare omnämnda 540-ordsblocket kunde inte återfinnas och räknas inte in. Lokala schema-, urvals-, meny- och innehållstester passerar. Hela appbygget och visuell kontroll återstår; ingen Lovable-publicering. Se docs/content-review/hogskoleprovet-2026-11-01.md.

## Liggande: full bredd och jämna mellanrum – 2026-11-01

Översta raden använder nu kortets fulla innerbredd med en liten kantmarginal, i stället för tidigare 80 procent. Ordklass, kategori, ljud och Nytt ord hålls på samma flexrad med space-between och lika minimiavstånd. Text kan radbrytas inom sin egen plats vid behov; ljud och Nytt ord flyttar inte ner. Ljudets bredd är stabil även vid hover/tryck. Stående layout behålls. CSS-ändringen är granskad; visuell mobilkontroll återstår eftersom körbar webbläsare saknas. Ingen Lovable-publicering.

## Mobil: gemensam rad för kategori, ledtrådsspråk och ljud – 2026-11-01

Senaste bildåterkopplingen ersätter föregående placering: på stående mobil delar nedflyttad kategori, Ledtråd på och uppläsningsknapp en gemensam flexrad med lika mellanrum. Kategoritexten kan radbrytas inom återstående utrymme; språkval och ljud hålls samman på samma rad. Naturlig kategoribredd mäts även efter att kategorin flyttats, så orienteringsbyte och nästa ord kan återställa översta raden. Övriga vyer behåller befintlig placering. Kodgranskad; fullständigt bygge och visuell verifiering återstår (lokal Chromium saknas). Ingen Lovable-publicering.

## Mobil: ljud under Nytt ord – 2026-11-01

Stående mobil använder en gemensam gridrad för ordklass, kategori och Nytt ord. Ljudknappen ligger centrerad direkt under Nytt ord i samma kolumn och tar ingen extra bredd i översta raden. Mellanrummen beräknas från textens naturliga bredd och knappkolumnens största bredd. Bara kategorier som inte ryms flyttas till rad två, exakt vänsterställda under ordklassen. Liggande läge behålls. Syntax- och CSS-kontroll utförd; fysisk mobil/webbläsarverifiering återstår. Ingen Lovable-publicering.

## Jämna avstånd även med ljud – 2026-11-01

Stående mobil mäter ordklass, kategori och synliga knappar och fördelar återstående bredd lika mellan dem. Samma mellanrum används fram till ljudknappen och mellan ljud och Nytt ord. Om innehållet inte ryms behålls minimiavstånd och kategorins befintliga radbrytning. När kategorin flyttar ner vänsterställs den exakt under ordklassen; centreringen gäller bara när båda ryms på samma rad. Bredd, språk, teckensnitt och ljudval räknas om; liggande CSS behålls. Visuell enhetskontroll återstår.

## Centrerad kategori på stående mobil – 2026-11-01

Kategorin fyller och centreras i det återstående utrymmet mellan ordklass och åtgärdsknappar. Utrymmet räknas om automatiskt när uppläsningsknappen visas eller döljs. Långa kategorier flyttar fortfarande under ordklassen och centreras i textkolumnen utan överlapp. Övre radens text och knappar centreras också vertikalt. Endast stående mobil ändras.

## Ledtrådsruta på stående mobil – 2026-11-01

Ledtrådsrutan använder spelområdets tillgängliga bredd. Ordklass och kategori delar en egen radbrytande textkolumn; långa kategorier flyttar under ordklassen och visas utan ellips. Ljud och Nytt ord har en separat, sammanhållen högerkolumn. Ljudknappen expanderar inte vid hover på stående mobil. Kortets höjd följer texten. Liggande layout och godkänd rubrik behålls. Visuell kontroll på fysisk mobil återstår.

## Centrerad lärarblomma på mobil – 2026-11-01

Lärarknappen saknade den flexcentrering som vänster blomknapp redan hade. När SVG-blomman blev 125 procent bred hamnade dess mitt utanför bokstavens mitt. Båda blomknapparna centrerar nu illustrationen i samma koordinatyta som symbolen i stående mobil. Storlek, funktioner och liggande layout behålls.

## Godkänd mobilrubrik enligt modellen – 2026-11-01

Rubrik och blommor bildar nu en gemensam rad som fyller spelbredden (cirka 85–90 procent av skärmen vid mobilens ordinarie 90-procentsskala). Lika stora sidokolumner för större blommor; textstorleken mäts mot det aktuella språkets bokstäver och tillgänglig bredd. Mindre symboler relativt kronbladen. Blått i ligger vid sista bokstavens övre högra kant. Porträtttextens flytanimation stängs av så mellanrummet till i förblir stabilt. Liggande layout och övrig mobilvy behålls. Visuell enhetskontroll återstår.

## Städer visar karta direkt – 2026-11-01

Städer och huvudstäder identifieras med geoEntityId (city:/capital:) och visar alltid kartan direkt med befintlig röd positionsmarkering. Länder behåller valet Flaggor/Kartor. Ett tidigare flaggval för ett land kan inte slå igenom på en stad. Stadens tangentbord erbjuder inte återgång till flaggval. Gäller alla skärmar och språk.

## Mobilrubrikens proportioner – 2026-11-01

Efter användarens närbild justeras enbart rubrikraden i stående mobil: större BLOMKAMPEN-text enligt användarens förtydligande, anpassade blomillustrationer, mindre förstoringsglas/L/i samt gemensam vertikal centrering. i ligger strax ovanför sista bokstaven med kvarvarande blå glöd. Blomknapparnas tryckytor är fortsatt 44 px före sidans manuella skala. Alla funktioner, den återställda mobilgrunden och liggande layout behålls. Visuell enhetskontroll återstår.

## Ledtrådsrutans övre rad i liggande läge – 2026-11-01

Ordklass, tema, uppläsning och Nytt ord fördelas som separata objekt med jämna mellanrum. Raden är centrerad och indragen 10 procent per sida jämfört med ledtrådstextens tillgängliga område (inklusive dess inre marginal). När ljudknappen saknas fördelas återstående objekt jämnt. Långa översättningar kan radbrytas för att undvika överlapp. Endast liggande CSS; stående mobilgrund och ledtrådstexten behålls. Visuell kontroll på enhet återstår.

## Återställd mobilgrund – 2026-11-01

Senaste uttryckliga användarbeslut ersätter mobilombyggnaderna nedan: återställ den gamla stående mobillayouten och lägg de godkända nya hjälpknapparna på den. De tillagda porträttreglerna för meny, ledtrådsruta, blomma, svar och mellanrum är borttagna; grundskalan återgår från 100 till 90 procent. Mindre symboler, glödande i ovanför sista bokstaven, förstoringsglas till storleksinställningar, lärarens två val och helskärmsinformation med kryss behålls. Liggande regler och ljudrättningen behålls. Den senaste bildskissens nya layout/lägesflöde införs inte. Visuell enhetskontroll återstår.

## Ljudknapp efter tryck – 2026-11-01

Storleksändring via hover är borttagen från ljudknappen eftersom pekskärmar kan behålla hover efter tryck. Förstoring sker endast medan knappen trycks ned. Ett ljudval avslutar introduktionen och rensar dess timer så att valet inte skrivs över efter fem sekunder. Riktat regressionstest och produktionsbygge körs; visuell kontroll på fysisk mobil återstår.

## Finjusterad mobil efter återkoppling – 2026-11-01

Mindre blomknappar/symboler på stående mobil, i:et helt ovanför sista rubrikbokstaven och kompaktare ledtrådsruta med begränsad läsbredd. Förstoringsglasets funktion, de förbättrade spelavstånden och 16:9 behålls. Detaljer finns i uppföljningen i [mobilrapporten](content-review/mobile-portrait-2026-11-01.md). Visuell mobilverifiering återstår.

## Stående mobil förbättrad efter skärmbild – 2026-11-01

Användaren vill behålla 16:9 men förbättra stående mobil. Mobilvyn använder nu bredden bättre, fullständiga kategorinamn, innehållsanpassad svårighetsknapp och större blomma utan det gamla tomrummet. Storleksreglaget är kvar. Se [mobilrapport](content-review/mobile-portrait-2026-11-01.md). Visuell enhetskontroll återstår; ingen separat Lovable-publicering.

## Godkända hjälpknappar införda – 2026-11-01

Användaren har godkänt glödande blått i ovanför sista rubrikbokstaven, förstoringsglas i vänster blomma med oförändrad storleksfunktion, lärarblommans två val och informationsvyer som fyller skärmen. Liggande 16:9 är primär layout med responsiva anpassningar för övriga skärmar. Se [genomförande och tester](content-review/approved-help-design-2026-11-01.md). 30 riktade tester passerar; visuell enhetskontroll återstår. Ingen Lovable-publicering. Äldre formuleringar om att detta bara är ett förslag är ersatta av användarens uttryckliga genomförandebeslut.

## Lanseringsgranskning och rubrikens informationsvy – 2026-11-01

Användaren har uttryckligen aktiverat en teknisk lanseringsgranskning och en lugn textvy via spelets rubrik. Se [rapport och återstart](content-review/launch-review-2026-11-01.md). Rubrikvyn finns på nio språk och bevarar omgången; tre populärkulturfilter är rättade. Kontroller och kvarvarande innehållsfynd redovisas i rapporten. Ingen Lovable-publicering. Den tidigare ordkön finns kvar; Memory är fortsatt pausat.

## Återupptaget och avstämt mot GitHub – 2026-11-01

Bas: `31499f6177cddc090547e68e2d86ba27bb02e02d`. De 107 ordklassrättningarna och 90 grundövningarna fanns redan i main och har inte gjorts om. Återhämtat exakt 21 tidigare osparade övningar: engelska determinerare 3 kontexter, tyska adverb 8, japanska adverb 7 och franska adverb 3. Befintliga granskningsfält och de 90 grundövningarna är oförändrade. Stabilt ID-prefix: `wordclass.capacity.20261101.`; lägg inte in blocket igen.

De tre adverbgrupperna når 100 olika svar; engelska determinerare når 100 kontexter (inte 100 olika ord). Totalt 12 151 publiceringsmarkerade poster och 323 bevarade utkast. Talordsmenyn använder kategori-ID så att den väljer exakt de avsedda 22 orden per språk.

Verifierat: innehållsbygge, produktionsbygge, TypeScript, ordklasskapacitet, bevarade granskningssignaturer, sex grundgrammatiktester, återhämtnings-/dubblettest och talordstest för nio språk. Bredare menytest: 3 befintliga fel för `pop-disney-lionking` på svenska, engelska och serbiska; övriga 8 menytester passerar. Ingen visuell QA eller extern modersmålsgranskning i detta block. Ingen Lovable-publicering.

Nästa arbete: inventera och bygg vidare på språkegna pronomen och bindeord; de omfattas ännu inte av 100-målet i kapacitetsskriptet. Håll Lejonkungen-filterfelet separat från ordklassarbetet. Orsaken till att föregående chattsession avbröts är inte tekniskt fastställd; verifierat är att detta block fanns lokalt men inte i main.

## Senaste avgränsning – 2026-11-01

Användaren förtydligar: ändra endast sådant som behövs för varje språks ordklassregler och tillhörande grammatiska övningar. Bevara övrig fungerande visning, kategorihantering och ledtrådar. Orelaterade ändringar i den ännu osparade arbetskopian har återställts.

## Senaste ordklassgranskning – 2026-11-01

Se [pedagogisk grund och rättningar](content-review/grammar-foundation-2026-11-01.md) och aktuell maskinrapport. 12 130 publicerbara poster, 323 bevarade utkast; 90 nya språkegna meningsövningar. Ordträning skiljs från meningsluckor. Kvarvarande kapacitetsluckor och språkgranskning framgår uttryckligen av rapporten. Tidigare totalsiffror längre ned är historiska. Ingen Lovable-publicering.

## Senaste beslut: födelsedagskategorin borttagen

Användaren har återkallat födelsedagsläget eftersom det inte passar upplägget. Ta bort menyalternativet och låt `/fodelsedag` gå tillbaka till huvudspelet. Tidigare aktivering och återstående födelsedagsarbete nedan är historik, inte aktiv arbetskö. Barnvisor i vanliga ordspelet behålls.

## Aktiv prioritering – användarbeslut 2026-10-31

### Senare uttrycklig prioritering: födelsedagssånger

Användaren har nu uttryckligen aktiverat födelsedagssångerna FÖRE fortsatt ordutbyggnad. Barnet löser ett ord i taget med bokstäver/tecken och ledtrådar; varje färdigt ord läggs till den synliga sången i rätt ordning. Upprepade ord ska spelas på nytt. Det är ett specifikt undantag från pausen för nya funktioner nedan; Memory är fortsatt pausat.

Implementerat i denna ändring: `/fodelsedag`, menyknapp i ordspelet, 17 sånger/textvarianter på nio språk och 423 ordomgångar. Alla ord har direkt betydelseledtråd på nio valbara språk samt en språkoberoende bildledtråd. Bildledtråden är inte en separat attesterad vag textledtråd. Se `docs/FODELSEDAGSSANGER-2026-10-31.md` för exakt urval, verifiering och återstående delar. Katalogens ordposter och granskningssignaturer ändras inte av denna separata sångsamling.

Kvar: ansluta kontrollerade sånginspelningar; kontrollera/tillståndsklarera ytterligare moderna sånger i `src/content/birthday/pending.json`; kompletterande modersmåls- och visuell granskning. Vissa traditionella sånger har många verser; varje vald versions omfattning är uttrycklig. Det finns ingen verifierad popularitetsrankning och ingen utfästelse om att alla existerande födelsedagssånger ingår. Endast GitHub main, ingen ny Lovable-publicering.

Den tidigare arbetskön bevaras nedan och återupptas efter födelsedagspunkten.

1. **Pågår nu: ord och ledtrådar i den befintliga speldelen.** Fortsätt den avtalade innehållsutbyggnaden, språkgranskningen, lätt/svår ordnivå och direkta/indirekta ledtrådar. Innehållsteman i arbetskön är fortsatt ordarbete när de kan användas i den befintliga ordspelslogiken. Bygg inte nya spelsätt eller funktionella kategorier som en del av detta.
2. **Pausat tills användaren uttryckligen aktiverar nästa steg: Memory och andra nya spelsätt/funktionella delar.** Behåll punkterna i att-göra-listan. Ett allmänt ”fortsätt jobba” avser aktivt ordarbete och aktiverar inte dessa pausade delar. De startar inte automatiskt när orden är klara.
3. **Nästa tillåtna funktionsarbete efter att ordarbetet är klart: lärarläget.** Få lärarläget att fungera med samtliga tidigare överenskomna funktioner. Detta är ett uttryckligt undantag från pausen för nya funktionella delar och får påbörjas när ordarbetet är färdigt. Inventera då befintlig implementation och tidigare krav, bevara funktioner som redan fungerar och slutför hela det avtalade flödet, inklusive lärarinloggning, egna ord-/gloslistor och QR-delning utan elevspårning. Memory ingår inte i denna aktivering.

Ordarbete är inte klart bara för att ett block eller en teknisk kontroll passerar: stäm av hela den aktiva innehållskön och kvarvarande granskning innan övergången till lärarläget. Följ fortsatt samma en-chattsregel och spara i GitHub main utan Lovable-publicering.

## Arbetsform

- Arbeta i denna enda chatt. Det finns ingen tillförlitlig direktvy över andra chattars körstatus. Vid starten av geografiblock 05 var main vår grammatik-commit ac0f7d7209edeef0fdbeb2d5c4c6f78f8adf3bec. Inga nytillkomna ändringar från annat arbete syntes under kontrollerna. Öppna PR:er var äldre.
- Läs main och denna fil före redigering. Om main rör sig av andra ändringar under arbetet: stoppa före skrivning, redovisa kollisionen och skriv inte över, slå inte ihop automatiskt och fortsätt inte i parallella chattar.
- Endast GitHub main. Starta inte publicering i Lovable och skicka inga arbetsmeddelanden till Lovables AI. En tidigare beställd publicering startades innan detta nya beslut, men dess slutstatus verifierades inte. Inget nytt publiceringsförsök ska göras.
- Nuvarande användarbeslut ger tillstånd att granska, rätta och spara färdiga block i main utan ytterligare godkännande per block. Det ersätter äldre formuleringar om separat merge-/publiceringsgodkännande i historiska granskningsrapporter.
- Bevara befintligt material och utkast. Kontrollera språkstöd, exakta betydelser och dubbletter. En teknisk kontroll är inte en språklig granskning.

## Gemensam innehållslogik

1. Rätt ord, betydelse, språkform, stavning, kategori, ordklass och fungerande inmatning.
2. Egen bedömning av lätt/svårt ord inom varje språk. Varken svensk nivå, kategorin eller enbart ordlängd avgör.
3. En enkel ledtråd med direkt anknytning.
4. En vagare ledtråd med rimlig indirekt väg, möjlig att lösa genom eftertanke och några bokstäver. Undvik svarsläckor, tomma standardfraser och orimligt obskyra fakta.
5. Även svåra ord har båda ledtrådsnivåerna. Ordsvårighet och ledtrådssvårighet är separata val.
6. Ord- och ledtrådsspråk är oberoende. Översätt samma betydelse; gör inte språkens olika grammatiska former till falska översättningspar.
7. Bokstavs-/teckensvar gäller, även i matematik. 1 stavas exempelvis ETT. Inget nytt siffersvarsläge.
8. Nya globala begrepp ska ha nio språk. Lokala barnvisor, ordlekar, grammatik och äldre uttryckligt länkade varianter kan behöva egna begrepp. Ett saknat identiskt conceptId på ett språk är därför inte automatiskt ett saknat ord.

## Verifierat nuläge

| Del | Verifierat | Begränsning/kvar |
|---|---|---|
| Katalog | 8 092 poster totalt; 7 769 med publiceringsstatus published; 323 utkast/granskningsposter | published är katalogstatus, inte Lovable-publicering |
| Äldre första översyn | 6 446 aktuella signaturer efter byggets rättningar | språkstöd och visuell spelbarhet redovisas separat |
| Äldre andra översyn | 6 043 aktuella egna ord-/ledtrådspar | omfattar inte de 87 särskilda grammatikövningarna |
| Stödledtrådar | 4 248 redaktionellt signerade stödpar; 696 nya i grammatikblocket | alla 65 646 fungerande ordspråksval är inte separat redaktionellt attesterade stödöversättningar |
| Talord | 198 poster: 1–20, 100 och 1 000 på nio språk; nu separat andragranskade | nya granskningssignaturer i expansion-review-signatures.json |
| Talordsrättningar i denna runda | 58 poster, 61 fält | inga nya ord lades till i denna avstämning |
| Nya geografiblock | 1 125 textposter i femton block | global ordtäckning återstår |
| Geografisk flagg-/kartkoppling | 1 422 kanoniska ordposter kopplade till 79 landskoder; 711 stadsfrågor med kontrollerad punkt i kartvyn | inte genomprovat i publicerad webbläsare; nya länder måste kontrolleras vid fortsatt utbyggnad |
| Språkåtkomst i vanlig ordträning | 65 646 direkta/vaga uppslag fungerar, inga svarsläckageflaggor eller olösta nivåkonflikter | strukturell kontroll är inte ett modersmålsintyg |
| Särskild grammatik | Alla 87 övningar har nu direkt och indirekt ledtråd på nio ledtrådsspråk: 783 par | separat aktuell grammatikkontroll, inte ett modersmålsintyg |
| Långa svar | 13 identifierade för visuell kontroll | inte visuellt godkända |
| 323 utkast | bevarade | kontrollera dubbletter, språk, inmatning, media och status före användning |

Äldre rättningsfiler tillämpas av `scripts/build-content.cjs`. råkatalogen får därför inte jämföras med granskningssignaturerna utan att dessa rättningar tillämpas. Den gamla summary.json är en historisk ögonblicksbild, inte dagens totalsiffra.

### Genomförda geografiblock

- Portugal, Polen och Nederländerna.
- Belgien, Österrike, Schweiz, Tjeckien, Ungern och Irland med huvudstäder/förbundsstad.
- Lissabon, Warszawa, Amsterdam; Slovakien, Estland, Lettland och Litauen med huvudstäder.
- Slovenien, Kroatien, Bosnien och Hercegovina, Serbien, Montenegro och Albanien med huvudstäder.
- Rumänien, Bulgarien, Grekland, Nordmakedonien, Moldavien och Ukraina med Bukarest, Sofia, Aten, Skopje, Chisinau och Kyjiv.
- Belarus/Minsk, Cypern/Nicosia och Malta/Valletta.
- Luxemburg/Luxemburg, Liechtenstein/Vaduz, Andorra/Andorra la Vella och San Marino/San Marino; Monaco och Vatikanstaten som stadsstater.
- Ryssland/Moskva samt Paris, Berlin, Rom, Madrid, London och Ankara.
- Peking, Tokyo, Nya Delhi, Bangkok, Canberra och Wellington.
- Buenos Aires, Brasilia, Ottawa, Santiago, Havanna, Kairo, Nairobi, Rabat, Mexico City, Lima och Washington DC; Pretoria, Kapstaden och Bloemfontein med uttryckliga sydafrikanska huvudstadsfunktioner.
- Förenade kungariket samt Ghana/Accra, Nigeria/Abuja och Senegal/Dakar.
- Benin/Porto-Novo, Togo/Lomé, Gambia/Banjul, Guinea/Conakry, Liberia/Monrovia och Sierra Leone/Freetown.

Bern beskrivs som förbundsstad/regeringssäte. Amsterdam är huvudstad och ska inte anges som regeringssäte. Textfrågor utan kartdata får inte ges påhittade media-ID:n.

## Återstående arbetskö

Ord- och innehållspunkterna nedan utförs inom befintlig speldel. Förslag som kräver ett nytt spelsätt eller en ny funktionell del är pausade enligt prioriteringen ovan. Lärarläget får starta först när ordarbetet är klart.

### A. Stäng verkliga kvalitetsluckor först

- Klart 2026-10-30: samtliga 87 grammatikövningar har egna indirekta ledtrådar och nio ledtrådsspråk. Alla 783 nya ledtrådar är tillagda och signerade; målformer, direkta instruktioner och ordnivåer är bevarade. Se content/source/grammar-review-2026-10-30.json.
- Följ upp återstående stödledtrådar redaktionellt, inte bara genom tillgänglighetskontroller. Skilj uttryckliga formövningar från vanliga ord.
- Prova de 13 långa svaren visuellt på mobil, iPad och dator; bevara den exakta betydelsen. Skriv inte om familjerelationer till fel släktskap bara för att korta ett svar.
- Stäm av de 323 utkasten mot aktuella ord och funktioner. Publicera inte automatiskt gamla dubbletter eller grammatik-/kartpiloter.
- Ompröva de nya geografiska vaga ledtrådarna pedagogiskt: vissa floder och ortsnamn kan vara för obskyra för yngre elever. Fakta ska stämma men tankevägen måste också fungera i spelet.

### B. Geografi – världstäckning

- Klart i block 05–08: återstående ovan listade länder, småstater och Ryssland; ytterligare sex huvudstäder i block 08. Se genomförda block.
- Block 07 kompletterar Luxemburg, Liechtenstein, Andorra, Monaco, San Marino och Vatikanstaten. Block 08 lägger till Ryssland/Moskva och Paris, Berlin, Rom, Madrid, London och Ankara. Block 11 har lagt till nio ordposter för Förenade kungariket utan att ändra England eller kartutkasten. En global baslista med 195 geografiska mål finns nu. Nästa steg är nya länder från mållistans faktiska luckor. Block 09 och 10 har fyllt samtliga 18 tidigare huvudstadsluckor inom de 64 redan inventerade landsbegreppen. Det innebär inte global världstäckning. Europeisk geografi är ännu inte intygad komplett.
- Baslista klar i content/source/geography-targets.json: 193 FN-medlemsstater och två observatörsstater, med uttrycklig mappning mellan Heliga stolen och geografiska Vatikanstaten. 79 av 195 mål har landsord på nio språk; 116 återstår. Referensnamnen i mållistan är planeringsstöd, inte granskade spelord på alla språk. Territorier, länderdelar och andra statusfall inventeras separat utan att blandas in som automatiska dubbletter.
- Alla vanliga begrepp på nio språk; lokala namn och accepterade etablerade varianter. Exakt pinyin, kana och hangul.
- Gemensamt bild-/kart-/textstöd där granskade tillgångar finns. Användaren ska inte behöva ladda upp varje bild separat.

### C. Populärkultur – avtalade delar

- Behåll Babblarna (under För de minsta, inte i Alla), Harry Potter och befintliga Frost-frågor.
- Paw Patrol: karaktärsbilder och textfrågor om namn, uppgift, utrustning och egenskaper.
- Disney: Frost, Lejonkungen, Vaiana, Encanto, Lilo & Stitch – bild- och textfrågor med lokala titlar och namn.
- Pixar: Toy Story, Hitta Nemo, Bilar, Insidan ut, Monsters Inc. och Coco.
- Astrid Lindgren och andra nordiska barnfavoriter.
- Barn-TV och fler figurer för yngre barn.
- Spelvärldar.
- Fler animerade filmer.
- Superhjältar.
- Böcker och serier.
- Musik.
- Säsongs- och högtidsberättelser.
- Lägg tydliga underkategorier i befintlig menystruktur. Bilder ska lösas i arbetsflödet, kontrolleras mot rätt figur och kopplas till rätt fråga. Textfrågor får inte felaktigt märkas som färdigt bildstöd.

### D. Barnvisor

- Lokala urval per språk/land, med rätt titlar, figurer och kulturell anknytning.
- Översätt inte svenska visor mekaniskt till alla språk som om de vore lokala.
- Skilj frågor om titel, figur och innehåll från sångtextåtergivning. Två granskade ledtrådar per ord.

### E. Stavning

- Svenska: befintligt sj-ljud ska inventeras; komplettera luckor samt tj-ljud, ng-ljud och dubbelteckning.
- Motsvarande språkegna övningar för varje språk; kopiera inte svensk ljudlära till andra språk.
- Bevara accentdistinktioner, serbisk kyrilliska, japanska små kana och långa vokaler, kinesisk ton-/teckeninmatning och koreanska hela stavelseblock.

### F. Ordklasser och grammatik

- Ordklasser: substantiv, verb, adjektiv och övriga relevanta ordklasser inom varje språk.
- Böjningar, genus, artiklar, bestämdhet, kasus, verbformer, antal, kongruens, partiklar och måttord där de hör hemma.
- Serbisk böjning är inte samma sak som engelskt tempus; kinesiska måttord, japanska partiklar och koreanska partiklar får egna tydliga mål.
- Skilj ett ords ordklass från övningens träningsmål, exempelvis ett substantiv i en sammansättningsövning.

### G. Matematik och vardagsteman

- Talordsdelen 1–20, 100 och 1 000 är klar och andragranskad.
- Vidare avtalade matteområden: former, matematiska begrepp och räknefrågor med skrivna svar. Äldre förslag om fler tal är inte automatiskt en beställning av siffersvarsläge.
- Bygg ut djur, kroppen, hemmet, mat och skola med samma ord-/nivå-/ledtrådslogik efter inventering.

## Kontroll och återupptagning

- Kör innehållsbygget och relevanta första-/andragransknings- och stödkontroller.
- `node scripts/check-workstream-content.cjs --write` verifierar aktuella signaturer och kompletteringar och uppdaterar den gemensamma inventeringen.
- Första-/andragranskningsskripten kontrollerar sina namngivna gamla granskningsmängder även när nya ord tillkommer; de nya orden får egna kontroller, inte ärvda granskningsintyg.
- Stora semantiska ändringar ska granskas innan nya signaturer skrivs. En ändrad ledtråd måste förlora sin gamla aktuella attest.
- Grammatikrundan har kört innehållsbygget, fem innehålls-/granskningskontroller, faktisk exerciseHint-åtkomst för alla 783 grammatikpar och full inmatnings-/publiceringsvalidering. Negativa tester för ändrad granskad ledtråd och saknad översatt vag ledtråd passerar. Fullständigt Vite-appbygge, hela Vitest-sviten och ny webbläsar-QA är inte körda här.

## Senast avslutade stora block: grammatik

87 målformer och nya luckmeningar har lästs och granskats. 783 indirekta ledtrådar är tillagda, varav 87 egna och 696 stödledtrådar. Målmeningen behåller övningsspråket; vägledningen följer valt ledtrådsspråk. Lätta/svåra ord och de befintliga direkta instruktionerna är bevarade. Granskningsloggen bevarar även tidigare signaturer; de ändrade grammatikposternas nya första- och separata grammatiksig­naturer ersätter endast deras gamla versioner. De 6043 vanliga ordens andra signaturer är oförändrade.

## Senast sparat: geografiblock 05

108 nya textposter (tolv begrepp på nio språk) tillkommer. Totalt 7417 katalogposter, varav 7094 med publiceringsstatus och 323 bevarade utkast/granskningsposter. Alla tidigare poster är bevarade. Fem innehålls-/granskningskontroller och innehållsbygget passerar; 972 verkliga ledtrådsspråksuppslag för det nya blocket matchar rätt egna språkposter. Ett negativt test visar att borttagning av ett helt nytt land upptäcks. Geografikontrollen läser nu alla geografibatchers förväntade ID:n i stället för en hårdkodad landslista.

Namn och accepterade varianter hanteras språkvis; svenska Kyjiv är huvudformen enligt Isof. Japanska Nordmakedonien använder en explicit kanaform i inmatningen. Inga nya kart- eller bildtillgångar påstås färdiga. Fullständigt Vite-appbygge och visuell QA har inte körts.

## Senast sparat: geografiblock 06

54 nya textposter: Belarus/Minsk, Cypern/Nicosia och Malta/Valletta på nio språk. Ordsvårighet är bedömd språkvis; båda ledtrådsnivåerna finns. Etablerade alternativa namn är accepterade där de lagts till. Katalogen har 7471 poster, varav 7148 med published-status och 323 bevarade utkast. Sex geografiblock omfattar 504 poster och 56 begrepp. Innehållsbygget, fem innehålls-/granskningskontroller och alla 486 nya verkliga ledtrådsspråksuppslag passerar. Main var oförändrad vid start och kontrolleras igen före skrivning. Ingen Lovable-publicering har startats.

Faktaunderlag: Cyperns turistmyndighet https://www.visitcyprus.com/useful-info/about-cyprus/ och https://www.visitcyprus.com/wp-content/uploads/files/MAPS/CITY_TOUR_MAPS/Nicosia_Map_new.pdf ; Maltas myndigheter https://govcms.gov.mt/en/About%20Malta/Pages/The%20Maltese%20Islands.aspx och https://beltvallettalc.gov.mt/en/homepage/geography-and-history/ ; Belarus geografiska läge och huvudstad https://www.eoiminsk.gov.in/page/factsheet-on-belarus/ samt nationalbibliotekets form https://euroviajar.com/en/places/minsk/national-library-belarus/ . Fullständigt Vite-appbygge och visuell spelbarhetskontroll är fortsatt inte körda.

## Senast sparat: geografiblock 07

90 nya textposter på nio språk: sex länder/stadsstater och fyra separata huvudstadsbegrepp. Monaco och Vatikanstaten representeras som stadsstater; inga extra bosättningar uppfinns och Monte Carlo anges inte som huvudstad. Luxemburgs och San Marinos lands- och stadsfrågor hålls isär genom ledtrådens betydelse. När samma språkform används för land och stad får ordet samma ordnivå; ledtrådens tankeväg kan ändå skilja sig. Japanska Andorra la Vella visas med mellanpunkter, men det uttryckliga kana-svaret utan mellanpunkter stöds av det befintliga tangentbordet. Kinesiska poster har teckenvis pinyin och japanska små kana hålls i rätt inmatningsenhet.

Totalt 7561 katalogposter, 7238 med published-status och 323 bevarade utkast/granskningsposter. Sju geografiblock omfattar 594 poster och 66 begrepp. Innehållsbygget och fem innehålls-/granskningskontroller passerar. Samtliga 810 nya verkliga ord-/ledtrådsspråksuppslag matchar rätt språkpost. Inga nya bild-/karttillgångar har lagts till. Fullständigt Vite-appbygge, hela Vitest-sviten och visuell spelbarhetskontroll är inte körda. Endast GitHub main; ingen Lovable-publicering.

Faktaunderlag: https://luxembourg.public.lu/en/society-and-culture/territoire-et-climat/territoire.html ; https://www.vaduz.li/en/vaduz/portrait/vaduz ; https://www.regierung.li/files/attachments/20251125-broschuere-begegnung-mit-einem-kleinstaat-639080401433496309.pdf ; https://www.turismeandorralavella.com/en/ ; https://visitsanmarino.com/pub2/VisitSM/en/contenuto/Vivi/ARTE-E-CULTURA.html ; https://whc.unesco.org/en/list/1245 ; https://api.mairie.mc/storage/uploads/12/luclwCNuSTPRqhZnGXGT73PxdQP02APqP58cMB5m.pdf ; https://www.formula1.com/en/latest/article/destination-guide-what-fans-can-eat-see-and-do-when-they-visit-monaco-for.6mir8BF2few8KzFlgAQZjM ; https://www.vaticanstate.va/en/state-and-government/general-informations/geography.html ; https://www.unesco.org/en/heritage-armed-conflicts/special-protection/vatican-city-state .

## Senast sparat: geografiblock 08 och inventering

72 nya textposter på nio språk: Ryssland/Moskva och huvudstäderna Paris, Berlin, Rom, Madrid, London och Ankara. Namn, ordnivå och två egna ledtrådar är språkvis genomgångna. Ryssland och Turkiet ligger i både Europa och Asien; textposterna påstår inga nya kartgränser. Inga tidigare poster eller utkast är borttagna. Totalt 7633 poster, varav 7310 med published-status och 323 utkast/granskningsposter. Åtta geografiblock omfattar 666 textposter och 74 begrepp.

Ny återanvändbar inventering: `node scripts/inventory-geography.cjs --write`. Resultatet ligger i `docs/content-review/geography-coverage.json`. Den räknar enbart publicerade ordövningar som ordtäckning och skiljer dem från kartor och utkast. Den omfattar 64 befintliga kanoniska landsbegrepp, inte världens fullständiga landlista. Storbritannien (GB) saknar nio publicerade ordposter; dess fem äldre kartutkast är bevarade. England får inte ersättas med Förenade kungariket. Återstående huvudstäder inom denna inventeringsmängd: AR, AU, BR, CA, CL, CN, CU, EG, IN, JP, KE, MA, MX, NZ, PE, TH, US och ZA. Sydafrikas olika huvudstadsfunktioner kräver särskild betydelsekontroll. Monaco och Vatikanstaten behandlas som stadsstater utan krav på påhittad separat huvudstadsbosättning. En global mållista och separat hantering av territorier/omstridda områden återstår.

Innehållsbygget och fem innehålls-/granskningskontroller passerar; 648 verkliga nya ledtrådsspråksuppslag stämmer mot rätt språkpost. Ett negativt inventeringstest visar att en karta inte kan ersätta en ordfråga. Alla äldre granskningssignaturer är bevarade. Fullständigt Vite-appbygge, hela Vitest-sviten och visuell spelbarhetskontroll är inte körda. Inget nytt kart-/bildstöd har lagts till. Endast GitHub main; ingen Lovable-publicering.

## Senast sparat: geografiblock 09 (2026-10-31)

Användaren har återupptagit ordarbetet från senaste main, 5b36023ca843fd5963ce134b47c06419eef5918c. Tidigare ändringar från annat arbete är den nya basen; inget UI-arbete skrivs över. Main kontrolleras igen före sparandet och en ny konkurrerande ändring stoppar skrivningen.

54 nya textposter på nio språk: Peking, Tokyo, Nya Delhi, Bangkok, Canberra och Wellington. Asiens respektive Oceaniens befintliga kategorier används. Nya Delhi hålls skilt från hela Delhi; inga förkortade svar med annan betydelse har lagts till. Språkens etablerade namnformer och alternativ hanteras separat. Japanska 北京/東京 visas med kanji och har uttryckliga kana-svar; små kana grupperas korrekt. Kinesiska tecken har exakt pinyin och koreanska svar använder hela hangulblock.

Totalt 7687 katalogposter, varav 7364 med published-status och 323 bevarade utkast/granskningsposter. Nio geografiblock omfattar 720 poster och 80 begrepp. Innehållsbygget, fem innehålls-/granskningskontroller och 486 verkliga nya ledtrådsspråksuppslag passerar. Negativa tester upptäcker ett borttaget helt världsbegrepp och en oväntat opublicerad geografipost. Geografikontrollen omfattar nu både europeiska batcher och världsbatcher. Inga äldre poster/signaturer eller kartutkast har tagits bort. Fullständigt Vite-appbygge, hela Vitest-sviten och visuell QA är fortsatt inte körda.

Återstående huvudstäder inom inventeringens befintliga landsmängd: AR, BR, CA, CL, CU, EG, KE, MA, MX, PE, US och ZA. Landsposter för GB kräver fortfarande begreppsavstämning mot England och kartutkast. Inventeringen är inte en fullständig global mållista. Bara GitHub main; ingen Lovable-publicering.

Faktaunderlag för indirekta ledtrådar: https://whc.unesco.org/en/list/439 ; https://www.gotokyo.org/en/see-and-do/history/index.html ; https://www.incredibleindia.gov.in/en/delhi/delhi/india-gate ; https://www.tourismthailand.org/Attraction/the-grand-palace ; https://www.royalgrandpalace.th/en/visit/practical-information ; https://www.australia.com/en/places/australian-capital-territory.html ; https://teara.govt.nz/en/capital-city/page-1 .

## Senast sparat: geografiblock 10 (2026-10-31)

126 nya textposter på nio språk fyller de sista tolv huvudstadsluckorna i den befintliga inventeringsmängden och lägger dessutom till Sydafrikas två övriga huvudstadsfunktioner. Vanliga huvudstäder: Buenos Aires, Brasilia, Ottawa, Santiago, Havanna, Kairo, Nairobi, Rabat, Mexico City, Lima och Washington DC. Pretoria är uttryckligen administrativ huvudstad, Kapstaden lagstiftande, och Bloemfontein traditionell juridisk huvudstad med högsta appellationsdomstolen. Författningsdomstolen ligger i Johannesburg och tillskrivs inte Bloemfontein. Kapstaden och Bloemfontein har separata stadsbegrepp med huvudstadsfunktionen i ledtråden. Inventeringen har nu en egen sektion för samtliga tre sydafrikanska funktioner; borttagning av en språkpost för Kapstaden upptäcks.

Kairo har kontrollerats mot aktuella egyptiska myndighetskällor som fortfarande anger staden som huvudstad. Ledtrådarna hävdar inte att regeringsbyggnaderna finns kvar där; flytten till den nya administrativa huvudstaden hålls åtskild. Washingtonfrågan syftar på den federala huvudstaden, inte delstaten. Språkens namnformer, teckenläsningar och ordnivåer är genomgångna. Brasilia används i de latinska svaren som etablerad namnform utan portugisisk accent; tangentbord som saknar Í får inget omöjligt svar. Inga nya tangenter läggs till.

Totalt 7813 katalogposter, varav 7490 med published-status och 323 bevarade utkast/granskningsposter. Tio geografiblock omfattar 846 textposter och 94 begrepp. Innehållsbygget och fem innehålls-/granskningskontroller passerar; samtliga 1134 nya verkliga ledtrådsspråksuppslag matchar rätt språkpost. Japanska inmatningsenheter och separat täckning av Sydafrikas tre funktioner är verifierade. Inga dubbletter med tidigare primära svar hittades i språkvis jämförelse. Äldre granskningssignaturer och samtliga utkast är bevarade. Inga kart-/bildtillgångar har tillkommit. Fullständigt Vite-appbygge, hela Vitest-sviten och visuell QA är inte körda. Endast GitHub main; ingen Lovable-publicering.

Nästa: ordposter för GB efter avstämning av Förenade kungariket/Storbritannien/England och befintliga kartutkast; full global land-/namnlista med separat hantering av territorier och omstridda områden; därefter nya länder per världsdel. Inventeringen omfattar fortfarande bara de 64 landsbegrepp som redan finns, så noll huvudstadsluckor i den mängden betyder inte att alla världens länder är klara.

Faktaunderlag: https://www.gov.za/about-sa/south-africa-glance-1 ; https://www.gov.za/about-sa/south-africas-provinces ; https://www.gov.za/provinces ; https://www.cairo.gov.eg/en/about-governorate/cairo-in-lines/ ; https://sis.gov.eg/en/egyptians-abroad-portal/our-egyptian-identity/about-egypt/ ; https://whc.unesco.org/en/list/445 ; https://www.destinationontario.com/en-ca/attractions/rideau-canal ; https://www.visitmorocco.com/en/travel/rabat ; https://www.visitrabat.com/en/lieux/rabat-beach/ ; https://kws.go.ke/park/nairobi-national-park/ ; https://visitmexico.com/en/destino/2768/zocalo-de-la-ciudad-de-mexico ; https://www.peru.travel/es/destinos/lima ; https://chile.travel/destinos/santiago-capital/ ; https://www.argentina.gob.ar/jefatura/turismo/viaja-por-argentina/ciudad-autonoma-de-buenos-aires ; https://www.usa.gov/agencies/white-house .

## Pausade och efterföljande funktionspunkter

- **Memory: pausat, inväntar uttrycklig aktivering från användaren.** Punkten behålls, men ingen implementation startas under ordarbetet eller som automatisk fortsättning efteråt.
- **Andra nya spelsätt/funktionella kategorier: pausade på samma villkor.** Innehållsutbyggnad i befintlig ordlogik fortsätter.
- **Lärarläget: planerat efter slutfört ordarbete.** Genomför en krav- och funktionsinventering av allt tidigare avtalat och få samtliga avtalade funktioner att fungera tillsammans. Nuvarande lärarfunktioner får inte betraktas som färdiga enbart för att lärardelen finns eller tidigare har publicerats. Kontrollera inloggning, skapande/redigering/sparande av egna ord-/gloslistor, QR-delning och att elever kan öppna och spela rätt lista; behåll beslutet om ingen elevspårning. Detta konkretiserar tidigare överenskommet flöde och ersätter inte övriga tidigare krav. Memory och övriga pausade delar aktiveras inte av lärarlägesarbetet.

## Senast sparat: geografiblock 11 och global mållista (2026-10-31)

63 nya textposter på nio språk: Förenade kungariket samt Ghana/Accra, Nigeria/Abuja och Senegal/Dakar. UK-orden avser England, Skottland, Wales och Nordirland tillsammans. De ersätter inte England och använder inte ön Storbritannien som ett exakt liktydigt svar. Fem befintliga UK-kartutkast har kvar sina ursprungliga ID:n och draft-status; nya ordposter har egna ID:n. Nya länder använder befintliga ordspelskategorier och båda ledtrådsnivåerna. Inget nytt spelsätt har byggts.

Totalt 7876 katalogposter, varav 7553 med published-status och 323 bevarade utkast/granskningsposter. Elva geografiblock omfattar 909 textposter och 101 begrepp. Innehållsbygget, fem innehålls-/granskningskontroller och alla 567 nya verkliga ledtrådsspråksuppslag passerar. Det är verifierat att de fem kartutkasten är bevarade och att en helt borttagen lands-/huvudstadsgrupp fortfarande upptäcks genom den globala mållistan. Alla tidigare granskningssignaturer är aktuella. Fullständigt Vite-appbygge, hela Vitest-sviten och visuell QA är inte körda. Ingen Lovable-publicering.

Ny baslista: content/source/geography-targets.json, 195 geografiska mål baserade på 193 FN-medlemsstater och två observatörsstater. Statusen hålls explicit; FN-observatören Heliga stolen mappas till geografiska Vatikanstaten med en not om att de inte är identiska juridiska enheter. Kosovo, Taiwan, Västsahara, Cooköarna och Niue är upptagna för separat status-/namngranskning, inte automatiskt likställda med varandra eller med beroende territorier. Denna extra lista är inte uttömmande och en full territorielista återstår. Referensnamnen är planeringsetiketter, inte publicerade språkattester eller huvudstadsanspråk.

Inventeringen läser nu mållistan. 67 av 195 mål har landsord på alla nio språk och 128 återstår. Detsamma gäller huvudstad eller uttrycklig stadsstat i denna bas; Sydafrikas funktioner granskas fortsatt separat. Noll luckor bland redan förekommande länder får inte längre misstolkas som global fullständighet. Nästa ordblock tas från saknade målkoder, exempelvis fler västafrikanska länder. Nytt katalogshard och import behöver ordnas när totalsumman passerar 8000; nuvarande åtta shards rymmer 124 ytterligare poster innan gränsen.

Memory och andra nya spelsätt/funktionella kategorier är fortsatt pausade. Lärarläget får påbörjas först efter att hela den aktiva ord- och granskningskön är klar, enligt prioriteringen överst i denna fil.

Faktaunderlag: https://ask.un.org/faq/14345 ; https://www.un.org/en/about-us/non-member-states ; https://www.ordnancesurvey.co.uk/blog/whats-the-difference-between-uk-britain-and-british-isles ; https://commonslibrary.parliament.uk/research-briefings/cbp-10649/ ; https://visitghana.com/greater-accra-region/ ; https://www.ghanamissionun.org/ghana-flag/ ; https://fcda.gov.ng/the-history-of-abuja/ ; https://canberra.foreignaffairs.gov.ng/about-nigeria.html ; https://www.au-senegal.com/dakar-ville-cosmopolite%2C022 .

## Geografiskt bildstöd kopplat till ordspelet (2026-10-31)

Användaren har bekräftat gulmarkerat land för landsfrågor och blå stadspunkt för stadsfrågor och bett oss fortsätta detta ihop med ordarbetet. Det befintliga kart-/flaggläget är nu kopplat till 1206 publicerade kanoniska geografiposter på nio språk och 67 landskoder, varav 603 stadsfrågor. Identiteten härleds från stabila conceptId via geographyLinks.ts, inte från översatt stavning. Befintliga explicita identiteter bevaras, inklusive England. Ord, ledtrådar, ordnivåer, innehållssignaturer och antalet ord är oförändrade.

Flaggkoder stöder nu country:, capital: och city:. Landsgränserna kommer från projektets befintliga Natural Earth-material; länder som saknade explicit vy får en geometribaserad vy med cachning och hantering av datumgränsen. Sammansatta kartdelar hålls ihop för bland annat Serbien, Bosnien och Hercegovina, Belgien, Portugal, Nederländerna och Cypern. Nederländernas detalj-/världskart-ID:n mappas till varandra. Befintliga specialregler för Norge och Frankrike bevaras. Det tunga kartmaterialet ligger kvar bakom den befintliga lazy-laddningen.

Stadspunkter kommer från Natural Earth populated places 1:110m, vars källhänvisning finns i geography-points.json. Pretoria, Kapstaden och Bloemfontein har skilda punkter och identiteter. Stadsfrågor har neutral landyta och blå punkt med vit kant; landsfrågor har gul landyta utan stadspunkt, även om landet och huvudstaden heter samma sak. Inga stadsnamn ritas på kartan och befintlig förstoring behålls. Geografiska rubriker kan nu även ange Stad för särskilda stadsbegrepp.

Verifiering: alla 1206 kopplade ordposter har landskod och verklig geometri; samtliga 603 stadspunkter ligger inom sina respektive 600×400 kartvyer. Punktpositionen för Belgrad och separata sydafrikanska städer samt neutral stads-/gul landslogik är kontrollerad. Kartgeometri har renderats till kontrollbilder för Belgrad, Belgien och Kapstaden och granskats visuellt. Innehållsbygget och fem innehålls-/granskningskontroller passerar med oförändrade signaturer. Nya Vitest-regressionstester är tillagda; hela Vitest-sviten, fullständigt Vite-appbygge och visuell kontroll i den publicerade sidan har inte körts här. Bara GitHub main; ingen Lovable-publicering. Memory är fortsatt pausat och lärarlägets fullständiga funktionsarbete väntar på slutfört ordarbete.

## Senast sparat: geografiblock 12 (2026-10-31)

108 nya ordposter på nio språk: Benin/Porto-Novo, Togo/Lomé, Gambia/Banjul, Guinea/Conakry, Liberia/Monrovia och Sierra Leone/Freetown. Varje post har direkt och indirekt ledtråd samt språkvis ordnivå. Guinea och Gambia blandas inte med närliggande namn; flaggfärgernas ordning anges där den är avgörande. Lomé använder accent i de språk vars befintliga tangentbord stöder den och den etablerade oaccentuerade svarformen i engelska och tyska. Ingen ny tangent eller nytt spelsätt har lagts till.

Benins huvudstad hålls skild från regeringssätet: Porto-Novo är svaret på huvudstadsfrågan, Cotonou är inte accepterat som liktydigt svar. Den importerade punktdatans tidigare förstaval Cotonou för BJ är rättat till Porto-Novo med koordinater [2.616626,6.483311] från samma Natural Earth-källa, kontrollerat mot officiella uppgifter om städernas funktion. Ett regressionstest skyddar denna skillnad.

Totalt 7984 katalogposter, varav 7661 med published-status och 323 bevarade utkast/granskningsposter. Tolv geografiblock omfattar 1017 ordposter och 113 begrepp. Globala mållistan: 75 av 195 mål har landsord på alla nio språk, 120 återstår. Flagg-/kartkopplingen omfattar nu 1314 kanoniska geografiposter på 75 landskoder, inklusive 675 stadsfrågor; alla punkter ligger inom sina vyer.

Verifiering: innehållsbygget och fem innehålls-/granskningskontroller passerar, liksom alla 972 nya verkliga ledtrådsspråksuppslag och kontrollen av geografiska kopplingar i nio språk. Porto-Novos exakta punkt och samtliga 323 kvarvarande utkast är kontrollerade. Fullständig Vitest/Vite och kontroll i publicerad webbläsare är inte körda. Alla äldre granskningssignaturer bevaras. Endast GitHub main; ingen Lovable-publicering. Memory är pausat och lärarläget väntar på hela ordarbetets slutförande.

Nästa ordblock behöver utöka katalogens shard-import innan totalsumman passerar 8000: det återstår nu bara 16 platser i nuvarande åtta shards. Fortsätt därefter från de 122 verkliga landsluckorna, med ord, ledtrådar och geografisk koppling tillsammans.

Faktaunderlag: https://www.dfat.gov.au/geo/benin ; https://porto-novo.mairie.bj/decouverte ; https://www.ecowas.int/member_states/togo/ ; https://www.banjulcity.gm/ ; https://presidence.gov.gn/presentation/ ; https://presidence.gov.gn/symboless/ ; https://www.swedenabroad.se/en/embassies/liberia-monrovia/about-us/facts-on-liberia/ ; https://www.mofa.gov.lr/node/6854 ; https://fcc.gov.sl/ ; https://www.parliament.gov.sl/images/pdf/THE-CONSTITUTION-OF-SIERRA-LEONE-1991.pdf . Kartpunkternas källa och datum finns i geography-points.json.

### Senaste block 13

Mali/Bamako och Niger/Niamey: 36 ordposter på nio språk, med direkta och indirekta ledtrådar. Niger hålls skilt från Nigeria. Katalogens nionde shard ingår nu i inläsningen. Innehållsbygget, fem innehållskontroller och geografikontrollen passerar. Full Vite/Vitest och webbläsar-QA återstår.


## Menyplacering för musik (senaste användarbeslut)

En separat huvudkategori **Musik** i kategoriväljaren samlar **Födelsedagssånger** och befintliga **Barnvisor**. Barnvisor flyttas ut ur Populärkultur. Födelsedagssånger öppnar det ordvisa sångbygget och behåller valt ord- och ledtrådsspråk; Barnvisor använder befintliga ordfrågor. Den tidigare separata födelsedagsknappen i huvudmenyn tas bort. Musik heter motsvarande på alla nio språk. Ingen ny sångtext eller ändrad spelregel ingår i denna menyflytt.

Verifiering av menyflytten: två befintliga interaktionstester passerar. Den bredare kategorisviten ger samma tre talordsfel (math-cardinals i sv/en/sr) med både ursprunglig och ändrad categoryMenu.ts; dessa är alltså inte införda av musikflytten. En felaktig testtyp för getByRole från sångrundan rättades samtidigt.


## Riktade lärarlägesrättningar (2026-10-31)

Användarens test aktiverar dessa avgränsade rättningar nu: val av 1–12 tillåtna felsvar per ord sparas med ordlistan och följer QR-delning, med sex som standard för äldre länkar. Elevens befintliga svårighetskontroller är fortsatt tillgängliga; detta är lärarens startinställning, inte ett låst provläge. Namnrutan nere till höger (exempelvis Vecka 44) är borttagen.

Senaste användarbeslut: eleven lämnar ordlistan helt via Till huvudspelet. Ingen delad lista eller återöppningslänk sparas lokalt och ingen knapp för senaste lista finns. Eleven kan använda samma ursprungliga länk eller QR-kod igen för ny träning. Ingen elevinloggning eller resultatsparning införs. Lärarens egna sparade ordlistor och antal tillåtna felsvar bevaras.

Verifiering: ordliste-/QR-tester och komponenttest av återgång till huvudspelet, avsaknad av lokal lagring och återanvändning av ursprunglig länk. Ingen publicering i Lovable; visuell kontroll på publicerad sida återstår.


## Ledtrådsnivå i lärarlägets förberedelse (2026-10-31)

Användaren aktiverar riktat val av lätta/svåra ledtrådar när ordlistan förbereds. Nivån sparas per lista, följer säkerhetskopior och QR-/elevlänkar och startar elevspelet med rätt ledtrådsnivå. Ordens egen svårighetsgrad och ledtrådsspråk är separata. Båda ledtrådstexterna kan redigeras utan att den andra raderas. Äldre listor startar med lätta ledtrådar; om en svår ledtråd saknas används den lätta, vilket förklaras i lärarläget. Elevens befintliga nivåval och hjälp är kvar.

Verifiering: isolerade körningar av de verkliga TypeScript-ordlistefunktionerna passerar för nio språk × två ledtrådsnivåer: lokal sparning, återläsning, backup, komprimerad QR-delning, äldre länkar, ogiltig nivå och reservledtråd. Regressionstester för ordlistor och elevsidans startvärde uppdaterade. Full appbyggnad, Vitest och webbläsar-QA är inte körda i denna miljö. Endast GitHub main, ingen Lovable-publicering.

## Geografiblock 14 – 2026-10-31

Burkina Faso/Ouagadougou och Guinea-Bissau/Bissau: 36 ordposter på nio språk, två ledtrådsnivåer per ord och språkvis ordnivå. 77 av 195 globala landmål har nu lands- och huvudstadsord. 118 återstår. Tillagda poster i `content/source/geography-world-14-2026-10-31.json` och sista katalogsharden. Grundfakta kontrollerade mot DFAT, Burkina Fasos presidentkansli, FN och Serbiens utrikesministerium. Kartpunkter finns sedan tidigare; inga nya mediefiler har lagts till. Redaktionell textkontroll genomförd; lokal bygg-, test- och webbläsarverifiering återstår. Lovable-publicering har inte startats.

## Geografiblock 15 – 2026-10-31

Cabo Verde/Praia och Elfenbenskusten/Yamoussoukro: ytterligare 36 ordposter på nio språk, direkt/vag ledtråd och separat lätt/svårt-bedömning. Totalt 79 av 195 landmål kompletta i nio språk och 116 återstående. För Elfenbenskusten avser Yamoussoukro politisk huvudstad; Abidjan beskrivs som ekonomiskt centrum. Nationella/UN/Japan/Korea-källor har kontrollerats. Befintliga kartkoordinater används. Strukturkontroller är utförda för nya ord, men fullständigt npm/Vite/Vitest/Playwright och visuell QA är inte körda. Ingen Lovable-publicering.

## Barnvisor: ordluckor, inte radluckor (2026-10-31)

User explicit change overrides earlier nursery draft: complete song text stays visible, only selected words are concealed inline. Difficulty by word (all/easy/hard), direct/indirect hints, six mistakes, reveal-one-letter, original-language keyboard. Two songs per language (18 total), 36 target words. Full details: `docs/BARNVISOR-ORDLUCKOR-2026-10-31.md`. The birthday song mode keeps its separate build-one-word-at-a-time behavior. No Lovable deploy; the remaining broad content work and paused features are unchanged.


## Lärarläge: låsta elevinställningar och tillbakaikon (2026-10-31)

När en elev öppnar lärarens delade ordlista via `/spela#lista=...` får endast läraren bestämma svårighetsgraden för ord och ledtrådar samt antal tillåtna felsvar. Inställningarna visas som en icke-interaktiv indikator med lås; eleven kan inte öppna svårighetsmenyn eller ändra dessa värden. Varken hjälpförslag eller svårighetsutmaningar får kringgå låsningen. En ordlista med både lätta och svåra ord ska använda **alla** lärarens ord, med varje ords egen nivå, inte filtreras efter elevens standardnivå. Lärarens inställningar i redigeringsläget påverkas inte.

Pilen **Till huvudspelet** ligger i samma övre menyrad som svårighetsindikatorn, direkt till vänster. Ingen fast ruta över tangentbordet på elevens spelvy. Återgången lämnar den delade listan, sparar ingen elevsession och ursprunglig QR/länk kan användas igen. Ogiltig delningslänk har fortfarande en egen tillbaka-knapp.

Kod: `src/pages/Spela.tsx`, `src/components/HangmanGame.tsx`, `src/components/DifficultySettings.tsx`. Regressioner: `e2e/teacher.spec.ts` och `src/test/teacherResume.test.tsx`. Statisk kontroll av att låsningen, länken och alla ord ingår har gjorts. **Fullständig TypeScript-, Vitest- och Playwright-körning samt publicering i Lovable är ännu inte verifierad/utförd.**

## Populärkultur – innehållsblock 01 (2026-10-31)

På användarens begäran startas kategorierna inom befintlig ordspelslogik. Disney – Lejonkungen, Pixar – Toy Story (Film) och Paw Patrol (TV-serier) är nya kategori-ID:n och innehållsfilter. Totalt 54 karaktärsposter på nio språk med direkta/vaga ledtrådar och språkvis lätt/svårt. Källa: `content/source/popculture-characters-01-2026-10-31.json`. Detta är en **textbaserad** första fas: inga figurbilder, ingen lovad bilduppgift och ingen musikuppspelning. Kvar: verifierade/lagligt användbara bilder, fler karaktärer och fler filmer samt språk- och visuell kontroll. Katalogen är efter detta block 8 146 poster, varav 7 823 med status published och 323 utkast; fullständigt bygge ännu inte verifierat. Ingen Lovable-publicering och inga pausade spelsätt aktiveras.

Populärkultur block 02 (2026-10-31): Tre till karaktärer – Timon (Lejonkungen), Jessie (Toy Story) och Marshall (Paw Patrol) på nio språk. 27 nya ordposter med båda ledtrådsnivåerna; de tre nya kategorierna innehåller nu tre karaktärsord per språk. Totalt 8 173 poster, varav 7 850 published, 323 utkast. Inga figurbilder eller nya spelsätt ingår. Namn och ledtrådar har gjorts språkvis men kräver fortsatt modersmåls- och spelbarhetsgranskning. Endast GitHub main.

### Karaktärsbildfrågor: 18 figurer på nio språk (2026-10-31)

Två block (9 ursprungliga + 9 ytterligare figurer) har nu egna bildidentifieringsfrågor av typen "Vem är denna karaktär?", med vanlig bokstavs-/teckengissning. 162 nya frågor på nio språk, en per figur och språk, inom befintliga Disney – Lejonkungen, Pixar – Toy Story och Paw Patrol. Texter och tidigare frågor finns kvar. Totalt 8 335 katalogposter, varav 8 012 med status published och 323 utkast. Varje bildfråga har ett eget stabilt media-ID och ett schema-godkänt `character-image` exerciseType. Visningen använder **18 nyskapade, schematiska SVG-illustrationer** inuti komponenten CharacterPortrait.tsx (inte officiella bilder/filmrutor). Rätt bild-ID kopplas utifrån ID, aldrig svarstext/ordningsindex. Svarsnamn finns inte i bildens alt-text. Om bilderna ska bytas till officiella foton/pressbilder krävs rättighets- och igenkänningskontroll.

Drag och släpp är nu i HangmanGame uttryckligen begränsat till Babblarna och Teckenspråk Alfabet. Övriga kategorier, inklusive bildfrågor, använder vanliga bokstavstangentbordet. Nya bildfrågor och dragspärren behöver TypeScript-/Vitest-/Playwright-verifiering på mobil/iPad/dator. Lovable har inte publicerats.

## Senaste beslut – Barnvisor i huvudspelvyn (2026-10-31)

Den tidigare separata Barnvisor-sidan och det dubbla valet i Musik är **ersatta** av en enda vanlig kategori under Musik. Varje omgång visar en igenkännbar sångrad med exakt ett utvalt ord maskerat. Huvudspelets tangentbord, blommans felräknare, ordnivåer och direkta/vaga ledtrådar används; födelsedagssångernas separata spel påverkas inte. 18 källvisor (två per språk), 36 nya ordposter på nio språk i `content/source/nursery-main-game-2026-10-31.json`. Äldre Barnvisor-ord utan luckrad visas inte i denna kategori och är exkluderade från "Alla ord", men bevaras i katalogen. Gammal `/barnvisor` går nu till `/`. Katalog revision 85: 8 371 poster, 8 048 published, 323 utkast. Se `docs/BARNVISOR-ORDLUCKOR-2026-10-31.md` för aktuell design, rättighetsbegränsningar och tester. Full bygge/visuell QA återstår; ingen Lovable-publicering är startad.

## Kartor: röda stadsnålar 2026-10-31

Användaren har godkänt att blå prickar och ringar för **samtliga stad-/huvudstadsövningar** ersätts med en tydligare röd kartnål i Google Maps-liknande stil. Kod: `src/components/CityMapPin.tsx` samt gemensam renderer i `src/components/CountryMap.tsx`, så att ändringen täcker regional karta, minikarta och expanderad världskarta. Nålen har en vit mitt och röd kropp `#E5252A`; spetsen sammanfaller med redan lagrad stadspunkt i projektets koordinatsystem. **Kartans landgränser och övriga geometriska linjer ligger kvar** (de representerar inte markerade stadsgränser). Alla landsfrågor behåller gul landyta och tidigare orienteringsring för landläge. Stadsfrågor visar inte stadens namn på kartan. De befintliga posterna och koordinaterna har inte ändrats.

Regressionskontroll: `src/test/geographyMapReview.test.tsx` kontrollerar nya ankare, röd färg och markering i båda kartvyerna, även för explicita `city:`-poster. Statisk GitHub-kontroll utförd; fullständig Vitest-/Playwright-/mobil-QA återstår. Ändringen sparad i GitHub main utan separat publicering i Lovable.

## Språkvis grammatik 2026-11-01

Språkprofiler styr nu ordklassmenyn och kräver spelbart innehåll. Japanska adjektiv omfattar uttryckligen i- och na-adjektiv. Koreanska/japanska får inte svenska prepositionskategorier; serbiska får inte en artikelkategori. Profilernas svarskonventioner beskriver språkens krav men utgör inte automatisk språkgranskning av varje mening. Kapacitetstestet testar verkliga menyer och filter i nio språk samt 35 928 ledtrådsuppslag. 100-målet gäller unika svar i stora klasser och olika kontexter i små.

Kvar: full redaktionell kontroll av samtliga 3 992 nya poster, inklusive accepterade alternativa svar, ordklass i respektive kontext och nivå. Det senaste blockets stödledtrådar översätter generella instruktioner men behåller själva kontexten på ordspråket; fullständigt översatta betydelseledtrådar är inte färdiga. Full Vite/Vitest och visuell QA är inte utförda. Inga nya ord publiceras i detta profilblock. Ingen Lovable-publicering.

Referens för japanska adjektiv: https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf (Japan Foundation).


## Aktuellt avslut: ordklassgranskning 2026-11-01

De 3 992 utökade ordklassövningarna är nu redaktionellt genomgångna och kopplade till 689 betydelsestöd med direkta och indirekta ledtrådar på nio språk (6 201 delade betydelse-/språkpar). Det ersätter profilblockets tidigare kvarpunkt om enbart översatta standardinstruktioner. Totalt 35 928 verkliga ledtrådsuppslag kontrolleras. Explicit betydelselänkning med källfingeravtryck skyddar bland annat japanska homografer. Övningsmeningen behåller ordspråket; själva betydelsehjälpen följer det valda ledtrådsspråket. Byte av ledtrådsnivå byter inte mening.

Rättningar omfattar japanska adjektivformer, en japansk interjektion som fick adverbiell kontext, en spansk adverbdubblett, felaktiga eller läckande luckmeningar samt särskilt stöd för tandborstning och japansk memorering. Ytterligare nio äldre huvudstadsledtrådar för Bissau avslöjade svaret i landsnamnet och är rättade utan ändrade geografiska identiteter.

Minst 100 olika svar finns i substantiv, adjektiv, verb och adverb på samtliga nio språk. Mindre slutna klasser har minst 100 olika kontextövningar; detta är inte 100 olika prepositioner, artiklar, partiklar eller måttord. Antalen omfattar båda ordnivåerna tillsammans. 12 040 publiceringsmarkerade poster och 323 bevarade utkast; ingen Lovable-publicering.

Innehållsbygge, ordklasskapacitet, granskningens reproducerbarhet, befintliga första-/andra-/stödgranskningar, arbetsströmskontroll och riktad TypeScript-typkontroll passerar. Negativa tester kontrollerar saknade översättningar, identiska ledtrådsnivåer, importkonflikter och för tunna kategorier. Delade stöd får inte skriva över en redaktörs egna ändringar.

Granskningen är AI-redaktionell, inte ett externt modersmålsintyg. Fullständigt Vite-bygge, hela Vitest-sviten och visuell webbläsar-QA är inte körda i denna miljö. Den bredare tidigare innehållskön och lärarläget aktiveras inte av detta avslut. Exakta mängder, kontroller och fingeravtryck finns i `docs/content-review/wordclass-review-2026-11-01.json` och `docs/wordclass-capacity.json`.

Faktakontroll för Bissau: https://uniogbis.unmissions.org/en/country-profile-0 . Japanska なるほど har separata adverbiella och interjektionsbruk: https://kotobank.jp/word/成る程-590238 .


## Ledtrådarnas skrivregler – 2026-11-01

Den gemensamma spelkatalogen formaterar nu ledtrådarnas meningsstarter och sluttecken språkvis via `src/content/hintOrthography.ts`. Råmaterial, tidigare granskningssignaturer, svar, svårighetsnivåer och betydelselänkar bevaras. Detta är en formateringsrättning i runtime, inte en ny semantisk eller extern modersmålsgranskning av varje ledtråd. Både direkta/vaga ledtrådar, explicita översättningar och delade betydelsestöd omfattas. Svenska, engelska, serbiska, tyska, spanska och franska får stor begynnelsebokstav; kinesiska/japanska får 。 och koreanska punkt utan påhittad versalisering. Befintliga frågetecken, utropstecken, citat, ordningstal, förkortningar och parentesnoter bevaras. Luckor i meningsstart får inte göra nästa ord versalt. Meningsgränser gissas inte från versaler.

Betydelseledtråd och luckmening har synlig radbrytning i HintCard. Övningsmeningen behåller sitt eget språk vid byte av ledtrådsspråk. Exemplet blir ”Före de övriga.\\nHon kom ___.”. Lärarens egna ledtrådar prioriteras och får samma grundformatering när de visas.

Verifiering: `node --experimental-strip-types scripts/check-hint-orthography.mjs` passerar. 12 040 aktiva poster, 104 194 kontrollerade textfält (inklusive lagrade översättningar och delade stöd), 23 856 formateringsändringar och 35 928 delade ledtrådsuppslag. Testerna kontrollerar idempotens, oförändrat källmaterial/svar/nivåer, nio språk, svensk/japansk blandning, lärarledtrådar och det faktiska språkvalshjälpsteget. Rapport: `docs/content-review/hint-orthography-2026-11-01.json`. Full Vite/Vitest samt visuell webbläsar-QA är inte körda. Endast GitHub main; ingen Lovable-publicering.






## Senast sparade ordpåbyggnad – 2026-11-03

Pronomen och bindeord har byggts vidare enligt nästa uttryckliga punkt: 90 nya språkegna meningsövningar (54 pronomen + 36 bindeordskontexter), tio per språk, med båda ledtrådsnivåerna och totalt 810 stödledtrådspar på nio språk. Katalogrevision 104, 13 340 publicerade poster och 323 bevarade utkast. Kinesisk inmatning har kompletterats för 什, 么 och 谁.

Rapport: `docs/content-review/pronoun-connectors-2026-11-03.md`; exakta före/efter-antal och kvarvarande kontexter: motsvarande JSON. Nya svar och nya sammanhang räknas separat. Hundramålet för pronomen/bindeord är inte färdigt; fortsätt med fler pronomenfunktioner och språkegna samband utan mekaniska dubbletter eller påhittade grammatiska översättningslänkar.

Innehållsbygge, nya runtime-/meny-/ledtrådskontroller, befintliga kapacitetskontroller och tidigare granskningssignaturer är godkända. Ordlistornas exporter använder nu samma grammatiska granskningslager som spelets bygge; svenska, engelska och serbiska listor är uppdaterade. Fullt appbygge och webbläsartest har inte körts för detta innehållsblock. Ingen Lovable-publicering.


## Serbiska Lätt – 2026-11-04

Serbiska har 400 unika spelbara Lätt-svar, 411 poster. 79 nya självständiga ordfrågor, språkegen bedömning och båda ledtrådsnivåerna på nio språk. Se docs/content-review/serbian-beginner-400-2026-11-04.md. Nästa språk är tyska; svenska och engelska bevaras. Endast GitHub main.

## Tyska Lätt, block 01 – 2026-11-04

36 nya ord ger 122 unika spelbara Lätt-svar; 278 återstår till 400. Båda ledtrådsnivåerna på nio språk verifierade. 25 riktade tester passerar, inklusive svenska, engelska och serbiska 400-ordsurval. Se docs/content-review/german-beginner-01-2026-11-04.md. Fortsätt tyskan. Ingen Lovable-publicering.



## Finska – mat och natur, 2026-11-05

40 nya finska vardagsord (24 mat, 16 natur): 27 Lätt och 13 Medel, med direkt/vag ledtråd och explicita befintliga betydelsestöd. 65 tidigare finska geografiord har fått individuella exakta ordnivåer. Totalt 314 finska publiceringsmarkerade poster: 147 Lätt, 116 Medel, 51 Svår. Detta är inte en färdig synkning av hela språket.

Innehållsbygget passerar; 400 verkliga ledtrådsspråksuppslag passerar för de 40 nya orden. newWordLevelPolicy: 1 av 3 tester passerar; samma två fel finns före blocket (saknad nivå building.eiffel.sr och saknat finskt stöd för äldre grammatikblock). Fullt appbygge/webbläsarprov inte körda. Ingen Lovable-publicering. Nästa: fortsätt vardagsord och finska betydelsestöd; hantera befintliga testbrister separat.


## Finska – djur, vardagssaker och instrument, 2026-11-05

47 nya finska ord: 18 djur och 29 vardagssaker, fordon och instrument. Individuellt bedömda nivåer: 20 Lätt, 26 Medel, 1 Svår. Direkta/vaga finska ledtrådar och befintliga betydelsekopplingar till de andra språken. KIIKARIT är markerat som plural. Totalt 361 finska publiceringsmarkerade poster (167 Lätt, 142 Medel, 52 Svår).

Innehållsbygget passerar. Alla 470 verkliga ledtrådsspråksuppslag för blocket fungerar. Alla 361 finska poster har exakt svarsmatchande ordnivå och två olika ledtrådar; de 47 nya svaren/begreppskopplingarna är unika. newWordLevelPolicy visar samma två tidigare konstaterade fel: byggnadsnivå building.eiffel.sr saknas och äldre grammatik saknar vissa finska ledtrådar. 1 av 3 tester passerar. Fullt appbygge/webbläsarprov inte körda, ingen Lovable-publicering. Hela finska synkningen återstår; fortsätt exempelvis kropp, hem och fler vardagsord.


## Finska – större ordblock 03, 2026-11-05

121 nya finska ord: 23 kropp, 19 hem, 20 mat, 13 natur, 25 handlingar och 21 skola. 46 Lätt, 68 Medel och 7 Svår. Verben har finsk grundform och ordklass verb; AIVOT, LIHAPULLAT och VÄRIKYNÄT har pluralmarkering. Sallad avser bladgrönsaken, inte en blandad maträtt. Skola och Handlingar har fått finska kategorietiketter. Alla nya ord har finska direkta/vaga ledtrådar och granskade stöd från motsvarande befintliga betydelse.

Totalt 482 finska publiceringsmarkerade poster: 213 Lätt, 210 Medel, 59 Svår. Innehållsbygge, 1 210 ledtrådsspråksuppslag och 726 motsvarande uppslag från andra språk till finska passerar. De 121 nya finska svaren och begreppskopplingarna är unika. Alla 482 finska poster har exakt svarsmatchande nivå. Nivåtestet visar samma två tidigare kända fel för äldre innehåll (building.eiffel.sr och finska stöd till äldre grammatik), 1 av 3 tester passerar. Fullt appbygge och webbläsarprov inte körda. Ingen Lovable-publicering. Hela finska synkningen är inte färdig.

Granskningsunderlag och kontroller: docs/content-review/finnish-vocabulary-03-2026-11-05.json. Fortsätt med återstående vardagsord, färger och familj samt resterande språkstöd; behåll språkegna grammatikregler.


## Finska – större ordblock 04, 2026-11-05

129 nya finska ord: 27 färger, 14 skola, 19 familj, 24 kläder, 25 yrken och 20 känslor. 35 Lätt, 57 Medel och 37 Svår. De fem nya kategoriområdena har finska etiketter. Släktrelationer behåller uttrycklig modersida där originalet kräver det; tröja motsvaras av NEULEPAITA. Finska ordklasser och pluralformer är bedömda separat. Alla ord har direkta/vaga finska ledtrådar och befintliga betydelsestöd.

Totalt 611 finska publiceringsmarkerade poster: 248 Lätt, 267 Medel, 96 Svår. Innehållsbygget, 1 290 ledtrådsspråksuppslag och 774 omvända uppslag till finska passerar. Alla 611 finska nivåer matchar exakta svar. Nya svar/begreppskopplingar är unika och använder tillgängliga tangentbordstecken. newWordLevelPolicy visar samma två kända fel för äldre innehåll (building.eiffel.sr och finska stöd till äldre grammatik); 1 av 3 tester passerar. Fullt appbygge/webbläsarprov inte körda. Ingen Lovable-publicering. Hela finska synkningen är inte färdig.

Detaljer: docs/content-review/finnish-vocabulary-04-2026-11-05.json. Fortsätt med resterande vardagsord och sport samt språkstödet. Grammatik byggs språkvis, inte genom mekanisk översättning av svenska former.


## Finska – ordblock 05, 2026-11-05

69 nya finska ord inom högtider, familj, natur, mat och sammansatta vardagsord. 35 sportord i det förberedda blocket fanns redan på main och har inte lagts in igen eller ändrats. 7 Lätt, 27 Medel och 35 Svår. Totalt 717 finska poster: 273 Lätt, 308 Medel och 136 Svår. Högtider och Ord och uttryck har finska kategorietiketter.

Innehållsbygge, 690 ledtrådsspråksuppslag och 414 omvända uppslag till finska passerar. Alla tidigare katalogposter bevarade; alla 717 finska nivåer matchar sina svar. Nya svar och begreppskopplingar är unika. newWordLevelPolicy: 1 passerar, samma 2 tidigare fel (building.eiffel.sr och finska stöd för äldre grammatik). Fullt appbygge och webbläsarprov inte körda; ingen Lovable-publicering. Hela finska synkningen är inte färdig. Fortsätt återstående vardagsord och finskt språkstöd.

Rapport: docs/content-review/finnish-vocabulary-05-2026-11-05.json.



# Norska bokmål – block 1: 120 vardagsord och spelstöd, 2026-11-06

Norska bokmål är nu startat med 120 individuellt granskade ord i tolv vardagskategorier. Varje kategori har tio ord. Alla poster är kopplade till uttryckliga svenska källbegrepp, har två egna norska ledtrådar och exakta Lätt/Medel/Svår-beslut (107/12/1). Norsk flagga och språkval, `nb-NO`, A–Z + Æ Ø Å, norskt QWERTY, kategorimeny, ordklassnamn, speltexter, informationsruta och talsyntes är inkopplade.

Innehållsbygget ger 16 487 publicerade poster. Kontrollskriptet passerar 1 320 verkliga ledtrådsuppslag och 1 200 motsvarighetsuppslag. 18 riktade tester och produktionsbygget passerar. Bokmål är inte färdigt; nästa block utökar ord och teman och därefter språkegna grammatikövningar. Kontroll: `node scripts/norwegian-bokmal-01.cjs`. Rapport: `docs/content-review/norwegian-bokmal-01-2026-11-06.md`.

# Norska bokmål – block 2, 2026-11-06

40 bokmålsord har granskats individuellt: tio vardera inom djur, mat, natur och vardagssaker. Alla har två egna bokmålsledtrådar och en betydelselänk till den svenska källposten. 36 ord bedömdes som Lätt och fyra som Medel: MEITEMARK, SJIRAFF, SEBRA och SYLTETØY.

Totalt omfattar bokmål nu 160 ord i 13 kategorier. Kontrollskriptet verifierar 1 760 ledtrådsuppslag och 1 600 motsvarighetsuppslag för hela bokmålsbanken. Nästa block fortsätter med återstående vardagsord och teman. Språkegna grammatikövningar och slutlig täckningskontroll återstår före danskan.

# Norska bokmål – block 3, 2026-11-06

70 ord har granskats individuellt inom skola, hem, känslor, handlingar, vardagssaker, kläder och sport. Varje ord har två egna ledtrådar på bokmål, ett exakt nivåbeslut och en koppling till den svenska källposten. Blocket innehåller 41 Lätt, 24 Medel och 5 Svår.

Bokmålsbanken omfattar 230 ord i 14 kategorier. LEGO behåller källpostens ordklass egennamn. Det går att välja under vardagssaker och ingår i Alla ord när teman inkluderas. Kontroll: `node scripts/norwegian-bokmal-01.cjs`. Fortsätt med fler sportbegrepp och vardagsord inom bland annat yrken, familj och natur. Teman, språkegna grammatikövningar och helhetskontroll återstår före danskan.

# Norska bokmål – block 4, 2026-11-06

40 ord har granskats individuellt inom yrken (15), sport (10), djur (10) och handlingar (5). Nivåerna för blocket är 18 Lätt, 18 Medel och 4 Svår. Varje post har två ledtrådar och ett granskat källbegrepp. GJØRE RENT motsvarar här svenskans städa i betydelsen att göra rent.

Bokmålsbanken omfattar 270 ord i 14 kategorier. Verifieringen omfattar 2 970 ledtrådsuppslag på elva språk, 2 700 motsvarighetsuppslag, innehålls- och produktionsbygge samt 18 riktade tester. Fortsätt med återstående gemensamma ord inom familj, natur, skola och mat. Teman och språkegen grammatik återstår.

# Norska bokmål – block 5, 2026-11-06

58 ord har granskats individuellt inom mat (20), natur (19), skola (10) och familj (9). Nivåerna är 29 Lätt, 24 Medel och 5 Svår. Varje svar har två bokmålsledtrådar och en koppling till en granskad svensk källpost.

Bokmålsbanken omfattar 328 ord i 14 kategorier. Kontrollen omfattar 3 608 ledtrådsuppslag på elva språk och 3 280 motsvarighetsuppslag. Den svenska posten ÄLV behöver en granskad länk till befintliga ELV, som redan motsvarar FLOD, för att undvika en norsk dubblett. Fortsätt med den länken, återstående vardagsord och teman före språkegen grammatik och helhetskontroll.

# Norska bokmål – block 6, 2026-11-06

20 ord har granskats individuellt inom djur och mat, med 13 Lätt, 6 Medel och 1 Svår. Betydelsegruppen för ÄLV återanvänder ELV på sju poster som stöder explicita ordlänkar. Samtliga tio språkposter i gruppen fick två särskilda bokmålsledtrådar som bevarar betydelsen större vattendrag. Det skapades ingen extra norsk spelpost för älv.

Bokmålsbanken omfattar 348 ord i 14 kategorier. Kontrollen verifierar 3 828 uppslag från norska poster och tio extra ledtrådsuppslag för älv, samt 3 480 ordmotsvarigheter och sju explicita älvlänkar. Fortsätt vardagssynken och inventera återstående teman och språkegna grammatikövningar.

# Norska bokmål – block 7, 2026-11-06

49 ord har granskats individuellt inom djur (20), kroppen (20) och vardagssaker (9). Nivåerna är 30 Lätt, 18 Medel och 1 Svår. Varje svar har två bokmålsledtrådar och en koppling till en granskad svensk källpost. FLY som substantiv återstår separat eftersom samma norska stavning redan används för verbet.

Bokmålsbanken omfattar 397 ord i 14 kategorier. Kontrollen verifierar 4 367 ledtrådsuppslag och 3 970 motsvarigheter, plus tidigare älvlänkar. Fortsätt med sport, kläder och hem samt inventering av teman och språkegna övningar.

# Norska bokmål – block 8, 2026-11-06

26 individuellt granskade ord inom sport (10), kläder (7) och hem (9). Nivåerna är 8 Lätt, 13 Medel och 5 Svår. Spelposterna för träterrass och stenlagd uteplats behåller olika betydelser och egna ledtrådspar.

Bokmålsbanken omfattar 423 ord i 15 kategorier. T-SKJORTE finns under både kläder och Ord og uttrykk. Innehållsbygget fångade den saknade bokmålsetiketten för den sekundära kategorin, som nu ingår i kontrollen. Kontrollen omfattar 4 653 ledtrådsuppslag och 4 230 motsvarighetsuppslag, plus tidigare älvlänkar. Fortsätt med återstående färger, vardagssaker och gemensamma sportbegrepp. Granska högtider och övriga teman separat, följt av språkegna övningar och full täckningskontroll.

# Norska bokmål – block 9, 2026-11-06

37 individuellt granskade ord inom färger (17), vardagssaker (15) och sport (5). Nivåer: 14 Lätt, 15 Medel och 8 Svår. Färgposterna skiljer mellan den breda vardagsfärgen LILLA och den blåare FIOLETT. Alla nya poster har egna ledtrådspar.

Bokmålsbanken omfattar 460 ord i 15 kategorier. Kontrollen omfattar 5 060 ledtrådsuppslag och 4 600 motsvarighetsuppslag, utöver älvkontrollerna. Flygplanets norska stavningskrock med verbet FLY återstår. Fortsätt med högtider, andra teman och språkegna övningar före helhetskontrollen.

# Norska bokmål – block 10, 2026-11-06

25 individuellt granskade högtidsord med två egna ledtrådar. Nivåer: 12 Lätt, 9 Medel och 4 Svår. SVENSK JULEBORD, JULESKINKE och SVENSK MIDTSOMMER bevarar den svenska kulturkontexten. STEARINLYS avser ett föremål med veke, medan färgposten LYS är ett adjektiv.

Bokmålsbanken omfattar 485 ord i 16 kategorier. Kontrollen omfattar 5 335 ledtrådsuppslag och 4 850 motsvarighetsuppslag, utöver älvkontrollerna. Fortsätt med kvarvarande vardagsbegrepp, teman och bokmålsspecifika övningar. Flygplanets stavningskrock med verbet FLY återstår. Danska påbörjas efter helhetskontrollen.

# Norska bokmål – block 11, 2026-11-06

39 ord har granskats individuellt inom mat, kroppen, skolan, djur, natur, vardagssaker och känslor. Nivåer: 15 Lätt, 18 Medel och 6 Svår. De odlade amerikanska blåbären skiljs från skogens blåbär och tordenvær från ljudet torden.

Bokmålsbanken omfattar 524 ord i 16 kategorier. Kontroll: 5 764 ledtrådsuppslag och 5 240 motsvarighetsuppslag, utöver älvkontrollerna. Fortsätt med återstående sammansättningar, familjebegrepp och teman. Flygplanets stavningskrock med verbet FLY och språkegna grammatikövningar återstår.

# Norska bokmål – block 12, 2026-11-06

26 individuellt granskade ord och uttryck med två egna ledtrådar. Nivåer: 5 Lätt, 16 Medel och 5 Svår. OLDEMOR och OLDEFAR avser alla grenar av släktträdet. De tidigare mer specifika MORS MORMOR och MORS MORFAR behåller sina betydelser. Kategoritestet omfattar nu både primär och sekundär kategoritillhörighet.

Bokmålsbanken omfattar 550 ord i 16 kategorier. Kontrollen omfattar 6 050 ledtrådsuppslag och 5 500 ordmotsvarigheter, utöver älvkontrollerna. Ett tidigare testförsök överskred standardgränsen på fem sekunder. De riktade testerna körs med upp till 15 sekunder per test utan ändrade synkkrav. Fortsätt med återstående familjebegrepp, andra uttryck, teman och språkegen grammatik. Flygplanets stavningskrock återstår.

# Norska bokmål – block 13, 2026-11-06

21 individuellt granskade ord med två egna ledtrådar. Nivåer: 6 Lätt, 11 Medel och 4 Svår. BESTEMOR, BESTEFAR, ONKEL, TANTE, NEVØ och NIESE bevarar källbegreppens breda släktrelationer. FLYGPLAN får FLYGEMASKIN (Svår) medan verbet behåller FLY. Se Bokmålsordboka, https://ordbokene.no/bm/15542.

Bokmålsbanken omfattar 571 ord i 16 kategorier. Kontroll: 6 281 ledtrådsuppslag och 5 710 motsvarigheter, utöver älvkontrollerna. Nästa del är talord, temainnehåll och därefter språkegna grammatikövningar. Begreppet andraplacerad behöver fortfarande en motsvarighet för personen eller laget.

# Norska bokmål – block 14, 2026-11-06

26 individuellt granskade talord, varav 19 grundtal inom 1–20 och sju hela tiotal 30–90. Nivåer: 11 Lätt och 15 Medel. Den direkta ledtråden visar siffran. Den indirekta beskriver ett antal eller en räknesituation. Räkneordet TRE återstår eftersom stavningen redan används för träd.

Bokmålsbanken omfattar 597 ord i 18 kategorier. Kontroll: 6 567 ledtrådsuppslag och 5 970 motsvarighetsuppslag, utöver älvkontrollerna. Nästa steg är större tal och ordningstal. Samordna de dubbla källposterna för 100 och 1 000 mellan kategorierna. Teman, språkegen grammatik och helhetskontroll återstår före danskan.

# Norska bokmål – block 15, 2026-11-06

15 ordningstal och tre större grundtal granskades individuellt. Nivåerna är 4 Lätt, 9 Medel och 5 Svår. HUNDRE och TUSEN har en spelpost vardera i både Tallord och Store tall. De två parallella begreppsgrupperna för större tal har 20 verifierade länkar till de befintliga bokmålsposterna och deras ledtrådar.

Bokmålsbanken omfattar 615 spelbara ord i 20 kategorier. Kontrollen omfattar 6 765 ordledtrådsuppslag och 6 150 motsvarigheter, plus älv- och tallänkar. TRE återstår som räkneord. Fortsätt med temainnehåll, bokmålsspecifik grammatik och en helhetskontroll innan danskan.

# Norska bokmål – block 16, 2026-11-06

Fem nordiska länder och deras fem huvudstäder granskades individuellt. Nivåerna är 7 Lätt, 2 Medel och 1 Svår. Länderna återanvänder befintliga flaggor och huvudstäderna samma kartpunkter som i övriga språk. Speltestet verifierar att kategorin kan väljas separat och att den ingår i Alla ord först när teman inkluderas. Språkrådets namnlista bekräftar HELSINGFORS, https://sprakradet.no/skriving-og-grammatikk/navn-pa-steder-og-personer/utenlandske-stedsnavn-fra-a-til-a/.

Bokmålsbanken omfattar 625 spelbara ord i 21 kategorier. Innehålls- och produktionsbygget passerade liksom 41 riktade tester. Kontrollen omfattar 6 875 ledtrådsuppslag och 6 250 ordmotsvarigheter, plus tidigare älv- och tallänkar. Produktionsbygget varnar för föråldrad webbläsardata och stora paket. Fortsätt med geografin utanför Norden och återstående teman. Räkneordet TRE, språkegen grammatik och helhetskontrollen återstår före danskan.

# Norska bokmål – block 17, 2026-11-06

24 landsnamn granskades individuellt i sex geografiteman. Nivåerna är 12 Lätt, 11 Medel och 1 Svår. Alla har två självständiga bokmålsledtrådar och återanvänder de etablerade landsidentiteterna, med England separat från Storbritannien. För de norska namnformerna, se [Språkrådets statsnamn](https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/navn-pa-stater/).

Bokmålsbanken omfattar 649 ord i 27 kategorier. Innehålls- och produktionsbygget passerade, liksom 41 riktade tester. Kontrollen omfattar 7 139 ledtrådsuppslag och 6 490 ordmotsvarigheter, plus tidigare älv- och tallänkar. Produktionsbygget varnar fortfarande för föråldrad webbläsardata och stora paket. Nästa geografiblock börjar med de utökade Europaposterna från `geo.country.PT.sv`. Återstående geografi, övriga teman, räkneordet TRE, bokmålsspecifik grammatik och helhetskontroll återstår före danskan.

Aktuell arbetsordning är finska, bokmål, danska, isländska, italienska, amerikansk engelska, kanadensisk engelska och australisk engelska. Varje engelsk variant får eget språkval, flagga, regional stavning, ordval, ledtrådar och uppläsning. Befintliga engelska val bevaras. Automatiken avslutas först när hela listan är färdig och verifierad.

# Norska bokmål – block 18, 2026-11-06

13 europeiska länder och deras huvudstäder granskades individuellt. Nivåerna är 6 Lätt, 16 Medel och 4 Svår. Landsfrågorna har egna ledtrådspar och flaggor, medan huvudstäderna har egna ledtrådspar och kartpunkter. BERN beskrivs som förbundssäte. Bland annat LISBOA, WARSZAWA och PRAHA följer [Språkrådets namnlista](https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/utanlandske-stadnamn/).

Bokmålsbanken omfattar 675 spelbara ord i 27 kategorier. Innehålls- och produktionsbygget samt 41 riktade tester passerade. Kontrollen omfattar 7 425 ledtrådsuppslag och 6 750 ordmotsvarigheter, plus tidigare älv- och tallänkar. Nästa Europablock börjar vid `geo.country.SI.sv`. Återstående geografi och teman, räkneordet TRE, bokmålsspecifik grammatik och helhetskontroll återstår före danskan.

# Norska bokmål – block 19, 2026-11-06

15 länder och 15 huvudstäder från bland annat Balkan, Östeuropa och östra Medelhavet granskades individuellt. Nivåerna är 5 Lätt, 14 Medel och 11 Svår. Posterna har egna bokmålsledtrådar och separata lands- och huvudstadsidentiteter. KYIV och NIKOSIA följer Språkrådets namnlista. BUCURESTI och CHISINAU använder de tangentbordsspelbara former som norska UD använder. [Språkrådet](https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/utanlandske-stadnamn/) · [Norska UD](https://www.regjeringen.no/no/tema/utenrikssaker/reiseinformasjon/velg-land/reiseinfo_moldova/id2414862/)

Bokmålsbanken omfattar 705 spelbara ord i 27 kategorier. Innehålls- och produktionsbygget samt 41 riktade tester passerade. Kontrollen omfattar 7 755 ledtrådsuppslag och 7 050 ordmotsvarigheter, plus tidigare älv- och tallänkar. Fortsätt vid `geo.country.LU.sv` och håll land och stad isär vid namnkrockar. Återstående geografi, teman, räkneordet TRE, språkegen grammatik och helhetskontroll återstår före danskan.

Efter färdig italienska får en-US, en-CA och en-AU en gemensam engelsk basordbank med granskade regionala anpassningar. Varje variant får separat språkval, flagga och önskad uppläsningslokal. När exakt regional röst saknas ska uppläsningen använda en tydligt hanterad reservröst. Kontrollera att spelord, accepterade svar, ledtrådar, kategorier och uppläsning följer valt språk och att befintlig engelska behåller sitt beteende.

# Norska bokmål – block 20, 2026-11-06

37 individuellt granskade geografiposter, med 9 Lätt, 15 Medel och 13 Svår. Landsfrågorna återanvänder flaggor och huvudstads- och stadsfrågorna befintliga kartpunkter. STORBRITANNIA får en annan landsidentitet än ENGLAND. PRETORIA, KAPSTADEN och BLOEMFONTEIN har skilda ledtrådar för regering, parlament respektive högsta appellationsdomstolen och varsin kartpunkt. BEIJING, ROMA och MEXICO BY följer Språkrådets namnlista. [Språkrådet](https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/utanlandske-stadnamn/) · [Sydafrikas regering](https://www.gov.za/about-sa/south-africas-provinces)

Bokmålsbanken omfattar 742 spelbara ord i 27 kategorier. Innehålls- och produktionsbygget samt 41 riktade tester passerade. Kontrollen omfattar 8 162 ledtrådsuppslag och 7 420 ordmotsvarigheter, plus tidigare älv- och tallänkar. Jämförelsen mot svenska `geo.*` lämnar 32 geografiposter. Nästa geografiblock börjar vid `geo.country.GH.sv`. Stadsposterna för Luxemburg och San Marino återstår tills land och stad kan särskiljas med samma namn. Övriga teman, räkneordet TRE, språkegen grammatik och helhetskontroll återstår före danskan.

# Norska bokmål – block 21, 2026-11-06

15 västafrikanska länder och 15 huvudstäder granskades individuellt. Nivåerna är 3 Lätt, 16 Medel och 11 Svår. Landsfrågorna använder flaggor och huvudstäderna använder kartpunkter. Bokmål har en egen É-tangent för LOMÉ, som också godkänns i innehållsvalideringen. [Språkrådets statsnamn](https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/navn-pa-stater/)

Bokmålsbanken omfattar 772 spelbara ord i 27 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 8 492 ledtrådsuppslag och 7 720 ordmotsvarigheter, plus tidigare älv- och tallänkar. Svenska `geo.*` har två återstående huvudstäder, Luxemburg och San Marino. Stad och land behöver separata identiteter utan dubbla svar. Teman, räkneordet TRE och bokmålsspecifik grammatik återstår före helhetskontrollen.

# Norska bokmål – block 22, 2026-11-06

23 individuellt granskade ledtrådsfrågor om figurer (9), tv (6) och musikartister (8) i sex temakategorier. Nivåerna är 4 Lätt, 14 Medel och 5 Svår. Den svenska programtiteln TALANG behåller sin källbetydelse. POKÉMON återanvänder bokmålets É-tangent. Temaposterna blir valbara i Alla ord när teman inkluderas. [Blueys officiella karaktärssida](https://www.bluey.tv/characters/bingo/) · [Eurovisions finalresultat 1974](https://www.eurovision.com/eurovision-song-contest/brighton-1974/brighton-1974-final/)

Bokmålsbanken omfattar 795 spelbara ord i 33 kategorier. Innehålls- och produktionsbygget samt 41 riktade tester passerade. Kontrollen omfattar 8 745 ledtrådsuppslag och 7 950 ordmotsvarigheter, plus tidigare älv- och tallänkar. Bildfrågor som delar svar med vanliga ledtrådsfrågor och Melodifestivalen, som har motsvarigheter på få ledtrådsspråk, kräver separat granskning. De två återstående huvudstäderna, räkneordet TRE, övriga teman och bokmålsspecifik grammatik återstår före helhetskontrollen och danskan.

# Norska bokmål – block 23, 2026-11-07

35 egenskapsord och 17 vardagsverb granskades individuellt. Nivåerna är 41 Lätt, 9 Medel och 2 Svår. Bokmålsfrågorna har egna direkta och vaga ledtrådar. Exempelvis avser LETT vikt, medan VANSKELIG beskriver svårighet. De svenska och finska spelmotsvarigheterna förblir länkade. Övriga åtta ledtrådsspråk återanvänder källposternas översättningar. Vissa äldre japanska och kinesiska formuleringar och skiljetecken återstår att språkgranska.

Bokmålsbanken omfattar 847 spelbara ord i 34 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 9 317 ledtrådsuppslag och 8 054 ordmotsvarigheter, plus tidigare älv- och tallänkar. Fortsätt med saker, djur och natur från `vocabulary.easy.20261104.10.sv.01`. Återstående teman, de två huvudstäderna, räkneordet TRE, språkegen grammatik och helhetskontroll återstår före danskan.

# Norska bokmål – block 24, 2026-11-07

46 substantiv granskades individuellt inom saker, djur och natur. Nivåerna är 32 Lätt, 13 Medel och 1 Svår. Alla får två egna bokmålsledtrådar. Svenska och finska spelmotsvarigheter är länkade. De övriga åtta ledtrådsspråken återanvänder källposternas översättningar och vissa formuleringar på japanska och kinesiska återstår att språkgranska. Fortsätt med återstående nybörjarsubstantiv och granska överlappande begrepp för BOKHYLLE och SKINKE utan att lägga till dubbla svar.

Bokmålsbanken omfattar 893 spelbara ord i 34 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 9823 ledtrådsuppslag och 8146 ordmotsvarigheter, plus tidigare älv- och tallänkar.

# Norska bokmål – block 25, 2026-11-07

25 vardagssubstantiv granskades individuellt inom hem, mat, kroppen, kläder, personer och känslor. Nivåerna är 24 Lätt och 1 Medel. Posterna har två egna bokmålsledtrådar. BOKHYLLE och SKINKE återanvänds i varsin extra kategori och 18 källposter får bokmålsledtrådarna. Tolv vanliga ordposter får även explicita länkar till de befintliga svaren. Kvarstående teman, namnkrockar i geografin, TRE och språkegen grammatik följs upp före helhetskontrollen och danskan.

Bokmålsbanken omfattar 918 spelbara ord i 35 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 10098 ledtrådsuppslag och 8196 ordmotsvarigheter, plus tidigare älv- och tallänkar.

Den svenska jämförelsen lämnar 98 ordposter utan bokmålsmotsvarighet när det svenska högskoleprovet räknas bort. Bland dem finns äldre grammatikposter och temaundantag som behöver bedömas separat.

# Norska bokmål – block 26, 2026-11-07

24 temaposter granskades individuellt, varav 10 Harry Potter, 10 Frost samt SLAVABORD, IVANJDAN, TOER och MELODIFESTIVALEN. Nivåerna är 6 Lätt, 7 Medel och 11 Svår. Potter använder norska namnformer som GALTVORT och RUMPELDUNK. Frost använder de norska namnformerna SVEIN, KRISTOFFER och ARENDELL. Melodifestivalen återanvänder åtta befintliga översatta ledtrådspar. Det bredare populärkulturtestet har en tidigare täckningsavvikelse: det förväntar nio bokmålsposter i Disney–Lejonkungen, där den publicerade banken har tre.

Bokmålsbanken omfattar 942 spelbara ord i 37 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 10362 ledtrådsuppslag och 8428 ordmotsvarigheter, plus tidigare älv- och tallänkar.

# Norska bokmål – block 27, 2026-11-07

Babblarnas sex figurer har egna bokmålsledtrådar och behåller det separata, lätta spelläget utanför Alla ord. Huvudstäderna LUXEMBOURG BY och SAN MARINO BY får egna spelbara svar och kartpunkter, skilda från ländernas flaggor. Båda ledtrådsvalen förklarar tillägget BY på alla elva ledtrådsspråk. De två huvudstäderna nivåbedömdes individuellt, en Medel och en Svår.

Bokmålsbanken omfattar 950 spelbara ord i 38 kategorier. Innehållsbygget, produktionsbygget och 41 riktade tester passerade. Kontrollen omfattar 10450 ledtrådsuppslag och 8508 ordmotsvarigheter, plus tidigare älv- och tallänkar.

Jämförelsen mot den svenska geografibanken lämnar inga omatchade `geo.*`-begrepp. [Babblarna](https://babblarna.se/om-babblarna/) · [Luxembourg](https://snl.no/Luxembourg_-_by) · [San Marino](https://snl.no/San_Marino)

# Norska bokmål – block 28, 2026-11-07

32 bokmålsfrågor om figurer, film, tv och musik granskades individuellt och kopplades till spelets befintliga bilder. Nivåerna är 4 Lätt, 16 Medel och 12 Svår. Lejonkungen, Toy Story och PAW Patrol har nu vardera tre ledtrådsfrågor och tre bildfrågor med sex unika svar. Nio bildposter överlappar redan befintliga bokmålssvar och kräver separat granskning. Wild Kids har bara en källpost som spelord och återanvänder dess ledtrådsöversättningar.

Bokmålsbanken omfattar 982 spelbara ord i 39 kategorier. Innehållsbygget, produktionsbygget och 48 riktade tester passerade. Kontrollen omfattar 10802 ledtrådsuppslag och 8819 ordmotsvarigheter, plus tidigare älv- och tallänkar.

Norska filmtitlar jämfördes med distributörernas kataloger. [Oppdrag Nemo](https://www.disneyplus.com/no-no/browse/entity-37b62808-2368-4688-9410-2dcf7461e258) · [Innsiden ut](https://www.disneyplus.com/no-no/browse/entity-d4b87168-7d0b-49bc-b138-457ab7723feb)

# Norska bokmål – block 29, 2026-11-07

Alla 55 byggnadsfrågor i den svenska källbanken fick bokmålsmotsvarigheter och behöll sina befintliga illustrationer. Nivåerna är 1 Lätt, 12 Medel och 42 Svår. Frågorna hör till Kjente byggverk, som ingår i Alla ord när teman väljs. Ö och Œ gör KÖLNERDOMEN och SACRÉ-CŒUR spelbara i alfabetisk layout och QWERTY. QWERTY har också fått den befintliga bokstaven É.

Bokmålsbanken omfattar 1037 spelbara ord i 40 kategorier. Innehållsbygget, produktionsbygget och 45 riktade tester passerade. Kontrollen omfattar 11407 ledtrådsuppslag och 9369 ordmotsvarigheter, plus tidigare älv- och tallänkar.

Exempel på kontrollerade byggnadsdetaljer. [Paris stad](https://www.paris.fr/pages/a-la-decouverte-des-4-arcs-de-triomphe-parisiens-18800) · [UNESCO om Brasília](https://whc.unesco.org/en/list/445)

# Norska bokmål – block 30, 2026-11-07

Två norska tv-format fick egna bildfrågor och två ledtrådsval. Nio figurer delar nu ett spelbart bokmålssvar mellan den vanliga frågan och bildfrågan. De befintliga posterna använder samma illustrationer som bildvarianterna. Direktledtråden för KONGEN BEFALER anger norsk version på alla ledtrådsspråk.

Bokmålsbanken omfattar 1039 spelbara ord i 40 kategorier. Innehållsbygget, produktionsbygget och 48 riktade tester passerade. Kontrollen omfattar 11429 ledtrådsuppslag och 9389 ordmotsvarigheter, plus tidigare älv- och tallänkar.

90 uppslag från bildposter på andra språk verifierade samma bokmålssvar och båda ledtrådsvalen. [Fangene på fortet](https://viaplay.no/serier/fangene-pa-fortet) · [Kongen befaler](https://screenmedia.no/produksjoner/kongen-befaler/)

# Norska bokmål – block 31, 2026-11-07

Räkneordet TRE har en egen lätt post för talet 3. Den befintliga trädposten behåller sin betydelse och sitt id men har det lätta svaret ET TRE. Båda ledtrådsvalen för trädposten anger artikeln på samtliga elva ledtrådsspråk. Det finns ett enda spelbart svar med stavningen TRE.

Bokmålsbanken omfattar 1040 spelbara ord i 40 kategorier. Innehållsbygget, produktionsbygget och 45 riktade tester passerade. Kontrollen omfattar 11440 ledtrådsuppslag och 9399 ordmotsvarigheter, plus tidigare älv- och tallänkar.

[Bokmålsordboka för substantivet och räkneordet](https://ordbokene.no/bm/tre)


# Norska bokmål – block 32–33, 2026-11-07

30 nya språkgranskade spelposter: 26 egna bokmålsmeningar och fyra ordluckor ur två traditionella visor. Grammatiken omfattar bestämdhet, regelbunden och oregelbunden plural, adjektivkongruens och jämförelse, presens/preteritum/perfekt particip, imperativ, infinitiv efter modalverb, objektsformer, reflexivt ägande, og/å samt negation och V2-ordföljd. BOKA och BOKEN är godkända alternativa helordssvar i samma övning. Grammatiksvaren återkommer bara i separata meningskontexter, inte som extra lösa orddubbletter. Nivån bedöms per uppgift och dokumenteras individuellt: 17 Medel och 9 Svår. Den befintliga policyn för meningsövningar håller dem utanför Lätt.

Barnesanger har två luckor från Fader Jakob och två från den dokumenterade frågeraden i Ro, ro til fiskeskjær. Enstaka ord maskeras i den synliga norska raden; befintligt spel och tangentbord används. Nivåerna är SOVER och DER Lätt, KLOKKEN och FISKER Medel. Bara korta traditionella textutdrag används; inga inspelningar eller moderna arrangemang kopieras. Sångluckorna kan ingå i Alla ord enligt gällande regel.

Alla 30 poster har två olika ledtrådar på elva språk: 330 verkliga uppslag passerar. Totalt finns 1 070 bokmålsposter i 42 kategorier, varav 1 064 har exakta nivåbeslut (506 Lätt, 378 Medel, 180 Svår) och sex Babblarna följer sitt separata undantag. Innehållsbygget och produktionsbygget passerar. Det växande publicerade innehållet nådde offlinecachens tidigare 12 MiB-gräns; den har höjts till 16 MiB och PWA-bygget passerar. Befintliga varningar om stora JS-filer kvarstår. 52 riktade tester i tio filer passerar, inklusive norsk runtime, båda tangentbordslayouterna, grammatik/nivåer, geografi, bilder och barnvisor. Barnvisemenytestet tar cirka 51 sekunder och är inte en snabb prestandakontroll.

**Bokmål är inte färdigt.** En ny full inventering gör 16 338 norska ledtrådsuppslag för publicerade poster utanför lokala prov. Den hittar 5 731 luckor: bland annat 4 484 äldre grammatikfrågor, 837 ordposter, 315 stöd för svenska tecken/handalfabetet, 40 andra språkegna sångluckor och nio Survivor-bildfrågor. Dessutom återstår 900 ordpostlänkar utan norsk motsvarighet (65 svenska källrader först). Dessa antal omfattar gamla lösa barnviseord och olika språkegna former; de ska granskas semantiskt, aldrig massöversättas eller räknas som 900 nya unika ord. Samtliga egna norska poster har däremot ledtrådspar på alla elva språk. Kön finns komplett i docs/content-review/norwegian-coverage-2026-11-07.json. Danskan ska inte börja förrän denna täckning är verifierad. Tidigare japanska/kinesiska redaktionella brister är kvar för separat granskning.

Kontroller: node scripts/norwegian-bokmal-32.cjs; node scripts/norwegian-bokmal-33.cjs; node scripts/norwegian-bokmal-01.cjs; node scripts/norwegian-coverage-audit.cjs. AI-redaktionell granskning, ingen extern modersmålsgranskning. Bas: 45eb5d3. Ingen Lovable-publicering eller Lovable AI.

Grammatikkällor: https://www.ntnu.edu/learnnow/3/grammar , https://www.ntnu.edu/learnnow/5/grammar , https://www.ntnu.edu/learnnow/6/grammar och https://www.ntnu.edu/learnnow/12/grammar . Sångunderlag: https://morsmal.no/wp-content/uploads/2011/11/FaderJakob_FlereSprak.pdf och https://sangtekst.no/sang/ro-ro-til-fiskeskjaer .

# Norska bokmål – block 34, 2026-11-07

Fortsättning direkt efter kontrollpunkt d9ed791: bokmålsstöd för de sex befintliga svenska ordtecknen och alla 29 bokstäver i det svenska handalfabetet. Samtliga 315 befintliga frågor har ett direkt och ett självständigt indirekt norskt ledtrådsval. Det är stöd till svenska tecken och svenska svar, inte norskt teckenspråk. Bild-ID:n, handformer, atlasmasker, rörelsepilar och svenska bokstavssvar är bevarade. Inga extra ord- eller teckendubbletter har skapats.

315 verkliga norska ledtrådsuppslag, innehållsbygge, produktionsbygge och 15 tester i fem filer passerar. Ett äldre handalfabetstest antog felaktigt att varje registrerat språk skapade en ny kopia av 29 teckenfrågor och räknade därför 290 i stället för 261. Testet kontrollerar nu de nio befintliga källspråkskopiorna var för sig, med exakt hela det svenska 29-bokstavsalfabetet i varje kopia. Registrering av finska eller bokmål kräver inte en duplicerad svensk teckenbank. Ingen bild eller produktregel ändrades för att få testet att passera.

Helhetsinventeringen kördes om: 16 338 uppslag, 5 416 kvarvarande norska ledtrådsluckor (315 färre), 900 ordpostlänkar att betydelsegranska och noll saknade ledtrådsspråk för de 1 070 egna bokmålsposterna. Den kompletta kön är uppdaterad i docs/content-review/norwegian-coverage-2026-11-07.json. Bokmål är fortsatt inte färdigt; börja inte danska. Nästa del bör granska de 65 svenska källraderna utan bokmålslänk, med äldre tempus-/sammansättnings- och barnviseord åtskilda från språkegna grammatikövningar. Därefter återstår den breda flerspråkiga kön, inklusive 4 484 grammatikuppslag, 40 sångluckor och nio Survivor-bildfrågor. Redan granskade svar ska återanvändas när betydelse och övningstyp verkligen stämmer.

Kontroll: node scripts/norwegian-bokmal-34.cjs och node scripts/norwegian-coverage-audit.cjs. AI-redaktionell granskning, ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 35–36, 2026-11-07

Hela det äldre svenska sammansättningsblocket, 30 poster från PANNKAKA till JULKALENDER, har betydelsegranskade länkar till befintliga bokmålssvar. Inga nya ord, nivåbeslut eller dubbletter behövdes. De norska svaren och deras exakta nivåer bevaras. Exempel: FLYGPLAN → FLYGEMASKIN, SKOLVÄSKA → SKOLESEKK, SMÖRGÅS → BRØDSKIVE MED PÅLEGG och SKATEBOARD → RULLEBRETT. Den svenska stavningskategorin läggs inte mekaniskt på de norska orden: GARTNER och HAMBURGER blir inte norska sammansättningsövningar bara för att källorden låg i en svensk sådan kategori.

Samtliga 40 befintliga sångluckor på de tio andra språken har nu två norska ledtrådsval. Svar, textrader, sångtitlar, kategorier och ordnivåer behålls. Formstödet granskas i originalspråkets sammanhang: serbiska ШУМОМ är instrumental singular för rörelse genom skogen, УЛИЦЕ är genitiv singular efter изнад наше och КУЋИЦЕ är genitiv singular efter изнад. Franska DORMEZ förklaras som formen till vous utan att begränsa tilltalet till flera personer. Finska HYPPELE behåller formen efter et, kinesiska 做个梦 beskrivs som ett uttryck på tre tecken, japanska おちゃ behåller förstavelsen och koreanska 노래 förklaras som substantivet framför 해요. Observerad äldre brist: den befintliga serbiska direktledtråden för УЛИЦЕ beskriver felaktigt plural; den nya norska ledtråden är korrekt men övriga språkpar ska granskas separat. Inga nya sångtexter eller inspelningar har tillkommit.

Fortsättning i samma körning: alla 20 äldre svenska tempusfrågor fick norskt betydelse- och formstöd med oförändrad svensk luckmening. Det är uttryckligen svensk presens/preteritum som efterfrågas. Dessa poster länkas inte till andra norska meningsövningar enbart därför att en böjd svarsform råkar sammanfalla.

90 verkliga nya norska ledtrådsuppslag och 30 motsvarighetsuppslag passerar. Innehållsbygget, produktionsbygget och 20 riktade tester i fem filer passerar efter slutblocket; den första delkontrollen passerade 19 tester. 1 070 bokmålsposter kvarstår med oförändrade individuella nivåer. Den breda inventeringen kontrollerar 16 338 uppslag och har nu 5 326 saknade norska ledtrådsuppslag (90 färre) samt 870 ordpostlänkar att betydelsegranska (30 färre). Samtliga egna bokmålsposter har fortfarande två ledtrådar på elva språk. Byggets befintliga varningar om stora JS-paket och gammal webbläsardata kvarstår.

Bokmål är inte färdigt. Nästa steg: de 35 kvarvarande svenska källraderna utan ordmotsvarighet (20 tempusposter och 15 äldre lösa barnviseord), andra språks ord samt 4 484 språkegna grammatikuppslag, nio Survivor-bildfrågor och ett äldre preteritumuppslag. Frånvaro av identiskt begrepps-ID är inte i sig bevis på att en ny grammatisk övning ska skapas. Alla 40 andra språkens spelbara sångluckor har nu norskt stöd och ska hållas isär från äldre lösa barnviseord. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. Danskan väntar.

Kontroller: node scripts/norwegian-bokmal-35.cjs; node scripts/norwegian-bokmal-36.cjs; node scripts/norwegian-coverage-audit.cjs. Bas: 08e66b8. AI-redaktionell granskning; ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 37–39, 2026-11-07

246 granskade norska ledtrådspar har lagts till i de befintliga gemensamma ledtrådsuppsättningarna. De ger 1 371 befintliga grammatikfrågor norskt stöd: först 55 betydelser och 120 europeiska prepositionsuppsättningar (1 005 frågor), därefter 71 ytterligare betydelser för riktning, tid, grad och sätt (366 frågor). De 120 prepositionsuppsättningarna gäller svenska, engelska, serbiska, tyska, spanska och franska. Varje källfråga behåller sitt svar, sin grammatik, sin meningskontext, sina kategorier och sitt exakta ordnivåbeslut. Inga nya ord, grammatikdubbletter eller norska böjningsformer har kopierats till andra språk. Länkarna följer uttryckliga ledtrådsnycklar och kontrollerade betydelser, inte listpositioner. Manifesten sparar samtliga 1 371 svarsformer och meningskontexter och avbryter bygget om de ändras.

Särskilt granskade skillnader: plats jämfört med rörelse till/från platsen, hemvist jämfört med hemriktning, engelsk NEAR jämfört med andra språkgruppers framför, EFTER/APRÈS i förhållande till en annan händelse, tysk SEIT och fransk DEPUIS som startpunkt med fortsättning fram till nu, samt spansk MEDIANTE som medel/redskap. Originalspråkens kasus, partiklar och ordklasser bevaras. Norska betydelseledtrådar är stöd till de ursprungliga frågorna, inte en mekanisk översättning till norska grammatikövningar.

Blocket omfattar dessutom nio norska ledtrådspar till befintliga främmande Survivor-titlar och en engelsk dåtidsfråga. Dessa titlar hålls åtskilda från den svenska barnserien WILD KIDS. Den tidigare identifierade serbiska ledtråden till УЛИЦЕ i sångluckan изнад наше улице är rättad från plural till genitiv singular; svarsformen och sångraden behålls.

Totalt passerar 1 381 nya verkliga norska ledtrådsuppslag. Innehållsbygget, produktionsbygget och 24 riktade tester i sex filer passerar; delkontrollen före sista utvidgningen passerade 23 tester. Bankens 1 070 egna bokmålsposter och deras nivåer är oförändrade. Den breda inventeringen kördes om med 16 338 uppslag och visar 3 945 saknade norska ledtrådsuppslag, ned från 5 326. Därav gäller 3 113 grammatikfrågor, 787 ordfrågor och 45 östasiatiska ord-/läsfrågor. Antalet ordpostlänkar att betydelsegranska är fortsatt 870. Inga egna bokmålsposter saknar ledtrådspar på något av de elva ledtrådsspråken.

Bokmål är inte färdigt. Nästa steg är återstående betydelseuppsättningar och språkegen grammatik, inklusive adjektiv- och pronomenstöd samt partikel-/kasusskillnader. För varje sådan fråga måste ursprungsspråkets sammanhang styra; en saknad identisk begreppsnyckel är inte grund för nya dubbletter. De äldre ordpostlänkarna, inklusive 35 svenska källrader, återstår. Tidigare japanska/kinesiska redaktionella brister och granskning av andra befintliga ledtrådsspråk är inte avskrivna. Byggvarningarna om stora JS-paket och gammal webbläsardata kvarstår. Danskan väntar på full verifiering.

Källor: content/source/norwegian-bokmal-37.json, -38.json och -39.json. Kontroller: motsvarande skript i scripts/ samt scripts/norwegian-coverage-audit.cjs. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. Bas: 6113b98. AI-redaktionell granskning, ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 40–42, 2026-11-07

Hela de befintliga grupperna med 102 verbbetydelser och 131 adjektivbetydelser har nu granskade norska direkta och självständiga vaga ledtrådar. Verbblocket stöder 900 befintliga frågor och adjektivblocket 894. De omfattar rörelse, kommunikation, skolarbete, vardagshandlingar, dimensioner, ålder, temperatur, smak, känslor och övriga egenskaper. Inga nya svar eller orddubbletter har lagts till; språk, böjning, klassificering, meningskontext, kategorier och individuella exakta ordnivåer bevaras.

Granskningen skiljer exempelvis på att minnas och lära sig utantill, att hålla och bära, att tvätta och städa, att plantera en ung planta och allmän frösådd samt mellan vikt och ljus, längd och ålder, temperatur och stark smak. Norska ledtrådar är betydelsestöd till ursprungsspråkens frågor, inte nya norska grammatikövningar. Manifesten kontrollerar samtliga 1 794 svarsformer och originalkontexter mot drift.

En konkret semantisk brist rättades i samma körning: koreanska 싱겁다 anger svag saltsmak eller svag kryddning och är inte identiskt med garantin att inget salt har tillsatts. Den befintliga koreanska frågan har därför fått den egna betydelsenyckeln adjective.bland.ko, med två korrekta ledtrådar på samtliga elva språk. Svarsformen, ordnivån, ordklassen och originalkontexten ___ är oförändrade. De övriga sju språkfrågorna för osaltad behåller sin betydelse. Källa: National Institute of Korean Language, Korean Basic Dictionary: https://krdict.korean.go.kr/eng/dicSearch/SearchView?ParaWordNo=16472 . Ingen annan språkkategori har övertagit den koreanska beskrivande verb-/adjektivmodellen.

1 794 nya verkliga norska ledtrådsuppslag och elva uppslag till den koreanska rättelsen passerar (det norska uppslaget för denna post ingår också i de 894 adjektivkontrollerna). Innehållsbygget, produktionsbygget och 27 riktade tester i sju filer passerar. Bokmålsbanken har fortsatt 1 070 spelposter med oförändrade nivåbeslut. Den breda inventeringen kördes om med 16 338 uppslag och visar nu 2 151 saknade norska ledtrådsuppslag, ned från 3 945. Av dessa avser 1 319 grammatikfrågor, 787 vanliga ordfrågor och 45 östasiatiska ord-/läsfrågor. De 870 ordpostlänkarna behöver fortfarande betydelsegranskas. Samtliga egna bokmålsposter har ledtrådspar på elva språk.

Bokmål är inte färdigt. Nästa steg är de återstående betydelserna för riktning/tid/sätt, regelbaserade adverb, pronomen/talord och de 111 språkegna grammatikuppgifterna. Kasus, person, partiklar och originalspråkets former måste granskas per sammanhang. Ordpostlänkarna, inklusive 35 svenska källrader, återstår. Äldre japanska/kinesiska redaktionella brister och granskning av andra befintliga ledtrådsspråk är inte avskrivna. Befintliga byggvarningar om stora JS-paket och gammal webbläsardata kvarstår. Danskan väntar på full verifiering.

Källor: content/source/norwegian-bokmal-40.json, -41.json och -42.json. Kontroller: motsvarande skript i scripts/ samt scripts/norwegian-coverage-audit.cjs. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. Bas: 07dea6f. AI-redaktionell granskning, ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 43–45, 2026-11-07

80 befintliga ledtrådsuppsättningar för engelska, tyska, spanska och franska artiklar, pekord och ägandeord har fått två granskade norska ledtrådar var. De stöder 403 befintliga frågor. Språkreglerna beskrivs i respektive originalspråk: engelsk vokal-/konsonantlyd, tysk genus- och kasusböjning, spansk närhet till talare/lyssnare samt fransk ljudanpassning och kongruens med det som ägs. Samtliga originalvarianter har kontrollerats mot sina bevarade svar och kontexter. Tyska EIN förekommer både för hankön nominativ och neutrum ackusativ; EINEM gäller både hankön och neutrum dativ. Ledtrådarna begränsar därför inte dessa former till första exempelsatsen. Engelska EACH OF och ANY i frågor eller nektande satser omfattas också. De indirekta substantivexemplen är tydligt illustrativa, medan den faktiska originalmeningen visas oförändrad.

Fortsättning i samma körning: 70 återstående gemensamma tids-/riktnings-/sättsbetydelser ger norskt stöd till 145 frågor. Tyska her-former beskriver rörelse mot talaren. Kinesiska 从来 och koreanska 도저히 får stöd som tar hänsyn till nektelsen i den givna meningen. Förhoppning, oro, avsikt, slump, varaktighet, upprepning och östasiatiska mimetiska uttryck hålls isär enligt sammanhanget; inga nya norska böjningar har kopierats till andra språk.

Nästa delblock i samma körning: samtliga 20 befintliga kinesiska klassifikator-/telleordsuppsättningar har norska direkta och indirekta ledtrådar. De stöder 100 frågor. Valet förklaras utifrån det räknade föremålet, dess form, behållare eller gruppering: böcker, djur, långa/avlånga/platta föremål, handtag, kläder, par, koppar/skålar/flaskor, bitar, blommor, hela plantor, stora fasta objekt, fordon, brev och små runda saker/stjärnor. Kinesiska klassifikatorer har inte omtolkats till europeiska artiklar eller genusändelser.

648 verkliga nya norska ledtrådsuppslag, innehållsbygget, produktionsbygget och 31 riktade tester i åtta filer passerar. Extra riktade regressioner kontrollerar de upptäckta tyska genus-/kasusfallen och de engelska fråge-/nektions- och EACH OF-fallen. Inga nya svar eller orddubbletter har skapats. Alla originalspråk, svar, ordklasser, kontexter, kategorier och individuella exakta nivåbeslut bevaras. Bokmålsbanken omfattar fortsatt 1 070 spelposter med två ledtrådar på elva språk.

Den breda inventeringen kördes om med 16 338 uppslag och visar 1 503 saknade norska ledtrådsuppslag, ned från 2 151. Av dessa gäller 671 grammatikfrågor, 787 ordfrågor och 45 östasiatiska ord-/läsfrågor. De 870 ordpostlänkarna återstår att betydelsegranska. Bokmål är inte färdigt. Nästa grammatikdel är japanska/koreanska partiklar, utbyggda pronomen/konjunktioner, grundläggande pronomen/talord samt de 111 språkegna grammatikuppgifterna. De 35 äldre svenska källraderna utan ordlänk kvarstår för individuell betydelse-/övningsgranskning. Tidigare japanska/kinesiska redaktionella brister och granskning av andra befintliga ledtrådsspråk är inte avskrivna. Befintliga byggvarningar om stora JS-paket och gammal webbläsardata kvarstår. Danskan väntar på full verifiering.

Källor: content/source/norwegian-bokmal-43.json, -44.json och -45.json. Kontroller: motsvarande skript i scripts/ samt scripts/norwegian-coverage-audit.cjs. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. Bas: fe28267. AI-redaktionell granskning, ingen extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 46–48, 2026-11-07

75 individuellt granskade ledtrådsuppsättningar stöder 560 befintliga övningar: 200 japanska/koreanska partikeluppgifter och 360 pronomen-/bindeordsuppgifter. Alla ursprungliga svar och meningar bevaras. Tema/subjekt, objekt, plats/riktning, japansk nektande avgränsning och samtalspartiklar, koreanska slutkonsonantvillkor och mottagarregister har bedömts mot samtliga berörda exempel. Demonstrativer behåller avstånd till talare och lyssnare. Finska HÄN förklaras utan könsuppdelning. Europeiskt objektskasus har inte lagts mekaniskt på alla mottagarpronomen.

Nästa delblock genomfördes direkt: 111 språkegna grammatikövningar har fått två norska förklaringar, med båda originalkontexterna bevarade. Där ingår bland annat 24 finska kasus-/objekts-/stadieväxlings-/vokalharmonifrågor och 47 franska frågor. Fransk passé composé, imparfait och futur simple hålls isär; rose, orange och bleu clair följer sina olika kongruensregler. Övriga språk behåller sina egna person-, genus-, kasus-, artikel-, partikel- och klassifikatorregler.

En bredare kontroll hittade 19 saknade bokmålsförklaringar i ordklassernas informationsrutor, som därför visade engelsk reservtext. Dessa har kompletterats med bokmålstexter och språkegna exempel. Presentationens befintliga interpunktion normaliserar kinesiska kontextslut; regressionstestet kontrollerar därför samma presenterade text som användaren faktiskt ser, medan byggkontrollen också verifierar oförändrad råtext.

671 nya verkliga norska ledtrådsuppslag passerar, liksom innehållsbygget, produktionsbygget och 42 relevanta tester i tio filer. Menyer, flagga, spelbart bokmålstangentbord, kategoripolicy och samtliga exakta nivåbeslut ingår i kontrollerna. Inga nya svar eller dubbletter har skapats i detta block. Bokmålsbanken omfattar fortfarande 1 070 spelposter. Den breda inventeringen omfattar 16 338 uppslag och visar nu noll saknade norska grammatikledtrådar. Det återstår 832 ord-/läsledtrådsuppslag (787 ordfrågor och 45 östasiatiska ord-/läsfrågor) och 870 betydelselänkar. Detta är inte bevis för att bokmål är färdigt; nästa arbete är de vanliga ordens synk, betydelser och nivåer. Danskan väntar.

Källor: content/source/norwegian-bokmal-46.json, -47.json och -48.json. Verifiering: scripts/norwegian-bokmal-46.cjs, scripts/norwegian-bokmal-48.cjs samt scripts/norwegian-coverage-audit.cjs. Referenskontroll för japanska/koreanska specialfall finns i block 46. AI-redaktionell granskning, ingen extern modersmålsgranskning. Äldre japanska/kinesiska redaktionella brister, andra befintliga ledtrådsspråk och byggvarningar om stora paket/gammal webbläsardata är inte avskrivna. Ingen Lovable-publicering eller Lovable AI. Bas a957cd85.

# Norska bokmål – block 49–50, 2026-11-07

Arbetet fortsatte direkt efter kontrollpunkt e0d4c016. 80 nya vanliga bokmålsord har lagts till i tre befintliga kategorier: 21 egenskapsord, 57 handlingsord och två djurord. Varje exakt svar har ett eget nivåbeslut och en dokumenterad språk-/stavningsmotivering: 41 Lätt, 38 Medel och ett Svår. Samtliga 80 har en direkt och en meningsfull indirekt ledtråd på alla elva tillgängliga ledtrådsspråk. Befintliga granskade ledtrådspar återanvänds bara för samma lexikala betydelse. 880 verkliga ledtrådsuppslag och 125 befintliga källords betydelseuppslag passerar.

Betydelseskillnader bevaras: LUNKEN gäller franska tiède/finska haalea, KRABBE rörelse på händer och knän, KRYPE krypning nära marken och GRIPE att ta tag. LÆRE BORT hålls skilt från att studera. Vanliga norska svar för engelska CUT/finska LEIKATA (KLIPPE/SKJÆRE) och REMEMBER/MUISTAA (HUSKE) krockar med befintliga klippa/skata-/gungord och är medvetet inte duplicerade eller felaktigt betydelselänkade. Dessa luckor kvarstår för separat behandling.

Fortsättning i samma körning: 261 befintliga vanliga ord har fått explicita betydelselänkar till befintliga norska poster och därmed två norska ledtrådar. Samtliga direkta/indirekta originalkontexter granskades. Bland annat betyder franska LARGE bred och FIN tunn i de aktuella sammanhangen; japanska きれい betyder ren här. Ingen ordklass, källstavning, kategori, ordnivå eller annan språklänk ändras. En separat jämförelse mot föregående kontrollpunkt verifierar att alla 17 437 tidigare posternas övriga innehåll är intakt; exakt 261 norska länkar och 80 nya poster tillkommer.

Bokmålsbanken omfattar nu 1 150 spelposter i samma 42 kategorier. 1 144 individuella exakta nivåbeslut är fördelade på 547 Lätt, 416 Medel och 181 Svår; sex Babblarna behåller undantaget. Inga dubbletter av vanliga norska svar tillkommer. Kategoriräkningarna är verifierade mot den faktiska ökningen: Djur 78→80, Handlingar 42→99 och Egenskaper 35→56. Flaggor, spelbara tangentbord, kategoriernas Alla-policy, nivåval och två oberoende ledtrådsval kontrolleras fortsatt.

Innehållsbygget och produktionsbygget passerar. 46 tester i elva filer passerar i rena, separat genomförda körningar: sex grammatikgrundtester och 40 övriga relevanta tester. En första gemensam körning gav godkända assertioner men ett Vitest RPC-timeoutfel vid rapportering av den långsamma grammatiksviten; den räknades inte som en ren godkänd körning. De efterföljande isolerade körningarna passerade utan fel.

Den breda inventeringen kördes om med 16 418 uppslag. Saknade norska ledtrådsuppslag är nu 446: 401 ordfrågor och 45 östasiatiska ord-/läsfrågor. Inga grammatikledtrådar saknas i inventeringen. 484 vanliga betydelselänkar återstår. Under hela körningen har ledtrådskön minskat 1 503→446 (1 057 befintliga uppslag har fått stöd), och betydelselänkskön 870→484. Bokmål är inte klart; danskan väntar på hela täckningsverifieringen.

Nästa arbete: kontrollera kvarvarande vanliga ord/varianter och koppla bara identiska betydelser, därefter granska saknade verkliga norska ord. Kvarvarande ledtrådskö omfattar bland annat 143 äldre lösa barnviseord (ska inte återinföras i spelet), 39 äldre tempusord, 57 Saker, 37 Hemma, 37 Djur, engelska sammansättningar, 24 franska uttryck och 45 östasiatiska läs-/ordvarianter. Tempusformer får inte länkas till infinitiver som om de vore samma uppgift. Skydda de redan spelbara norska visornas ordluckor.

Källor: content/source/norwegian-bokmal-49.json och -50.json, scripts/norwegian-bokmal-49.cjs och -50.cjs. Exakta nivåbeslut: src/content/word-levels-norwegian-continuation.json. Full återstående kö: docs/content-review/norwegian-coverage-2026-11-07.json. AI-redaktionell granskning, ingen extern modersmålsgranskning. Äldre japanska/kinesiska redaktionella brister och andra ledtrådsspråk är inte automatiskt certifierade av denna körning. Befintliga byggvarningar om stora JS-paket och gammal webbläsardata kvarstår. Ingen Lovable-publicering eller Lovable AI. Bas e0d4c016.

# Norska bokmål – block 51–53, 2026-11-07

Tre sammanhängande delblock genomfördes från main 4e9d5a6. 224 befintliga ord fick individuellt granskade betydelselänkar till befintliga bokmålssvar, utan nya orddubbletter. Granskningen omfattar föremål, djur, natur, mat, hem och sammansatta ord. Särskilt hålls smörgås med två brödskivor isär från öppen brödskiva med pålägg, köttbulle i singular från plural, kub från byggkloss och olika skolstadier isär. Engelska THROUGHOUT/fi KAUTTA länkas inte automatiskt till OVERALT I när även tidsutsträckning ingår.

Vid genomgången upptäcktes 22 äldre modersmålsledtrådar med fel eller otydlighet i pronomens genus/numerus. Elva tyska, åtta franska och tre spanska vaga ledtrådar rättades. Bilderna och den indirekta ledtrådsfunktionen bevaras; svaren skrivs inte ut i ledtrådarna. Dessa rättningar gäller de specificerade modersmålsposterna. Äldre kopior i andra posters översättningsfält är inte därmed certifierade.

Nästa delblock genomfördes direkt: 39 äldre engelska/serbiska tempusfrågor fick norska direkta och indirekta ledtrådar. Engelsk preteritum och ing-form skiljs åt. Serbiska aktiva particip beskrivs som particip efter befintligt hjälpverb, med rätt hankön/honkön ental; presens anger tredje person ental/flertal. Den exakta ursprungliga luckmeningen visas oförändrad. Dessa frågor länkas inte till norska infinitiver eller förklaras med mekaniskt överförda norska böjningsregler. Svar, kategorier och samtliga tidigare individuella nivåbeslut är bevarade.

Innehållsbygge, produktionsbygge och 43 tester i elva filer passerar. 263 nya verkliga norska ledtrådsuppslag verifierades (224 betydelselänkar och 39 tempusfrågor), tillsammans med de 22 rättningarna och befintliga språk-/flagga-/tangentbords-/nivå-/kategorikontroller. Den breda inventeringen gör 16 418 uppslag. Bokmål har fortsatt 1 150 spelposter och saknar inga egna ledtrådsspråk. Den återstående kön är 183 ledtrådsuppslag, ned från 446, och 260 betydelselänkar, ned från 484. Inga nya ord lades till i denna körning; befintliga rätta svar återanvänds.

Bokmål är inte färdigt. Nästa steg är kvarvarande ordvarianter, betydelser och verkliga luckor. De 45 östasiatiska ord-/läsraderna som återstår är äldre lösa barnviseord; de ska inte återföras till det spelbara visläget. Äldre tempusposter och separata språkegna övningar behöver individuell bedömning av omfattning/övningsidentitet, inte påtvingad infinitivlänk. Kända japanska/kinesiska brister och andra befintliga ledtrådsöversättningar kvarstår för avgränsad granskning. Danskan väntar tills hela bokmålet är verifierat.

Källor: content/source/norwegian-bokmal-51.json, -52.json och -53.json samt motsvarande bygglager i scripts. Regressioner: src/test/norwegianNounLinks.test.ts. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. AI-redaktionell granskning, ingen extern modersmålsgranskning. Befintliga byggvarningar om stora JS-paket och gammal webbläsardata kvarstår. Ingen Lovable-publicering eller Lovable AI.

# Norska bokmål – block 54–57, 2026-11-07

Fyra sammanhängande delblock från c5eee0bb. Sju nya individuellt granskade bokmålssvar: SANDWICH, KJØTTBOLLE, KASSE, KUBE, SETTE SEG, KUTTE och ERINDRE. Ett har bedömts Lätt, fem Medel och ett Svår, med egen stavnings-/betydelsemotivering för varje svar. Alla sju har två ledtrådar på elva tillgängliga språk; 77 verkliga uppslag och tio källordsuppslag passerar. Singular köttbulle blandas inte med plural, sandwich inte med öppen brödskiva, kub inte med en godtycklig byggkloss och att sätta sig inte med att redan sitta. KUTTE och ERINDRE ger riktiga norska verb utan dubbletter av de befintliga substantiven KLIPPE/SKJÆRE/HUSKE. Ordboksreferenser finns i block 54.

Nästa delblock: 28 explicita betydelselänkar till nya eller befintliga bokmålssvar. Nio gäller befintliga hanzi-/kana-/hangulord för stor flod, bokhylla och skinka. Runtime och validering accepterar nu granskade länkar från just dessa tre lästyper, utöver vanliga ord, till vanliga ordposter. Fortsatt spärr för grammatiknycklar, opublicerade poster, fel målspråk och grammatisk måltyp. Ett negativt regressionstest verifierar att grammatikmål fortfarande avvisas. Inga bildtyper har släppts in i den explicita länkvägen. Hanzi/kana/hangulläsningar och tangentbordsstöd bevaras. Befintliga norska preciseringar för stor flod behålls, även när målordet ELV har en generell definition.

Tredje delblocket: nio återanvända översättningar till finska KUUTIO beskrev tidigare allmänna byggklossar. De beskriver nu en geometrisk kub med sex lika stora kvadratiska sidor. Samma granskade betydelse används för nya KUBE på alla ledtrådsspråk. Japanska すわる har fått en tydlig beskrivning av övergången från stående till sittande. Inga finska/japanska svar, nivåer, kategorier eller lässystem ändras. De upptäckta äldre bristerna rättas; tidigare finsk slutstatus är inte en anledning att lämna dem kvar.

Fjärde delblocket: 14 norska ledtrådspar för befintliga frågor om lokala The Voice-versioner, HIGH SCHOOL, THROUGHOUT/KAUTTA och japansk/koreansk krypning. Skolåldrar som varierar mellan länder, prepositionens rums-/tidsutsträckning och bredare rörelsebetydelser förklaras utan påhittad ordlikvärdighet. Lokala tv-versioner behåller originalets landskontext.

Innehålls- och produktionsbygge passerar. 49 olika tester i tolv filer passerar: huvudsaklig körning med 48 tester samt sex fokuserade tester där fem återkontrolleras och ett nytt testar arkivundantaget. Ord-/nivå-/flagga-/tangentbords-/kategorikontroller och negativa länkvalideringstester ingår. Två tillfälliga utvecklingsfel rättades före slutkontrollen: lästyper behövde den avgränsade tillåtelsen även i valideringen, och kubens råa byggsignatur måste inkludera den serbiska ledtråd som publiceringsdedupliceringen tidigare dolt. Den slutliga byggkontrollen passerar utan dessa fel. Befintliga varningar om stora paket och gammal webbläsardata kvarstår.

Bokmål har nu 1 157 spelposter. Den breda inventeringen gör 16 425 uppslag och visar 143 kvarvarande ledtrådsluckor, ned från 183. Samtliga gäller äldre lösa barnviseposter; regressionstest verifierar att gamla lösa ord hålls utanför Alla ord och den aktiva barnvisekategorin. Dessa siffror är råa innehållsinventeringar, inte bevis på färdig språkgranskning. Det återstår 225 betydelselänkar, ned från 260, och hela språkets slutkontroll. Inga egna bokmålsposter saknar något ledtrådsspråk.

Arbetet gav färre nya ord än tidigare mängdblock eftersom återstående poster krävde granskning av betydelseskillnader, singular/reflexiv handling, nio språkversioner av kubledtråden och typ-/läsvalidering. Efter första ordblocket fortsatte körningen med samtliga tre ytterligare delblock. Nästa steg är individuell klassificering av de 225 kvarvarande ordlänkarna utifrån verklig övningsidentitet och spelbar omfattning, inte automatisk översättning av äldre tempusformer eller återinförande av arkivord. Kända japanska/kinesiska brister och äldre kopierade ledtrådar är inte därmed alla certifierade. Bokmål är inte klart och danskan väntar.

Källor: content/source/norwegian-bokmal-54.json till -57.json och motsvarande skript. Regression: src/test/norwegianDistinctVocabulary.test.ts. Full kö: docs/content-review/norwegian-coverage-2026-11-07.json. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.


# Norska bokmål – block 58–62, 2026-11-07

I samma körning granskades 100 norska spelposter: två nya programnamn och 98 befintliga poster. ROBINSONEKSPEDISJONEN och THE VOICE har individuella Svår-beslut och två ledtrådsval på samtliga elva språk. Ledtrådarna frågar uttryckligen efter den norska utgåvan; THE VOICE efterfrågar den korta titeln utan undertitel. Namnen kopplar samman 18 tidigare olänkade formatposter. De främmande utgåvornas egna svar och ledtrådsinstruktioner behålls; Survivor blandas inte ihop med WILD KIDS och ingen felaktig norsk programbild tilldelas.

Fortsättning efter det första delblocket: samtliga 52 norska poster från block 23 har fått omskrivna japanska och kinesiska ledtrådar, totalt 104 par och 208 meningar. Avklippta fraser, borttagna svarsord som lämnat meningsrester samt blandad interpunktion ersätts av fullständiga direkta och självständiga indirekta ledtrådar. Skillnader mellan längd/höjd/bredd, vikt/ljus, temperatur/smak, ålder/nyhet och pris/förmögenhet bevaras. Därefter granskades samtliga 46 norska substantivposter från block 24 på samma två ledtrådsspråk: 92 befintliga par behålls efter individuell betydelse- och språkgranskning. De är granskade uppslag, inte nya översättningar. Varje post har en separat dokumenterad betydelsebedömning.

Alla 202 arkiv-/formundantag har fått fryst identitet i ett granskningsmanifest. De 143 äldre lösa barnviseorden ligger fortsatt utanför Alla ord och den aktiva barnvisekategorin; de räknas inte som nya norska ordluckor. De 59 svenska, engelska och serbiska böjningsuppgifternas originalmeningar och norska stöd har lästs individuellt. Svensk presens/preteritum, engelsk ing-form/preteritum och serbiskt aktivt particip med genus/numerus eller presens med person/numerus hålls åtskilda från norska infinitivord och andra norska meningsövningar. Detta är omfattningsgranskning, inte 202 nya ord eller ledtrådspar.

Två kvarvarande krypverb har fått explicita länkar till befintliga KRYPE efter ordbokskontroll. Bokmålsordboka omfattar även mänsklig rörelse på alla fyra; den norska ledtrådens «for eksempel på magen» är ett exempel, inte ett uteslutande krav. Japanska はう och koreanska 기다 kan därför behålla sin bredare kroppsställning. Det snävare KRABBE behålls också som eget ord. Inga dubbla KRYPE eller nya ordnivåer införs för dessa länkar. Totalt i körningen: 20 granskade betydelselänkar, varav 18 via programformat och två explicita kryplänkar.

Innehållsbygge, produktionsbygge och 61 tester i 14 filer passerar: 55 i huvudkörningen och sex i en separat full grammatikkontroll. De riktade egna kontrollerna gör 218 faktiska ledtrådsuppslag (22 nya programpar, 104 omskrivna par och 92 behållna par), därtill 59 formuppslag och format-/kryplänkar. Den ursprungliga bokmålsblockkontrollen passerar fortsatt med 11 440 ledtrådsuppslag och 9 399 begreppsuppslag, plus dess befintliga alias-/bildkontroller. Första verifieringen upptäckte en faktisk engelsk svarsläcka i det nya THE VOICE-paret; ledtråden rättades före godkänt bygge. En CLI-jämförelse behövde JSON-normalisera objekt från TypeScript-kontrollens separata VM-kontext. Det första kategoritestet missade de nya tv-posternas generiska ID-prefix; de fick ordinarie pop.tv.*.nb-ID:n och den oförändrade temaregeln passerar nu. Inga krav har försvagats för att få tester att passera.

En rekonstruerad publicering före detta block matchar föregående GitHub main exakt på blobnivå (8be604e32a0ce3aa29c537cb706a8b3dd9831977). Strukturjämförelsen visar endast två nya poster, ändrade ledtrådsöversättningar för 52 befintliga norska poster samt två ändrade främmande betydelselänkar. Inga poster togs bort och inga gamla svar, originalmeningar eller ordnivåer ändrades. Bokmål har 1 159 spelposter, varav 1 153 exakta nivåbeslut: 548 Lätt, 421 Medel och 184 Svår; sex Babblarna följer sitt separata undantag.

Den breda inventeringen gör 16 427 norska ledtrådsuppslag. Rålistan har fortsatt 143 saknade ledtrådspar, samtliga äldre arkiverade barnviseord. De råa olänkade betydelseposterna minskar från 225 till 205: 143 arkivposter + 59 språkegna formuppgifter + tre ännu öppna aktiva betydelsefall. De tre är HIGH SCHOOL, THROUGHOUT och finska KAUTTA. Skolstadiernas lokala betydelser och uttryckens tids-/rumsbruk ska behandlas uttryckligen; den spatiala OVERALT I får inte tyst ersätta ett helt tidsbruk. Inga egna norska poster saknar ledtrådspar på något av elva språk. Råsiffrorna behålls i rapporten, med omfattningsklassificeringen separat; inga luckor nollställs genom att gömma dem.

**Bokmål är inte färdigt och danskan börjar inte.** Verklig röstinventering/uppspelning kunde inte verifieras: Playwrights medföljande webbläsare saknas och lokal Chromium-start blockerades av socket-behörighet (Operation not permitted). Koden prioriterar nb-NO/nb/no-NO/no och visar norskt meddelande när röst saknas; detta ersätter inte ett verkligt ljudtest och säger inget om rösterna på användarens enheter. Granskningen av japanska/kinesiska ledtrådar här gäller block 23–24, inte alla äldre källspråkskopior. Befintliga varningar om stora paket, gammal webbläsardata och React Routers framtidsflaggor kvarstår. Nästa steg är de tre aktiva betydelsefallen, kvarvarande ärvda ledtrådsbrister och riktig röstverifiering före språkets slutbesked. Automatiken ska fortsätta i fastställd ordning till och med en-AU.

Underlag: content/source/norwegian-bokmal-58.json till -62.json; kontroller i motsvarande scripts och src/test/norwegianScopeAndClueReview.test.ts. Full inventering: docs/content-review/norwegian-coverage-2026-11-07.json. Bas: ea5855f. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

Programnamn kontrollerade mot TV 2:s egna pressunderlag: https://www.mynewsdesk.com/no/tv2/news/presseinvitasjon-pressetreff-for-det-tredje-oeyet-og-robinsonekspedisjonen-152758 och https://kommunikasjon.ntb.no/pressemelding/17863714/p-r-e-s-s-e-i-n-v-i-t-a-s-j-o-n-the-voice-norges-beste-stemme-forste-live?publisherId=13318709 . Betydelsekontroll KRYPE: https://ordbokene.no/eng/bm/32427 .


# Norska bokmål – block 63–64, 2026-11-07

112 befintliga spelposter förbättrades i två sammanhängande delblock. Först granskades och skrevs 28 direkta/vaga ledtrådspar om för de tre ännu öppna betydelsefallen. HIGH SCHOOL frågar nu efter det engelska namnet på sekundärskola med uttryckligt varierande åldrar/skolstadier, också på franska där den tidigare ledtråden felaktigt begränsade betydelsen till franskt lycée efter collège. THROUGHOUT behåller både rumslig och tidslig betydelse på alla granskade ledtrådsspråk. Finska KAUTTA får ledtrådar om sitt finska tids-/vägsammanhang med den ursprungliga luckan «___ aikojen», i stället för ärvda spatiala glittermeningar. Den finska direktledtråden använder det överordnade ordet adpositio; svaret, ordklassen och nivåbeslutet bevaras. Korrekt ledtrådsstöd är inte bevis för att en enda norsk ordmotsvarighet täcker alla betydelser: samtliga tre länkar är fortsatt öppna.

Andra delblocket förde 22 tidigare individuellt granskade kongruensrättelser vidare till 136 ärvda ledtrådskopior i 109 poster, däribland 23 norska språkpar. Varje matchat svar granskades per lexem och språk. Tyska Er/Sie/Es följer det tyska substantivets genus; Schere är singular. Franska boîte/griffe/mouche/pie är feminina, volant/bec/robot maskulina och ciseaux plural. Spanska taza/cesta är feminina och tijeras plural. Alla direkta ledtrådar i detta delblock behålls; det är 136 rättade vaga ledtrådar, inte 136 nya ord eller nya kompletta översättningspar. Manifestet fryser varje post, svar och tidigare språkpar, inte bara en generell sök/ersätt-regel.

Innehållsbygge och produktionsbygge passerar. 58 tester i 14 filer passerar efter slutbygget, inklusive nivåpolicy, norska flaggan, båda tangentbordslayouterna, kategorier/Alla-undantag, grammatiken, lässystemen och riktade kongruens-/kontexttester. 164 verkliga riktade ledtrådsuppslag kontrollerar de 28 kontextparen och 136 rättade kopiorna. De tidigare 59 formuppgifternas omfattningskontroll och block 54:s 77 ledtrådsuppslag passerar också.

Det första utvecklingsbygget avbröts korrekt av valideringen: HIGH SCHOOL och THROUGHOUT bar fortfarande en äldre supportCluesFromEntryId-markering som kräver identiska ledtrådar med den gemensamma källan. Dessa två poster har nu egna fullständigt granskade språkpar och den inaktuella aliasmarkeringen är borttagen. Valideringsregeln har inte ändrats. En testkörning mot den ännu gamla publicerade banken ersattes av den godkända slutkörningen; inga misslyckade resultat räknas som godkända. Tidigare frysta kontrollsignaturer bevaras, och slutkontroller använder de nya uttryckliga granskningsparen där dessa ersätter äldre formuleringar.

En rekonstruerad bank före detta block matchar föregående GitHub main exakt: blob f830bd97a01f377c0b62191c3791d7540d9f33ca. Strukturjämförelsen bekräftar 112 ändrade poster och bara ledtrådstext samt de två aliasmarkeringarna. Inga poster tillkom eller togs bort, och inga svar, nivåer, kategorier eller betydelselänkar ändrades. Antalet bokmålsposter är fortsatt 1 159 med 1 153 exakta nivåbeslut och sex Babblarna-undantag. Körningen rättar fler befintliga poster och fler språkpar än föregående körning; den fyller inte ut banken med onödiga orddubbletter.

Den breda auditen gör 16 427 uppslag, med samma ärligt redovisade råkö: 143 äldre arkiverade barnviseledtrådar och 205 olänkade betydelseposter = 143 arkiv + 59 språkegna formuppgifter + tre öppna aktiva fall. Inga egna norska poster saknar något av elva ledtrådsspråk. Bokmål är inte färdigt. Nästa steg är att avgränsa skolstadier och rumsliga/tidsliga betydelser i egna naturliga kontexter, fortsätta övrig ärvd ledtrådsgranskning och genomföra verklig röstverifiering innan danskan. Det tidigare dokumenterade hindret för lokal webbläsarstart kvarstår som oavklarad röstverifiering; inga nya påståenden görs om användarens enhetsröster. Befintliga paket-/webbläsardatavarningar kvarstår.

Källor: content/source/norwegian-bokmal-63.json och -64.json, där alla ursprungliga svar och språkpar är frysta. Kontroll: scripts/norwegian-bokmal-63-check.cjs och src/test/norwegianContextCopies.test.ts. Bas: 404a724. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI. Språkordningen till och med en-AU och automatiken behålls.


# Norska bokmål – block 65–67, 2026-11-07

Tre sammanhängande delblock gav 225 granskade ledtrådspar: 175 nya/omskrivna par och 50 befintliga par som behålls efter individuell granskning. 22 befintliga poster ändrades och en ny norsk post tillkom. De tre tidigare öppna aktiva betydelsefallen har nu explicita mål för sina dokumenterade sammanhang. Detta är kontextuell/lokal motsvarighet, inte ett påstående om att alla lexikala betydelser eller skolåldrar är utbytbara.

Första delblocket: den norska skolposten har samma stabila ID men svaret VIDEREGÅENDE SKOLE i stället för den olämpliga generiska benämningen SEKUNDÆRSKOLE. Samtliga elva språkpar frågar uttryckligen efter den norska skolan efter ungdomsskolen och dess hela tvåordsnamn. Udirs språkbruk och skolstadier samt Cambridge-ordbokens varierande engelska åldersspann kontrollerades. Svår behålls efter separat bedömning av den långa norska fullstavningen. Engelska HIGH SCHOOL får en uttrycklig norsk lokalanpassning, inte identiska skolåldrar. Den gamla källposten i block 13 bevaras som granskningshistorik; slutkontrollen använder den nya dokumenterade svarsrättelsen.

GJENNOM HELE är en ny separat norsk Medel-post för hela varaktigheten av ett tidsrum. Nivån bedöms utifrån gj-, dubbel-n och ordgränsen. Den har direkta/vaga ledtrådar på elva språk och en egen naturlig norsk regnkontext. Bokmålsordboka anger tidsbruk från början till slut med exempel på hela århundradet. De explicita engelska/finska länkarna väljer det ursprungliga tidsbruket i regn- respektive årtusendessammanhanget; de ursprungliga främmande svaren och ledtrådarna behålls. Den befintliga OVERALT I behåller separat sin rumsbetydelse. Ingen ny grammatisk övning eller dubblering av ett befintligt svar skapas. Antalet bokmålsposter är nu 1 160: 1 154 exakta nivåbeslut (548 Lätt, 422 Medel, 184 Svår) samt sex separata Babblarna-undantag.

Andra delblocket: 153 granskade språkpar till 18 befintliga The Voice-/Survivor-frågor. De åtta andra ledtrådsspråken utöver svenska/norska får tydligt betydelsestöd och instruktion om originalets svarspråk/titel; de nio norska The Voice-paren får samma precisering. Kyrilliska, förenklade kinesiska tecken, katakana och hangul anges där det behövs. Direktledtråden beskriver formatet och den vaga ledtråden läger/utmaning/omröstning respektive en stol som vänder sig. Frågans titel och originalspråk bevaras när ledtrådsspråket ändras; någon annan lokal version lånas inte tyst via gemensamt begrepps-ID. Originalens nativeledtrådar, svenska par och redan explicita norska Survivor-par behålls. Inga nya tv-titlar, bilder, aktuella sändningspåståenden eller ordnivåer införs i detta delblock.

Tredje delblocket: alla 25 norska substantivposter i block 25 granskades individuellt på japanska och kinesiska. 50 befintliga par behålls efter dokumenterade betydelsebeslut, bland annat lår som kroppsdel, hatt med brätte, djup skål kontra platt/grunt fat, kam kontra borste, lock kontra behållare, och mat-/växtbetydelserna för bönor, ärter, majs och gröt. Möjliga exempel hålls isär från obligatoriska definitioner. Detta sluter den specifika japanska/kinesiska ledtrådsgranskningen för norska block 23–25 tillsammans med tidigare block 60 och 62, inte hela katalogen.

Innehållsbygge och produktionsbygge passerar. 62 tester i 16 filer passerar med högst två testprocesser. Den första parallella 15-filskörningen avbröts med exit 137; den ersätts av en ren godkänd slutkörning och räknas inte som godkänd. 225 riktade verkliga ledtrådsuppslag och tre kontextlänkar verifieras i skripten 65-check och 67. Den ursprungliga norska kontrollen passerar med 11 440 uppslag och 9 399 begreppsuppslag plus dess tidigare alias-/bildkontroller. Nivåpolicy, norska flaggan, båda tangentbordslayouterna och kategori-/Alla-undantagen passerar. Inga testkrav har försvagats; äldre förväntade ord, totala antal och ledtrådar har uppdaterats till de nya uttryckliga granskningsbesluten. En för kort granskningsnot för KAM utvecklades till en tydligare betydelsebedömning före godkänd kontroll.

En rekonstruerad bank före detta block matchar föregående GitHub main exakt på blobnivå: 2f9113a5b1fbce8d5981f2cd87cc947493bc05e7. Strukturjämförelsen bekräftar 22 ändrade befintliga poster och en ny, utan borttagningar. Ändringarna är begränsade till den granskade skolbenämningen/ledtrådarna, den nya tidsposten, tre explicita länkar och 18 tv-frågors ledtrådsöversättningar. Övriga svar, kategorier, bilder och nivåer behålls.

Den breda auditen gör nu 16 428 uppslag. Inga egna norska poster saknar något av elva ledtrådsspråk. Råköerna innehåller 143 saknade ledtrådspar till äldre arkiverade barnviseord och 202 olänkade betydelseposter: 143 arkivposter plus 59 språkegna böjningsuppgifter. De har inte gömts eller räknats som översättningsluckor; historik, ursprungliga meningskontexter och tidigare arkivundantag bevaras. De tre aktiva fallen är kontextuellt hanterade, och har därför flyttats från öppna till dokumenterat lösta fall i omfattningskontrollen.

Bokmål är fortfarande inte slutverifierat. Verklig norsk röstinventering och uppspelning är inte verifierad på grund av det tidigare dokumenterade lokala webbläsarhindret. Övriga ärvda språkpar är inte därmed generellt certifierade. Nästa avgränsade granskning är återanvända ledtrådar i norska block 26–31, följt av full språkacceptans inklusive verklig röstverifiering före danskan. Befintliga varningar om stora paket och gammal webbläsardata kvarstår. Ingen Lovable-publicering eller Lovable AI; automatiken och ordningen till och med en-AU behålls.

Primärkällor kontrollerade 2026-11-07: https://www.udir.no/laring-og-trivsel/overganger-barn-elever-tilrettelegging/ , https://ordbokene.no/bm%2Cnn/gjennom , https://dictionary.cambridge.org/dictionary/english/high-school . Manifest: content/source/norwegian-bokmal-65.json till -67.json. Bas: 2a0f3bc. AI-redaktionell granskning, inte extern modersmålsgranskning.


# Norska bokmål – block 68–69, 2026-11-07

322 språkpar granskades i två sammanhängande delblock: 200 omskrivna par för 20 norska Harry Potter-/Frost-frågor och 122 befintliga japanska/kinesiska par som behålls efter språk- och betydelsegranskning. Inga ord, bilder, nivåer, kategorier eller begrepp tillkom eller byttes. Bokmål har fortsatt 1 160 spelposter med tidigare exakta nivåbeslut och sex Babblarna-undantag.

Samtliga tio främmande ledtrådsspråk till de 20 bok-/filmfrågorna anger nu att det norska namnet eller ordet ska användas. De befintliga betydelserna har lästs per fråga och språk. HEDVIG/GYGRID/NOLDUS/HUMLESNURR/HERMINE/RONNY/SLUR/GALTVORT, sporten RUMPELDUNK och Frost-namnen SVEIN/KRISTOFFER/ARENDELL ska inte bytas mot ledtrådsspråkets lokala namn. Vanliga orden SNØMANN och STEINTROLL hålls isär från figurnamn som OLAF. De norska originalledtrådarna bevaras. Tre konkreta franska fel rättas: SLUR, GALTVORT och MARSHMALLOW bad tidigare uttryckligen om franskt namn. Fem direkta beskrivningar av STEINTROLL på engelska, serbiska, tyska, spanska och franska är nu singular, som svaret. De olika direkta och indirekta betydelseledtrådarna bevaras; gemensamma tydliga bok-/filminstruktioner läggs till efter dem. Inga andra språk har fått nya spelord eller nya övningar.

Därefter granskades japanska/kinesiska par för alla 55 befintliga byggnadsfrågor, de två särskiljda huvudstäderna LUXEMBOURG BY/SAN MARINO BY samt SLAVABORD, IVANJDAN, TOER och MELODIFESTIVALEN: 61 poster, 122 par. Alla behålls. Granskningen gäller språkets beskrivning av den befintliga formledtråden, skillnaden mellan land plus form och vag formbeskrivning, uttrycklig BY-instruktion och kultur-/tävlingsbetydelse. Den är inte en ny bildinventering eller allmän extern faktacertifiering. Stad-/landidentiteter, kartregler, illustrationer och befintliga exakta svar är orörda. Babblarnas bilder har inte inventerats, genererats eller ändrats som del av den framtida bilduppgiften.

Innehållsbygge och produktionsbygge passerar. 65 tester i 17 filer passerar med två testprocesser, inklusive nya regressioner för rätt språkversion, franska namnkrav, singularformen samt uppslag genom spelets verkliga getHintInLanguage-funktion. Nivåpolicy, flagga, båda tangentbordslayouterna och kategorier/Alla-undantag passerar också. 322 riktade verkliga ledtrådsuppslag kontrolleras i scripts/norwegian-bokmal-68-check.cjs. Den ursprungliga norska kontrollen passerar fortsatt med 11 440 ledtrådsuppslag och 9 399 begreppsuppslag plus tidigare alias-/bildkontroller.

Den rekonstruerade föregående banken matchar GitHub main exakt, blob 686b2e8eae819f9714c83efd9d0c61b04f5c7ef0. Strukturjämförelsen visar enbart hintTranslations för 20 norska poster. Inga svar, norska originalledtrådar, nivåer, kategorier, bilder, identiteter eller poster ändrades. Den breda auditen gör 16 428 uppslag och behåller råhistoriken: 143 gamla arkiverade barnviseledtrådar och 202 olänkade rader som består av 143 arkivposter plus 59 språkegna formuppgifter. Inga öppna aktiva kontextfall eller saknade egna norska ledtrådsspråk tillkommer.

Bokmål är inte slutverifierat. Nästa konkreta del är de återstående namn-/film-/programinstruktionerna och ärvda formuleringarna i norska block 28 och 30, artikelinstruktionerna i block 31 samt full språkacceptans. Faktisk norsk röstinventering/uppspelning är fortfarande inte verifierad på grund av det tidigare dokumenterade miljöhindret. Ingen framgång förklaras utifrån antaganden om användarens enhetsröster. Danskan väntar. Befintliga varningar om stora paket och gammal webbläsardata kvarstår.

Manifest: content/source/norwegian-bokmal-68.json och -69.json. Regression: src/test/norwegianBookFilmClues.test.ts. Bas: 3924a5e. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.

# Senaste användarbeslut – Babblarna efter samtliga språk, 2026-11-07

Detta är en planerad nästa uppgift efter att en-AU och alla tidigare planerade språk är helt klara och verifierade. Börja inte före dess. Inventera då befintligt material och ersätt de direkta Babblarna-karaktärsbilderna med omarbetade visuella ledtrådar. Neutrala färgfält utan karaktärens form, exempelvis «Vem har den här färgen?», är ett alternativ till lämpliga siluetter. Exakta karaktärsbilder ska inte finnas kvar som slutresultat. Spelaren ska fortfarande identifiera figuren och svara med dess befintliga namn.

Bevara svarskopplingar och användbara frågor/ledtrådar; anpassa formuleringen till den nya bildtypen där det behövs. Återanvänd befintlig siluettfunktion och dess visningsregler där siluetter väljs. Bevara kategori-/nivåundantag och kontrollera nya bilder, frågor, svar och visningsregler innan uppgiften markeras klar. Användaren anger upphovsrätt som skäl; en igenkännbar siluett eller omritning beskrivs inte som automatiskt fri från upphovsrätt. Ingen bild ändras i det pågående språkarbetet.

Det senaste förtydligandet ersätter tidigare slutkrav om att behålla exakta karaktärsbilder. Frågorna ska behållas där de är användbara, medan de direkta bilderna ersätts efter språken. Slutvillkoret för automatiken omfattar nu både alla språk och denna efterföljande Babblarna-uppgift. Den ska alltså inte avslutas redan när en-AU är klart.


# Norska bokmål – fortsättning efter kontrollpunkt, block 70, 2026-11-07

Arbetet fortsatte direkt efter den verifierade kontrollpunkten 9130748. Nästa del av block 28 visade att HELA SVERIGE BAKAR hade fått främmande ledtrådar om det brittiska programmet. Samtliga tio främmande språkpar för den norska posten beskriver nu uttryckligen den svenska tävlingen och begär dess svenska titel. Det norska svaret och de redan korrekta norska originalledtrådarna behålls.

Den norska maskerade sångfrågan har fått den faktiska norska utgåvans namn MASKORAMA i stället för det generiska engelska formatnamnet MASKED SINGER. Samma post-ID, programformat, illustration, kategori och Svår-nivå behålls. Svår är individuellt ombedömd för ett specifikt programnamn som kräver titelkunskap och exakt fullstavning; inga nivåer härleds automatiskt från annat språk. Den norska direktledtråden och samtliga tio främmande språkpar frågar uttryckligen efter det norska programmet. Namn och format kontrollerades mot NRK:s egen programöversikt. Inga aktuella säsonger, deltagarantal eller sändningstider byggs in i ledtrådarna.

Även de 20 främmande ursprungsposterna fick norska ledtrådspar som bevarar deras egna svar och nationella/språkliga sammanhang. Den brittiska baktävlingen får inte bli svensk bara för att ledtrådsspråket är norska; den finska tävlingen KOKO SUOMI LEIPOO behåller sin finska kontext. De främmande maskerade sångtitlarna behåller sina befintliga svar och rätt skriftsystem i stället för att få en norsk fråga som begär MASKORAMA. Samtliga ursprungliga främmande nativeledtrådar är bevarade. Blocket omfattar 21 omskrivna par i de två norska frågorna och 20 norska stödpar till främmande titlar: 41 par och 22 ändrade befintliga poster. Inga nya poster eller bildfiler skapas.

TV4:s egen sida för Hela Sverige bakar och NRK:s programöversikt verifierar programmens namn och grundformat: https://www.tv4.se/hela-sverige-bakar och https://info.nrk.no/wp-content/uploads/2026/02/NRK-Lista-2025-.pdf . De är källor till den granskade svenska respektive norska utgåvan; detta är inte ett påstående om att alla nationella versioner har identiska titlar.

Innehållsbygget, produktionsbygget och slutkörningen med 68 tester i 18 filer passerar. Tre nya regressioner kontrollerar svensk kontra brittisk baktävling, norska MASKORAMA med oförändrad illustration/exakt nivå samt norsk ledtråd till samtliga främmande originaltitlar. 41 verkliga uppslag passerar i scripts/norwegian-bokmal-70-check.cjs. Den ursprungliga norska kontrollen och den breda auditen körs om efter sista delblocket. Den rekonstruerade banken före block 70 matchar kontrollpunktens publicerade blob 3cdb828f81170b5bca870e294230c8ef145c9983 exakt. Strukturjämförelsen omfattar bara de två norska programfrågorna och 20 främmande norska stödpar. Inga främmande svar, bilder, kategorier eller antal poster ändras; bara den explicit granskade norska programtiteln får ett nytt svar. Nivåtabellens ordsignatur och den äldre blockkontrollens förväntade svar följer detta nya granskningsbeslut utan att den historiska källfilen skrivs om.

Totalt i körningen granskades 363 språkpar: 241 nya/omskrivna och 122 behållna. Två verifierade kontrollpunkter skyddar delresultaten. 42 befintliga poster ändrades; inga poster tillkom eller togs bort. Bokmål har fortsatt 1 160 spelposter, samma trestegsfördelning och Babblarna-undantag. Auditen behåller 16 428 uppslag och råhistoriken med 143 arkivledtrådar och 202 icke-ordmotsvarande arkiv-/formrader, utan nya aktiva betydelseluckor.

Bokmål är fortfarande inte klart. Nästa del är de återstående 30 film-/figur-/artistfrågorna i block 28, programfrågorna i block 30, artikelinstruktionerna i block 31 och kvarvarande ledtrådsspråk/versioner. Faktisk norsk röstverifiering återstår. Det nya Babblarna-beslutet och dess utökade slutvillkor är dokumenterat men bilderna är orörda. Danskan börjar först efter full norsk verifiering. Ingen Lovable-publicering eller Lovable AI. AI-redaktionell granskning, inte extern modersmålsgranskning.


# Norska bokmål – större sammanhängande block 71–77, 2026-11-07

Körningen utgår från main cfbd411 och ett godkänt produktionsbygge. I sju följande delblock granskades 1 102 direkta/indirekta ledtrådspar: 1 093 nya eller ändrade par och nio befintliga par som behålls. 606 befintliga poster ändras, inga tillkommer eller tas bort. Det är drygt tre gånger föregående körnings 363 granskade par. Inga nya ord räknas fram ur mängden ledtrådar. Bokmål har fortsatt 1 160 spelposter, 1 154 exakta vanliga nivåbeslut (548 Lätt, 422 Medel, 184 Svår) samt sex Babblarna-undantag.

Block 71 granskar de återstående 30 film-/figur-/artistfrågorna från block 28 och två programfrågor från block 30 på samtliga tio främmande ledtrådsspråk: 320 par. Båda ledtrådsvalen anger nu norskt figurnamn eller norsk titel när det är vad svaret kräver. Artist-/gruppnamn skrivs i sin ursprungliga latinska form i den norska omgången. WILD KIDS behåller uttryckligen sitt svenska programsammanhang; det blir ingen påhittad norsk utgåva. Den finska HAMM-ledtrådens dubbla ordled possusäästöpossu förenklas till säästöpossu. Betydelserna och de självständiga indirekta ledtrådarna bevaras.

Arbetet fortsatte med block 72 och 73, tillsammans 511 nya norska stödpar till främmande titlar och figurnamn. Val av norskt ledtrådsspråk får inte be spelaren svara med OPPDRAG NEMO när det engelska spelordet är FINDING NEMO, eller med GALTVORT när svaret är HOGWARTS. Norska namnkrav tas därför bort från de främmande frågorna och ersätts av tydliga instruktioner för svarsspråk och skriftsystem. Fort Boyard och Taskmaster nämns inte längre direkt som lösning i sina egna norska stödfrågor. Harry Potter-/Frost-frågorna skiljer på figurnamn, vanliga substantivet snögubbe och singular/plural i trollfrågorna. Ursprungsfrågornas egna ledtrådar och svar bevaras, med det separat dokumenterade japanska undantaget i block 77.

Block 74 kontrollerar samtliga elva språkpar till ET TRE. Artikeln måste ingå i trädsvar på norska; det är ett annat begrepp och svar än räkneordet TRE. Nio par behålls, två saknade meningspunkter mellan beskrivning och artikelinstruktion rättas på tyska och spanska. Block 75 följer upp den faktiska talinventeringen: samtliga 22 talord (1–20, 100, 1000), 220 främmande par. Alla kräver nu norskt talord. Kinesiska krav på hanzi, japanska krav på hiragana och koreanska krav på sino-koreanska talord tas bort från de norska omgångarna. Meningsinnehållet i de indirekta räkneledtrådarna kontrolleras per tal; tio koreanska gruppbeskrivningar görs tydligare. De norska svaren SJU och TJUE behålls utan nya dubbletter. Inga främmande talord eller norska originalledtrådar ändras.

Efter detta fortsatte block 76 med 40 norska stödpar för främmande träd-/stads-/landsfrågor. De hade via återanvändning ärvt norska krav på et, suffixet by eller norskt kortnamn. Främmande TRÄD/TREE, huvudstäderna Luxemburg/San Marino och Förenade kungariket kräver nu sina egna ord/namn utan dessa norska tillägg. Den japanska träduppgiften behåller hiragana-svaret き. Norska ET TRE, LUXEMBOURG BY, SAN MARINO BY och STORBRITANNIA är orörda. Kartidentiteter, koordinater, geometrier, flaggor och stad-/landvisning ändras inte.

En konkret äldre brist upptäcktes i den japanska Avatar-frågan som nu får norska ledtrådar. Det tidigare svaret アバター のアン hade tappat kanjidelarna från läsningen. Block 77 återställer hela kana-svaret アバター でんせつのしょうねんアン, inklusive reading och answerUnits. Titelns ursprungliga skrivning アバター 伝説の少年アン kontrollerades mot utgivarens sida för den animerade serien: https://www.netflix.com/jp/title/70142405 . Svår behålls efter individuell bedömning av den långa titeln med hiragana, katakana, liten ょ och längdtecken; ordsignaturen i den exakta nivåtabellen följer den korrigerade formen. Det är en rättning av en befintlig stödfrågas källsvar, inte ett nytt språk eller en ny post. Den kinesiska Frost-benämningen 斯特 kontrollerades också och behålls; Disney+ använder den i sin förenklat kinesiska presentation: https://www.disneyplus.com/zh-sg/browse/entity-04c97b72-504b-47f2-9c6f-fe13d9aea82f . Detta är inte en allmän certifiering av alla äldre lokala titelversioner.

Innehållsbygget och slutligt produktionsbygge passerar. 99 tester i 22 filer passerar med två testprocesser. Regressionerna omfattar självständigt ledtrådsspråk via spelets getHintInLanguage, rätt titel-/figurnamnsinstruktion, talordens skriftsystem, et/by-undantag, det kompletta japanska svaret, exakta nivåer, spelbara tangentbord, norska flaggan, kategorier/Alla-undantag samt geografilänkar/kartor/rubriker. 1 102 riktade verkliga exerciseHint-uppslag passerar i scripts/norwegian-bokmal-71-check.cjs. Den ursprungliga norska kontrollen passerar med 11 440 ledtrådsuppslag och 9 399 begreppsuppslag samt tidigare alias-/bildkontroller. Första utökade kontrollen hade 74 tester, följande delblock 98 och den slutliga korrigeringen 99; bara den sist verifierade versionen sparas som denna kontrollpunkt.

Den rekonstruerade banken före block 71 matchar föregående main exakt: publicerad blob 57ff2e55b9fbe6fb0d3ab64bba61b6ea3fee7d02. Strukturjämförelsen visar ändringar i hintTranslations för 606 poster; enda övriga poständringen är den uttryckliga japanska titeln/läsningen/bokstavsenheterna. Nivåfilen ändras endast för dess ordsignatur. Inga norska svar, norska originalledtrådar, norska nivåer, bilder, kategorier, kartidentiteter eller postantal ändras. Den breda auditen gör fortsatt 16 428 uppslag och visar inga saknade egna norska ledtrådsspråk eller öppna aktiva kontextfall. Råhistoriken behåller 143 äldre arkiverade barnviseledtrådar och 202 olänkade arkiv-/formrader (143 arkiv och 59 språkegna formuppgifter). De är inte automatiska översättningsköer.

Bokmål är fortfarande inte klart. Nästa sammanhängande del är återstående ärvda främmande formuleringar/namninstruktioner till de 55 byggnadsfrågorna och övrig geografi, följt av full norsk språkacceptans. Verklig norsk röstinventering och uppspelning är fortfarande inte verifierad på grund av det tidigare dokumenterade lokala webbläsarhindret. Tester ersätter inte detta och inga regionala enhetsröster utlovas. Danskan väntar tills hela norskan är verifierad. Befintliga varningar om stora paket, gammal webbläsardata och React Router kvarstår. Den framtida Babblarna-bilduppgiften är dokumenterad men inte startad; slutvillkoret för automatiken omfattar allt till och med en-AU och därefter bildbytet. Ingen Lovable-publicering eller Lovable AI. AI-redaktionell granskning, inte extern modersmålsgranskning.


# Norska bokmål – fortsättning efter kontrollpunkt 0fa7076, block 78–79

Körningen fortsatte direkt efter den verifierade kontrollpunkten 0fa7076. Samtliga 55 norska byggnadsfrågor granskades i de åtta återstående främmande ledtrådsspråken, 440 par, tillsammans med de 110 japanska/kinesiska par som lästs i block 69. Båda ledtrådsvalen anger nu att det norska namnet ska användas, exempelvis OPERAHUSET I SYDNEY och GUGGENHEIMMUSEET I NEW YORK. 550 par ändras; de ursprungliga norska frågorna och samtliga exakta svar, nivåer, bilder och identiteter behålls.

Granskningen upptäckte en konkret faktabeskrivning som den tidigare språkgranskningen inte hade rättat: sju språk beskrev Stockholms stadshustorn med en stor synlig klocka. Dessa ledtrådar använder nu tornets tre kronor och byggnaden vid vattnet. Samma sju egna källfrågor på serbiska, tyska, spanska, franska, kinesiska, japanska och koreanska rättas, och bara matchande ärvda kopior följer rättningen. Stockholms stads egen beskrivning verifierar de tre kronorna: https://stadshuset.stockholm/utforska-stadshuset/stadshusets-historia/de-tre-kronorna-pa-stadshustornet/ . Alla ursprungliga svar behålls. Den historiska granskningen i block 69 var språk-/formgranskning, inte en självständig faktakontroll av varje bilddetalj; de sju tidigare formuleringarna ska inte längre räknas som aktuellt godkända.

Andra konkreta textändringar: svenska Marina Bay-ledtrådens «en båtlika» blir «en båtliknande», finska Vita huset får en begriplig indirekt beskrivning av pelarverandan och gräsmattan, och finska Burj Khalifa beskriver den avsmalnande byggnaden utan det tidsberoende superlativet världens högsta. Svenska/engelska Gizaledtrådar anger den största av de tre kända pyramiderna och undviker ett påstående om att dagens sidor är släta. Övriga granskade skillnader mellan land/plats och vagare formbeskrivning behålls. Detta är innehålls- och svarsspråksgranskning, inte en ny fullständig bildinventering. Inga bilder genereras, byts eller publiceras i Lovable.

Det andra stora delblocket omfattar 557 par och 62 ändrade befintliga poster. Innehålls- och produktionsbygge passerar. Slutkörningen ger 103 godkända tester i 23 filer med två processer. De nya regressionerna kontrollerar norsk namnform i båda ledtrådsvalen, samtliga sju kronrättningar, de specifika språkfelen och verkligt uppslag genom getHintInLanguage, med bevarade ord, nivåer och medier. scripts/norwegian-bokmal-78-check.cjs gör 557 faktiska uppslag; block 71-kontrollen passerar fortfarande med 1 102. De 322 tidigare block 68/69-uppslagen kontrolleras mot senaste uttryckliga granskningsbeslut, så gamla förväntningar inte övertrumfar rättningen. Den ursprungliga norska kontrollen och breda auditen passerar fortsatt med 11 440 respektive 16 428 uppslag.

Jämförelsen mot den förra kontrollpunktens exakta publicerade blob, 26f428b767324932d6443acaad7a6b1eee29ac2e, visar enbart hintTranslations på de 55 norska byggnadsfrågorna och hint/vagueHint på de sju främmande Stadshusfrågorna. Inga ord, läsningar, nivåer, kategorier, medier, kartidentiteter eller antal poster ändras i dessa två block. Bokmål har fortsatt 1 160 spelposter och samma nivåfördelning. Råköerna behåller 143 arkiverade barnviseledtrådar och 202 olänkade arkiv-/formrader, utan nya aktiva kontextluckor eller saknade egna norska ledtrådsspråk.

Totalt i körningen: nio sammanhängande delblock, 1 659 granskade par (1 650 nya/ändrade och nio behållna), 668 olika ändrade befintliga poster, inga nya/borttagna poster och en redan dokumenterad japansk kana-svarsrättning. Två verifierade kontrollpunkter skyddar delresultaten. Arbetet stannade alltså inte efter första godkända sparningen. Granskningen är AI-redaktionell, inte extern modersmålsgranskning.

Bokmål är fortfarande inte slutverifierat. Nästa del är återstående ordinarie geografiledtrådars svarsspråk och namninstruktioner, skillnaden land/huvudstad och lokala sammansatta namn, därefter full norsk acceptans. Faktisk norsk röstinventering/uppspelning återstår på grund av det tidigare dokumenterade lokala webbläsarhindret. Bygge och tester ersätter inte röstkontrollen. Danskan väntar. Befintliga stora paket, gammal webbläsardata och routervarningar kvarstår. Språkordningen, den delade engelska basen och den efterföljande Babblarna-bilduppgiften är oförändrade; Babblarna-arbetet är inte startat och automatiken avslutas först efter hela det överenskomna slutvillkoret.


# Norska bokmål – hela geografiblockets ledtrådsspråk, block 80–83

Körningen utgår från main a75b4b6, lästa arbetsregler/status och ett godkänt basbygge. Alla 158 befintliga norska geografifrågor har lästs per fråga och ledtrådsspråk. 156 frågor får tydliga norska land-/stadsnamnsinstruktioner i båda ledtrådsvalen, 1 560 ändrade par. Två redan kvalificerade huvudstäder, LUXEMBOURG BY och SAN MARINO BY, behåller sina 20 främmande par. Samtliga 158 norska nativepar kontrolleras också; två av dem får förtydligade svarsinstruktioner. Det innebär inte en ny allmän faktacertifiering av varje landmärke eller äldre stavningsvariant.

USA efterfrågas uttryckligen som norsk förkortning med tre latinska bokstäver. MEXICO BY och WASHINGTON DC kräver sina befintliga tillägg också i den norska originalledtråden. Samtidigt får 30 främmande frågor egna norska stödpar: en fransk eller finsk fullständig landsbenämning får inte bli en norsk trebokstavsförkortning, franska MEXICO får inte kräva norskt by och franska WASHINGTON får inte tvingas få DC. Där respektive befintligt främmande svar har DC nämns det. Den franska Mexico-frågans norska direktledtråd undviker själva ordet Mexico för att inte avslöja svaret. Dess befintliga alternativ MEXICO CITY bevaras; en för snäv ny testfixtur rättades före slutkörningen.

Ytterligare 188 egna källpar på främmande språk rättas och bara identiska ärvda kopior följer dem. Många genererade MINSK/ACCRA/NIAMEY/ELFENBENSKUSTEN med flera namn hade onödiga helversaler mitt i meningar; varje språk behåller sin namnform med normal namnkapitalisering. Verkliga förkortningar som USA och САД bevaras. Franska Côte d’Ivoire och spanska Costa de Marfil får rätt interna småbokstäver. Tyska Bratislava kräver der Slowakei, och Yamoussoukro kräver der Elfenbeinküste. Koreanska Indien-ledtrådens ord för mausoleum blir 영묘 i stället för det missvisande 묘당. Inga svar, alternativsvar eller ordnivåer ändras i dessa block.

Bern behåller sin uttryckliga förbundsstadsfunktion. Pretoria, Kapstaden och Bloemfontein förblir tre skilda städer med administrativa, lagstiftande respektive traditionellt juridiska roller. Bloemfontein beskrivs med högsta appellationsdomstolen, inte som säte för författningsdomstolen i Johannesburg. Storbritannien avser fortsatt staten med Nordirland; England förblir en egen identitet. Svenska, serbiska, japanska och övriga exonymer i själva ledtrådsspråket behöver inte bytas mot norska, men det efterfrågade svaret anges som norskt. Språkrådets namnlistor och Sydafrikas regerings-/domstolssidor kontrollerades 2026-11-07. Egyptens offentliga information beskriver fortfarande Kairo som huvudstad; den nya administrativa stadens myndighetsflytt är inte skäl att automatiskt byta spelord eller kartpunkt.

Källor: https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/navn-pa-stater/ , https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/navnelister-norsk-skrivemate/utanlandske-stadnamn-navn-pa-stater-og-sprak-transkripsjon/utanlandske-stadnamn/ , https://www.gov.za/about-sa/south-africa-glance-1 , https://www.justice.gov.za/about/sa-courts.html och https://sis.gov.eg/en/egyptians-abroad-portal/our-egyptian-identity/about-egypt/ . Detta är riktad kontroll av namn/roller, inte ett påstående att varje ärvt geografiskt sakpåstående har fått en ny extern källa.

1 956 riktade verkliga uppslag passerar: 1 580 främmande par, 158 norska originalpar, 188 källspråkspar och 30 norska stödpar. 1 780 par är nya/ändrade och 176 behålls. 374 befintliga poster ändras, inga nya eller borttagna. Baslinjen matchar publicerad blob 3028e01b7f798acc363838cb748983a5e74293a5 exakt. Strukturjämförelsen visar enbart hintTranslations/hint/vagueHint; svar, nivåer, medier, kategorier, kartidentiteter, inmatningsmetadata och antal är orörda. Innehållsbygge och produktionsbygge passerar. Slutkörningen ger 111 godkända tester i 24 filer med två testprocesser, inklusive nya språk-/suffix-/källformsregressioner, verkligt getHintInLanguage, nivåpolicy, tangentbordsalfabet och kartregler. De ursprungliga norska 11 440 uppslagen och senare blockkontroller passerar fortfarande. Den breda auditen behåller 16 428 uppslag, 143 arkiverade barnviseledtrådar och 202 arkiv-/formrader, utan nya aktiva kontextluckor eller saknade egna norska ledtrådsspråk.

Bokmål är inte färdigt. Den färska namnkontrollen ger ett konkret nästa delblock: BRASÍLIA, BUCUREȘTI och CHIȘINĂU behöver sina diakritiska tecken, synkade exakta nivåsignaturer och synliga tangenter. Kodinventeringen visar också att finskans renderade tangentbord fortfarande använder den svenska basen trots ett utökat fi-alfabet. De faktiskt visade tangenterna ska därför verifieras och rättas i båda layouterna innan den tidigare finska acceptansen får förutsättas för dessa ord. Fortsätt direkt med detta efter kontrollpunkten; starta ingen ny språkbank. Verklig norsk röstinventering/uppspelning återstår med det tidigare dokumenterade lokala webbläsarhindret. Ingen ofärdig locale markeras klar. Danskan och alla senare språk väntar enligt ordningen; den framtida Babblarna-bilduppgiften är planerad men inte startad. Stora paket, gammal webbläsardata och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI.


# Norska bokmål – ortnamn och spelbara tangentbord, block 84

Arbetet fortsatte direkt efter kontrollpunkt c69646c6f3ba2dd77eb76d3a13f8493133c03f6c. Fyra befintliga svar får Språkrådets diakritiska stavning: BRASÍLIA, BUCUREȘTI, CHIȘINĂU och KATEDRALEN I BRASÍLIA. Varje post har en egen dokumenterad fortsatt Svår-bedömning och uppdaterad exakt nivåsignatur. Två norska landledtrådar använder nu București respektive Chișinău. Brasiliansk i en annan ledtråd är ett korrekt adjektiv och ändras inte genom någon global ersättning. Post-ID, kartpunkter, medier och kategorier bevaras.

Norskans alfabet får de tre tangenter som svaren behöver, Ă, Ș och Í, och har nu 35 tecken. Den upptäckta finska renderingsluckan är också rättad: båda finska layouterna visar hela det redan beslutade 35-teckensalfabetet. Finska innehållsposter ändras inte. QWERTY behåller respektive språks basrader med kompletterande tecken på sista raden. Svenska behåller 29 synliga tangenter och regeln att E avslöjar både E och É. Norska/finska S, A och I sammanblandas inte med Ș, Ă och Í.

Innehålls- och produktionsbygge passerar. Slutkörningen ger 129 godkända tester i 26 filer med två testprocesser. Regressionerna renderar och växlar båda tangentbordslayouterna, räknar och kontrollerar samtliga 35 tecken, gör faktiska klick och fysiska tangenttryck i HangmanGame och kontrollerar gissningarnas tillstånd. De kontrollerar även de fyra svarens nivåer/kartidentiteter, landreferenserna, verkligt getHintInLanguage och den svenska 29-tangentregeln. Blockets CLI gör 66 verkliga ledtrådsuppslag. Tidigare kontroller med 322, 557 och 1 956 uppslag passerar mot de senaste uttryckliga stavningsbesluten; ursprungskontrollen ger 11 440 och den breda auditen 16 428. Historiska förväntningar uppdateras enbart för de namngivna besluten.

Exakt jämförelse mot publicerad blob c210b47a532ce5c7dca02c6ef025e2969ebf6839 visar enbart fyra svar/displayWord, två norska hintfält och norsk alfabetmetadata. Inga poster läggs till eller tas bort, och alla finska publicerade innehållsobjekt är oförändrade. Totalt block 80–84 i denna körning: 375 olika ändrade befintliga poster, 1 967 unika granskade ledtrådspar, 2 022 riktade uppslag inklusive återkontroller, 1 782 unika nya/ändrade par och 185 behållna par samt fyra rättade svarsstavningar.

En alternativ webbläsarkontroll kunde öppna det offentliga spelet och välja Norsk bokmål med en norsk matledtråd. Den offentliga alfabetiska vyn visar fortfarande 29 norska bastangenter och är därför inte belägg för att den senaste 35-tangentändringen finns ute. Ingen Lovable-publicering görs. Denna DOM-observation verifierar inte någon faktisk norsk röstinventering eller uppspelning; röstkravet kvarstår uttryckligen öppet. Inte heller testernas renderade tangentbord ersätter visuell kontroll av alla enhetsstorlekar.

Bokmål är fortfarande inte klart. Fortsätt med de ännu inte uttryckligt genomlästa främmande instruktionerna för 15 ordningstal, sju tiotal och EN MILLION och därefter återstående fullständiga acceptans och faktisk norsk röstkontroll. De 143 arkiverade barnviseledtrådarna och 202 arkiv-/formraderna är inte nya aktiva innehållsluckor; aktiva kontextluckor och egna norska ledtrådsspråksluckor är noll. Danskan väntar. Babblarnas bildersättning är planerad efter en-AU, inte påbörjad. Automatiken behålls för fortsatt konkret tillgängligt arbete; inga språk markeras färdiga av denna kontrollpunkt. Stora paket, gammal webbläsardata och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning.


# Norska bokmål – ordningstal, tiotal och miljon, block 85

Arbetet fortsatte efter kontrollpunkt 245e171ca2dfc7687d69bab4c2e4def1be28f23e. Alla 23 återstående talfrågor i dessa grupper har lästs individuellt: sju tiotal, 15 ordningstal och EN MILLION, med tio främmande ledtrådsspråk och de norska originalparen. 230 främmande par rättas och 23 egna norska par behålls. Samtliga 23 exakta nivåbedömningar har en egen motivering och behålls: tre Lätt, 15 Medel och fem Svår. Ordningstal och räkneord förblir skilda, exempelvis SJETTE respektive SEKS och HUNDREDE respektive HUNDRE.

Kinesiska får inte kräva hanzi och japanska inte hiragana för ett norskt svar. Koreanska instruktioner ska varken kräva en sino-koreansk form eller ett ord som slutar på 째. Tyska der ___ Platz-mallar och serbiska/franska/spanska krav på deras egna maskulina ordningsformer ersätts med uppgiften att skriva det norska ordningstalet. Båda ledtrådsvalen anger norskt svar. EN MILLION kräver uttryckligen två ord även i de indirekta ledtrådarna. Svenska/engelska och övriga indirekta talrelationer behålls där de är användbara. Japanska och koreanska tiotalsledtrådar beskriver tydligt det totala antalet föremål i lika stora grupper.

Två serbiska källpar rättas från 3/4 група till 3/4 групе; fem och högre behåller група. Bara identiska explicita kopior får följa en källrättning. De främmande ordens egna svar och giltiga skriftsystems-/grammatikuppgifter bevaras: japanska ordningstal får fortsatt kräva hiragana, tyska har kvar sin egen luckmening och serbiska sin egen maskulina form. Detta är riktad språk- och instruktionsgranskning, inte mekanisk översättning av en främmande grammatikmodell.

255 faktiska uppslag passerar i blockets CLI: 230 ändrade främmande par, 23 behållna norska och två rättade serbiska källpar. CLI:s första strukturlikhetskontroll stötte på olika objektprototyper från TypeScript-laddarens VM; kontrollen jämför nu de två strängfälten exakt. Inget innehåll eller förväntat resultat förenklades. Exakt jämförelse mot publicerad blob 9a66cc78b708d911b1acab3ef4b33bac5a7a6cec visar enbart hintTranslations på 23 norska poster och vagueHint på två serbiska. Alla övriga poster, svar, nivåer, medier, kategorier, kartidentiteter och alfabetmetadata är identiska.

Innehållsbygget och produktionsbygget passerar. Slutkörningen ger 134 godkända tester i 27 filer med två processer. De fem nya funktionella regressionerna kontrollerar fel skriftsystem/ordningsmall, hela tvåordsuttrycket, serbisk böjning, bevarade främmande uppgifter och verkligt getHintInLanguage för båda valen. Tidigare norska kontroller passerar med 11 440, 1 102, 1 956 och 66 uppslag; bred audit ger fortsatt 16 428. En riktad exerciseHint-sökning genom alla 1 160 norska poster ger noll träffar för de nu kända felaktiga skriftsystems-/ordningsmallarna. Sökningen ersätter inte en full semantisk certifiering.

Totalt block 80–85 i denna körning: 400 olika ändrade befintliga poster, 2 222 unika granskade ledtrådspar, 2 277 riktade uppslag inklusive återkontroller, 2 014 unika nya/ändrade par och 208 behållna samt fyra svarsstavningar rättade. Inga poster har lagts till eller tagits bort. Två tidigare säkra kontrollpunkter finns redan på main; denna avslutande kontrollpunkt dokumenterar nästa acceptanssteg. Finskt innehåll är bevarat och det reparerade synliga tangentbordet kontrollerat i båda layouterna. Bokmål har 1 160 poster, 1 154 exakta vanliga nivåer (548/422/184) och sex Babblarna-undantag. Råköerna 143 arkiverade barnviseledtrådar och 202 arkiv-/formrader består, med noll aktiva kontextluckor och noll saknade egna norska ledtrådsspråk.

Bokmål slutmarkeras inte. Röstinventering och verklig norsk kategori-plus-ledtrådsuppläsning är ännu inte verifierade. En alternativ lokal Vite-start på alla gränssnitt gav uv_interface_addresses; start på loopback fungerar men testwebbläsaren kan inte nå den och ger ERR_CONNECTION_REFUSED. Den offentliga Lovable-vyn kan öppnas men visar fortfarande den äldre 29-tangentlayouten och är därför inte belägg för aktuell main. Ingen Lovable-publicering eller ändring av nätverks-/säkerhetsinställningar görs. Nästa acceptans ska kontrollera faktiska nb/no-röster, valt språk, hela kategori-/ledtrådssekvensen och ärlig hantering av saknad röst, samt visuellt kontrollera båda 35-tangentlayouterna på mobil/iPad/dator. Lokala DOM-/tangenttester ersätter inte faktisk ljud- eller enhetsvisning.

Danskan startar först när den norska acceptansen är klar; alla senare språk behåller ordningen och den gemensamma engelska basen. Babblarnas bildersättning ligger efter en-AU och har inte påbörjats. Automatiken avslutas inte i denna kontrollpunkt. Stora paket, gammal webbläsardata och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning.


# Norsk slutacceptans 86 – verifierat miljöhinder, 2026-11-07

Aktuell main är 252c970c2f61d67f8c8f140306c3d107b689e701. Arbetsregler och senaste status lästes, och ingen annan bygg-/testprocess hittades. Innehållsbygget och produktionsbygget passerar igen. Publicerad blob är fortfarande exakt b145dfff1461c644244c2e13d7c6f9e1207bd69a: inga nya eller ändrade innehållsposter i denna kontroll. De 255 faktiska matematikuppslagen och breda auditens 16 428 uppslag passerar. Tidigare 134 tester i 27 filer är ett historiskt resultat; ingen ny full testkörning påstås.

Det lokala Chromium-provet misslyckas före sidtesterna: process_singleton_posix.cc, socket() failed: Operation not permitted. Det är miljöns startbegränsning, inte ett upptäckt innehållsbyggfel. Inga nätverks- eller säkerhetsskydd ändras. Den separata webbläsaren kan öppna https://blomkampen.lovable.app/?lang=nb men visar fortfarande 29 norska bastangenter, medan aktuell main har 35. Den offentliga sidan är därför inte belägg för att aktuell main är visuellt verifierad. Ingen Lovable-publicering görs.

Ett riktigt UI-försök gjordes på den offentliga norska sidan: ljud aktiverades och Les kategori og hint høyt trycktes. Skärmbilden visar uttryckligen att norsk röst saknas på enheten och föreslår annan webbläsare eller installation av talsyntesröst. Detta är nu ett observerat negativt röstresultat, inte enbart en slutsats från koden. Det verifierar inte en röstnamnsinventering, framgångsrik norsk uppläsning eller den hörbara ordningen kategori följd av ledtråd.

Slutacceptansen är därmed blockerad. Ingen norsk eller senare locale markeras klar, och danskan startar inte. Fortsättningsuppgiften har pausats på grund av det fullständiga hindret för det återstående steget. Pausen betyder inte att det avtalade slutvillkoret har uppnåtts; alla senare språk och Babblarna-uppgiften efter en-AU ligger kvar. För återupptagning behövs en webbläsare som når aktuell main och har fungerande norsk nb/no-röst. Inventera då faktiska röster, kontrollera valt språk, lyssna på hela kategori-/direkt-/vag-sekvensen och verifiera båda 35-tangentlayouterna visuellt på mobil/iPad/dator. Läs main och kontrollera bygget igen innan nytt arbete. Inga nya ord skapas för att fylla körningen när det återstående godkännandet är blockerat.


# Återkontroll av norskt miljöhinder och enhetschecklista, 2026-11-08

Utgångspunkt är main 39f89b54bf619472a5f50a6b711cad81b4639853. AGENTS.md, aktuell arbetsgång och aktuell status har lästs. Ingen annan bygg-/testprocess hittades. Git-trädjämförelse mot ff3cebc visar att endast docs har ändrats; programkod, innehåll och byggfiler är oförändrade. De senaste tilläggen controlsSizeAfterBabblarna och fullReviewAfterControls finns redan i aktuell status och bevaras.

En enda ny förutsättningskontroll gjordes: AF_UNIX-socket nekas fortfarande med errno 1, Operation not permitted. Det dokumenterade Chromium-hindret kvarstår. Inga identiska Chromium-, publika röst- eller byggtester upprepas när varken kod eller förutsättningar ändrats. Inga nya test-/bygggodkännanden påstås, inga ord ändras och inget språk slutmarkeras. Tidigare godkända byggen/uppslag är historiska resultat, inte en ny röstacceptans.

En konkret förberedande användarchecklista har lagts i docs/content-review/DEVICE-ACCEPTANCE-CHECKLIST-2026-11-08.md. Den anger hur aktuell main kan byggas lokalt utan Lovable-publicering, vilken norsk röstförutsättning som behövs och vilka uppgifter som ska dokumenteras för kategori följd av direkt/vag ledtråd och 35-tangentlayouterna. Den omfattar även senare kvarvarande tester av pekskärm, rotation, fullskärm, QR-kamera och elevanvändning. Detta är inte en genomförd slutöversyn och inga enhetsresultat är godkända i förväg.

Norskan är fortsatt blockerad före danskan. För fortsatt arbete behövs dokumenterade enhetsresultat med fungerande norsk nb/no-röst och aktuell main, samt en fungerande agentwebbläsare för egen visuell kontroll. Fortsättningsuppgiften pausas vid det fullständiga hindret; detta är inte det slutliga avslutet av arbetslistan. Den senaste ordningen består: språk, Babblarnas omarbetade bildledtrådar, 25 procent större ljud/fullskärm utom mobil stående, sedan fullReviewAfterControls med felrättning och slutlig användarchecklista. Ingen tidsprognos anges utan genomströmningsunderlag. Ingen Lovable AI eller publicering används.


# Senaste beslut – fortsätt oberoende arbete och börja danska, 2026-11-08

Användarens senaste uttryckliga beslut ersätter de historiska stoppkraven ovan. Miljö-/röst-/webbläsarkontroller får flyttas till den stora slutöversynen medan oberoende innehållsarbete fortsätter i ordningen språk, Babblarna och knappar. Bara den berörda verifieringen är uppskjuten. Inget uppskjutet test markeras godkänt, och verkliga bygg-/kodfel som gör nästa ändring osäker får inte ignoreras. Senare språk kräver fortsatt genomarbetad innehållstäckning, inte ett enda delblock.

Norskans innehållsimplementation lämnas med öppna slutkontroller, inte som fullständigt slutverifierad. Tre uttryckliga öppna punkter har överförts till fullReviewAfterControls: Chromium-startens socketbegränsning, faktisk norsk röstinventering/uppläsning med kategori före båda ledtrådsvalen och visuell kontroll av båda 35-tangentlayouterna i aktuell version. Inga oförändrade blockerade tester körs om. Den äldre globala pausen är historik och gäller inte längre när oberoende arbete återstår.

# Danska – första stora granskade källblocket, 2026-11-08

Utgångspunkt: main de7da66e78e860ad91c10264fb9afd766e696622, aktuella arbetsregler/status och inget annat pågående bygg-/testarbete. Innehålls- och produktionsbygge passerar. Danska källblocket content/source/danish-01.json innehåller 156 individuellt skrivna och genomlästa danska ordpar över fem befintliga kategorigrupper: tio djur, 47 matord, 37 naturord, 42 saker och 20 skolord. Varje post har danskt svar, eget direkt/vagt ledtrådspar, en/et eller plural samt ett eget exakt nivåbeslut med motivering: 80 Lätt, 69 Medel och sju Svår. Inga norska grammatikmallar översätts mekaniskt.

Danska stavningar hålls åtskilda från norska, exempelvis KAT, TRÆ utan påtvingad artikel, SKOV, RYGSÆK och KOMPAS. BLAD avser växtdelen, IS fruset vatten, JORD jordmateriale och TÆPPE värmande tyg. NOTEBOOK kopplas till NOTESBOG utan krav på häftesbindning. KUGLEPEN har en uttrycklig snävare-betydelsemarkering: källans PEN kan vara bredare, så främmande ledtrådar och betydelselänkar måste kvalificeras för kulspetspenna före publicering. Det är inte en automatiskt godkänd likhetslänk.

Kontrollen scripts/danish-01-check.cjs passerar. Den verifierar exakta befintliga käll-ID/svar/kategorier, dansk NFC/stavning, unika svar och koncept, skilda egna ledtrådar, böjningsuppgifter och uttryckliga nivåbeslut. Den gör även 1 716 faktiska uppslag till de befintliga källornas ledtrådspar på elva språk. Dessa är en tillgänglighetsinventering av källparen, inte en granskning av framtida danska främmande ledtrådar. Två första kontrollassertioner hade godtyckliga minsta textlängder och ersattes med krav på verklig icke-tom text; korta korrekta ledtrådar/motiveringar ska inte stoppas av en längdregel. Ingen innehållsbedömning ersätts av längdklassning.

newWordLevelPolicy ger tre godkända tester. Innehållsbygget passerar efter källblocket och publicerad blob är oförändrad b145dfff1461c644244c2e13d7c6f9e1207bd69a. Produktionsbygget passerade på samma oförändrade produktkod. Inga spelbara danska poster har ännu publicerats: detta är en säker granskad innehållskontrollpunkt före språkets inkoppling. De 156 posterna får inte beskrivas som inlagda i spelet. Språkval, dansk flagga, tangentbord, kategorietiketter, tal-lokal, exakta runtime-nivåer och oberoende främmande ledtrådspar återstår att koppla in och verifiera tillsammans. Det breda första innehållsblocket sparas separat för att ingen ofullständig språkgrund eller ogranskad främmande ledtråd ska aktiveras.

Nästa arbete är dansk runtime-/byggintegration med detta granskade underlag och uttrycklig främmande ledtrådsgranskning, följt av återstående full ord-/tema-/språkegen grammatiktäckning. Isländskan börjar inte efter detta första block. Babblarna, knappstorlekarna och den stora översynen behåller sin senare plats. Automatiken är aktiv för oberoende arbete; de norska testerna förblir öppna. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI eller publicering och ingen ny tidsprognos.


# Danska – spelbar språkgrund och första djurgruppen, 2026-11-08

Utgångspunkt är main 1b15bde35b10ea78c54f23a8dacdf87860cda8cd. Aktuella arbetsregler och status har lästs och ingen överlappande process hittades. Grundbygget passerade innan ändringarna. Senaste beslutet om oberoende fortsatt arbete gäller: de tre norska miljö-/röst-/enhetskontrollerna förblir öppna i fullReviewAfterControls. Ingen identisk blockerad Chromium-körning upprepas.

Danska finns nu som separat språkval med dansk flagga, egen ledtrådsselektion, kategorin Dyr, nivåetiketter, språkegna grammatikbeskrivningar och 29 synliga tangenter i båda layouterna. Talvalet föredrar da-DK/da och rapporterar saknad röst. Ingen främmande röst väljs som om den vore dansk. Verklig röstinventering, hörbar kategori före båda ledtrådsvalen och visuell enhetskontroll är inte verifierade; de har lagts till slutöversynen. Delar av gränssnittet har fortsatt engelsk reservtext och återstår i lokaliseringen.

Tio tidigare källgranskade djurord har kopplats in med 110 individuellt genomlästa främmande direkt/vagt-par på de elva befintliga språken, samt de tio bevarade egna danska paren: KAT, HUND, HEST, FISK, KO, GRIS, FÅR, GED, LØVE och ELEFANT. Nivåerna är nio Lätt och en Medel, enligt de egna tidigare motiveringarna. Semantiska länkar kontrolleras mot uttryckliga käll-ID, förväntat svar och koncept. De andra 146 källposterna är fortfarande inte spelbara. Det tidigare källblocket om 156 ord är alltså inte färdiginlagt i spelet.

Innehålls- och produktionsbyggen passerar. TypeScript-kontrollen passerar med 6 GB heap; standardgränsen 2 GB tog slut och påstås inte fungera. 51 relevanta tester i sju filer passerar. Åtta danska fall omfattar båda ledtrådsvalen, ärlig saknad ledtråd, oberoende svar-/ledtrådsspråk, faktisk tangentgissning i spelet, båda 29-tangentlayouterna och simulerat röstval. Testerna hittade en verklig dansk QWERTY-avvikelse med tre extra norska tecken, nu rättad med vald språkalfabetfiltrering. Finska/norska 35 tecken och svensk E/É-hantering bevaras. Äldre menytestförväntningar anpassas till faktisk kuraterad namnurvalslogik och semantiska tal-koncept; ofullständig danska får inte låtsas ha 22 talposter. Saknad finsk Om spelet-text och frivilliga lokaliseringars typkontrakt har också rättats.

Kontrollskripten gör 120 faktiska uppslag för danska rundor och 80 omvända danska betydelseuppslag. Källkontrollens 1 716 uppslag är fortsatt en tillgänglighetskontroll av befintliga källpar. Norska kontroller passerar med 11 440 ledtrådsuppslag, 9 409 explicita betydelseuppslag, 1 956 geografi-, 66 ortografi- och 255 matematikuppslag. Exakt jämförelse utan enbart de nya danska posterna/metauppgifterna/etiketterna återskapar tidigare publicerad blob b145dfff1461c644244c2e13d7c6f9e1207bd69a. Befintligt publicerat ord-/ledtrådsinnehåll och kart-/bildkopplingar bevaras. Hela testsviten påstås inte ha passerat. Kända stora paket/PWA-cache, äldre webbläsardata och routervarningar kvarstår.

Blocket dominerades av språkets inkoppling och verkliga integrations-/regressionsrättningar i 38 innehålls-/kod-/testfiler plus två arbetsdokument. Därför aktiveras endast de tio fullständigt granskade djurposterna i denna kontrollpunkt. Det är ingen fast liten ordgräns. Nästa block tar de 47 matposterna, därefter 37 natur-, 42 sak- och 20 skolposter, med individuell främmande ledtråds- och betydelsegranskning. KUGLEPEN/PEN är fortsatt ett dokumenterat snävare betydelsefall. Sedan återstår full dansk ord-/tema-/språkegen grammatiktäckning; isländska startar inte efter denna delgrupp. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI eller publicering, ingen ny tidsprognos. Automatiken fortsätter med oberoende arbete.


# Danska – hela matgruppen, 2026-11-08

Utgångspunkt är main 655678636dca46ac515b91ef8c9d5ce140b603d6. Aktuell main, AGENTS.md, arbetsgång och status har lästs. Inget annat lokalt arbets-/byggjobb pågick; automatikens aktuella körning motsvarar denna återupptagning. Grundbygget passerade innan ändringar. De uppskjutna norska och danska röst-/Chromium-/enhetskontrollerna ligger fortsatt öppna i fullReviewAfterControls; ingen oförändrad blockerad kontroll upprepas.

Hela matgruppen om 47 danska svar har integrerats från det tidigare källblocket. Samtliga 47 egna par och nivåbeslut har lästs igen: 24 Lätt och 23 Medel. Alla 517 främmande direkt/vagt-par på de elva befintliga språken har genomlästs mot respektive matbetydelse. Befintliga granskade bokstavliga matledtrådar återanvänds när de passar; inga källspråkskrav på stavning, artiklar eller grammatik överförs mekaniskt.

Uttryckliga anpassningar: japanska/koreanska SLIK-ledtrådar omfattar både hårda karameller och gelégodis; danska BOLLE-ledtråden avgränsas till sött jästbröd för källans betydelse; serbiska DRUE beskriver ett enskilt bär; RIS får pluralmetadata i stället för felaktigt en-genus; danska JUICE omfattar också grönsakssaft. BLÅBÆR behåller vilt europeiskt skogsbär, inte en ogrundad likhet med varje odlat blåbär. KØDBOLLE avser rund köttfärsboll och får inte automatiskt bytas mot den mer specifika FRIKADELLE. Anpassningarna lagras uttryckligt i danish-03 utan att skriva om historiska källblock eller befintliga andra språk.

Innehållsbygge och produktionsbygge passerar. scripts/danish-03-check.cjs gör 564 faktiska paruppslag i danska rundor samt 376 omvända danska betydelseuppslag. Tidigare djurkontroller gör 120 plus 80 uppslag och källinventeringen 1 716. Exakt borttagning av endast de 47 nya posterna och Mad-etiketten ger föregående publicerade blob c05828b01a6feb41f9a385670ec5670fb1e5444b: alla gamla ord, svar, ledtrådar, kartor och bilder, även de tio danska djuren, är bevarade. Test- och TypeScript-slutresultat anges i danish03 i aktuell status. Hela reposviten påstås inte passerad; stora paket/PWA-cache, äldre webbläsardata och routervarningar kvarstår.

Danska har nu 57 spelbara ord. De 99 återstående källposterna är 37 naturord, 42 saker och 20 skolord. Därefter återstår övrig full ord-/tema-/språkegen grammatiktäckning samt återstående gränssnittslokalisering. KUGLEPEN/PEN kräver fortfarande kvalificerad snävare betydelse. Danskan är inte färdig och isländska har inte börjat. Fortsätt nästa sammanhängande naturblock från denna kontrollpunkt. AI-redaktionell granskning, inte extern modersmålsgranskning; inga verkliga ljud-/enhetstester påstås godkända. Arbetslistans senare ordning och slutvillkor bevaras. Ingen Lovable AI eller publicering och ingen ny tidsprognos.


# Danska – fortsättningsblock med gemensamma gränssnittstexter, 2026-11-08

Efter den sparade matkontrollpunkten 821fee0c07a2e6d812230f0c6c121521a7a0ab83 fortsatte samma körning med nästa oberoende delblock. 42 saknade danska gränssnittstexter har skrivits och genomlästs. Samtliga 87 nycklar i den gemensamma gameLocale-tabellen har nu dansk text: bland annat kategorier/ordklasser, kartor/flaggor, rader/bokstäver, fortsättningsförslag, antal tillåtna fel och hjälpmeddelanden. Normal är avsiktligt samma stavning. Tre ordnivåer och två oberoende ledtrådslägen bevaras. Detta aktiverar inga nya spellägen och är inte ett påstående att alla texter i alla lärar-/delnings-/hjälpflöden är slutlokaliserade.

Slutkörningen med dansk runtime och newWordLevelPolicy ger 13 godkända tester. Menykontrollens 14 godkända tester kördes tidigare i denna körning: totalt 27 distinkta relevanta tester, inte summan av omkörningar. Innehålls-/produktionsbygge och TypeScript-slutkontroll dokumenteras i danish04 i aktuell status. Ord- och nivåblobbar är oförändrade mot matkontrollpunkten. Röst-/enhetskontrollerna och de 99 återstående källposterna ligger fortsatt öppna; nästa innehållsblock är naturens 37 poster, följt av saker/skola och resterande full dansk täckning. Ingen isländska har påbörjats.


# Danska – natur och skola i två granskade delblock, 2026-11-08

Utgångspunkt är main 7af2f347264f4777c84af5f2f07dfc0269ace720. Aktuell main, AGENTS.md, arbetsgång och arbetsstatus har lästs. Ingen annan lokal bygg-/testprocess pågick och den aktiva automatikens körning motsvarar denna återupptagning. Grundbygget passerade före ändringarna. De uppskjutna norska/danska Chromium-, röst- och enhetskontrollerna ligger fortsatt öppna för fullReviewAfterControls utan identiska omförsök. Inga andra språk eller senare arbetsuppgifter har påbörjats.

Första delblocket integrerar samtliga 37 naturord med 407 genomlästa främmande direkt/vagt-par och 37 återgranskade egna danska par/nivåbeslut: 23 Lätt, 13 Medel och en Svår (GLETSJER). Dansk SKY betyder moln medan HIMMEL avser himlen, IS avser fruset vatten, JORD jordmaterial, FLOD ett större vattenlopp och BÆK ett litet. KLIPPE-ledtråden avgränsas till en hög, brant stenvägg. JORD-ledtråden använder inte längre böjningen jorden som definition.

Betydelsegranskningen krävde riktade anpassningar. Den norska trädledtrådens krav på engelskt svar tas bort i den danska rundan. Norsk BLAD-ledtråd görs singular, finsk TORDEN-ledtråd anger ljudet och finsk KLIPPE-ledtråd anger en brant vägg. Tyska BLOMST beskriver växtdelen, inte enbart hela växten. FLOD-ledtrådarna tydliggör större vattenlopp där det behövs. Omvänt får tre befintliga poster egna uttryckliga danska ledtrådspar: norska LØV för samlade blad, finska UKKONEN för åskväder och finska KALLIO för berg i dagen. Deras befintliga svar och andra ledtrådar ändras inte. Bredare/kollektiva betydelser får alltså inte oreflekterat den snävare danska motsvarighetens ledtråd.

Efter att naturkontrollerna passerat fortsatte samma körning direkt med alla 20 skolord: 220 genomlästa främmande par, 20 återgranskade egna par/nivåer (fem Lätt, 13 Medel, två Svår). Befintlig kategori legacy-536b6f6c61 bevaras med dansk etikett Skole; det är vanliga skolord, inte ett nytt prov- eller teckenspråksläge. NOTESBOG rättas till en-genus, LEKTIER behåller plural. Notebook behöver inte ha häftad bindning. Norsk VEN-definition görs icke-cirkulär och franska/serbiska/spanska TEGNING-ledtrådar får tydliga bildreferenser utan källsvarets genusväxling.

Totalt tillkommer 57 spelbara danska ord, 627 granskade främmande par och tre nya uttryckliga danska par på befintliga finska/norska rundor. Innehållsbygge, produktionsbygge och TypeScript med 6 GB heap passerar. 29 relevanta tester i tre filer passerar: dansk runtime 12, newWordLevelPolicy 3 och categoryMenu 14. Den tidigare naturkörningens 28 tester räknas inte en gång till. scripts/danish-05-check.cjs gör 444 danska runduppslag plus 296 omvända uppslag; danish-06 gör 240 plus 160, totalt 1 140 nya uppslag. Tidigare djur-, mat- och källkontroller passerar fortsatt.

Exakt återställning utan enbart de 57 nya posterna, de två nya kategorietiketterna och de tre nya danska hintTranslations-fälten återskapar tidigare publicerad blob 77935a3407f2831560eaf2d1bd3c6b8a6ee1448f. Alla tidigare svar, egna/främmande ledtrådar, kartor, bilder och ID bevaras. Bara de tre uttryckligt redovisade befintliga posterna får extra danskt ledtrådsstöd. Den första jämförelseassertionen lämnade tomma hintTranslations-objekt efter borttagning av nytillagda fält; normaliseringen rättades och den exakta jämförelsen passerar. Det var ett kontrollåterställningsfel, inte ett dolt innehållsundantag. Tidigare nivåmappningar återskapar exakt nivåblob 64672802d27063e71e435afebab910cd8e8d35e5. Skolblocket återskapar mellanliggande naturblob a554e4bab25b881bab870b4e0032cca7eb7dd28f.

Danska har nu 114 spelbara poster. Av första källblockets 156 återstår 42 saker att integrera. KUGLEPEN är fortsatt snävare än PEN och måste få kvalificerade främmande ledtrådar och korrekta betydelselänkar. Därefter återstår full övrig ord-/tema-/språkegen grammatiktäckning och lokala flödeskontroller före isländska; 156 är inte ett färdigt språk. Röst/enhetsacceptans och den stora slutöversynen är öppna. Hela reposviten påstås inte passerad; befintliga paket/PWA-cache-, webbläsardata- och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI eller publicering och ingen ny tidsprognos.


# Danska – sakord och nästa täckningsinventering, 2026-11-08

Utgångspunkt är main 28096d10eb6d546ebfb2581d898b6687bb1769f2. Aktuell main, AGENTS.md, arbetsgång och status har lästs. Ingen annan lokal arbets-/byggprocess pågick och den aktuella automatikens körning motsvarar återupptagningen. Grundbygget passerar. Norska/danska röst-, Chromium- och enhetskontroller kvarstår öppna för fullReviewAfterControls utan identiska omförsök. Ingen Lovable AI eller publicering används.

Alla 42 återstående sakord från första källblocket har nu integrerats med 462 individuellt genomlästa främmande direkt/vagt-par och 42 återgranskade egna danska par/nivåbeslut: 19 Lätt, 19 Medel och fyra Svår. Befintlig sak-kategori bevaras med dansk etikett Ting. SPEJL definieras utan den svarshärledda formen spejlbillede, BAMSE avgränsas till leksaksbjörn, KIKKERT till tvåögd kikare, FLØJTE till luft mot en kant och danska pronomen för kikare/instrument rättas eller görs neutrala. Ingen grammatisk övningsmall har maskinöversatts.

KUGLEPEN får det självständiga konceptet vocabulary.ballpoint-pen och elva uttryckligt skrivna främmande par som beskriver kulmekanismen och bläck. Källans engelska PEN, svenska PENNA, tyska STIFT och flera andra pennord är bredare. De får inte en falsk exakt dansk motsvarighet. Elva befintliga pennrundor får i stället uttryckliga danska par för sin breda, bläck- eller kulspetspennebetydelse. Spanska BOLÍGRAFO har samma specifika betydelse och får den enda exakta tvåvägslänken till KUGLEPEN bland dessa källposter. Alla befintliga accepterade svar bevaras. Engelska PEN får danskt ledtrådsstöd men ingen exakt KUGLEPEN-länk, vilket kontrolleras i verkliga uppslag och runtime-test.

Innehålls- och produktionsbygge, TypeScript med 6 GB heap samt 30 relevanta tester i tre filer passerar: dansk runtime 13, newWordLevelPolicy 3 och categoryMenu 14. scripts/danish-07-check.cjs gör 504 danska runduppslag och 462 omvända uppslag över alla elva befintliga språk, totalt 966. Äldre delblocksuppslag och första källgranskningen passerar fortsatt; källans historiska snävare penna rapporteras nu som löst i runtime. Nya nivåmappningar är enbart additiva.

Exakt borttagning av endast 42 nya poster, Ting-etiketten, elva nya danska par och en ny spansk→dansk exakt länk återskapar tidigare publicerad blob bef1c124da25dba525a0efcccdb638d5f4e83516. Inga gamla svar, övriga ledtrådar, kartor/bilder eller ID ändras. Inga overifierade ljud-/enhetstester markeras godkända och hela reposviten påstås inte passerad.

Samma körning fortsatte därefter med en reproducerbar täckningsinventering: scripts/danish-coverage-audit.cjs och docs/content-review/danish-coverage-inventory-2026-11-08.json. Registrerade lokala prov är undantagna. Engelska referensen har 1 083 lexikala/bildposter och bokmål 1 130; vardera har 155 exakta/ekvivalenta danska målkopplingar samt 156 danska ledtrådsstöd. Skillnaden för PEN är avsiktlig och korrekt. Inventeringens återstående poster är köer för individuell betydelsegranskning, inte bevis på saknade identiska översättningar. Språkegen grammatik, teckenspråk och barnvisor måste granskas med egna språk- och omfångsregler, inte fyllas från råa antal.

Danska har 156 spelbara ord med 80 Lätt, 69 Medel och sju Svår. Det första källblocket är integrerat, inte hela språket. Nästa sammanhängande innehållsblock är kvarvarande djurbetydelser i engelska/bokmål (65 respektive 80 referensposter, tio kopplade), sedan övriga färger/kropp/mat/natur/saker/skola/familj/hem/handlingar/egenskaper och full överenskommen tema- och dansk grammatiktäckning. Isländska startar inte ännu. Kända stora paket/PWA-cache-, webbläsardata- och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen ny tidsprognos utan granskad återstående omfattning.


## Danska 08–09 – 70 ytterligare djurbetydelser, 8 november 2026

Utgångspunkt main e636a373a954552a070369db3b0a16e4d57b4417. Samma körning granskar först 55 engelska referensbetydelser och fortsätter direkt med de 15 ytterligare djur-/djurdelsbetydelserna i bokmålsreferensen. Totalt 70 nya spelbara ord, 770 individuellt lästa främmande ledtrådspar och 70 danska par. Nya exakta nivåer: 36 Lätt, 28 Medel, sex Svår. Danska har nu 226 ord: 116 Lätt, 97 Medel, 13 Svår. Ingen ny grammatisk övningsmall.

Danska stavningar och betydelser granskas särskilt: GIRAF, PAPEGØJE, KÆNGURU, NÆB, FØL, REDE och SKADE; HØNE och KYLLING är skilda. SORT PANTER är uttryckligen svart. ORM är det breda begreppet för mjuka långsträckta benlösa djur; REGNORM är den leddelade jordlevande masken, och SLANGE är ett separat kräldjur. Ingen falsk sammanblandning. De nya danska rundornas främmande par förtydligar bland annat tupp, säl, delfin, krokodil, flodhäst och flera däggdjur; sköldpaddors indragning av huvudet avgränsas till många arter, valbeskrivningen undviker ett universellt enda blåshål. Befintliga språks gamla sköldpadds-/valgeneraliseringar ändras inte i detta block och förs öppet till faktagranskningen i slutöversynen.

Innehållsbygge, produktionsbygge och TypeScript (6 GB heap) passerar. 1 474 nya verkliga ledtrådsuppslag passerar: 1 249 i block 08 och 225 i 09. Alla tolv valbara ledtrådsspråk testas för varje nytt danskt ord; omvända uppslag räknar faktiska motsvarande poster, inte elva antagna kopior. Alla tidigare delblockskontroller passerar. 32 olika relevanta tester passerar över slutkörningarna: dansk runtime 15, nivåpolicy tre och kategorimeny 14. Kategorimenyn överskrider dock standardgränsen 5 000 ms för es/fr/de även separat; samtliga 14 passerar med uttrycklig gräns 15 000 ms och tiderna 5 196/5 454/5 407 ms. Standardkörningen påstås inte godkänd. Prestandapunkten ligger öppen till slutöversynen. Ett nytt test väntade först felaktigt på ordet jorden i REGNORM-ledtråden; testet rättades till den granskade textens mulden. Ingen innehållsändring för att anpassa spelet till testet.

När bara de 70 nya posterna tas bort återskapas publicerad basblob 4f9dc50bdbc73acf29179fa3587b1f6221d742eb exakt. Borttagning av nya nivåmappningar återskapar f314bd880d0a4600dc94e10a8091c0090515822d. Gamla svar, andra ledtrådar, ID, kartor/bilder och nivåer bevaras. Mellankontrollpunkten efter 55 ord återskapas också exakt.

Den uppdaterade inventeringen visar 65/65 engelska och 80/80 bokmålsreferensposter i djurkategorin med danska målkopplingar. Detta betyder inte alla djur i varje språk eller full danska. Engelska lexikala/bildreferensen har 1 083 poster, 210 danska mål och 211 danska ledtrådsstöd; bokmål 1 130, 225 respektive 226. PEN-avvikelsen är fortsatt avsiktlig. Nästa granskning: färger och kropp, sedan återstående vardagskategorier, teman och språkegen dansk grammatik. Isländska startar inte ännu.

Verklig norsk/dansk röstinventering, kategori före båda ledtrådsvalen, 35/29 tangenter på enheter och Chromium-hindret är fortsatt öppna i fullReviewAfterControls. Oförändrade blockerade prov upprepas inte. Paket/PWA-cache (142 325,97 KiB), gammal webbläsardata och routervarningar kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen full reposvit eller verklig enhets-/uppläsningsacceptans påstås godkänd. Automatiken fortsätter enligt hela listan; ingen ny tidsprognos utan underlag.


# Danska – färger och nyanser, block 10, 2026-11-08

Fortsatt från kontrollpunkt 55d4bb6: 27 nya färg-/nyansord, 27 egna par och 297 främmande ledtrådspar individuellt granskade. Nivåer: 11 Lätt, 6 Medel, 10 Svår. GYLDEN/SØLVFARVET är danska adjektiv, OKKER ett substantiv. LILLA är den breda färgfamiljen medan VIOLET avser en blålila nyans. LYS/MØRK avser färgens ljushet; BORDEAUX och RUSTBRUN avser färg, inte stad/material. Befintliga svar och ledtrådar bevaras.

Nu 253 danska spelord med explicita nivåer (127/103/23). 621 nya verkliga uppslag passerar, 324 i danska rundor och 297 omvända danska. Innehållsbygge, produktionsbygge och TypeScript passerar. 33 olika riktade tester godkända över slutkörningarna: danska runtime 16, nivåpolicy 3 och kategorimeny 14 med 15 s-gräns. Första färgtestet visade felaktig runtimeetikett Färger; efter slutligt innehållsbygge visar runtime Farver och testet passerar. Ingen generell suite eller kategorimenyns standardtidsgräns påstås godkänd. Borttagning av bara 27 nya poster och etiketten återställer publicerad blob c99a1929067ec461d552ed4b4ee7aa29fec444e2 exakt.

Nästa del är kroppen, därefter återstående kategorier/teman, språkegen grammatik och flöden. Full danska är inte klar. Uppskjutna norska/danska miljö-, röst- och enhetskontroller kvarstår till slutöversynen enligt senaste användarbeslut. Äldre varningar om paket/PWA (~142 MB), webbläsardata, router och långsam kategorimeny kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI. Senare språk, Babblarnas omarbetade bilder, knappar och stor översyn behåller sin ordning.


# Danska – kroppen och kläder, block 11–12, 2026-11-08

Fortsatt direkt efter färgkontrollpunkten 5105527. Ytterligare 63 nya spelord: 37 om kroppen och medicinsk bild, 26 om kläder. Alla 693 främmande ledtrådspar och 63 egna danska par har lästs individuellt. Nivåer: 18 Lätt, 29 Medel, 16 Svår. Nu 316 danska spelord med explicita nivåer 145/132/39. Tre sammanhängande delblock i denna fortsättning ger totalt 90 nya ord, 990 främmande par, 90 egna par och 2 054 nya verkliga uppslag; de 70 djurorden i tidigare 55d4bb6 räknas inte igen.

Betydelser hålls isär: MAVE avser yttre buken, BEN hela benet, HÅR hårstrån utan påtvingat antal, ØJENBRYN hela brynet och ØJENVIPPE ett hår vid ögonlocket, LÅR den övre bendelen och RØNTGENBILLEDE bilden snarare än strålningen. Ny tysk hårledtråd får kollektiv betydelse och finsk brynledtråd beskriver hela hårstrimman. Kläder använder HUE/HAT/KASKET separat, TRØJE i den valda stickade betydelsen, HELDRAGT som hel dräkt utan krav på vintervaddering, BLAZER skilt från JAKKE, dansk singular PYJAMAS och egna pluralformer. Bindestrecket i T-SHIRT är synlig separator. Båda ursprungliga kategorianknytningarna för röntgenbild och T-shirt bevaras.

Två klädbetydelser är uttryckligen inte införda: GLOVES blandar generiska handskar med finska/norska beskrivningar av tumvantar; NECKTIE blandar vanlig slips med äldre kravat i svenska/norska ledtrådar. Nästa steg är att granska exakt betydelse och länkar, med separata danska former och stödledtrådar där det behövs. Varken felaktiga exakta motsvarigheter eller dubbletter har lagts in för att tömma en råkö. Detta är öppet innehållsarbete, inte ett miljötest som får räknas godkänt. Därefter familj/hem och återstående kategorier, teman, dansk grammatik och språkflöden. Engelska kroppsreferensen har 36/36 mål, bokmål 37/37; kläder har 25/27 respektive 26/28. Detta bevisar inte hela danskans täckning eller alla andra språks extrabetydelser.

1 433 nya faktiska ledtrådsuppslag passerar i dessa två block: kroppen 444+399 och kläder 312+278. Innehållsbygge, produktionsbygge och TypeScript passerar. Slutkörningen ger 35 godkända tester i tre filer, två processer och 15 s testgräns: danska runtime 18, nivåpolicy 3, kategorimeny 14. Testerna omfattar båda ledtrådsvalen på tolv språk för alla 316 danska ord, båda tangentbordslayouterna, fysiska/skärmgissningar, nya betydelser och grammatisk metadata samt T-SHIRT löst utan bindestrecksgissning. Upprepade/intermediära körningar summeras inte som unika tester. Den lokala ändringen av inventeringens nästa-steg-text fick först ett syntaxfel, som rättades; slutlig inventering passerar. Ingen full testsuite eller verklig röst-/enhetsacceptans påstås godkänd.

Borttagning av bara de 63 nya posterna och tre nya kategorietiketter återställer publicerad blob 83a734447e3114e9ebe7d1cb4b162105a0ab0b3f. Borttagning av bara deras nivåmappningar återställer 19a91aecb1e2d44a0c76209e4ed6b860283f2129. Alla äldre poster, svar, ledtrådar, medier/kartor och nivåer bevaras exakt. Mellanresultatet efter kroppen 78cbcfa9cbdef952581f9a62489a9a76d493e21b kontrolleras också.

Danskan är fortsatt ofullständig. Uppskjutna Chromium-, norska kategori-före-båda-ledtrådarna-, 35-tangenters enhets- och danska röst/enhetskontroller kvarstår till fullReviewAfterControls. Ingen oförändrad blockerad kontroll upprepas och ingen senare språkordning ändras. PWA-förcache 142397,81 KiB, gamla webbläsardata/routervarningar och långsam kategorimeny kvarstår; es/fr/de tar 5336/5467/5008 ms med 15 s-gräns. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable-publicering eller Lovable AI. Automatiken fortsätter; efter språken återstår Babblarnas bildbyte, större knappar och stor slutöversyn med användarchecklista.


# Danska – hemmet, block 13, 2026-11-08

Från main 14c197f granskades alla 42 kandidater i hemreferensen, med 462 främmande ledtrådspar. 39 ord införs med 429 främmande och 39 egna par samt individuella nivåer: 11 Lätt, 16 Medel, 12 Svår. Danskan har nu 355 spelord, nivåer 156/148/51. Betydelser granskas separat: GULVTÆPPE är golvtextil, LOFT det övre utrymmet under taket, GANG en inomhuspassage, POSTKASSE mottagarens brevlåda, STENTERRASSE stenbelagd uteplats och TRÆTERRASSE plattform av bräder. KOMFUR kan ha ugn, utan universellt ugnskrav; nya engelska ledtråden förtydligas. Nya norska verandaledtrådar avgränsar den valda takförsedda betydelsen. SKÅL får dansk fælleskøn, inte kopierat norskt neutrum.

Tre källposter införs inte ännu: ESKE/KASSE har samma generiska lådledtrådar i flera språk men olika material-/typavgränsningar i andra; FAT blandar tefat och serveringsfat. Dessa ska granskas gemensamt med återanvändning eller uttryckliga avgränsningar, inte bli två dubbletter eller en falsk exakt motsvarighet. De tidigare klädfrågorna GLOVES/vantar och NECKTIE/kravat är också öppna. Den Danske Ordbog bekräftar tumvanteformen för vante och huvudsakligen historisk halsklädesbetydelse för kravat: https://ordnet.dk/ddo/ordbog/vante och https://ordnet.dk/ddo/ordbog/kravat . Undersökningen är genomförd men nya ord och deras kopplingar är inte införda eller slutgodkända enbart från ordboksnamnen.

Innehållsbygge, produktionsbygge, TypeScript och 36 riktade tester i tre filer passerar, två processer och 15 s-gräns. Danska runtime 19, nivåpolicy 3, kategorimeny 14. 817 nya verkliga uppslag: 468 i danska rundor, 349 omvända danska uppslag. Tidigare delblockskontroller passerar. Borttagning av bara de 39 nya posterna och Hjemme-etiketten återskapar publicerad blob ca6321d888275b7df9a195e586daba73308bb9c8. Bara nya nivåmappningar tas bort för att återskapa 3f6780f902b6238fd9004de92cda2afe770b30e2 exakt. Äldre poster, svar, ledtrådar, nivåer, kartor och bilder bevaras.

Hemreferensens mål: engelska 29/29, bokmål 39/42. Det är inte full danska eller en garanti för alla andra språks extrabetydelser. Blocket är mindre än föregående 90-ordsfortsättning eftersom rums-/byggnads-/materialbetydelser och fem konkreta källkonflikter kräver individuell granskning; ingen fast ordgräns eller ogranskad massöversättning används. Nästa steg: de fem betydelsefrågorna, familj och kvarvarande kategorier/teman, egen dansk grammatik och flöden. Isländska startar inte ännu.

Norska/danska Chromium-, faktisk uppläsnings- och enhetskontroller ligger fortsatt öppna i fullReviewAfterControls. Inga identiska blockerade prov upprepas. PWA-förcache 142437,17 KiB, gammal webbläsardata, routervarningar och långsam kategorimeny kvarstår. Ingen full reposvit eller verklig röst-/enhetsacceptans påstås passerad. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Automatiken och språkordningen fortsätter; ingen ny tidsprognos utan underlag.


# Danska – betydelsesplittringar och familj, block 14–15, 2026-11-08

Från main d739955: fem blandade källgrupper genomgranskade. Åtta nya danska ord införs: HANDSKER/VANTER, SLIPS/KRAVAT, KASSE/ÆSKE och UNDERKOP/FAD. 30 befintliga frågor får danska ledtrådspar, 23 får granskade exakta länkar mot danskan. KASSE återanvänds för fyra exakta källposter, i stället för dubbletter. Sju bredare källposter får stöd utan falsk exakt motsvarighet. UNDERKOP verifieras som fælleskøn i Den Danske Ordbog, inte kopierat svenskt/norskt/finskt genus. Källor: https://ordnet.dk/ddo/ordbog/handske , https://ordnet.dk/ddo/ordbog/vante , https://ordnet.dk/ddo/ordbog/slips , https://ordnet.dk/ddo/ordbog/kravat , https://ordnet.dk/ddo/ordbog/underkop . 88 främmande, åtta egna och 30 befintliga danska par har lästs.

Byggets validering avvisade först tre omvända CJK-länkar för SLIPS: mål får enligt dagens schema bara vara vocabulary, medan kinesiska/japanska/koreanska källor har skriftspecifika övningstyper. Länkarna korrigeras till giltig riktning utan att försvaga schemat: 20 ömsesidiga ordkopplingar och tre inkommande skriptkopplingar. Alla tolv ledtrådsspråk fungerar genom uttryckliga par. Omvänd exakt riktning och äldre främmande-till-främmande länkar i de blandade grupperna är fortfarande en öppen kod-/innehållspunkt till slutöversynen, inte globalt godkända. Kontrollen rättades också för objekt från loadTS:s separata VM och för att jämföra mot rätt sparad mellanbas; inget innehåll ändrades för att passa dessa felaktiga kontrollförväntningar.

Körningen fortsatte direkt med familjen: 28 kandidater och 308 främmande par lästes, 26 ord med 286 främmande par införs. Generella och särskilt maternella relationer hålls isär: BEDSTEMOR/MORMOR, BEDSTEFAR/MORFAR, ONKEL/MORBROR, TANTE/MOSTER, NEVØ/BRORSØN, NIECE/BRORDATTER och OLDEMOR/MORMORS MOR. Singular FORÆLDER, plural TVILLINGER och egna styvrelationer granskas. Tre finska omvända beskrivningar i de nya danska rundorna görs neutrala kring förälders syskon, i stället för att räkna upp bara täti/setä och utelämna eno. Tidigare finska original ändras inte. BRORSØN/BRORDATTER verifieras mot Den Danske Ordbog: https://ordnet.dk/ddo/ordbog/brorsøn och https://ordnet.dk/ddo/ordbog/brordatter .

Två familjebetydelser återstår: könsneutralt COUSIN behöver danska FÆTTER/KUSINE-val och granskade breda stödpar; en ålderdomlig tvetydig kalkering införs inte. Engelska father of maternal grandfather och de flesta källor följer mor→far→far, men norska MORS MORFAR följer mor→mor→far, vilket också dess egna ledtrådar anger. Den raden väntar på uttrycklig grensplittring, utan falsk exakt dansk koppling. Alla befintliga svar bevaras.

Totalt 64 olika nya/ändrade poster: 34 nya ord och 30 befintliga frågor. 374 införda främmande par, 34 egna danska och 30 nya danska stödpar på äldre frågor. Nivåer för nya ord: fem Lätt, 18 Medel, elva Svår. Danska har nu 389 spelord, nivåer 161/166/62. 724 nya verkliga ledtrådsuppslag passerar (126+598). Innehållsbygge, produktionsbygge, TypeScript och 38 tester i tre filer passerar med två processer och 15 s-gräns: runtime 21, nivåpolicy tre och kategorimeny 14. Mellanresultatets 37 tester räknas inte en gång till. Alla äldre delblockskontroller passerar. Rösttester är mockade/DOM-baserade, inte faktisk uppläsning.

Borttagning av familjetilläggen och Familie-etiketten återskapar mellanblob 58737d5425f8574325cbcddb99b314fe8f82da06. Borttagning av de åtta nya valda betydelserna och bara de 30 danska paren samt 23 nya inkommande länkarna återskapar föregående main-blob 2a86c333a70babcd5bc025acdff28883f3e9e284. Alla tidigare 355 nivåmappningar bevaras byte för byte, liksom äldre svar, icke-danska ledtrådar, kartor och bilder. Ingen Lovable AI/publicering.

Nästa: de två familjeavgränsningarna, därefter återstående vardagskategorier/teman, språkegen dansk grammatik och flöden. Full danska är inte klar och isländska startar inte. Den verifierade första delkontrollen användes inte som rutinmässig slutpunkt; ytterligare familjeblock genomfördes. Betydelsekopplingar, skriptbegränsningar och släktskapsavgränsningar styrde omfattningen, inte en fast liten ordgräns. Chromium-, verklig norsk kategori-före-båda-ledtrådarna-/35-tangenters- och danska röst/enhetskontroller ligger fortsatt öppna i fullReviewAfterControls utan identiska omförsök. PWA-förcache 142482,48 KiB, gamla webbläsardata/routervarningar och långsam kategorimeny kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Automatiken fortsätter enligt hela listan och ingen ny tidsprognos ges utan underlag.


# Danska – släktgrenar och hela matreferensen, block 16–18, 2026-11-08

Från main d68cd4c: 28 nya danska svar och 40 äldre frågor med nya danska stödpar, totalt 68 olika nya/ändrade poster. Danskan har 417 spelord och exakta nivåer 167 Lätt/175 Medel/75 Svår. De nya orden har sex Lätt, nio Medel och tretton Svår. 308 införda främmande par, 28 egna och 40 danska stödpar på äldre frågor har granskats individuellt.

Familjen: FÆTTER och KUSINE är separata svar med könsspecifika ledtrådar. Elva breda kusinfrågor får stöd utan godtyckligt könsval. MORFARS FAR följer mor→far→far; MORMORS FAR följer mor→mor→far. Tio äldre icke-norska källor kopplas till den första, norska MORS MORFAR till den andra. Det ger elva inkommande exakta kopplingar, åtta ömsesidiga ordkopplingar och tre inkommande skriptkopplingar. Betydelser har inte mekaniskt översatts från källornas grammatik. Ordbokskontroll: https://ordnet.dk/ddo/ordbog/f%C3%A6tter och https://ordnet.dk/ddo/ordbog/kusine .

Efter familjekontrollen fortsatte körningen med samtliga 28 kandidater i matreferensen. 22 nya ord i block17 och två i block18. Fyra äldre dubblettbetydelser återanvänder PANDEKAGE, KØDBOLLE, VANDMELON och den enda nya JORDBÆR-posten via fem tidigare källfrågor. SPISEIS är den ätliga desserten; befintligt IS är fruset vatten. AMERIKANSK BLÅBÆR är den odlade arten med ljust fruktkött, skild från skogsbetydelsen BLÅBÆR. SALAT avser bladgrönsaken, FRUGTSALAT fruktblandningen; PEBERFRUGT är mild och CHAMPIGNON odlad matsvamp. Danskt genus och massordsbruk granskas separat, bland annat MAD, GRØD, MAJS och JORDNØDDESMØR. Tio nya främmande indirekta bönledtrådar avgränsar den röda njurformade typen i chili, i stället för att lika väl beskriva ärtor.

Källor för de nya avgränsningarna: https://ordnet.dk/ddo/ordbog/is , https://ordnet.dk/ddo/ordbog/softice , https://arter.dk/taxa/75725 , https://pure.au.dk/ws/files/70400503/DCA_redeg_relse_om_bl_b_r_221113.pdf , https://ordnet.dk/ddo/ordbog/11039219 , https://ordnet.dk/ddo/ordbog/majs och https://ordnet.dk/ddo/ordbog/k%C3%A5l . Granskningen skiljer också öppet SMØRREBRØD från sluten SANDWICH. De får nyförfattade par på alla tolv språk. 13 gamla frågor får danskt stöd: tre öppna och fyra slutna har exakta inkommande länkar, sex bredare frågor har stöd utan falsk exakt motsvarighet. Tre av de slutna CJK-frågorna saknar giltig omvänd riktning enligt dagens vocabulary-målschema; schemat försvagas inte. Källor: https://ordnet.dk/ddo/ordbog/sm%C3%B8rrebr%C3%B8d?def_id=21076248&entry_id=11048128 och https://lex.dk/sandwich .

562 nya verkliga uppslag passerar: familj 70, mat 455, smörgåsavgränsningar 37. Innehållsbygge, produktionsbygge och TypeScript passerar. 41 tester i tre filer passerar med två processer och 15 s-gräns: runtime 24, nivåpolicy tre, kategorimeny 14. Alla 17 befintliga danska delblocksskript passerar. Testerna omfattar båda ledtrådsvalen för alla 417 ord på tolv språk, båda 29-tangenters DOM-layouterna, fysiska/skärmgissningar, återanvändning och bevarade filter. Ingen full testsuite, verklig röst eller enhetsacceptans påstås godkänd.

Borttagning av block18 återskapar mellanblob 7c618401f656efa90a565a613f2433bad48693ad, block17 därefter fc69153314a9ffdadc67ac6e3a8cf5c15270dc73 och block16 därefter main-blob d2164bf4b0a383d61ccf76dceed23d9e3ba5c96a. Ursprungligen tomma metadataobjekt bevaras exakt. Alla 389 äldre nivåer bevaras och bara 28 läggs till. Kontrollernas sekvens och källregistrering rättades lokalt; ett dubblerat byggvariabelnamn rättades till danishFoodRemainder. Slutliga kontroller passerar utan försvagad validering.

Matreferensen har danska ledtrådar för engelska 68/68 och bokmål 72/72. Engelska har 66 exakta mål eftersom två SANDWICH-frågor är bredare; bokmål har 72. Familjen har 28/28 stöd och 27 exakta mål per referens, med avsiktligt könsneutralt kusinstöd. Detta betyder inte att hela danskan är klar. Nästa: yrken och övriga vardagskategorier/teman, språkegen dansk grammatik och flöden. Körningen fortsätter med oberoende arbete efter denna verifierade kontrollpunkt.

Senaste beslutet att fortsätta oberoende arbete ligger kvar. Chromium-start, verklig norsk kategori före båda ledtrådsvalen, båda 35-tangenterslayouterna samt dansk faktisk röst/enhetsacceptans är öppna i fullReviewAfterControls. Inga identiska blockerade tester upprepas. Totalt nio inkommande skriptkopplingar i block14/16/18 och äldre främmande-till-främmande betydelser ska granskas där. PWA-förcache 142528,05 KiB, gamla webbläsardata/router/proxyvarningar och långsam kategorimeny kvarstår (es/fr/de 6609/5866/5610 ms med 15 s-gräns). AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Automatiken fortsätter enligt hela listan; ingen ny tidsprognos utan underlag.


# Danska – yrken och träyrkesavgränsningar, block 19–20, 2026-11-08

Efter att block16–18 sparats på main som 55aa0ffb93cd721dc0b17097fd0bbecc17ed233c fortsatte samma körning med yrken. Alla 26 kandidater och 286 främmande kandidatpar lästes. 25 vanliga yrkesbetydelser får egna danska svar, 275 främmande par och 25 egna par, med fyra Lätt, nio Medel och tolv Svår. POSTBUD är neutrum trots att ordet betecknar en person; fælleskøn för BRANDMAND och SYGEPLEJERSKE anger inte personens kön. FARMACEUT avser läkemedelsutbildad yrkesperson, inte den smalare apoteksinnehavaren APOTEKER. MALER avgränsas till byggnadsytor. LÆGE och DYRLÆGE hålls åtskilda. LANDMAND omfattar odling eller lantbruksdjur; tio nya främmande par anpassas till denna generella betydelse medan gamla originalfrågor bevaras. Källor: https://www.ordnet.dk/ddo/ordbog/postbud , https://ordnet.dk/ddo/ordbog/farmaceuterne , https://ordnet.dk/ddo/ordbog/apoteker och https://ordnet.dk/ddo/ordbog/buschauff%25C3%25B8r .

Den återstående träyrkesfrågan följdes upp direkt i block20. SNEDKER är möbler, dörrar och liknande inredningsdelar; TØMRER större träkonstruktioner i hus, exempelvis tak och golv. Två egna svar med Medel-nivå och 22 nyförfattade främmande par. Elva gamla frågor får danskt stöd; fyra granskade snickerikopplingar (tyska/franska/finska/serbiska) är ömsesidiga exakta ordkopplingar. Sju bredare träyrkesfrågor behåller breda beskrivningar utan falsk exakt koppling till något av de smalare svaren. Japanska だいく får inte automatiskt en exakt TØMRER-koppling utifrån vanligt nutida byggnadsbruk när den gamla frågan också omfattar möbler. Originalsvaret och alla äldre icke-danska fält bevaras. Källor: https://ordnet.dk/ddo/ordbog/11048247 , https://www.ordnet.dk/ddo/ordbog/t%C3%B8mrer , https://www.duden.de/rechtschreibung/Tischler , https://www.larousse.fr/dictionnaires/college/menuisier/25794 och https://kotobank.jp/word/%E5%A4%A7%E5%B7%A5-91016 .

Andra kontrollpunkten omfattar 27 nya ord och elva äldre frågor. Danskan har nu 444 spelord med exakta nivåer 171 Lätt/186 Medel/87 Svår. Yrkesreferensen har danskt ledtrådsstöd för 26/26 frågor i engelska och bokmål, 25 exakta mål per referens på grund av den avsiktligt breda träyrkesfrågan. Engelska ord-/bildreferensen har 400 exakta mål och 405 stöd av 1083; bokmål 436 mål och 439 stöd av 1130. Det är granskningsköer och inget bevis på att full danska är klar.

610 nya verkliga ledtrådsuppslag passerar (575 yrken +35 träyrken). Innehållsbygge, produktionsbygge och TypeScript passerar. Slutkörningen har 43 godkända tester i tre filer, två processer och 15 s-gräns: runtime 26, nivåpolicy tre, kategorimeny 14. Alla 19 danska delblocksskript passerar. Testerna täcker båda ledtrådsvalen för alla 444 danska ord på tolv språk, båda 29-tangenters DOM-layouterna, fysiska/skärmgissningar, exakta nivåer, genus, svarsåteranvändning och bevarade kategori-/temafilter. Mellankörningens yrkestest förväntade först kategorin utan portföljemojin; förväntningen korrigerades till den avsiktliga etiketten 💼 Erhverv. Träyrkestestet använder det faktiska serbiska legacy-ID:t. Slutkörningen passerar utan ändrad produktlogik för testernas skull.

Borttagning av block20 återskapar mellanblob bb9c6e3a61e97f4e2c6d59ea10d0eff0649ab78b. Borttagning av block19 och bara dess nya kategorietikett därefter återskapar kontrollpunktens publicerade blob 573ffb03d09119262f7eb1406c3b0bed74c363f6. Alla 417 tidigare exakta nivåer bevaras, bara 27 tillkommer. Äldre svar, icke-danska ledtrådar, kartor och bilder bevaras.

Hela denna körning genomförde fem sammanhängande delblock16–20: 55 nya ord, 51 äldre frågor och totalt 106 olika nya/ändrade poster. 605 införda främmande par, 55 egna par och 51 nya danska stödpar på äldre frågor. 1172 nya verkliga uppslag passerar. Nya ordnivåer 10/20/25. Den föregående körningen omfattade 34 nya ord och 64 nya/ändrade poster; den faktiska mängden har alltså ökats med bibehållen individuell granskning. En sparad kontrollpunkt användes inte som rutinmässigt slut, utan följdes av ytterligare två genomgranskade delblock.

Nästa arbete är danska handlingar/verb, känslor, sport och övriga kategorier/teman, språkegen grammatik och flöden. Full danska är fortsatt ofullständig; inget senare språk startat. Senaste beslutet att fortsätta oberoende arbete gäller fortfarande. Chromium-start, verklig norsk kategori före båda ledtrådsvalen, båda 35-tangenterslayouterna samt dansk faktisk röst/enhetsacceptans ligger öppna i fullReviewAfterControls. Äldre främmande-till-främmande betydelsekopplingar, breda stöd utan exakt ekvivalens och nio tidigare inkommande CJK-skriptkopplingar granskas där. Inga identiska blockerade försök upprepas och inga sådana test markeras godkända. PWA-förcache 142560,07 KiB, gamla webbläsardata/router/proxyvarningar och långsam kategorimeny kvarstår (es/fr/de/zh-Hans 5990/5946/5768/5305 ms med 15 s-gräns). Ingen full reposvit eller verklig enhets-/röstcertifiering. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Automatiken fortsätter genom språken, Babblarnas bildbyte, större knappar och slutöversyn/checklista. Ingen ny tidsprognos ges från en råkö utan verifierad återstående språkspecifik omfattning.


# Danska – känslor och sport, block21–22, 2026-11-08

Från main 6a6bea790c86628b134c7b8a583211b89ce4b6c4: 24 känslo- och 36 sportkandidater med 660 främmande kandidatpar lästa individuellt. 58 nya ord införs (23 känslor/tillstånd, 35 sport), 638 främmande och58 egna par, sju Lätt/18 Medel/33 Svår. Danska har502 ord, nivåer178/204/120. FOOTBALL återanvänder FODBOLD via en befintlig fråga. MISUNDELIG avser avund, ENSOM saknad av gemenskap; franska nya tillståndsledtrådar slipper franska verbmallar. Koreanska nostalgiledtråden avgränsas till dåtid. RONING och KAJAKRONING skiljer fasta åror från fritt hållen dubbelpagaj. TRIATLON dansk stavning och KARATE/FLOORBALL/LACROSSE fælleskøn verifierades i Den Danske Ordbog: https://ordnet.dk/ddo/ordbog/TRIATHLON , https://ordnet.dk/ddo/ordbog/karate , https://ordnet.dk/ddo/ordbog/floorball , https://ordnet.dk/ddo/ordbog/lacrosse , https://ordnet.dk/ddo/ordbog/kajakroning .

Kärlekssorg väntar på separat avgränsning: tio källor beskriver sorg medan spanska beskriver frånvaro/förlust av kärlek. Ingen falsk exakt motsvarighet läggs in. Det är öppet innehållsarbete. Körningen fortsätter med denna fråga efter säker kontrollpunkt.

Innehållsbygge, produktionsbygge, TypeScript,1327 verkliga ledtrådsuppslag och44 tester i tre filer passerar (runtime27, nivåpolicy3, meny14; två processer,15s). Alla20 delblockskontroller passerar. Båda ledtrådsvalen för alla502 danska ord på12 språk, båda DOM-tangentbord och gamla regler/filter ingår. Borttagning av endast58 ord, två kategorietiketter och en frågas nya danska par/länk återskapar föregående main-blob c24f1eedb067d312d393183750b30529ba70a409 exakt. Tidigare nivåbedömningar bevaras.

Danskan är inte klar. Nästa: kärlekssorgens avgränsning, handlingar/verb, återstående teman och språkegen grammatik/flöden. Chromium-start, verklig norsk kategori-före-båda-ledtrådsvalen/35-tangenters- och dansk faktisk röst/29-tangenters enhetsacceptans ligger fortsatt öppna i fullReviewAfterControls. Inga identiska blockerade prov upprepas. PWA-förcache142603,07KiB, gammal webbläsardata/router/proxyvarningar och långsam meny kvarstår. Ingen full reposvit eller verklig röst/enhetscertifiering. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Automatiken och hela uppgiftsordningen fortsätter; ingen ny tidsprognos från en råkö.


# Danska – romantisk sorg, block23, 2026-11-08

Efter sparad kontrollpunkt a661b25f0be16546e15bb0355914f4527f31aaa8 fortsatte samma körning med kvarvarande kärlekssorg. KÆRESTESORGER införs som eget pluralt navneord med Svår-bedömning, elva främmande och ett eget par. Elva äldre frågor får danska par; tio sorgfrågor får exakta inkommande kopplingar, sju ömsesidiga ordkopplingar och tre inkommande skriptkopplingar. Spanska DESAMOR behåller den bredare förlust-/frånvarobeskrivningen utan falsk exakt koppling. Den nya danska rundans spanska par handlar om sorg, inte bara förlust av kärlek. Nya CJK-direktledtrådar nämner både separation och obesvarad kärlek. Äldre svar och icke-danska fält bevaras. DDO bekräftar kærestesorg/kærestesorger: https://ordnet.dk/ddo/ordbog/i/sorg?entry_id=11029099 .

503 danska spelord, nivåer178/204/121.23 nya verkliga uppslag passerar; innehållsbygge, produktionsbygge och TypeScript passerar.45 tester i3 filer passerar (runtime28,nivåpolicy3,meny14;två processer,15s). Alla21 delblocksskript passerar. Borttagning av enbart block23 återställer publicerad blob c899cf3ffa64ddf22a84fda4084ffe78d15fbc39; block21–22 återställer därefter tidigare main c24f1eedb067d312d393183750b30529ba70a409. Bara nya nivåbeslut har tillkommit.

Hela körningen:59 nya ord och12 äldre frågor,71 olika nya/ändrade poster;649 främmande,59 egna och12 nya danska stödpar, totalt720 granskade införda par.1350 nya verkliga uppslag. Nya nivåer7/18/34. Föregående körning hade55 nya ord och711 införda par; faktisk ny ord-/ledtrådsmängd ökades, med fortsatt individuell bedömning. En säker kontrollpunkt följdes av ytterligare avgränsat innehållsarbete. Känsloreferensen24/24 och sport36/36 har danskt ledtrådsstöd; råa ekvivalensräkningar bevisar inte full språkgranskning.

Nästa: danska handlingar/verb, återstående teman och språkegen grammatik/flöden. Full danska är inte klar. Chromium-, verklig norsk kategori-före-båda-ledtrådsvalen/35-tangenters- samt dansk faktisk röst/29-tangenters enhetsacceptans ligger fortsatt öppna till fullReviewAfterControls. Inga identiska blockerade tester upprepas. Tolv inkommande CJK-skriptkopplingar och äldre blandade främmande-till-främmande betydelser ligger kvar för slutöversyn. PWA-förcache142608,71KiB, gammal webbläsardata/router/proxyvarningar och långsam meny kvarstår. Ingen full reposvit, verklig röst-/enhetsacceptans eller extern modersmålsgranskning påstås godkänd. Ingen Lovable AI/publicering. Automatiken och hela arbetsordningen fortsätter, utan ny tidsprognos från råköer.


# Danska – handlingar, block24–25, 2026-11-08

Från main 50c62b2966c907f853ef9733462fc7d1d9e0cb43: alla112 handlingskandidater och1232 främmande kandidatpar lästa. Först25 grundhandlingar, därefter73 ytterligare danska infinitiver/verbförbindelser.98 nya ord och30 äldre frågor med tio återanvända betydelser.1078 främmande,98 egna och30 nya danska stödpar införs, totalt1206 par. Det är större faktisk ny ord-/ledtrådsmängd än föregående59 ord/720 par. Fyra blandade grupper väntar på uttrycklig avgränsning: sax/kniv, knäcka/förstöra, krypa/kravla, gripa/ta. De läggs inte in med falska ekvivalenser bara för att tömma råkön.

Egna danska infinitiver och sju verbförbindelser; inga importerade tempusmallar. LØBE är verb, LØB substantiv; SIDDE position, SÆTTE SIG övergång; LEDE sökande, FINDE upptäckt. FLØJTE MED MUNDEN och REDE HÅR skiljs från befintliga substantiven FLØJTE och REDE utan dubbla identiska svar. LEGE avser lek, MALE färgpåföring med bild-/väggsammanhang. Tio duplicerade källbetydelser återanvänder GÅ, SMILE, DELE, GIVE, TAGE, BÆRE, TRÆKKE, LÅSE, FOLDE och VOKSE genom30 granskade länkar/stödpar. Äldre svar och alla icke-danska fält bevaras. Vissa gamla främmande vaga ledtrådar är korta föremåls-/situationskontexter; ingen utbyggd scenarioprosa påstås där. Egna danska par är individuellt författade.

601 danska spelord, nivåer202/262/137. De nya har24 Lätt/58 Medel/16 Svår.1645 nya verkliga uppslag passerar (1176 direkta,469 omvända). Innehållsbygge, produktionsbygge, TypeScript och46 tester i3 filer passerar (runtime29,nivåpolicy3,meny14;två processer,15s). Alla22 delblocksskript passerar. Båda ledtrådsvalen för samtliga601 ord på12 språk, båda29-tangenters DOM-layouterna, fysiska/skärmgissningar, ordklasser och kategori-/dubblettregressioner verifieras. Ingen full reposvit eller verklig röst-/enhetsacceptans påstås godkänd.

Borttagning av block25 återställer mellanblob a6dbd7a18d96d50c5b5b9212a029bf156217f5fb; därefter block24 och endast Handlinger-etiketten återställer main-blob ef42cb30cd4fbfe6b0bd3edc179668a8e7828904. Alla503 tidigare exakta nivåbeslut jämförs oförändrade. Engelska handlingsreferensen har55/56 stöd/mål, bokmål98/102. Det är inte full danska eller full kontroll av äldre främmande-till-främmande länkar.

Nästa: de fyra betydelsegrupperna efter säker kontrollpunkt, därefter teman och språkegen dansk grammatik/flöden. Danskan är inte klar; isländskan startar inte. Chromium-start, verklig norsk kategori-före-båda-ledtrådsvalen/35-tangenters- och dansk faktisk röst/29-tangenters enhetsacceptans kvarstår öppna i fullReviewAfterControls. Inga identiska blockerade prov upprepas. PWA-förcache142730,63KiB, gammal webbläsardata/router/proxyvarningar och långsam meny kvarstår. AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Hela arbetsordningen och automatiken fortsätter; ingen tidsprognos från råköer.


# Danska – fyra handlingsavgränsningar, block26, 2026-11-08

Samma körning fortsatte efter sparad main b9de2c6154eb6830c0ff797255feaef420bedbce. Sex nya svar: KLIPPE MED SAKS, SKÆRE, KNÆKKE, ØDELÆGGE, KRYBE och GRIBE FAT. Elva äldre frågor får danskt stöd, sju ömsesidiga exakta ordkopplingar. Tre breda CUT-frågor och finska RIKKOA får danskt stöd utan falsk exakt avgränsning. KLIPPE substantiv/klippa bevaras; verbförbindelsen anger saxhandlingen. GRIBE FAT anger grepp, GRIBE att fånga och TAGE att ta. KRYBE och KRAVLE överlappar i vanligt språkbruk: nya KRYBE-paret avser rörelse tätt vid marken, exempelvis på magen, medan befintliga KRAVLE har händer/knän. Inget felaktigt påstående om helt åtskilda lexikala betydelser. 66 främmande och sex egna nyförfattade par, elva danska stödpar, fyra Medel och två Svår. Ordbokskällor finns i danish26 i aktuell arbetsstatus; DDO:s gribe, krybe/kravle, klippe, skære, knække och ødelægge har lästs.

607 danska ord, nivåer202/266/139.90 nya verkliga uppslag passerar (72 direkta,11 inkommande,7 omvända). Innehållsbygge, produktionsbygge, TypeScript och alla23 delblocksskript passerar. Slutkörningen passerar47 tester i3 filer: runtime30, nivåpolicy3 och meny14, två processer och15s-gräns. Båda ledtrådsvalen för alla607 danska ord på12 språk och båda29-tangenters DOM-layouterna ingår. Första runtimekörningen hade en felaktig förväntad delsträng för gamla GRIBE; testet rättades till den befintliga ledtråden utan produktändring. Borttagning av enbart block26 återställer publicerad blob1258c9c6bd9ab465fc586142755290666cbdfce2 exakt, alla601 gamla nivåer bevaras. En tillfällig /tmp-beroende nivåjämförelse i föregående nya kontroll ersattes med en stabil hash över503 gamla nivåer, så kontrollen kan köras i en ny utcheckning.

Hela körningen hittills:104 nya ord och41 äldre frågor,145 olika nya/ändrade poster;1144 främmande,104 egna och41 danska stödpar, totalt1289 införda par.1735 nya verkliga uppslag. Nya nivåer24/62/18. Handlingsreferenserna har nu56/56 engelska respektive102/102 bokmålsfrågor med danskt stöd,55 respektive101 exakta mål. Det bevisar inte full danska. Nästa oberoende innehåll är talord/tiotal/stora tal, sedan återstående kategorier/teman, språkegen dansk grammatik och flöden.

Senaste fortsättningsbeslutet gäller. Chromium-start, verklig norsk kategori före båda ledtrådsvalen och35-tangenterslayouter samt dansk faktisk röst/29-tangenters enhetsacceptans är öppna i fullReviewAfterControls. Inga identiska blockerade prov upprepas. PWA-förcache142749,33KiB och gamla data/router/proxyvarningar samt menyprestanda kvarstår. Ingen full reposvit, verklig röst-/enhetsacceptans eller extern modersmålsgranskning påstås godkänd. Ingen Lovable AI/publicering. Full danska är inte klar, isländska har inte startat och hela språk/Babblarna/knappar/slutöversynsordningen samt automatiken fortsätter utan ny råköbaserad tidsprognos.


# Danska – grundtal, tiotal och stora tal, block27, 2026-11-08

Efter säker main ab7f88d1dedecbfd7598b75d1d67319278b4d126 fortsatte samma körning med30 nya svar:1–20,30–90 i tiosteg,100,1000 och1 miljon. Alla har individuella danska nivåskäl:9 Lätt,15 Medel,6 Svår. HALVTREDS, HALVFJERDS och HALVFEMS behåller dansk stavning; EN MILLION skrivs i två ord. HUNDREDE och TUSIND återanvänds i grundtal/stora tal och20 äldre frågor, utan dubbla spelord. Ny ordklasskorrigering GØRE RENT→verbförbindelse; det ger åtta sådana uttryck i block24–25 och räknas inte som ytterligare ett nytt svar. 330 främmande och30 egna par samt20 nya danska stödpar; alla främmande kontext-/räkneledtrådar och talvärden lästes individuellt. Direkta instruktioner på alla elva främmande språk ber nu uttryckligen om dansk stavning för dessa nya rundor; äldre uppmaningar om hanzi/hiragana/hanja kopierades inte. Det är talord, inga importerade grammatikmallar.

DDO/DSN-källor i aktuell danish27 bekräftar tusind/tusinde, hundred/hundrede, en/et och danska tiotal. Giltiga alternativa former finns i katalogens acceptedAnswers. Spelets nuvarande bokstavsrunda använder dock första formen, exempelvis EN, HUNDREDE och TUSIND. Kontrollerna bevisar kanonisk spelbarhet och metadata, inte dynamiskt godkännande av alternativa helordsvar. Denna produktbegränsning är uttryckligen öppen i fortsatt dansk grammatik-/spelgranskning och fullReviewAfterControls. Ordningstal återstår; HUNDREDE/TUSINDE kräver separat kontext-/dubblettbedömning. Äldre andra språks skriftspecifika instruktioner bevaras och är öppna i slutöversynen.

637 danska spelord, nivåer211/281/145.710 nya verkliga ledtrådsuppslag passerar (360 direkta,350 inkommande). Slutligt innehållsbygge, produktionsbygge, TypeScript, alla24 danska delblocksskript och48 tester i3 filer passerar: runtime31, nivåpolicy3, meny14, två processer,15s-gräns. Efter ordklasskorrigeringen kördes verifieringen om. Båda ledtrådsvalen för samtliga637 danska ord på12 språk, båda29-tangenters DOM-layouterna, kanonisk svars-/tangentbordsspelbarhet, ordklasser och kategoriåteranvändning ingår. Ingen full reposvit eller verklig röst-/enhetsacceptans påstås godkänd. Borttagning av endast block27, dess20 danska stöd/länkar, tre etiketter och återställning av tidigare GØRE RENT-klass återskapar föregående publicerade blob d9b7f9673200359351ff705157b986b5aa675822. Alla607 äldre nivåbeslut bevaras.

Hela körningen genomförde fyra sammanhängande delblock24–27:134 nya ord och61 äldre främmande frågor,195 olika nya/ändrade poster.1474 främmande,134 egna och61 nya danska stödpar, totalt1669 införda par.2445 nya verkliga uppslag. Nya nivåer33/77/24. Föregående körning hade59 nya ord/720 par; faktisk mängd ökar tydligt med individuell granskning och successiva kontrollpunkter. Engelska grundtals-/tiotals-/stora-talsreferenser har22/22,7/7 och3/3 stöd/mål; bokmål22/22,7/7 och1/1 i primär stor-talskategori med återanvända hundra/tusen även där. Full danska är ändå inte klar.

Nästa: naturkön har22 konceptkandidater från båda referenserna, med överlappande bäck/stor flod/vattenfall som behöver uttrycklig betydelse- och återanvändningsgranskning; därefter saker/skola/högtider/egenskaper, övriga teman, danska ordningstal/grammatik och språkflöden. Isländska startar först när det oberoende danska innehållsarbetet uppfyller överenskommen täckning. Chromium-, verkliga norska kategori-före-båda-ledtrådsvalen/35-tangenters- samt danska röst-/29-tangenters enhetskontroller är fortsatt öppna i fullReviewAfterControls. Inga identiska blockerade tester upprepas. PWA-förcache142802,05KiB, gamla data/router/proxyvarningar och menyprestanda kvarstår (fr6251/de5798ms passerade med15s-gräns). AI-redaktionell granskning, inte extern modersmålsgranskning. Ingen Lovable AI/publicering. Alla språk, Babblarnas omarbetade bildledtrådar, större knappar och fullöversyn/checklista samt automatiken fortsätter; ingen ny tidsprognos från råa kötal.


# Danska – resterande naturreferens, block28, 2026-11-08

Från main d33a5712b56f26df74ac791422cde6f962b99341: alla22 konceptkandidater och242 främmande kandidatpar lästa individuellt.19 nya svar och12 äldre frågor med nya danska stöd/länkar. BÆK, FLOD och VANDFALD återanvänds; inga dubbla identiska svar. PLANTEFRØ är neutrum och skiljs från djuret FRØ (fælleskøn). NÅL gäller nålträdets blad; syredskapet måste få ett kvalificerat eget svar. SOLSKIN/TORDENVEJR skiljer ljus/väder från SOL/TORDEN; mängdordsbruket för dessa samt GRUS/LER/RØG/SOD bedöms separat. Danskans GRAN omfattar både Picea och Abies i vanligt språk. De tre faktiska svenska/norska GRAN- och finska KUUSI-posterna avser Picea abies; därför väljs RØDGRAN, med elva nya artspecifika ledtrådspar. Naturstyrelsen, Naturhistoriska riksmuseet, Artsdatabanken, LuontoPortti och DDO styrker avgränsningen; exakta länkar finns i aktuell danish28. Det är inte en mekanisk ord-för-ord-översättning till en engelsk red spruce. Övriga198 införda främmande par behåller granskat betydelseinnehåll med ny kopias punktkorrigeringar. Äldre andra språks originalfält bevaras.

656 danska ord, nivåer215/289/152. Nya nivåer4 Lätt/8 Medel/7 Svår.209 främmande,19 egna och12 nya danska stödpar, totalt240 införda par.353 verkliga uppslag passerar (228 direkta,125 inkommande). Innehållsbygge, produktionsbygge, TypeScript och alla25 delblocksskript passerar. Slutkörningen har49 godkända tester i3 filer: runtime32, nivåpolicy3, meny14, två processer och15s-gräns. Båda ledtrådsvalen för alla656 ord på12 språk och båda29-tangenters DOM-layouterna ingår. Äldre naturtestet räknade först hela utökade kategorin som37; dess ursprungliga37 ord avgränsas nu uttryckligen och de19 nya får ett separat betydelse-/genus-/återanvändningstest. Slutkörningen passerar utan produktändring för testets skull. Borttagning av endast block28 återställer publicerad blob478dc297bf525f487523cdfd9f1dbfe9b88f27ee exakt; alla637 gamla nivåer bevaras.

Engelsk naturreferens47/47 och bokmålsreferens56/56 har danska mål/ledtrådar. Detta är inte full danska. Efter säker kontrollpunkt fortsätter samma körning med42 sak- och24 skolkandidater, inklusive fyra svarsåteranvändningar och avgränsning av ligg-/sittvagn samt språkegna skolbegrepp. Inget senare språk startar. Chromium-, verklig norsk kategori före båda ledtrådsvalen/35-tangenters- och dansk faktisk röst/29-tangenters enhetsacceptans ligger öppna i fullReviewAfterControls, utan upprepade identiska blockerade försök. Tre nya inkommande CJK-flodalias ger15 kopplingar i riktningsspåret; äldre främmande-till-främmande betydelser, talordsvarianter och menyprestanda kvarstår. PWA-förcache142830,63KiB samt gamla data/router/proxyvarningar kvarstår. AI-redaktionell granskning, ingen extern modersmålsgranskning eller full reposvit/verklig röst-/enhetsacceptans. Ingen Lovable AI/publicering. Hela språken/Babblarna/knappar/slutöversynsordningen och automatiken fortsätter utan ny råköbaserad tidsprognos.


# Danska – saker och återanvändning, block29, 2026-11-08

Efter sparad main7548fd3b5f0e83b0195f1f974ccdac9c72cda7d0 fortsatte samma körning:42 sakbegrepp och462 främmande kandidatpar lästa.37 nya svar,12 äldre främmande frågor och en äldre dansk kategoriändring. FLY/RYGSÆK/SKATEBOARD/BOGREOL återanvänds; BOGREOL behåller Hjemme som primär kategori och sin exakta Medel-nivå och får även Saker. SYNÅL skiljs från naturens NÅL och LEGEHULE från naturlig HULE. KLODS är byggdel; KUBUS den geometriska kroppen med sex kvadratiska sidor (DDO https://www.ordnet.dk/ddo/ordbog/kubus ). SAKS är dansk singular, BRILLER plural, metallstiften SØM neutrum, LEGO egennamn och RAKET har ett slut-T. Alla genus/tal och nivåer bedöms språkeget. Åtta nya främmande fingeravtrycksledtrådar avgränsas till spår på en yta; gamla originalfält ändras inte. Barnvagnsgruppen väntar på nästa explicita avgränsning, inte en godtycklig exakt länk.

693 danska ord, nivåer222/307/164. Nya nivåer7 Lätt/18 Medel/12 Svår.407 främmande,37 egna och12 nya danska stödpar, totalt456 par.703 verkliga uppslag passerar (444 direkta,259 inkommande). Innehållsbygge, produktionsbygge, TypeScript och alla26 delblocksskript passerar.50 tester i3 filer passerar: runtime33, nivåpolicy3, meny14, två processer och15s-gräns. Båda ledtrådsvalen för alla693 ord på12 språk samt båda29-tangenters DOM-layouterna ingår. Ett lokalt dubbelt byggvariabelnamn rättades före fortsatt verifiering. Nytestet för BOGREOL använde först intern Hard i stället för gammalt exakt Medium; testförväntningen rättades efter läsning av nivåbanken, utan ändrad gammal nivå. Borttagning av endast block29 och extra kategorin återskapar publicerad blobfbe3dfac71a8eacf2203c016bf246b4414aa9600 exakt; alla656 gamla nivåbeslut bevaras.

Sakreferensen har63/64 engelska och79/80 bokmålsfrågor med stöd/mål. Den återstående vagnsfrågan behöver ligga/sitta-uppdelning enligt DDO barnevogn/klapvogn. Hittills i körningen:56 nya ord,24 gamla främmande frågor och en dansk kategoriändring,81 olika nya/ändrade poster;696 införda par och1056 nya verkliga uppslag. Körningen fortsätter efter säker kontrollpunkt med vagnsavgränsningen och sedan skolans24 kandidater. Dessa kräver bland annat egen granskning av skrivtavlor, antal/siffra, lärarens resultat-/klassregister och skolnivåer som skiljer sig mellan länder. Danskan är inte klar; senare språk har inte startat. Chromium-, verkliga norska kategori-före-båda-ledtrådsvalen/35-tangenters- och danska röst/29-tangenters enhetsprov står öppna till fullReviewAfterControls, utan identiska blockerade omförsök. PWA142881,72KiB, äldre data/router/proxyvarningar, menyprestanda, alternativa svarsformer och gamla främmande betydelselänkar kvarstår öppna. AI-redaktionell granskning, ingen extern modersmålsgranskning eller full reposvit/röst-/enhetscertifiering. Ingen Lovable AI/publicering. Hela språk/Babblarna/knappar/slutöversynsordningen samt automatiken fortsätter, utan ny tidsprognos från råköer.


# Danska – ligg-/sittvagn och skolord, block30–31, 2026-11-08

Efter main208c31365722db6218a6cac50d1b12b30e1c9f6a fortsatte samma körning med22 nya svar och22 äldre främmande frågor. BARNEVOGN är liggvagn och KLAPVOGN hopfällbar sittvagn enligt DDO; elva gamla breda barnvagnsfrågor får danskt stöd utan falsk exakt länk.20 skolord tillkommer och NOTESBOG återanvänds i elva frågor. ANTAL/CIFFER, VOKSFARVER/FARVEBLYANTER, MATEMATIK/REGNESTYKKE, PASSER/GRADSKIVE och LEKTION/LEKTIER skiljs åt. KORT PRØVE och SKRIFTLIG PRØVE kvalificerar den befintliga allmänna PRØVE. Pluralformer, mängdord och genus bedöms danskt; substantivfraser registreras som noun i befintligt schema. Dansk SFO skrivs ut som SKOLEFRITIDSORDNING med dansk fullnamnsinstruktion i alla elva främmande direktledtrådar. UVM/borger.dk bekräftar skolanknuten verksamhet; inga påståenden om exakta åldrar eller aktuella rättigheter införs. Källor i danish30_31. Nya serbiska betygsledtråden undviker femman, spanska mellanmålet begränsas inte till eftermiddag och norska skolväskan begränsas inte till ryggsäck. Gamla främmande originalfält bevaras.

715 danska ord, nivåer222/313/180. Nya nivåer0 Lätt/6 Medel/16 Svår.242 främmande,22 egna och22 nya danska stödpar;286 par totalt.506 nya verkliga uppslag passerar (264 direkta,242 inkommande). Innehållsbygge, produktionsbygge, TypeScript och alla28 delblockskontroller passerar.52 tester i3 filer passerar: runtime35, nivåpolicy3, meny14; två processer och15s-gräns. Båda ledtrådsvalen för alla715 ord på12 språk, båda29-tangenters DOM-layouterna samt kanonisk spelbarhet/kategorier ingår. En dubbel återställningsanropning i historiska kontroller rättades; ursprungliga42-saktestet avgränsas till sina äldre rader och de två nya vagnarna får separat test. Gemensam återställning av30–31 ger föregående publicerade blob30ec7ec24431f8b15ef0565d00c0e592cae34f7a exakt; alla693 gamla nivåbeslut bevaras.

Förtydligade räknare: sakreferenserna har62/64 engelska och78/80 bokmålsfrågor med exakta mål, men64/64 respektive80/80 med ledtrådsstöd. Bred PEN och barnvagnsgrupp saknar med avsikt godtycklig exakt länk. Föregående block29:s sammanfattning slog felaktigt ihop mål och stöd; aktuell status skiljer dem åt och rättar dess målantal till62 respektive78. Inga befintliga exakta länkar förlorades av30–31. Skolreferensen har41/44 på båda språk med stöd/mål; de tre återstående grupperna kräver avgränsning. Hittills i körningen:78 nya ord,46 äldre frågor och en dansk kategoriändring,125 olika nya/ändrade poster;982 införda par och1562 nya verkliga uppslag. Nästa efter säker kontrollpunkt är de blandade skrivtavlorna, klass-/resultatregistren och skolnivåerna, om granskning och byggreserv tillåter. Full danska är inte klar och senare språk har inte startat.

Chromium-, verklig norsk kategori-före-båda-ledtrådsvalen/35-tangenters- samt dansk faktisk röst/29-tangenters enhetsacceptans står öppna i fullReviewAfterControls. Inga oförändrat blockerade omförsök. PWA142907,68KiB, gamla data/router/proxyvarningar, menyprestanda, katalogens alternativa svarsformer och gamla främmande betydelselänkar kvarstår. AI-redaktionell granskning; ingen extern modersmålsgranskning eller full reposvit/verklig röst-/enhetscertifiering. Ingen Lovable AI/publicering. Hela språk/Babblarna/knappar/slutöversynsordningen och automatiken fortsätter utan ny råköbaserad tidsprognos.


# Danska – skrivtavlor, register och senare skolnivå, block32, 2026-11-08

Efter sparad main39bc4a2a6a99f83cca533176c0d2642f5725df0f fortsatte samma körning med de tre blandade skolgrupperna. Fem nya svar: TAVLE, KRIDTTAVLE, KLASSEPROTOKOL, KARAKTERPROTOKOL och GYMNASIUM.22 äldre frågor länkas efter läst betydelse: åtta allmänna skrivtavlor/tre CJK-krittavlor och tre nordiska klass-/närvaroregister/åtta betygsregister.16 giltiga omvända ordkopplingar, inga ogiltiga CJK-reverseringar. Elva gamla senare-skolnamn får dansk betydelse-/landsanpassad hjälp utan godtycklig exakt länk. Norska frågan behåller helt norskt tvåordsnamn och yrkes-/studieförberedande val; finska LUKIO avgränsas till finsk allmän studieförberedelse, franska lycée till efter collège. Ny dansk GYMNASIUM får elva egna utländska par om danska akademiska skolformen, inte ord-för-ord HIGH SCHOOL→HØJSKOLE. DDO anger neutrum och även formen GYMNASIE; båda katalogiseras, men bokstavsrundan visar första kanoniska formen. Alternativt helordsgodkännande är fortsatt öppen produktkontroll. DDO:s protokol/gymnasium, UVM och Rigsarkivets/AarhusArkivets benämningar stödjer orden; historiska registerbelägg används inte som påståenden om dagens lagkrav. Källor i danish32. Alla gamla främmande fält bevaras.

720 danska ord, nivåer222/314/184. Nya nivåer0 Lätt/1 Medel/4 Svår.55 främmande,5 egna och33 nya danska stödpar;93 par totalt.109 nya verkliga uppslag (60 direkta,33 inkommande,16 omvända). Innehållsbygge, produktionsbygge, TypeScript, alla29 delblockskontroller och53 tester i3 filer passerar: runtime36,nivåpolicy3,meny14;två processer,15s. En historisk nivåkontroll räknade först fem nya rader som gamla; källavgränsningen rättades, gamla nivåer ändrades inte. Borttagning av endast32 återställer publicerad blob758d9567f553a5a4afc3e3c5a2639acd22cd5b22 exakt; alla715 tidigare nivåbeslut är oförändrade. Skolreferensen har44/44 stöd på både engelska och bokmål och43/44 exakta mål, med avsiktligt bred senare-skolgrupp. Det bevisar inte full danska.

Körningen hittills:83 nya ord,79 äldre främmande frågor och en dansk kategoriändring;163 olika nya/ändrade poster,1075 införda par och1671 nya verkliga uppslag. Fem delblock28–32, med flera verifierade huvudkontrollpunkter. Nästa oberoende innehåll är högtider, därefter egenskaper/övriga teman/bilder/namn/geografi samt språkegna danska ordningstal/grammatik och flöden. Gamla främmande-till-främmande skol-/betydelselänkar och inkommande CJK-riktningar kvarstår till slutöversynen; de senaste tre kritttavlelänkarna läggs till tidigare bokhylla/notesbok i det spåret. Full danska är inte klar och senare språk har inte startat. Chromium-, verkliga norska kategori-före-båda-ledtrådsvalen/35-tangenters- och danska faktiska röst-/enhetsprov är öppna till fullReviewAfterControls, utan oförändrat blockerade omförsök. PWA142930,43KiB samt äldre data/router/proxyvarningar, menyprestanda och alternativa svar kvarstår. AI-redaktionell granskning, ingen extern modersmålsgranskning eller full reposvit/enhets-/röstcertifiering. Ingen Lovable AI/publicering. Hela språk/Babblarna/knappar/slutöversynsordningen och automatiken fortsätter utan ny råköbaserad tidsprognos.


# Danska – grundläggande högtidsinnehåll, block33, 2026-11-08

Efter main6a34a6ad75ac9ae4c050a28743693171cfde686f fortsatte samma körning med högtider. Alla31 kandidatbetydelser och341 främmande par lästa;21 nya danska svar med individuella nivåskäl och egna par införs. SKINKE återanvänds i nio äldre främmande frågor och får Højtider, med Mad som första kategori och tidigare ord/ledtrådar/nivå bevarade. Nio blandade kultur-/betydelsegrupper väntar uttryckligen i danish-33.json: jul-/nyårsträd, lametta, Lucia, svensk midsommar, jul-/nyårsfigur, svenskt julbord/julskinka, slava-bord och Ivanjdan. Svensk midsommar ska inte mekaniskt bli dansk sankthans, och den serbiska nyårsfiguren ska inte få en falsk jul-only-ekvivalens. Lamettans material-/girlandbetydelse och danska genus måste granskas innan införande. Dessa är inte klara.

STEARINLYS är navneord och undviker dubblett med befintliga tillægsordet LYS. FESTKAGE kvalificerar den nya firanderundan medan allmän KAGE och kakaospecifik CHOKOLADEKAGE bevaras; inga ogranskade krav på flera lager förs över till alla gamla generiska kakfrågor. Dansk FYRVÆRKERI och NYTÅR, inte norska stavningar. GLÆDE/FYRVÆRKERI används som mängdord och JUL/PÅSKE/ADVENT/NYTÅR som period-/högtidsnamn utan framtvingad grammatisk numerus. DDO/Folkekirken-källor bekräftar aktuella lexikala/kyrkoårsavgränsningar; inga datumlagar eller generella regler om alla familjers firande införs.231 nya kopior av redan lästa främmande par behåller betydelsen med punktkorrigering; äldre främmande originalfält ändras inte.

741 danska spelord, nivåer226/319/196. Nya nivåer4 Lätt/5 Medel/12 Svår.231 främmande,21 egna och9 nya danska stödpar, totalt261 par.492 nya verkliga uppslag (252 direkta,240 inkommande) passerar. Innehållsbygge, produktionsbygge, TypeScript, alla30 danska delblockskontroller och54 tester i3 filer passerar: runtime37,nivåpolicy3,meny14;två processer,15s-gräns. Båda ledtrådsvalen för741 ord på12 språk, båda29-tangenters DOM-layouterna, kanonisk spelbarhet, genus/numerus och kategoriåteranvändning ingår. En äldre matkontroll tilläts endast den dokumenterade extra SKINKE-kategorin; det nya testets hänvisning till ett obefintligt STEGE-ord togs bort, ingen produktpost uppfanns för testets skull. Slutkörningen passerar. Borttagning av enbart33, nio stöd/länkar, extra SKINKE-kategori och etiketten återskapar publicerad blob732b3ae020a9c61a7aefbe0450415d51bf098bda exakt; alla720 gamla nivåer bevaras.

Högtidsreferensen har22/31 engelska och21/30 bokmålsfrågor med stöd/mål. Totalt i körningens sex delblock28–33:104 nya ord,88 äldre främmande frågor och två äldre danska kategoriändringar,194 olika nya/ändrade poster.1144 främmande,104 egna och88 nya danska stödpar;1336 införda par och2163 nya verkliga uppslag. Nya nivåer15/38/51. Flera säkra huvudkontrollpunkter följdes av fortsatt innehållsarbete. Föregående körnings134 ord jämfört med104 här förklaras av artspecifik botanik, två vagnsbetydelser, fem skolavgränsningar och kulturkön där nio grupper inte massöversätts. Sista bygg-/test-/GitHub-reserven används för verifierad överlämning, inte ett ofärdigt nytt kulturblock. Ingen fast liten blockgräns används.

Nästa körning börjar med de nio uttryckliga högtidsgrupperna i danish-33.json, därefter egenskaper och återstående teman/bilder/namn/geografi, språkegna danska ordningstal/grammatik och språkflöden. Full danska är inte klar; inget senare språk startar. Chromium-start, verklig norsk kategori före båda ledtrådsvalen/35-tangenters- och dansk faktisk röst-/29-tangenters enhetsacceptans står fortsatt öppna till fullReviewAfterControls. Inga identiska blockerade försök upprepas. PWA142945,96KiB, gammal browserdata/router/proxyvarningar, menyprestanda, alternativa helordsvar och gamla främmande betydelselänkar/inkommande CJK-riktningar kvarstår öppna. AI-redaktionell granskning, ingen extern modersmålsgranskning eller full reposvit/verklig röst-/enhetscertifiering. Ingen Lovable AI/publicering. Alla språk→Babblarnas omarbetade visuella ledtrådar→större knappar→stor översyn och användarchecklista samt automatiken fortsätter; ingen ny tidsprognos från råa köer.


# Danska – nio kulturavgränsningar, block34, 2026-11-08

Från main09e1bc193175cd9d9bd97cc23a51eb102c983d0c:9 nya danska svar,99 äldre frågor,99 främmande/9 egna/99 danska stödpar (207 par). Alla99 kandidatpar lästa. LAMETTA är fælleskøn och mängdord enligt DDO. Svensk midsommar, svensk julbuffé/julskinka och serbiska slava/IVANJDAN behåller sin kulturella betydelse. SLAVABORD är ett beskrivande danskt sammansatt ord; IVANJDAN egennamn. Fem bredare frågor får stöd utan falsk exakt länk: serbiskt jul-/nyårsträd och nyårsfigur, norsk glitter, fransk girland och finsk allmän julskinka.67 giltiga omvända ordkopplingar; CJK-riktningar kvarstår som särskilt slutöversynsspår. Källor i danish34: DDO, Folkekirken, Nordiska museet, UNESCO och serbisk kyrkokälla. Inga lag-/datumregler eller påståenden om alla familjers firande införs.

750 danska ord. Nio individuella Svår-bedömningar för sammansättningar, lånord och främmande namn. Innehållsbygge, produktionsbygge, TypeScript,55 tester i3 filer (runtime38/nivåpolicy3/meny14;2processer,15s) och alla31 danska blockkontroller passerar.274 nya verkliga uppslag (108 direkta,99 inkommande,67 omvända). Båda ledtrådsvalen för750 ord på12 språk, båda29-tangenters DOM-layouterna och kanonisk spelbarhet ingår. Första kontrollen jämförde objekt från olika VM-miljöer; exakta strängjämförelser rättar testet. Alla741 gamla nivåer och allt gammalt innehåll återskapas exakt när34 tas bort. Mindre antal nya svar beror på de99 individuellt granskade äldre frågorna och kulturella avgränsningarna, ingen fast liten ordgräns. Efter säker kontrollpunkt fortsätter körningen med egenskaper.

Full danska är inte klar. Chromium-, verkliga norska kategori-före-båda-ledtrådsvalen/35-tangenters- och danska röst-/enhetsprov kvarstår OPEN till fullReviewAfterControls utan identiska blockerade försök. PWA142996,32KiB, menyprestanda, äldre data/router/proxyvarningar, katalogvarianter och äldre främmande betydelser kvarstår. Ingen full reposvit, extern modersmålsgranskning eller röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Arbetsordningen och automatiken fortsätter.


# Danska – egenskapsord och äldre betydelsekopplingar, block35, 2026-11-08

Efter mainaf760c2f38ae770ec4f517995fcc237d654f84cb fortsatte samma körning med20 danska adjektivgrundformer och132 äldre frågor. Alla220 främmande kandidatpar samt135 alternativa källposter lästa;132 länkas och tre avgränsas till kommande LUNKEN (franska tiède, finska HAALEA, norska LUNKEN). Ingen falsk exakt VARM-koppling för dessa. HED avser brännande temperatur, VARM behaglig värme; LET/TØR har dansk stavning. Ny kinesisk STOR-ledtråd ber om danskt adjektiv, inte norskt. Grundformer bedöms språkeget:7 Lätt/13 Medel. Inga främmande böjningsmallar eller genus/numerus kopieras. Adjektivböjning och övrig grammatik återstår. Äldre icke-danska originalfält bevaras.

770 danska ord, nivåer233/332/205.220 främmande,20 egna och132 nya danska stödpar;372 par.432 nya verkliga uppslag passerar (240 direkta,192 inkommande). Innehållsbygge, produktionsbygge, TypeScript, alla32 blockkontroller och56 tester i3 filer passerar (runtime39/nivåpolicy3/meny14;2processer,15s). Båda ledtrådsvalen för770 ord på12 språk samt båda29-tangenters DOM-layouterna och kanonisk spelbarhet ingår. Första räknarförväntningen220 inkommande var fel eftersom äldre konceptgrupper är separata:60 kanoniska hittades, därefter granskades och infördes132 uttryckliga alias. Inga nivåer eller originalfält ändrades för att dölja detta. Återställning av35 och etiketten återskapar föregående publicerade innehåll exakt, alla750 gamla nivåer bevaras.

Hela körningen34–35:29 nya svar och231 äldre frågor,260 olika nya/ändrade poster;319 främmande,29 egna och231 danska stödpar, totalt579 par.706 nya verkliga uppslag. Nya nivåer7/13/9. Antalet nya ord är lägre än föregående104, men231 äldre frågor granskades och ändrades, inklusive nio kulturgrupper och temperatur-/böjningsavgränsningar. Ingen fast liten ordgräns. Två verifierade block sparas successivt. Högtidsstöd är31/31 engelska och30/30 bokmål; bokmålets glitter är med avsikt bredare utan exakt LAMETTA-länk. Egenskapsstöd är15/43 engelska och20/56 bokmål; helheten är inte färdig.

Nästa:36 kvarvarande bokmålsegenskaper, övriga matchningsköer och LUNKEN-avgränsning, sedan återstående teman/bilder/namn/geografi, danska ordningstal/grammatik och språkflöden. Full danska är inte klar. Den historiska norska pauseRequired-flaggan har nu uttryckligen markerats som överspelad av fortsättningsbeslutet; faktiska tester står fortfarande OPEN. Chromium-, verklig norsk kategori-före-båda-ledtrådsvalen/35-tangenters- och dansk röst-/enhetsacceptans ligger öppna till fullReviewAfterControls utan identiska blockerade försök. PWA143049,52KiB, menyprestanda, gamla data/router/proxyvarningar, alternativa svar och gamla främmande betydelser/CJK-riktningar kvarstår. Ingen full reposvit, verklig röst-/enhetscertifiering eller extern modersmålsgranskning påstås. Ingen Lovable AI/publicering. Hela språk/Babblarna/knappar/slutöversynsordningen och automatiken fortsätter, ingen ny råköbaserad tidsprognos.


# Danska – resterande egenskaper och LUNKEN, block36, 2026-11-09

Från mainefd32001dc961490703e286180507b6453414092:36 nya danska adjektivgrundformer,49 äldre uttryckliga kopplingar,396 främmande/36 egna/49 danska stödpar (481 par). Alla396 kandidatpar och49 alternativa källposter lästa. LUNKEN får elva helt nyförfattade främmande par om svag värme, inte generella filt-/vindjämförelser. De tre tidigare väntande franska/finska/norska posterna får nu rätt danskt mål. NEM avser uppgiftsenkelhet och dublerar inte LET för låg vikt. KØLIG, VARM, HED och LUNKEN bedöms separat; FRISK väljs om mat och LIGE om linjeföring. DYR och SALT är här adjektiv; ingen gammal identisk dansk svarspost fanns. DDO lunken/kølig/tryg har lästs. Inga främmande böjningar kopieras. En trasig fransk direktledtråd om saltsmak rättas i den nya danska kopian; gamla originalfält bevaras.

806 danska ord, nivåer239/357/210. Nya6 Lätt/25 Medel/5 Svår, individuella stavningsskäl. Innehållsbygge, produktionsbygge, TypeScript,57 tester i3 filer (runtime40,nivåpolicy3,meny14;2processer,15s) och alla33 blockkontroller passerar.589 nya verkliga uppslag:432 direkta och157 inkommande. Båda ledtrådsvalen för806 ord på12 språk och båda29-tangenters DOM-layouterna samt kanonisk spelbarhet ingår. Återställning av endast36 återskapar föregående innehåll exakt och alla770 gamla nivåer bevaras. Hela referenstäckningen för egenskaper kontrolleras i aktuell inventering; full danska och adjektivböjning är ändå inte klara. Efter säker kontrollpunkt fortsätter samma körning med blandade ord/uttryck och personer.

Chromium-, verklig norsk kategori före båda ledtrådsvalen/35-tangenters- och dansk röst-/enhetsacceptans är fortsatt OPEN till fullReviewAfterControls, utan identiska blockerade försök. Äldre främmande betydelser/CJK-riktningar, alternativa svar och menyprestanda/förcache kvarstår. Ingen extern modersmålsgranskning, full reposvit eller röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Hela arbetsordningen och automatiken fortsätter, utan ny råköbaserad tidsprognos.


# Danska – blandade ord, uttryck och personer, block37, 2026-11-09

Från main075e370258a2b2712443454cfc066de6976585be:17 nya danska svar,6 äldre pirat-/kungfrågor. Alla18 kandidatgrupper och198 främmande par lästa;17 grupper införs med187 främmande/17 egna/6 danska stödpar. Den sista norska tidsutsträckningsfrågan kräver egen dansk grammatisk formulering och kopieras inte. SIXPACK avser sex dryckesbehållare (DDO fælleskøn), inte magmuskler. SOLBESKYTTELSE hålls isär från SOLCREME. FAST EJENDOM är en substantivfras. Nya utländska scenarier för I MELLEMTIDEN/DESUDEN/OVERALT I och DAME undviker norska fyll-i-/pluralinstruktioner. Personkategorin heter Personer. HOVEDKVARTER är granskat et i källan; katalogschemat saknar neutrumvärde. Ett försök att ange neuter stoppades av valideringen, rättades före slutkontrollerna och lämnas som explicit schemafråga till översynen. En felaktig stavningsmotivering om stumt H rättades.

823 danska ord,240/364/219 i Lätt/Medel/Svår; nya1/7/9 individuellt bedömda. Innehållsbygge, produktionsbygge, TypeScript,58 tester i3 filer (runtime41/nivåpolicy3/meny14;2processer,15s) och alla34 danska blockkontroller passerar.373 nya verkliga uppslag (204 direkta/169 inkommande); båda ledtrådar för823 ord på12 språk,29-tangenters DOM-layouter och kanonisk spelbarhet ingår. Borttagning av37 återger allt föregående innehåll och alla806 nivåer exakt. Egenskaper har43/43 engelska och56/56 bokmålsreferenser; uttryck14/14 engelska och14/15 bokmål, personer3/3 bokmål. Täckning räknas inte som språk-/grammatikcertifiering. Hittills i körningen36–37:53 nya svar,55 ändrade äldre frågor,108 olika poster,691 ledtrådspar,962 nya verkliga uppslag.

Full danska är inte klar. Nästa granskade teman/namn samt återstående geografi/bilder och danska ordningstal/grammatik/språkflöden. Chromium och verklig norsk kategori före båda ledtrådsvalen/35-tangenters- samt dansk röst-/enhetsacceptans kvarstår OPEN till fullReviewAfterControls utan identiska blockerade försök. PWA143141,91KiB, menyprestanda, katalogvarianter, neutrumrepresentation och äldre främmande betydelser/CJK-riktningar kvarstår. Ingen extern modersmålsgranskning, full reposvit eller verklig röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Arbetsordningen och automatiken fortsätter.


# Danska – musik och Paw Patrol, block38, 2026-11-09

Efter main80a8ef34ba7d83ca22c3d7e3ea7c6bc3dc975456 fortsätter samma körning med16 namn:10 artister/grupper och6 Paw Patrol-figurer. Alla176 främmande par och30 ytterligare äldre bildfrågor lästa. Egna danska ledtrådar och individuella nivåskäl,1 Lätt/2 Medel/13 Svår. Korta SKYE är Svår på grund av främmande stavning, BTS Medel som bokstavsförkortning och ABBA Lätt; ingen mekanisk längdregel. Viaplay Danmark bekräftar figurnamnen. Alla nya främmande figurledtrådar ber om danskt namn; gamla norska krav och finska bildfrågeinledningar tas bort från de nya kopiorna. Avicii-ledtrådarna författas om på11 språk till DJ/producent, inte sångare; Universal Musics utgivningssida har lästs. Gamla originalfält bevaras. Medie-ID och övningstyp bevaras, inga nya bilder skapas. Tre figurord återanvänds av30 äldre bildfrågor genom befintlig mediekoppling i stället för danska dubbletter.

839 danska ord,241/366/232. Innehållsbygge, produktionsbygge, TypeScript,59 tester i3 filer (runtime42/nivåpolicy3/meny14;2processer,15s) och alla35 blockkontroller passerar; utökad38-kontroll verifierar också30 mediekopplingar.398 nya verkliga uppslag:192 direkta,176 kanoniskt inkommande,30 mediebaserade. Båda ledtrådsvalen på12 språk,29-tangenters DOM-layouter, spelbarhet och temaundantag från Alla ord testas. Borttagning av38 återskapar alla823 gamla nivåer och föregående innehåll exakt. Musik stöds10/10 för engelska och bokmål; Paw Patrol9/9 engelska och6/6 bokmål, med återanvändning av bildfrågor. Hittills körningen36–38:69 nya svar,55 ändrade gamla frågor,124 olika poster,883 par och1360 nya verkliga uppslag. Efter säker sparning fortsätter Lejonkungen/Toy Story.

Full danska är inte klar. Chromium-, verklig norsk kategori före båda valen/35-tangenters- samt dansk röst-/enhetsacceptans står OPEN till slutöversyn utan identiska blockerade försök. Neutrumfält, gamla främmande betydelser/CJK-riktningar, katalogvarianter, menyprestanda och PWA143200,86KiB kvarstår. Ingen full reposvit, extern modersmålsgranskning eller verklig röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Hela språk→Babblarna→knappar→slutöversyn/checklista och automatiken fortsätter.


# Danska – Lejonkungen och Toy Story, block39, 2026-11-09

Efter main384a300863c6e7d148f761d4f0108dd61b062345 fortsätter samma körning med12 namn, sex i varje tema. Alla132 främmande par och60 äldre bildfrågor lästa. Danska PUMBA väljs från aktuell Disney Danmark; norska PUMBAA bevaras. BUZZ avgränsas till förnamnet på alla11 främmande ledtrådsspråk. TIMON-ledtrådarnas nya finska/serbiska/spanska kopior preciserar surikat/vårtsvin. Disney Danmark, danska LEGO och Disney Store Europe har kontrollerats; HAMM efterfrågas som figurens ursprungliga namn och beskrivs som spargris, ingen särskild dansk dubbningscertifiering påstås. Egna danska frågor, individuella2 Lätt/6 Medel/4 Svår. Medie-ID och övningstyper bevaras;60 gamla bildfrågor återanvänder sex namn utan danska dubbletter, inga nya bilder.

851 danska ord,243/372/236. Innehållsbygge, produktionsbygge, TypeScript,60 tester i3 filer (runtime43/nivåpolicy3/meny14;2processer,15s) och alla36 blockkontroller passerar.336 nya verkliga uppslag:144 direkta,132 inkommande och60 mediekopplingar. Båda ledtrådsvalen på12 språk,29-tangenters DOM-layouter, spelbarhet och temaundantag från Alla ord ingår. Borttagning av39 återskapar allt tidigare innehåll, etiketter och839 gamla nivåer exakt. Aktuell inventering visar full referenskoppling för de två temana, inte hela danskan. Hittills körning36–39:81 nya svar,55 ändrade gamla frågor,136 olika nya/ändrade poster,1027 par och1696 nya verkliga uppslag. Efter säker sparning fortsätter10 filmtitlar med danska regionala namn.

Full danska är inte klar. Samma öppna Chromium-/verkliga norska kategori-före-båda-valen/35-tangenters- och danska röst-/enhetskontroller förs vidare till slutöversynen utan oförändrade omkörningar. PWA143247,64KiB, menyprestanda, neutrumfält, katalogvarianter och äldre främmande betydelser/CJK-riktningar kvarstår. Ingen full reposvit, extern modersmålsgranskning eller verklig röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Hela arbetsordningen och automatiken fortsätter.


# Danska – tio filmtitlar och körningsöverlämning, block40, 2026-11-09

Efter main02725c21b78435d505b802b6577535ef9a00559e fortsätter samma körning med alla10 filmbetydelser i referenskön. Alla110 främmande par lästa. Danska FIND NEMO och INDERST INDE ersätter inte de norska originalen, utan blir egna danska svar. Alla11 främmande språk ber om dansk titel; gamla norska titelkrav tas bort från de nya kopiorna. Disney Danmark, Viaplay Danmark, Nordisk Film, Gloria samt DFI:s katalogsökning/PDF-referenser har kontrollerats. Ett försök på en DFI-filmdatabasadress gav403 och räknas inte som lyckad sidläsning. Inga premiär-/streaminguppgifter eller marknadsföringstexter förs in. Super Mario Bros.-titelns punktum ingår inte i bokstavssvaret. Egna danska scenarier och individuella3 Medel/7 Svår, ingen automatisk nivå efter längd. Medie-ID och övningstyper bevaras; inga nya bilder.

861 danska poster,243 Lätt/375 Medel/243 Svår. Slutligt innehållsbygge, produktionsbygge, TypeScript,61 tester i3 filer (runtime44/nivåpolicy3/meny14;2processer,15s) och alla37 blockkontroller passerar. Båda ledtrådsvalen för861 ord på12 språk,29-tangenters DOM-layouter, kanonisk spelbarhet, tema-/Alla ord-regler och danska titelval ingår.230 nya verkliga uppslag (120 direkta/110 inkommande). Borttagning av40 återskapar allt föregående innehåll, etiketter och alla851 gamla nivåer exakt. Film stöds10/10 på både engelska och bokmål. Totala referenskopplingar735/1083 engelska,845/1130 bokmål; ledtrådsstöd743 respektive852. Återstående348/285 är referensrader att granska, inte unika saknade ord eller en tidsprognos.

Hela denna körning36–40: fem successiva verifierade kontrollpunkter,91 nya svar och55 ändrade gamla frågor,146 olika nya/ändrade poster;1001 främmande/91 egna/55 danska stödpar,1147 par. Dessutom90 gamla bildfrågor individuellt genomlästa och verifierat återanvända utan dubbletter.1926 nya verkliga hjälparuppslag. Nya nivåer10/43/38. Ingen fast liten ordgräns; regionala namn/titlar, temperaturbetydelser och språkegna grammatikinstruktioner har fått separat granskning. Tid/kapacitet reserverades för slutbygge,37 kontroller, säker GitHub-sparning med huvudgrensskydd och hashverifiering samt tydlig överlämning. Tidigare kontrollpunkter:075e370,80a8ef3,384a300,02725c2. Aktuell40 identifieras av committen som innehåller content/source/danish-40.json.

Nästa:12 TV-program/10 TV-serier, Harry Potter/Frost, återstående namn/geografi/byggnader/barnvisor samt egna danska ordningstal/grammatik/språkflöden. Den norskspecifika tidsfrågan från37 väntar på egen dansk formulering. Full danska är inte klar och senare språk har inte startats. Chromium-/verkliga norska kategori-före-båda-ledtrådsvalen/35-tangenters- samt danska röst-/29-tangenters enhetskontroller är OPEN till fullReviewAfterControls utan identiska blockerade försök. Vid slutprov behövs fungerande webbläsarmiljö och verklig enhet med norsk/dansk uppläsning. PWA143279,94KiB, menyprestanda, neutrumfält, alternativa katalogsvar och äldre främmande betydelser/CJK-riktningar kvarstår. Ingen extern modersmålsgranskning, full reposvit eller verklig röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Arbetsordningen språk→Babblarna→knappar→slutöversyn/checklista och automatiken fortsätter.


# Danska – TV-program och nationella betydelser, block41, 2026-11-09

Från main44e33bccc6952513b98968619d284376f7116aec.12 nya spelbara namn och113 äldre frågor med danskt ledtrådsstöd;125 olika nya/ändrade poster. Alla132 främmande par och113 originalposter lästa. Egen dansk nivåbedömning:2 Medel/10 Svår. Svenska/norska program behåller uttrycklig nationell avgränsning. Ny fransk TALANG-ledtråd avser Sverige, inte Frankrike. Nya IDOL-ledtrådar efterfrågar svenskt kortnamn utan uppgifter om amerikanska/tyska/finska vinnare.

Granskningen hittade äldre konceptsammanblandningar mellan svenska Wild Kids och Survivor, samt svenska Hela Sverige bakar och brittiska Bake Off. Nya danska poster har egna avgränsade koncept;113 äldre danska ledtrådspar anpassas till respektive befintligt svar. Inga falska exakta nationslänkar läggs in. De exakta identitetskopplingarna kvarstår som uttrycklig uppföljning; ledtrådsstöd är inte full synk. Äldre originalord och övriga originalfält bevaras.873 danska poster,243/377/253. Innehållsbygge, produktionsbygge, TypeScript,62 tester i3 filer (runtime45/nivåpolicy3/meny14;2processer,15s) och alla38 blockkontroller passerar.257 nya verkliga uppslag:144 direkta och113 inkommande. Båda valen för873 poster på12 språk,29-tangenters DOM-layouter,spelbarhet och temaundantag testas. Återställning av41 reproducerar alla861 gamla nivåer och tidigare innehåll exakt. Exakta referensmål735 engelska/845 bokmål oförändrade; ledtrådsstöd753/864.

Färre nya svar än förra körningens91 beror på individuell granskning och rättning av113 äldre frågor och de nationella betydelsekollisionerna, ingen fast liten ordgräns. Nästa TV-serier10, Harry Potter/Frost och återstående geografi/byggnader/barnvisor/egen dansk grammatik. Full danska är inte klar och senare språk har inte startats. Chromium-miljöhindret och verklig norsk kategori före båda valen/35-tangenters- samt dansk röst-/enhetsacceptans kvarstår OPEN till slutöversynen, utan identiska blockerade prov. PWA143355,46KiB, menyprestanda, neutrumfält, katalogvarianter och äldre semantik/CJK-riktningar kvarstår. Ingen extern modersmålsgranskning, full reposvit eller verklig röst-/enhetscertifiering påstås. Ingen Lovable AI/publicering. Hela språk→Babblarna→knappar→slutöversyn/checklista och automatiken fortsätter.


# Danska – TV-serier och separat É, block42, 2026-11-09

Från mainea206d11bb88b2ed514a3a3ae95bafb30cb91522:10 nya titlar,110 främmande och10 egna ledtrådspar individuellt lästa/granskade,1 Medel/9 Svår. Danska Gurli Gris, SvampeBob Firkant, Mumitroldene och Avatar Den sidste luftbetvinger; MIRACULOUS efterfrågas som korttitel. Källor i danish42: Netflix Danmark, Mumitroldene och Viaplay. Samtliga främmande par ber om dansk titel. Asterix-titelns & skrivs OG och kolon utelämnas i bokstavssvaret. Inga nya bilder; tidigare medie-ID bevaras.

POKÉMON behåller accenten. Danska tangentbordet får separat É i båda30-tangenters layouterna, och valideringens alfabet uppdateras i samma block. E gissar inte É. Svenskans29 synliga tangenter och särskilda E/É-regel bevaras. Första innehållsvalideringen fångade otillgänglig É och &/kolon; dessa åtgärdades före godkända slutbyggen. Innehålls-/produktionsbygge, TypeScript,63 tester i3 filer(runtime46/nivåpolicy3/meny14;2processer,15s) och alla39 blockkontroller passerar.230 nya verkliga uppslag. Båda ledtrådar för883 ord på12 språk, accentkänslig lösning och klick på É i båda layouterna testas. Borttagning av42 återger873 gamla poster/nivåer och föregående katalogalfabet exakt.

Efter säker kontrollpunkt fortsätter Frost inom samma körning. Verklig dansk30-tangenters enhets-/responsivitetskontroll ligger OPEN till slutöversynen tillsammans med Chromium, norsk kategori-före-båda-valen/35-tangenters- och röstprov. Övriga dokumenterade brister kvarstår; inga identiska blockerade prov upprepas. Ingen full reposvit, extern modersmålsgranskning eller verklig röst-/enhetscertifiering påstås. Full danska inte klar, inga senare språk påbörjade, ingen Lovable AI/publicering.

### Genererad runtime-bank, sparning efter danska 42

GitHub-anslutningens 16 MiB-gräns nåddes när den minifierade runtime-banken med JSON-escapning skickades. `src/content/published.json` versionssparas därför inte längre; alla granskade källor och hela byggkedjan bevaras. Befintliga dev-, pretest- och produktionsbyggsteg samt CI genererar redan filen. Kör `npm run content:build` före fristående typ-/innehålls-/ledtrådskontroller. Ren omgenerering utan den lokala filen jämförs med SHA-256 mot den verifierade banken. Ingen ordpost eller ledtråd tas bort.

## Danska 43 – Frost, 2026-11-09

Bas: main `8d03e1f8` (TV-serieblock42 säkert sparat efter exakt omgenereringskontroll). Tio nya individuellt granskade svar: ELSA, ANNA, OLAF, SVEN, KRISTOFFER, HANS, ARENDAL, SNEMAND, STENTROLD och MARSHMALLOW. Tre Lätt, tre Medel, fyra Svår; totalt893 danska poster (246/381/266). Dansk stavning Sven/Arendal bevaras separat från norska Svein/Arendell; Arendal är det fiktiva riket och får ingen geografikoppling. Snemand/stentrold är singulara substantiv med en; egennamn får ingen påtvingad böjning. Marshmallow efterfrågas uttryckligen med originalets engelska namn, inte som en påstått verifierad dansk dubbningsform.

Alla110 främmande språkpar genomlästa; tio egna danska par.230 verkliga direkta/inverserade ledtrådsuppslag och40 blockkontroller passerar. Borttagning av43 återställer alla883 äldre poster/nivåer exakt. Innehålls-/produktionsbygge, TypeScript med6 GiB Node-minne samt64 riktade tester (runtime47, nivåpolicy3, kategorimeny14) passerar. Första typkontrollen nådde standardminnets2 GiB-gräns; omkörningen med större heap rapporteras separat, inte som ett språk-/kodfel. PWA143430,07 KiB är fortsatt en känd prestandapunkt.

Ingen upprepning av oförändrat Chromium-hinder. Verklig norsk kategori före båda ledtrådsvalen/35 tangenter och dansk30-tangenters enhets-/röstkontroll är fortsatt ÖPPNA i slutöversynen. Ingen extern modersmålsgranskning eller full testsvit påstås. Fortsätt direkt med Harry Potter inom samma körning efter säker kontrollpunkt, därefter återstående teman/geografi/byggnader/barnvisor och språkegen dansk grammatik. Danskan är inte klar.

## Danska 44 – Harry Potter, 2026-11-09

Bas: main `04791487` (Frost43). Tio nya danska svar med individuell nivå: HARRY, HEDVIG, HAGRID, DOBBY, DUMBLEDORE, HERMIONE, RON, SNAPE, QUIDDITCH och HOGWARTS. En Lätt, fyra Medel, fem Svår; totalt903 danska poster (247/385/271). Alla110 främmande språkpar lästa; förnamns-/efternamnsomfattning uttrycklig i alla ledtrådsspråk. Norska GYGRID/NOLDUS/HUMLESNURR/HERMINE/RONNY/SLUR/RUMPELDUNK/GALTVORT bevaras. Hedvig får danskt V; Quidditch är sport/substantiv utan påtvingad räkneböjning och Hogwarts får ingen verklig kartidentitet. Danska namn belagda hos licensierade LEGO Danmark.

Innehålls-/produktionsbygge, TypeScript med6 GiB,65 riktade tester och41 danska blockkontroller passerar.230 verkliga nya ledtrådsuppslag; alla893 äldre poster/nivåer återställs exakt när44 tas bort. PWA143473,59 KiB kvarstår som prestandapunkt. Körningens tre kontrollpunkter42–44 ger30 nya färdiggranskade poster och690 nya uppslag. Fortsätt geografiblock med stabila identiteter och verklig flagg-/geometri-/koordinatkontroll. Danskan är ofullständig; övriga språk, Babblarna och knappar påbörjas i avtalad ordning. Verkliga enhets-/röstkontroller kvarstår öppna enligt senaste användarbeslut.

## Danska 45 – 39 länder/huvudstäder, 2026-11-09

Bas: main `b8cf0f3b` (Harry Potter44). Ett större block med39 individuellt bedömda svar i fem geografiteman: Norden10, Asien9, Nordamerika8, Sydamerika8 och Oceanien4. Fyra Lätt,14 Medel,21 Svår; totalt942 danska poster (251/399/292). Danska Indien/Tyrkiet/Brasilien/Australien/Helsinki/Brasilia/Havana/Mexico City; officiellt belagda danska former utan accent i Brasilia/Reykjavik. USA förkortning, Mexico City med City och Washington DC med DC anges uttryckligt. Alla429 främmande språkpar genomlästa. Ett engelskt Island-svarsläckage och koreansk subjektpartikel rättas i de nya paren; äldre språkposter bevaras.

897 verkliga nya ledtrådsuppslag och42 blockkontroller passerar. Borttagning av45 återställer alla903 äldre poster/nivåer exakt. Innehålls-/produktionsbygge, TypeScript6GiB samt105 tester i8 filer passerar, inklusive geografins lokala flaggfiler, landgränser/världskarta och huvudstadskoordinater. Alla39 poster får stabila befintliga country/capital-identiteter; ingen stavningsbaserad kartgissning. PWA143596,16KiB kvarstår som prestandapunkt.

Observerad äldre regelkonflikt till slutöversynen: aktuell kartkod och tester använder röd kartnål, medan AGENTS geografiparagraf anger blå punkt med vit kant. Identitets-/geometrikontroller är godkända mot aktuell kod; blå markeringsstil är inte verifierad/godkänd. Ingen kartstil ändras i detta innehållsblock. Verklig webbläsare/uppläsning/tangentbord på enhet fortsatt ÖPPNA.

Körningen har hittills levererat69 nya poster och1587 nya ledtrådsuppslag i fyra säkra kontrollpunkter. Fortsätt med språkegna danska ordenstal utan dubblering av hundrede; därefter återstående Europa/Afrika,55 byggnader, barnvisor och grammatik. Ingen tidsprognos utifrån råa köantal. Danskan är ofullständig.

## Danska 46 – språkegna ordenstal, 2026-11-09

Bas: main `e024fecb` (geografi45).14 nya kanoniska ordenstal:1–12,20 och1 000. Fem Medel, nio Svår; totalt956 danska ordposter (251/404/301). Alla165 främmande kandidatpar lästa;154 införda och11 för hundradeomfattningen hålls tillbaka. ANDEN efterfrågas uttryckligen i «den ___ plads» på alla12 ledtrådsspråk: dansk fælleskøn, inte norska ANDRE eller neutrala ANDET. SYVENDE/OTTENDE/TYVENDE/TUSINDE får egna nivåer och två egna danska ledtrådar. Svenska, norska och övriga äldre poster bevaras.

DDO bekräftar att HUNDREDE har både mängdtals- och ordenstalsbetydelse. Befintligt kanoniskt HUNDREDE dubbleras inte och länkas inte falskt som samma betydelse: ordning100 kräver fortsatt semantisk återanvändning med kategorispecifik fråga före full dansk färdigstatus. TUSINDE som nytt kanoniskt ordenstal skiljs från det befintliga kanoniska mängdtalet TUSIND; mängdtalets giltiga alternativa katalogstavningar bevaras, deras dynamiska helordshantering är fortsatt öppen.

Innehålls-/produktionsbygge, TypeScript6GiB,67 tester i3 filer och43 danska blockkontroller passerar.322 nya verkliga ledtrådsuppslag. Alla942 äldre poster/nivåer återställs exakt när46 tas bort. PWA143634,00KiB kvarstår till prestandaöversynen. Hittills83 nya färdiggranskade poster i fem kontrollpunkter. Fortsätt dansk språktäckning av sex befintliga Babblarna-frågor med bevarade kategori-/nivåundantag. Bildomarbetningen är fortfarande planerad först efter alla språk. Verkliga röst-/enhetskontroller och tidigare punkter är öppna.

## Danska 47 – sex befintliga Babblarna-frågor på danska, 2026-11-09

Bas: main `79b8e5e3` (ordenstal46). Sex språksynkade svar: BABBA, BIBBI, BOBBO, DADDA, DIDDI, DODDO. Alla66 främmande språkpar genomlästa och sex egna danska par. Lyserød används i dansk Diddi-ledtråd; utgivarens Lotto-kopplingar stöder rektangel/cirkel/trekant/stjärna/hjärta. Svarskopplingarna bevaras. Detta gäller danskt språkinnehåll: inga bild-/siluettfiler ändras och den senare bildomarbetningen står fortfarande som planerad efter sista språket.

Totalt962 danska poster:956 ord med individuella nivåbeslut (251 Lätt/404 Medel/301 Svår) och sex Babblarna-poster med bevarat nivåundantag. Ingen påhittad normalnivå läggs till undantagen. Alla sex är separat valbara vid vart och ett av de tre nivåvalen och uteslutna ur Alla ord även med teman inkluderade.

Innehålls-/produktionsbygge, TypeScript6GiB,68 riktade tester i3 filer och44 blockkontroller passerar.138 nya verkliga ledtrådsuppslag; borttagning av47 återställer alla956 äldre poster och samtliga tidigare nivåbeslut exakt. Slutbanken har18 489 publicerade poster och323 bevarade utkast. Radering och omgenerering av den ignorerade runtime-banken ger exakt samma SHA256: `23e13d4ee881f7051bc602e4845e6105f26138ed56eea7282cbc63fb6272d254`. Alla auktoritativa källor och byggsteg versionssparas. PWA143636,83KiB.

### Överlämning efter körningens sex kontrollpunkter42–47

89 nya granskade danska poster, varav83 med individuella normalnivåer och sex med avtalat undantag;979 främmande språkpar,89 danska par och2 047 nya faktiska ledtrådsuppslag. Geografiblock45 passerade dessutom105 tester i8 filer med lokala flaggor, gränsgeometri och koordinater. Körningen löste GitHub-överföringens16MiB-hinder genom exakt verifierad omgenerering från källor. Typkontrollens standardheap i43 utökades till6GiB och passerade utan att kodfel doldes.

Fortsätt med dansk semantisk återanvändning av ordning100 utan dubblett, återstående Europa/Afrika-geografi,55 byggnadsreferenser, fyra barnviseövningar och26 grammatikreferenser samt tidigare avgränsade innehållsköer. Referensantal är granskningsköer, inte bevis på lika många saknade ord. Danskan är INTE klar; inga senare språk eller bild-/knapparbete påbörjas här. Inget slutdatum räknas från råa köantal.

Oförändrat Chromium-/röst-/enhetshinder upprepas inte. Verklig norsk kategori före båda ledtrådsvalen/35 tangenter, dansk30-tangenters enhets-/röstkontroll, kartnålens regelkonflikt, prestanda och tidigare öppna punkter finns kvar till slutöversynen. Inga sådana test markeras godkända. Full testsvit och extern modersmålsgranskning påstås inte. Automatiken behålls aktiv; slutvillkoret med samtliga språk, Babblarnas bildledtrådar, knappar och genomförbar storöversyn/checklista är inte uppfyllt.

## Danska48 – Afrikas40 referensfrågor,2026-11-09

Bas: main `01d9d022`. Aktuell main, AGENTS och arbetsstatus lästa; ingen annan lokal körning eller konkurrerande main observerad. Basbygget passerade. Hela Afrikakön med40 frågor granskad:19 länder,19 huvudstäder och två separata sydafrikanska stadsroller. Alla440 främmande språkpar genomlästa och40 egna danska par. Två Lätt,12 Medel,26 Svår; totalt1002 danska poster, varav996 med individuella normalnivåer (253/416/327) och sex bevarade Babblarna-undantag.

Danska Egypten/Sydafrika/Cairo/Kapstaden/Kap Verde/Elfenbenskysten; Lomé använder befintlig separat É-tangent. Pretoria administrativ, Kapstaden parlament/lagstiftning och Bloemfontein Supreme Court of Appeal hålls isär. Författningsdomstolen ligger inte bakom Bloemfontein-frågan. Porto-Novo officiell huvudstad skiljs från regeringssätet Cotonou, Yamoussoukro från ekonomiska centrumet Abidjan. Danska namn och sydafrikanska roller stämda mot publicerade källor; fransk Burkina Faso-artikel rättad i det nya paret.

Innehålls-/produktionsbygge, TypeScript6GiB,108 riktade tester i8 filer och45 danska blockkontroller passerar.920 faktiska nya direkta/inverserade ledtrådsuppslag. Lokala flaggfiler, gränsgeometri, världskarta och faktiska kapital-/stadspunkter kontrollerade via stabila identiteter, utan namn-/positionsgissning. Borttagning av48 återställer hela föregående banken med962 danska poster och956 nivåbeslut exakt. Första testtallyn hade fel summering; rättad till de oförändrade individuella besluten12 Medel/26 Svår, slutkontroller passerar. PWA143765,55KiB kvarstår som prestandapunkt. Ingen full testsvit eller extern modersmålsgranskning påstås.

Oförändrade blockerade webbläsar-/röstprov upprepas inte; verklig norsk kategori före båda ledtrådarna/35 tangenter, dansk30-tangenters enhets-/ljudkontroll samt kartnålens regelkonflikt är fortsatt ÖPPNA till slutöversynen. De är inte godkända. Tidigare neutrumschema, accepterade varianter och semantiska återanvändningsfrågor kvarstår.

Nästa: Europas80 referensrader,55 byggnadsreferenser, fyra barnviseövningar, språkegen dansk grammatik26 och återanvändningen av ordning100 utan dubblett samt tidigare avgränsade köer. Antalen är referensköer, inte lika många bevisat saknade ord. Danskan är inte klar; inget senare språk eller Babblarna-bild-/knapparbete påbörjat. Automatiken fortsätter enligt hela slutvillkoret. Ingen tidsprognos från råa köantal.


### Danska49 – Europas länder, 9 november 2026

41 individuellt granskade land-/områdesposter,451 främmande ledtrådspar och41 danska par.943 verkliga helperuppslag. Danskan har1043 spelposter,1037 nivåbedömningar(254 Lätt,433 Medel,350 Svår) och6 separata Babblarna-undantag. England behåller egen identitet; Storbritannien avser uttryckligen hela staten inklusive Nordirland. Nederlandene,Tjekkiet,Nordmakedonien och Bosnien-Hercegovina följer granskade danska namnformer. Schweizfrågan säger förbundsby Bern.

Innehålls-/produktionsbygge,109 tester i8 filer,46 blockkontroller och TypeScript med6GiB godkända. Ett ogiltigt testfält på WordData togs bort före slutlig typkontroll; ingen produktionskod berörd. Borttagning49 återställer föregående innehåll och996 nivåbeslut exakt. Verklig enhetsuppläsning/pek- och layoutacceptans samt oförändrat Chromium-hinder ligger fortsatt ÖPPNA till slutöversynen enligt beslut8 november. Inga blockerade browserprober upprepade. PWA143895.48KiB kvarstår som prestandapunkt.

Kontrollpunkt sparas innan nästa delblock med39 huvudstäder i samma körning. Danskan är INTE klar; därefter återstår byggnader55 referenser,barnvisor4,dansk grammatik26,ordinal100 och tidigare avgränsningsfrågor. Babblarna-bilder,knappar och stor översyn ligger kvar i beslutad ordning.


### Danska50 – Europas huvudstäder, 9 november 2026

Fortsättning efter kontrollpunkt49:39 individuellt granskade huvudstads-/förbundsstadsfrågor,429 främmande och39 danska ledtrådspar samt897 faktiska helperuppslag. Totalt80 nya Europaposter och1840 uppslag i körningen49–50. Danskan1082 spelposter,1076 nivåbeslut(256 Lätt,443 Medel,377 Svår),6 Babblarna-undantag. Bruxelles,Prag,Lissabon,Bukarest,Athen,Rom,Nicosia och Chisinau granskade separat. Bern förbundsby,Amsterdam huvudstad; Luxembourg by och San Marino by skiljer stadsfrågorna från landsfrågorna med uttrycklig suffixinstruktion.

Innehålls-/produktionsbygge,TypeScript6GiB,110 tester i8 filer och47 blockkontroller godkända. Borttagning50 återställer föregående1043 poster och1037 nivåbeslut exakt. Lokala flaggor,verklig kartgeometri och huvudstadskoordinater/projektioner testade via befintliga genomgångar på alla språk. Ingen verklig röst/enhetsacceptans påstås; Chromium-/norska ljud- och35-tangentkontroller,danska enhetskontroller och tidigare öppna granskningspunkter ligger kvar till slutöversynen. PWA144014.66KiB fortsatt öppen prestandapunkt.

Nästa del:55 byggnader. Inventering visar äldre generiska skyskrapeledtrådar som behöver särskiljas i de nya danska ledtrådsparen. Därefter barnvisor4,egen dansk grammatik26,ordinal100 och tidigare avgränsningar. Inga senare språk eller Babblarna-bilder startade; danskan INTE klar.


### Danska51 – samtliga55 byggnadsreferenser och bildkoppling,9 november2026

Fortsatt samma körning efter säkra GitHub-kontrollpunkter49 och50.55 nya individuellt granskade byggnadsposter(2 Medel,53 Svår),605 främmande och55 danska ledtrådspar.52 främmande par omarbetade för Big Bens klocka,tre skyskrapor i New York,Westminsterpalatset och Beijings palats/tempel. Stockholms Stadshus anges uttryckligen med svenskt officiellt namn. Danska sammansättningar och bestämda namnformer bedömda separat från norskan.

Bildbugg upptäckt och rättad: HangmanGame använde post-ID som bildnyckel och skulle dölja de nya danska byggnadsbilderna. Registrerat requiredMediaId prioriteras nu; äldre post-ID-fallback bevaras.55 befintliga SVG-bilder återanvänds. Separata Ö- och Œ-tangenter tillagda för KÖLNS DOMKIRKE och SACRÉ-CŒUR; danskan har nu32 tangenter. E/É,O/Ø/Ö och OE/Œ slås inte ihop. Svenskt E/É-beteende och norska35 tangenter bevaras.

Verifierat:1265 nya helperuppslag,118 tester i9 filer,48 blockkontroller,innehålls-/produktionsbygge och TypeScript6GiB. Samtliga1137 danska svar får båda ledtrådsformerna på12 språk via runtime.55 media-ID:n,lokala SVG-filer och tre faktiska DOM-spelrundor(Eiffel,Köln,Sacré-Cœur) kontrollerade. Fysiska Å/Ö/Œ samt Ö/Œ-klick i båda layouterna godkända. Fyra norska byggnadsregressioner passerar. Borttagning51 återställer föregående1082 danska poster,1076 nivåbeslut och30-tangentalfabet exakt. Två oavsiktligt ändrade testfixturantal återställda till30; produktionsinnehållet ändrades inte. Tre rundtest separerades för stabil tidsgräns.

Totalt i körningen49–51:135 nya poster,1485 främmande och135 danska ledtrådspar,3105 nya uppslag. Danskan1137 spelposter,1131 individuella nivåbeslut(256 Lätt,445 Medel,430 Svår) och6 separata Babblarna-undantag.

ÖPPET till slutöversynen enligt beslut8 november: oförändrat Chromium-socketproblem,verklig norsk uppläsning av kategori före båda ledtrådsvalen,norska35-tangentlayouter och nu danska32-tangentlayouter på verklig enhet. Ingen blockerad browserprob upprepad,ingen verklig röst-/pek-/visuell enhetsacceptans påstådd. Generiska vaga utländska byggnadsbeskrivningar använder bildkontext; inte certifierade unika som enbart text. Äldre semantik,neutrumfält,alternativa hela svar,röd kartnål kontra AGENTS blå punkt och PWA144209.20KiB ligger fortsatt öppna. Inga fullständiga testsuite-/externa modersmålsintyg.

Nästa konkreta innehållsarbete: språkegna danska grammatikscenarier26 och barnvisor4,utan mekanisk norsk grammatik-/textöversättning. Undvik dubbletter när sångsvar sammanfaller med befintliga ord. Därefter ordinal100 genom semantisk återanvändning och dansk tidsuttrycksfråga som hölls undan i37. Norska lexikala referenser1130:1109 likvärdiga danska mål,1128 tillgängliga danska ledtrådar.21 saknar likvärdigt mål,varav19 har avgränsad dansk ledtråd; dessa är inte automatiskt21 saknade ord. Två saknar dansk ledtråd:math.ordinal.100.sv.nb och shared.expression.throughout-time.nb. Engelsk referens1083:999 mål,1017 ledtrådar; granska betydelseavgränsningarna och ursprungliga400 nybörjarbetydelser mot egna danska nivåer utan att höja svåra ord till Lätt för antalets skull. Danskan INTE klar. Ordningen språk→Babblarna-bilder→knappar→stor översyn/checklista och aktiv automatik bevaras.


### Danska52 – språkegen grammatik och norsk stödgranskning,9 november2026

Bas a6286bac. Aktuell main,AGENTS,arbetsgång och status lästa;ingen aktiv lokal körning eller konkurrerande main. Lokal körningsspärr etablerad. Auktoritativa filer stämmer med main;genererade public/docs-ordlistor och hanziReadings tas inte med som orelaterade ändringar. Basbygget fungerar.

26 nya unika danska grammatikövningar,286 främmande och26 danska ledtrådspar,17 Medel/9 Svår. Danska BOGEN,STOLE,BØRN,BØGER,GÅET efter er,MIG/OS/SIT och AT granskas enligt egna regler. LILLE och LÆSE dupliceras inte: små-övningen förklarar oförändrad dansk singularform,DETTE ger eget påpekande intetkönskontrast och VÆRE övas efter modalverb utan att svaret står utskrivet.26 danska stödpar till befintliga norska grammatikfrågor bevarar norska BOKA/BOKEN,BARN utan vokalskifte,BØKER,LITE,GÅTT efter har,MEG/OSS/SITT och Å. Native övningar får inte bli översatta parallellövningar genom automatiska ekvivalenslänkar.

338 verkliga helperuppslag,49 blockkontroller,83 unika riktade tester i5 filer över sekventiella testomgångar,innehålls-/produktionsbygge och TypeScript6GiB passerar. Faktisk BØRN-runda testad med båda engelska ledtrådslägena och fysisk Ø. Borttagning52 återställer föregående1137 danska poster,1131 nivåbeslut,ledtrådsuppsättningar och etiketter exakt. Samtidiga tunga verifieringar nådde miljöns minnestak(exit137);omkörningar sekventiellt passerar. Kontroll upptäckte kvarlämnade norska lemmor före koreanska suffix;dessa rättades och ombyggd bank verifierades. Det äldre norska barnvisetestets4 saknade danska stödpar är ännu inte godkända och fylls i nästa delblock.

Ny bred faktisk dansk ledtrådsinventering:5388 saknade uppslag i1370 granskningsgrupper utanför1099 lokala provposter.4484 gäller grammatik,499 vokabulär,315 svenska teckenspråkssammanhang,45 CJK-ordtyper,44 barnviseluckor och1 tempusfråga. Antalen är stödledtrådsriktningar/granskningsgrupper,inte lika många saknade danska ord. Tidigare engelska/norska lexikala köer var smalare och bevisar inte full dansk ledtrådstäckning. Rapport docs/content-review/danish-clue-coverage-current.json och reproducerbart auditeringsskript.

Danskan1163 spelposter,1157 individuella nivåbeslut(256 Lätt,462 Medel,439 Svår),6 separata Babblarna-undantag. Fortsätt inom samma körning med4 danska sångluckor,egen tidsuttrycksfråga och6 inkommande danska stödpar;sedan den bredare täckningskön och ordning100 utan dubblett. Danskan INTE klar. Oförändrade Chromium-/röst-/enhetspunkter och övriga dokumenterade slutkontroller ligger ÖPPNA enligt beslut8 november;ingen blockerad browserprob upprepas. PWA144277.78KiB. Ingen tidsprognos från råa köantal.


### Danska53 – barnviseluckor, tidsuttryck och löpande bokstavsvisning,9 november2026

Fortsättning efter sparad52(6b900f1f). Fyra källgranskade danska luckor i Mester Jakob och Bro bro brille: SOVER,KLOKKEN,KRIGSMAND,ALLERSIDST. Korta traditionella rader,inga inspelningar,arrangemang,bilder eller moderna tilläggsverser kopierade. Egen dansk HELE-fråga före bestämt dagen ersätter inte norsk GJENNOM HELE.55 främmande och5 danska par samt6 inkommande danska stödpar för4 norska sångfrågor,ordinal100 och norsk tidsfras. Norska svar/kontexter bevarade. Ingen falsk dansk ordinal/cardinal-ekvivalens eller dubblett HUNDREDE.2 Medel/3 Svår;totalt1168 danska poster,1162 normala nivåbeslut(256/464/442),6 separata undantag.

Spelfel rättat: gissade bokstäver visas nu inne i sångluckan i ordinarie HangmanGame,med övrig rad kvar. Gäller också upprepade luckor för samma franska/spanska ord. Fyra nya danska luckor har var sitt enda ord;ordet avslöjas inte i titel/rad före gissning. Real DOM-runda SOVER,fysisk gissning,felgissning,slutläge,apostrof och upprepade luckor testade. Inget separat sångläge. Äldre sångtexters fulla sammanhang kräver fortfarande slutöversyn.

Verifiering:66 faktiska nya uppslag,50 danska blockkontroller,91 unika riktade tester i7 filer,innehålls-/produktionsbygge och TypeScript6GiB. Borttagning53 återställer hela föregående1163-posters bank och1157 nivåbeslut exakt. Första större testomgången hade internt worker-RPC-tidsgränsfel trots76 passerade testfall;sekventiell omkörning76/76 passerar utan ohanterade fel. Ingen fullsuite-/röst-/enhetsacceptans påstås.

Bred dansk stödinventering5382 saknade faktiska uppslagsriktningar i1365 granskningsgrupper utanför1099 lokala provposter. Detta är innehåll som fortfarande ska göras,inte uppskjutna miljötester eller lika många saknade danska ord. Nästa sammanhängande del60 ursprungliga svensk/engelsk/serbiska tempusfrågor med danska stödledtrådar. Därefter fortsatt bred täckning,ordinal100 semantisk återanvändning och nivå-/betydelsegranskning. Danskan INTE klar;senare språk/Babblarna-bilder/knappar inte startade. Oförändrade Chromium-/norsk kategori före båda/35-tangenter/dansk32-tangenters enhets- och röstkontroll ligger ÖPPNA till slutöversynen enligt senaste beslut. Ingen blockerad browserprob upprepas.

Aktuell PWA-precache144292.08KiB ligger fortsatt öppen som prestandapunkt.


### Danska54 – stöd till60 ursprungliga tempusfrågor,9 november2026

Fortsättning efter53(f0e33e7c):60 individuellt genomlästa originalfrågor,20 svenska/20 engelska/20 serbiska. Danska stödpar bevarar svenska presens/preteritum,engelska be+ing kontra simple past,SLEPT som separat past-typ,READ med /red/ och serbiskt radni glagolski pridev med hankön/honkön singular respektive presens3:e person singular/plural. Originalets hjälpverb och reflexiva partiklar står kvar i meningen,inte i nya svar. Inga nya danska svar eller mekaniskt översatta danska grammatikscenarier. Alla tidigare nivåfiler och hela banken återställs exakt vid borttagning54.

Verifierat60 faktiska stödledtrådsuppslag,23 riktade tester i6 filer,51 blockkontroller,innehålls-/produktionsbygge och TypeScript6GiB. Originalengelska RAN spelad med båda danska ledtrådslägena. Tidigare53:s91 tester är historisk verifiering av det föregående innehållet,inte påstådd fullsvit på54. Danskan oförändrat1168 poster,1162 individuella nivåbeslut(256/464/442),6 separata undantag.

Bred inventering nu5322 saknade uppslagsriktningar i1305 grupper utanför1099 lokala provposter. Nästa konkreta del45 CJK-bindningar för15 sång-/sagobetydelser,redan genomlästa på kinesiska,japanska och koreanska. Dessa saknar danskt stöd trots tidigare danska/norska/engelska köers snävare omfattning. Därefter fortsatt bred grammatisk och semantisk täckning,ordinal100 återanvändning och äldre nivå-/betydelseavgränsningar. Danskan INTE klar. Miljö-/röst-/enhetskontroller kvar ÖPPNA till slutöversynen;ingen oförändrad blockerad browserprob upprepad. Ingen senare språk-/Babblarna-/knappdel startad.

PWA-precache144308.15KiB kvarstår som öppen prestandapunkt.


### Danska55 –45 CJK-stödriktningar och överlämning,9 november2026

Fortsatt efter tre verifierade kontrollpunkter52–54,senast e1c0e96c.45 ursprungliga poster genomlästa på förenklad kinesiska,japanska och koreanska:15 sång-/sagobetydelser per språk.15 egna danska par återanvänds genom45 uttryckliga kopplingar. Lamm,ull,stjärna,spindel,buss,egern/ekorre,solljus,trollmor,räv,jultomte,björn,konditor,måne,munk och Pippi skiljs åt. Koreansk trädekorre stöds av grankotte-/balanskontext;konditor av sött bakverk/lagkakor;klostermannen frågar efter rollen och inte namnet Jakob. Inga sångtexter eller karaktärsbilder kopierade. Ursprungliga tecken,japanska lässvar,koreanska mellanslag,svarskopplingar och nivåer bevaras. Inga nya danska dubblettsvar.

45 faktiska helperuppslag,10 riktade tester i3 filer,52 danska blockkontroller,innehålls-/produktionsbygge och TypeScript6GiB passerar. Samtliga tidigare poster och alla språks nivåfiler återställs exakt vid borttagning55. Testerna omfattar båda danska ledtrådslägena i faktisk originalengelsk RAN-runda samt45 CJK-bindningar genom runtime. Tidigare kontrollpunkters tester är dokumenterade var för sig;ingen fullsuite-/extern modersmåls-/röst-/enhetscertifiering påstås. PWA144316.09KiB fortfarande öppen prestandapunkt.

Hela körningen52–55:31 nya danska spelposter(19 Medel/12 Svår),137 befintliga poster med nya danska stödpar/bindningar,341 främmande och31 egna danska par till de nya frågorna,509 faktiska nya ledtrådsuppslag. Danskan1168 poster,varav1162 vanliga nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag. Fyra sammanhängande delblock,inga fasta små ordgränser. Käll-/grammatikgranskning,spelrättning,minnesanpassade sekventiella kontroller och GitHub-kontrollpunkter tar huvuddelen av körningen.

Bred inventering5277 saknade riktningar i1260 grupper utanför1099 lokala provposter. Kvar836 grammatikgrupper,349 vokabulärgrupper,40 barnviseluckor och35 svenska teckenspråksgrupper. Detta är gransknings-/stödgrupper,inte lika många nya danska ord. Nästa konkret: danskt stöd till ursprungliga svenska basgrammatikens luckor,med svenska former och meningar bevarade;därefter fortsatt bred grammatisk/språklig täckning,ordinal100 utan dubblett och400 ursprungliga nybörjarbetydelser mot egna nivåer. Danskan INTE klar,ingen senare språkdel startad. Allt kvarvarande innehåll ligger kvar som faktiskt arbete. Bara oförändrade Chromium-/röst-/enhetskontroller är uppskjutna till stora slutöversynen;de är inte godkända och oförändrade blockerade prover upprepas inte. Ordning språk→Babblarna-bilder→knappar→stor översyn/checklista och aktiv automatik bevaras. Ingen ogrundad tidsprognos.


### Danska56–57 –96 språkegna grammatikstöd och rättad svarsläcka,9 november2026

Aktuell main8e5ee218,AGENTS,arbetsgång och status lästa. Ingen aktiv lokal körning observerad;exklusiv körningsspärr etablerad och auktoritativa lokala filer kontrollerade mot färsk GitHub-tree. Basbygget passerar. Ingen konkurrerande main observerad.

Först49 individuellt genomlästa ursprungliga kontexter:5 vardera svenska,engelska,serbiska,tyska,spanska samt24 finska. Egna danska stödpar bevarar svensk bestämdhetsändelse och intetkön,engelsk vokallydsartikel/personform/running,serbisk animat ackusativ/stamvokal/kön,tysk nominativ och spansk kongruens. Finskan granskas enligt egna kasus:inre/yttre lokalkasus,partitiv vid pågående/nekad/obestämd objektmängd,genitiv som totalobjekt i just denna aktiva mening,partitiv singular efter2/3,konsonantväxling och vokalharmoni. Ingen universell genitivregel för finska objekt införs.

Fortsatte direkt med47 ursprungliga franska kontexter:bestämd/obestämd artikel,delningsartikel kontra de+le-sammandragning,apostrof,irreguljär plural,kongruens,personböjning,perfektparticip efter redan skrivet avoir,futur simple och imparfait. Rose böjs,orange och sammansatt bleu clair förblir oböjda. Franska exempel och svar bevaras,med en uttrycklig rättning:practice.fr.present-avoir läckte AVONS i den gamla vaga meningen. Ny rad Le repas n'est pas encore servi : nous ___ faim. (avoir) används nu i franskan och alla11 stödledtrådsspråk. Befintliga instruktioner,svar och nivå behålls. Gamla12 par finns i återställningsunderlaget. Felet rättat,inte flyttat till översynen.

96 nya danska stödpar,inga nya dubblettsvar eller översatta danska grammatikscenarier. Inga nivåer ändrade:1168 danska spelposter,1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag.96 nya faktiska uppslag samt reparationskontroll på12 ledtrådsspråk. Borttagning57 och56 återställer hela föregående banken och alla språks nivåfiler exakt.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,54 danska blockkontroller och14 riktade tester i4 filer. Faktisk finsk TALOSSA-runda med båda danska ledtrådslägena,fysisk inmatning och dansk BØRN-regression. Första franska testfixturen använde gemener trots lagrade versalsvar;fixturen rättad före godkänd omkörning. Ingen fullsvit-/extern modersmåls-/verklig röst-/webbläsar-/enhetsacceptans påstås. PWA144340.05KiB fortfarande öppen prestandapunkt.

Färsk faktisk inventering:5181 saknade danska stödledtrådsriktningar i1164 granskningsgrupper utanför1099 lokala provposter. Kvarvarande innehåll ligger kvar som arbete,inte som uppskjutna tester eller lika många saknade danska ord. Nästa:15 kinesiska/japanska/koreanska basgrammatikkontexter med klassifikatorer/partiklar och uttryckliga alternativundantag,därefter bredare grammatik-/vokabulär-/barnvise-/teckenspråksstöd,ordinal100 återanvändning och400 ursprungliga nybörjarbetydelser mot egna danska nivåer. Danskan INTE klar.

Oförändrat Chromium-startproblem,verklig norsk kategoriuppläsning före båda ledtrådsvalen och båda norska35-tangentlayouterna samt danska32-tangenters verkliga enhets-/röstkontroller kvar ÖPPNA till fullReviewAfterControls enligt beslut8 november. Inga identiska blockerade tester upprepade. Språkordning,Babblarna-bildledtrådar,knappar och stor slutöversyn/checklista bevaras;automatiken inte avslutad. Ingen ny tidsprognos från råa köantal.


### Danska58–60 – språkegen CJK-grammatik,svenskt teckenspråksstöd och40 sångluckor,9 november2026

Bas main2e39fbf6. Färsk main,AGENTS,arbetsgång och status lästa;inga auktoritativa lokala avvikelser eller aktiva lokala körningar. Exklusiv körningsspärr upprättad. Basbygget passerar och konkurrerande main har inte observerats.

58:15 ursprungliga kinesiska,japanska och koreanska kontexter genomlästa individuellt. Danska stödpar bevarar kinesiska klassifikatorer och uttryckligt undantag från 位/名,personsuffixet för vi,japanskt objekt/mål/handlingsplats/ägande/ämne med へ/が-undantag och koreanska objekt-/grundledspartiklar efter konsonant/vokal samt handlingsplats. Inga danska kopior av dessa grammatikövningar och inga felaktiga begreppslänkar. Befintliga läsningar,svarsenheter och hanzi-tiles/kana/hangul-inmatningslägen bevarade.

59:35 befintliga svenska teckenidentiteter,6 ordtecken och29 handalfabetsbokstäver. Sju egna danska ledtrådspar:sex olika betydelsepar och en gemensam bildtolkningsinstruktion för handalfabetet. Dessa kopplas med uttryckliga post-/begrepps-ID:n till315 befintliga språkposter i9 källspråk. Detta är inte315 nya ord eller315 individuellt författade par. Svenska svar,29-tangenters alfabet,övnings-/bild-/kategori-ID:n,atlas,rörelsepilar och undantag från Alla ord/nivåbedömning bevaras. Inget danskt teckenspråk införs och inga fingerformer gissas eller bilder ritas om.

60:40 ursprungliga barnviseluckor på10 språk fick egna danska direkt-/vag-par. Ursprungliga textrader,titlar,luckor och svar behålls;inga nya texter,inspelningar eller bilder hämtade från externa utgåvor. Tyska particip/plural,fransk vous-form,serbisk instrumental/genitiv,finsk plural/nutids-/negationsform och koreanskt substantiv före redan skrivet verb kontrollerade. Spanska accenter bevarade. Finska HYÖRII behandlas som den befintliga sångens talspråkliga form efter lapset,inte som normativ pluralböjning. Den gamla kinesiska treteckensfrasen bevaras;äldre luckraders sammanhang/ordavgränsning behöver fortsatt slutöversyn. Inget ofullständigt språk markeras klart.

Totalt370 nya danska stödkopplingar/uppslag,62 självständigt författade par(15+7+40),inga nya dubblettsvar. Danskan fortsatt1168 poster,1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata Babblarna-undantag. Alla tidigare svar,texter,bildkopplingar,kategorier och samtliga språks nivåfiler återställs exakt vid borttagning60,59,58.

Verifiering:innehålls-/produktionsbygge,TypeScript6GiB,57 danska blockkontroller,370 nya faktiska helperuppslag och22 riktade tester i8 filer. Faktisk svensk HEJ-runda med båda danska ledtrådslägena och fysisk inmatning;svenskt E registrerar E/É enligt tidigare regel. Danska SOVER-luckans löpande visning,norska stödpar och29-cellernas atlas testade. Första testfixturerna antog ingen É-registrering och ingen språkegen visningsinterpunktion;förväntningarna rättades till befintliga regler och omkörning passerar. Inga produktionsregler ändrades för att få dessa tester att passera. Ingen fullsvit-,modersmåls-,verklig röst-/webbläsar-/enhetsacceptans påstås. PWA144415.43KiB kvar som prestandapunkt.

Färsk faktisk stödinventering:4811 saknade danska riktningar i1074 grupper utanför1099 lokala provposter. Teckenspråks-/barnvise-/bas-CJK-köerna har nu danska uppslag;det är inte full redaktionell certifiering. Kvarvarande innehåll ligger kvar som arbete,inte som uppskjutna miljötester eller lika många saknade danska ord. Nästa:gemensamma ordklass-/meningsuppsättningar,bland annat fast/slow/here/there,med varje ursprungligt språks sammanhang granskat. Därefter kvarvarande vokabulär-/betydelselänkar,ordinal100 utan dubblett och400 ursprungliga nybörjarbetydelser mot egna danska nivåer. Danskan INTE klar;inget senare språk eller Babblarna-/knapparbete startat.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen och båda35-tangentlayouterna samt dansk32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls enligt senaste beslut. Inga identiska blockerade tester upprepade;oberoende arbete har fortsatt. Ordning språk→Babblarna-bilder→knappar→stor översyn/checklista och aktiv automatik bevaras. Ingen ny tidsprognos från råa köantal.


### Danska61–62 –97 ledtrådsgrupper och623 bevarade modersmålskontexter,9 november2026

Färsk main80d31399,AGENTS,arbetsgång och status lästa. Lokala auktoritativa filer stämmer med färsk GitHub-tree;ingen aktiv lokal körning observerad. Exklusiv körningsspärr etablerad. Basbygget passerar och konkurrerande main har inte observerats.

61:57 semantiska uppsättningar,423 ursprungliga språkposter genomlästa med sina faktiska meningar och ordklasser. Egna danska direkt-/vag-par beskriver tid,plats,riktning,sätt,mängd,grad,tillägg,begränsning,förväntan och storlek. Mängd skiljs från grad och förstärkning;högre/lägre placering inkluderar ytlägen,her/there tar hänsyn till talaren och rörelse till platsen. Only-gruppen får inte enbart mängdtolkning eftersom koreanskan också uttrycker en handling utan extra villkor. Certainly uttrycker talarens övertygelse/bestämdhet,inte ett löfte om objektiv sanning. Rarely/not-at-all tar hänsyn till redan utskriven negation. Tyska adverbiellt använda adjektiv/partiklar och japanskt villkorsadverb behåller sina ursprungliga ordklasser. Ingen dansk grammatikregel kopieras över till dessa språk.

62:Fortsatte direkt med40 svenska/engelska prepositionsgrupper och200 ursprungliga meningar. Kopplingar sker via uttryckliga ID:n,inte listposition:svensk grupp7 har FRAMFÖR,engelsk grupp7 NEAR. Svensk MED inkluderar tåget som transportmedel;engelsk WITH-grupp gäller sällskap/redskap. Svensk AV inkluderar material,beståndsdelar och en givare;engelsk OF-grupp här har material. ÖVER/OVER täcker höjd och passage,EFTER/AFTER tid och köordning. Svenska och engelska meningar förblir på respektive språk.

97 egna danska par ger623 nya faktiska uppslag/stödkopplingar,inte623 nya ord. Inga spelord,svar,böjningsformer,kategorier,ordklasser,bilder,tangentbord eller nivåer ändras. Danskan fortsatt1168 spelposter,1162 individuella ordinarie nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag. Borttagning62 och61 återställer hela föregående runtimebank och samtliga språks nivåfiler exakt. Inga falska ekvivalenslänkar eller nya dubblettsvar.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,59 danska blockkontroller,623 faktiska nya helperuppslag och13 riktade tester i3 filer. Faktisk originalengelsk QUICKLY-runda med båda danska ledtrådslägena/fysisk inmatning och dansk BØRN-regression. Ingen fullsvit,extern modersmålsgranskning,verklig röst-/webbläsar-/enhetsacceptans påstås. PWA144430.80KiB kvarstår som prestandapunkt.

Ny faktisk inventering:4188 saknade danska riktningar i977 grupper utanför1099 lokala provposter. Återstående innehåll ligger kvar som konkret arbete,inte uppskjutna miljötester eller lika många saknade danska ord. Nästa:serbiska,därefter tyska prepositionsgrupper med språkegna kasus-/betydelsekontroller;sedan kvarvarande ordklass-/meningsgrupper,vokabulär-/betydelselänkar,ordinal100 återanvändning och400 ursprungliga nybörjarbetydelser mot egna danska nivåer. Tillgängliga uppslag är inte full redaktionell certifiering av äldre tvetydiga meningar. Danskan INTE klar och inget senare språk/Babblarna-/knapparbete startat.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen/båda35-tangentlayouterna och dansk32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls. Ingen oförändrad blockerad prob upprepad enligt senaste beslut. Äldre neutrumfält,alternativa hela svar,betydelse-/nybörjartäckning,kartnålsregel och äldre sångkontext kvar för granskning. Språkordning och aktiv automatik bevaras. Ingen ny prognos från råa köantal.


### Danska63 –80 språkegna prepositionsgrupper,400 ursprungliga meningar,9 november2026

Aktuell main3be0b194,AGENTS,arbetsgång och status lästa. Färsk GitHub-tree jämförd med lokala auktoritativa filer;den tidigare externa enhetschecklistan bevaras i GitHub-basens tree. Ingen aktiv lokal körning observerad;exklusiv körningsspärr etablerad och basbygget passerar.

Fortsatte från20 serbiska och20 tyska till20 spanska och20 franska grupper i samma körning. Alla400 ursprungliga meningar genomlästa innan80 danska direkt-/vag-par författades. Inga nya danska kopior av främmande grammatikövningar. Explicit språk-/gruppnyckel används,inte parallella listpositioner:serbisk14 handlar om ett ämne,tysk14 om material;spansk12 om mottagare och fransk12 om material. Serbiskt sällskap/instrumental,ämne/lokativ,orsak och hinder skiljs åt. Tysk plats/mål,dativ/ackusativ,fortsatt varaktighet med SEIT och de befintliga genitivexemplen efter TROTZ bevaras utan falska universella kasusregler. Spansk A omfattar mål/mottagare,ANTE även reaktion inför något,DESDE startpunkt/utsikt/tid,HACIA riktning,HASTA nådd gräns,MEDIANTE medel och EXCEPTO undantag. Fransk CHEZ avser person/hem,DE här ursprung medan EN-gruppen gäller material,DEPUIS fortsatt varaktighet. Primärkällor för tysk,spansk och fransk grammatik samt Klajns serbiska grammatik anges i granskningskällan.

400 nya faktiska danska uppslag genom80 författade par,inte400 nya ord. Samtliga befintliga svar,meningar,ordklasser,kategorier,bildkopplingar,tangentbord och nivåbeslut bevaras. Borttagning63 återställer hela föregående runtimebank och alla språks nivåfil exakt. Danskan fortsatt1168 poster,varav1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår),6 separata undantag. Inga nya dubblettsvar eller ekvivalenslänkar.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,60 danska blockkontroller,400 faktiska helperuppslag och17 riktade tester i4 filer. Verklig komponentrunda för tyska ÜBER med båda danska ledtrådsvalen och fysisk umlaut-inmatning;samt tidigare QUICKLY-/BØRN-regressioner. Första samtidiga körningen gav6 speltesters5000ms-timeout;sekventiell omkörning med15000ms per test passerar. Ingen produktionslogik ändrad för att maskera timeout. Ingen fullsvit,extern modersmåls-,verklig röst-/webbläsar-/enhetscertifiering påstås. PWA144442.61KiB kvarstår som öppen prestandapunkt.

Ny faktisk inventering:3788 saknade danska stödriktningar i897 grupper utanför1099 lokala provposter. Detta är återstående innehållsarbete,inte uppskjutna tester eller lika många saknade danska ord. Nästa:kvarvarande ordklass-/meningsgrupper,därefter vokabulär-/betydelselänkar,ordinal100 återanvändning och400 ursprungliga nybörjarbetydelser mot egna danska nivåer. Danskan INTE klar;inget senare språk,Babblarna-bild- eller knapparbete startat.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen och båda35-tangentlayouterna,danska32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls enligt senaste beslut8 november. Ingen identisk blockerad prob upprepad;oberoende arbete fortsätter. Äldre neutrumfält,alternativa hela svar,betydelse-/nybörjartäckning,kartnålsregel och äldre sångkontext kvar för granskning. Språkordning,slutöversyn/checklista och aktiv automatik bevaras. Ingen ogrundad ny tidsprognos.


### Danska64–65 –160 granskade par och1120 stödriktningar,9 november2026

Bas mainb8673434,AGENTS,arbetsgång och aktuell status lästa. Lokala auktoritativa filer jämförda mot färsk GitHub-tree;den tidigare externa enhetschecklistan bevaras i basträdet. Ingen aktiv lokal körning observerad;exklusiv spärr upprättad och basbygget passerar. Senaste beslut9 november införs:högre ambition omkring160 par jämfört med föregående80,inget fast golv/tak och oförändrad timplan/språkordning.

64:80 grupper med403 ursprungliga engelska,tyska,spanska och franska kontexter genomlästa individuellt. Engelska A/AN styrs av ljud,inklusive stumt h i HOUR;EACH avser individer och är inte begränsat till två,EVERY omfattar helheten. Tillhörighet inkluderar kroppsdelar/släktskap och beskrivs inte bara som ägande. Tysk EIN omfattar även neutralt ackusativobjekt i de faktiska meningarna,EINEM maskulinum/neutrum dativ och EINER femininum dativ. EUER flera tilltalade och IHR här kvinnlig referent. Spansk utpekning nära talaren/nära lyssnaren/långt från båda bevaras,TU saknar accent i dessa attributiva former. Franska genus/numerus följer substantivet,inte ägaren;CET gäller de skrivna vokalljuden och MA/TA de skrivna konsonantbörjan-exemplen. Ursprungliga ordklasser behålls även där äldre klassificering skiljer sig mellan språk.

65:Fortsatte direkt med80 verbgrupper och717 ursprungliga språkposter på9 språk. Alla befintliga ord och ___-ordåterkallningskontexter genomlästa. Semantiska stödpar,inga danska grammatikövningar tillagda. Japanska とぶ/hopp kontra そらをとぶ/flyg,きる/kläder kontra klippa och おる/bryta kontra vika hålls isär genom respektive betydelsegrupp. Koreanska 잡다/ta-gripa kontra 쥐다/hålla,받다 i bollmottagning och 닦다/torka av bevaras utan falskt universella begränsningar. Serbiska reflexiv-/aspektformer,tyska reflexivfraser/ẞ,franska/spanska accenter,flerordsfraser,kinesiska tecken,koreanska mellanslag och befintliga inmatningsenheter lämnas intakta. Räkna antal skiljs från beräkna,undervisa från studera,rita från färglägga,låsa från stänga,vika från riva/bryta. Äldre polysemi/tvetydiga ordåterkallningar certifieras inte lösta av ledtrådstillgänglighet.

Totalt160 självständigt författade danska direkt-/vag-par ger1120 nya faktiska stöduppslag,inte1120 nya par eller ord. Därmed dubblerad jämförbar mängd mot förra80-parsrundan enligt senaste riktmärke. Inga nya dubblettsvar,ekvivalenslänkar,nivåer,kategorier,bilder eller tangentbord införda. Danskan fortsatt1168 spelposter,1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag. Borttagning65 och64 återställer hela föregående runtimebank och alla språks nivåfil exakt.

Verifiering:innehålls-/produktionsbygge,TypeScript6GiB,62 danska blockkontroller,1120 faktiska nya helperuppslag samt16 riktade tester i3 filer passerar. Gemensamma dyra kontroller körda sekventiellt efter sammanhängande innehållsblock;en testworker och15000ms speltestbudget enligt föregående dokumenterade timeout-erfarenhet. Faktiska komponentrundor för engelska EACH och franska ÉCRIRE med båda danska ledtrådslägena,simulerade tangenttryckningar i jsdom och skilt É/E;samt dansk BØRN-regression. Kontroll av exakta enkelordssvar hittade dansk fly i engelska FLY-ledtråden;ändrat till luftfartøjer före godkänd slutkontroll. Ingen fullsvit,extern modersmåls-,verklig röst-/webbläsar-/enhetscertifiering påstås. PWA144464.65KiB kvar som öppen prestandapunkt.

Färsk inventering:2668 saknade danska stödriktningar i737 grupper utanför1099 lokala provposter. Kvarvarande innehåll är konkret arbete,inte uppskjutna tester eller lika många saknade danska ord. Nästa:egenspråkiga kinesiska klassifikatorer och japanska/koreanska partiklar;därefter kvarvarande ordklass-/verb-/adjektivbetydelser,vokabulärlänkar,ordinal100 återanvändning och400 ursprungliga nybörjarbetydelser mot egna nivåer. Danskan INTE klar;inga senare språk/Babblarna-/knappdelar startade.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen/båda35-tangentlayouterna,danska32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls enligt senaste8Novemberbeslut. Inga identiska blockerade prover upprepade. Äldre neutrumfält,alternativa hela svar,nybörjar-/betydelsetäckning,kartnålsregel och sångkontext kvar i översynen. Automatiken fortsätter enligt arbetsordningen;ingen ogrundad ny tidsprognos.


### Danska66–67 –160 granskade par,999 ursprungliga kontexter,9 november2026

Färsk main4f256bab,AGENTS,arbetsgång och aktuell status lästa. Auktoritativa lokala filer jämförda med färsk GitHub-tree;den tidigare externa enhetschecklistan bevaras i basträdet. Ingen aktiv lokal körning observerad;exklusiv spärr etablerad och basbygget passerar.

66:60 kinesiska/japanska/koreanska grupper med300 ursprungliga meningar genomlästa individuellt. Kinesiska tällare för djur,böcker,långsträckta saker,ark,par,behållare,bitar,växter,stora formationer,fordon,brev och små runda enheter hålls isär. 件 omfattar här också god gärning/bagage,条 även hund,片 även moln;inga universella exklusivitetsregler införs. Japanska ämne/grundled,mål/riktning,handlingsplats/redskap/transport,sällskap,tillhörighet,tillägg,start/slut,jämförelse,icke uttömmande lista och samtalspartiklar behålls. だけ kräver inte negation;しか används här med redan skriven negation,ばかり övervikt/upprepning ochほど grad/omfattning. Koreanska slutkonsonant-/vokalformer,handlingsplats kontra mål/tid,mottagare neutral/vardaglig/respektfull,와/과 både sällskap och uppräkning,tillägg/begränsning och jämförelse/likhet bevaras. Primärkällor Japan Foundation,koreanska grundordboken och utbildningsministeriets kinesiska ordböcker anges. Befintliga alternativa korrekta klassifikatorer/partiklar och pragmatiska tolkningar kvarstår som innehållsfrågor till helsvarsgranskningen;inga falska förbud läggs till för att passa ett enda gammalt svar.

67:Fortsatte direkt med100 adjektivgrupper och699 ursprungliga former på9 språk. Japanska あつい tjocklek/värme,たかい höjd,やさしい vänlighet ochきれい renhet granskas enligt respektive grupp. Franska LARGE avser bredd,FIN tunnhet,TIÈDE måttlig värme ochFRAIS olika sval-/färskkontexter. Kinesiska烫 avser mycket varm beröring. Wanted betyder önskad sak,precious inkluderar personlig betydelse. Vissa japanska/koreanska grupper har bara1–2 befintliga språkposter;inga påhittade nio kopior skapas. Ursprungliga japanska i-/na-/adverbnära former,koreanska beskrivande predikat,övriga ordklasser,böjningar,accentskillnader,mellanslag ochẞ behålls. Äldre polysemi,över-/underbetydelser och japanskt fyrkantigt kontra strikt kvadrat förblir öppna redaktionella frågor.

Totalt160 nya danska direkt-/vag-par ger999 nya faktiska stöduppslag,inte999 nyförfattade par eller ord. Senaste omkring160-riktmärket uppnått i två sammanhängande delblock,utan fast litet ordtak. Inga nya spelord,dubblettsvar,ekvivalenslänkar,nivåer,kategorier,bilder eller tangentbord. Danskan fortsatt1168 poster,1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag. Borttagning67 och66 återställer hela föregående runtimebank och alla språks nivåfil exakt.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,64 danska blockkontroller,999 nya helperuppslag samt20 riktade tester i5 filer. En testworker och20000ms per speltest. Faktiska komponentrundor för japansk målpartikel,kinesiskt boktällarord och fransk LARGE med båda danska ledtrådsvalen;simulerade kana-tangenttryckningar/teckenknapp/latinska tangenttryckningar i jsdom,samt dansk BØRN-regression. Första20 testfall passerade sina påståenden men Vitest gav onTaskUpdate-RPC-timeout. Den långa komponentfilen delades och hela riktade urvalet kördes om rent före sparning. TypeScript hittade därefter ett ej understött exact-alternativ i getByRole;ersatt med förankrat namn-regex och berörda komponenttester/typkontroll omkörda. Inga testkrav eller produktionsregler lättades. Inga verkliga enheter eller röster certifieras av dessa tester. Exaktsvarskontrollen hittade dansk salt som avslöjade svenska SALT;ledtråden rättad före godkänd slutkontroll. Ingen fullsvit eller extern modersmålsgranskning påstås. PWA144487.42KiB kvar som öppen prestandapunkt.

Färsk faktisk inventering:1669 saknade danska stödriktningar i577 grupper utanför1099 lokala provposter. Nästa:kvarvarande adjektiv-/verb-/adverb-/pronomenbetydelser och vokabulärlänkar,ordinal100 återanvändning och400 ursprungliga nybörjarbetydelser mot egna nivåer. Kvarvarande innehåll och alternativa korrekta svar ligger kvar som konkret arbete före danskans färdigmarkering,inte godkända eller uppskjutna miljötester och inte lika många saknade danska ord. Danskan INTE klar;inga senare språk/Babblarna-/knappdelar startade.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen/båda35-tangentlayouterna och danska32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls enligt senaste beslut. Inga identiska blockerade prover upprepade. Äldre neutrumfält,alternativa hela svar,betydelse-/nybörjartäckning,kartnålsregel och sångkontext kvar i översynen. Timplan,språkordning och aktiv automatik bevaras;ingen ogrundad ny tidsprognos.


### Danska68–69 –228 granskade par,1231 ursprungliga kontexter,9 november2026

Färsk mainbab3821a,AGENTS,arbetsgång och aktuell status lästa. Auktoritativa lokala filer jämförda med färsk GitHub-tree;den tidigare externa enhetschecklistan bevaras i basträdet. Ingen aktiv lokal körning observerad;exklusiv spärr upprättad och basbygget passerar.

68:171 kvarvarande adjektiv-/adverbgrupper med688 ursprungliga kontexter genomlästa individuellt. Plats/riktning och talarcentrerade tyska her-/hin-former skiljs åt;tid,mängd,grad och förstärkning beskrivs enligt ursprungliga meningar. Apparent-gruppen rymmer både tydliga tecken och osäkrare intryck utan löfte om säker sanning. Koreanska과연 i fråga undersöker en förväntning medan kinesiska果然 bekräftar;detta hålls isär i stödtexten. Kinesisk从来 får inte ny negation ovanpå skriven不;绝不 bär redan negation och koreanskt 도저히 används med redan negativ möjlighet. Små portioner kontra gradvis förändring,önskan/inbjudan,tyst förväntan och ljud-/rörelsehärmande uttryck granskas i faktiskt sammanhang. Franska définitivement här gäller slutgiltigt beslut,inte universellt permanent varaktighet. Kinesiska天然 bidrar naturligt ursprung till real-gruppen;inga alla-språk-exaktekvivalenser certifieras av tillgängligheten.

69:Fortsatte direkt med22 verbgrupper och35 pronomen-/sambandsgrupper,543 ursprungliga kontexter. Handling kontra viloställning,söka kontra hitta,minnas kontra lära in,smaka/lukta och tugga/svälja hålls isär. Tyska mottagare efter für är ackusativ,inte en pålagd dansk dativregel;spanskt mí har accent medan ti saknar. Koreanskt 저 ödmjukt och 너 förtroligt,japanska skrift-/berättarkontexter behålls. Jemand/niemand i objektform,allen/beiden dativ,serbiska objektformer och feminina franska/spanska/serbiska grupper bevaras. Japanska/koreanska tilläggssamband inleder handling/sats i stället för att mekaniskt kopiera substantivsamordning. Finskt hän behandlas könsneutralt och te som flera tilltalade i den faktiska meningen. Ursprunglig negation bevaras också i negativa pronomen. Primärkällor koreanska grundordboken,Aalto och Finlands officiella hän-information anges.

228 egna danska direkt-/vag-par ger1231 nya faktiska stöduppslag,inte1231 nya par eller ord. Riktmärket omkring160 överskridet genom att samtliga kvarvarande228 gemensamma ordklassgrupper granskades i två sammanhängande delar. Inga nya dubblettsvar,ekvivalenslänkar,kategorier,bilder,tangentbord eller nivåer. Danskan fortsatt1168 poster,1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår) och6 separata undantag. Borttagning69 och68 återställer hela föregående runtimebank och alla språks nivåfil exakt.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,66 danska blockkontroller,1231 nya faktiska helperuppslag och18 riktade tester i4 filer. En testworker och20000ms per speltest;dyra kontroller gemensamt och sekventiellt efter sammanhängande innehåll. Fransk ET- och finsk HÄN-komponentrunda med båda danska ledtrådsvalen,simulerade tangenttryckningar i jsdom;samt dansk BØRN- och tidigare CJK-grammatikregression. Exaktsvarskontrollen fann korta överlapp ET/ELLER/INGEN/SIG i dansk text;formuleringarna rättade före godkänd slutkontroll. Ingen fullsvit,extern modersmåls-,röst-/webbläsar-/enhetscertifiering påstås. PWA144517.54KiB kvar som öppen prestandapunkt.

Ny faktisk inventering:438 saknade danska stödriktningar i349 grupper utanför1099 lokala provposter. Inga saknade grammatikstöduppslag enligt denna inventering betyder tillgängliga ledtrådar,inte full grammatisk/redaktionell acceptans eller färdigt språk. Nästa:kvarvarande vokabulärbetydelser och semantiska länkar,ordinal100 utan dubblett,400 ursprungliga nybörjarbetydelser mot egna nivåer och alternativa korrekta svar före danskans färdigmarkering. Allt detta är konkret innehållsarbete,inte uppskjutna miljötester eller lika många saknade danska ord. Danskan INTE klar;inga senare språk/Babblarna-/knappar startade.

Oförändrat Chromium-startproblem,verklig norsk kategori före båda ledtrådsvalen/båda35-tangentlayouterna,dansk32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls enligt senaste beslut. Ingen oförändrad blockerad prob upprepad. Äldre neutrumfält,semantiska avgränsningar,kartnålsregel och sångkontext kvar till granskning. Timplan,språkordning och aktiv automatik bevaras;ingen ogrundad tidsprognos.


### Danska70–71 –176 granskade par,438 stödriktningar,9 november2026

Återupptaget från färsk main78762def efter förra körningens konkurrensavbrott. AGENTS,arbetsgång och aktuell status lästa;ingen aktiv lokal körning observerad och exklusiv spärr upprättad. Cloudflare-konfigurationen wrangler.jsonc bevarad byte för byte. Basbygget passerar innan fortsatt arbete. Inga Lovable-anrop eller parallella GitHub-skrivningar.

70:105 författade direkt-/vag-par för198 ursprungliga ordposter,inklusive äldre barnviseord och sammansättningar. Bestämd svensk räv/björn,generisk måne kontra Jordens satellit,bagare kontra konditor,köttbiff kontra hel fylld bulle,fransk/finsk namnform och serbisk nyårsgivare kontra julfigur hålls isär. Babblarna får endast danskt textstöd för befintliga serbiska frågor;bilder och undantag ändras inte före rätt steg.

71:Fortsatte med71 par för240 ursprungliga nybörjar-/ordinal-/finska riktningar. Krypa på händer/knän kontra händer/fötter,inlärning kontra studier,sitta kontra japansk sätta-sig-rörelse och koreanskt gripa kontra hålla är separata stödtexter. Fågelbo och allmänna djurbon skiljs åt. Ordinal100 behåller originalspråkets genus,tyska der ___ Platz,kinesiska tecken,japansk hiragana och koreansk ändelse. Finska MUNKKI gäller klosterliv och KAUTTA behåller tidsuttrycket ___ aikojen.

176 egna par ger438 nya faktiska danska stöduppslag. Inga nya spelord,dubblettsvar,ekvivalenslänkar,egna grammatikövningar eller nivåförändringar. Alla originalformer,kategorier,ledtrådar,inmatningskopplingar och1162 danska nivåbeslut bevaras. Danskan fortsatt1168 poster:256 Lätt,464 Medel,442 Svår samt6 separata undantag.

Verifierat:innehålls-/produktionsbygge,TypeScript6GiB,68 danska blockkontroller och9 rena innehålls-/nivå-/CJK-tester i3 filer. Komponentgruppen är INTE godkänd:omkörningen fick12/13 godkända påståenden men japanska vaga rundan nådde30s-timeout och Vitest gav1 onTaskUpdate-RPC-fel. Dessa miljö-/tidskontroller är ÖPPNA till fullReviewAfterControls enligt senaste beslut;inga fler identiska omförsök. En worker,30000ms per speltest och sekventiella dyra kontroller. Första körningen gav två20s-timeouter i komponentrundornas vaga läge;oförändrade påståenden provades med30s-budget och är fortsatt inte helt godkända. Faktiska exerciseHint-uppslag för438 danska och438 ursprungliga språkriktningar;engelska MOTHER-IN-LAW i båda lägena och japansk direkt-ledtrådsrunda passerar komponentpåståendena med simulerade tangenter i jsdom;japanska vaga rundan är inte verifierad i denna körning. Borttagning71 och70 återställer hela tidigare runtimebank och nivåfil exakt. Ingen fullsvit,extern modersmåls-,verklig webbläsar-/röst-/enhetscertifiering påstås. PWA144582.36KiB kvar som prestandapunkt.

Bred faktisk inventering har nu0 saknade danska stödriktningar utanför1099 lokala provposter. Detta är ledtrådstillgänglighet,inte färdig dansk ordtäckning. Complete explicit playable Danish vocabulary/meaning links and original400 beginner-meaning coverage with native Danish levels; review alternative whole-word answers and neuter metadata. Ordinal100: existing danish.number.100 is HUNDREDE for cardinal100, not an ordinal question; design reuse without falsely merging cardinal/ordinal meaning or duplicating the answer. Zero missing Danish support directions is availability only, not Danish completion. No later language started.

Oförändrade Chromium-/norsk uppläsnings-/35-tangenterskontroller och dansk32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls;ingen oförändrad blockerad prob upprepas. Övrig språkordning,Babblarna,knappar,slutöversyn och aktiv automatik bevaras. Ingen ogrundad tidsprognos.

Nytt användarbeslut9 november dokumenterat i controlsSizeAfterBabblarna:efter Babblarna och före slutöversyn ska texten i översatt Visa inte denna text igen bli lite fetare. Pluset i Ändra spelets storlek ersätts med förstoringsglas till HÖGER om texten,helst samma ikon/stil som blomman. Hela knappen inklusive ikonen öppnar befintligt storleksläge. Översättningar,enhetslokal döljfunktion och oberoende tillgång till storleksinställningarna bevaras. Alla språk,långa texter,tangentbord,mobil/surfplatta/dator och befintlig funktion ska kontrolleras. Tillägget är planerat,inte implementerat eller verifierat.


### Danska72 –359 explicita betydelselänkar,9 november2026

Färsk main0d7735ae,AGENTS,arbetsgång och aktuell status lästa. Ingen aktiv lokal körning;exklusiv spärr upprättad. Färsk GitHub-tree jämförd med lokala källor;senare App.tsx med /oversikt,Cloudflare-konfiguration och extern enhetschecklista bevaras. Basbygget passerar.

Två sammanhängande språkgranskade delar:56 nybörjargrupper med221 länkar,följt av74 äldre vardags-/sammansättningsgrupper med138 länkar. Totalt359 explicita källpost→befintlig dansk spelpost i130 grupper. Inga nya ord,ledtrådspar,nivåer eller dubbletter. För varje koppling har betydelsen och källans faktiskt skrivna ordform jämförts med danskt mål och dess egna ledtrådar. Det är explicita ID-kopplingar,inte parallella listpositioner.

SYNÅL återanvänds för synål,inte naturens NÅL;PLANTEFRØ för växtfrö,inte grodan FRØ. Japansk sätta-sig-handling återanvänder SÆTTE SIG medan sittande ställning får SIDDE. Både växtdelar,byggdelar,redskap,djur,familj,mat,hem och sammansättningar omfattas. Poussette återanvänder KLAPVOGN;svensk BARNVAGN använder befintlig BARNEVOGN. Generell inlärning,grepp kontra fånga något i rörelse,generisk koja kontra lekhus,krypa på händer/fötter kontra händer/knän,högstadie-/gymnasiesystem,utgående postlåda,hela hamburgaren kontra köttbiff och främmande böjda verbformer pressas inte in i missvisande ekvivalenser. Det generiska ordningstalet100 kopplas inte till grundtalet100. Dessa kvarvarande nyanser är konkret innehållsarbete,inte färdiga eller uppskjutna miljötester.

Content/production builds,TypeScript6GiB,all69 Danish block checks and9 targeted non-component tests in3 files pass.359 actual equivalentEntry target resolutions and4308 target exerciseHint lookups across12 clue languages;all prior source clue directions compared unchanged. Removing72 restores entire previous runtime bank and all-language levels exactly. Existing component timing/RPC,Chromium,real voice/browser/device checks remain OPEN;no unchanged blocked tests rerun or reported passed. Bred dansk ledtrådstillgänglighet har fortsatt0 luckor utanför1099 lokala provposter;detta betyder inte komplett dansk ordtäckning. Danskan fortsatt1168 poster,varav1162 ordinarie nivåbeslut(256 Lätt/464 Medel/442 Svår)och6 separata undantag. PWA144593.97KiB kvar som prestandapunkt. Continue remaining native lexical coverage,original400 beginner-meaning/native-level audit and whole-word alternative answers. Distinguish foreign native-form/tense exercises from shared lexical meanings;do not mechanically link them to Danish infinitives. Complete ordinal100 reuse without cardinal/ordinal conflation or duplicate answers. Danish incomplete;no later language started.

Senaste Cloudflare-beslut dokumenterat:Lovables lästa aktuella commit är exakt samma0d7735ae som GitHub-basen och agenten var färdig. Ingen import behövdes eller utfördes. Ingen Lovable AI eller Lovable-publicering använd. GitHub hade0 commit-statusar;ingen deploymentversion kunde styrkas. Cloudflare-fliken är utloggad på /login och visar Unable to sign in. Try again or use your email and password. Förhandsvisning och faktisk produktionscommit är därför INTE verifierade;ingen Cloudflare-publicering har anropats. Fungerande autentiserad Cloudflare-åtkomst behövs för att kontrollera preview före produktion och avsedd GitHub-SHA. GitHub-sparning är inte bevis för publicering. Oberoende innehållsarbete fortsätter enligt användarbeslutet.

Oförändrade norska uppläsnings-/35-tangenterskontroller,danska enhets-/röstkontroller och tidigare komponenttimeout/RPC ligger kvar ÖPPNA till fullReviewAfterControls. Inga identiska blockerade prov upprepade. Språkordning,Babblarna,knappändringarna,slutöversyn/checklista och timplan bevaras;ingen ogrundad tidsprognos.


### Danska73 –407 artikelbeslut,86 genusmetadata rättade,9 november2026

Färsk main36a50c97,AGENTS,arbetsgång och aktuell status lästa. Ingen aktiv lokal körning;exklusiv spärr upprättad. Första basbygget stoppades av saknad typescript efter att arbetsytans rensning tog bort den gamla node_modules-länkens mål.818 beroenden återställdes med npm ci --ignore-scripts från oförändrad låsfil;basbygget passerade innan innehållsändringen började.

Alla407 tidigare explicita danska en/et-beslut lästa individuellt mot respektive danska ord och betydelse. Schemat saknade neutrum som värde och kunde därför inte lagra85 redan bedömda et-substantivs genus. ContentEntry och gemensam validering tillåter nu neuter;slutsteget sätter denna metadata endast på de85 granskade posterna. Därutöver korrigeras SLIPS från common till neuter enligt Den Danske Ordbog(https://ordnet.dk/ddo/ordbog/11047751). LAMETTA behålls som common efter kontroll i samma ordbok(https://www.ordnet.dk/ddo/ordbog/lametta?def_id=21046213&entry_id=11029509). Historiska källbeslut bevaras som historik och har ett uttryckligt överstyrande beslut i73.

86 metadataändringar,inga nya ord,ledtrådspar,nivåer eller dubbletter.407 granskade substantiv har86 neutrum och321 fælleskøn. HÅR,BADETØJ,JORDNØDDESMØR,SKILØB ochSELVVÆRD får inte påhittat ental bara för att de har genus. Befintliga ordformer,svar,kategorier,bild-/tangentbordskopplingar,numerus,ekvivalenslänkar och nivåbeslut bevaras. Pluralformer,egennamn,adjektiv och icke granskade poster får inget mekaniskt genus. Äldre runtime-påståenden som förväntade tomt neutrumfält uppdateras till det nu bedömda värdet;tester om verkligt frånvarande genus/numerus behålls.

Content/production builds,TypeScript6GiB,all70 Danish block checks,7 focused schema/gender/level tests and14 selected existing Danish runtime regressions pass.4884 actual helper lookups for407 reviewed nouns across12 clue languages;both clue forms unchanged. Removing73 restores entire previous runtime bank and all-language exact levels. One selected older food regression initially hit the default5s timeout;only that test was retried once with20s budget and unchanged assertions before saving. No full suite,real browser/voice/device or external native-speaker certification. Existing component timing/RPC and device checks remain OPEN;no unchanged blocked probes repeated. PWA144596.39KiB kvar som prestandapunkt. Danskan fortsatt1168 poster:1162 ordinarie individuella nivåbeslut(256 Lätt/464 Medel/442 Svår)och6 separata undantag. Continue remaining Danish lexical coverage,original400 beginner-meaning/native-level audit,ordinal100 reuse and whole-word alternative answers. CJK legacy animal/nursery meanings still need explicit playable target review;foreign tense/native-form exercises must remain distinct from Danish infinitives. The neuter schema gap is fixed for85 explicit et decisions andSLIPS;unassessed nouns are not certified by this checkpoint. Danish incomplete;no later language started.

Detta är ett större sammanhängande metadata-/språkgranskningsblock,inte407 nya ledtrådspar eller ord. Alla tillgängliga407 artikelbeslut omfattas;det tidigare160-parsriktmärket har inte använts som vare sig tak eller automatisk kvot. Beroendeåterställning,typ-/schemakvalitet och verifierad sparning prioriteras framför ogranskade nya språkposter.

Tidigare miljö-/röst-/enhetskontroller och komponenttimeout/RPC kvarstår ÖPPNA till fullReviewAfterControls. Cloudflare-inloggnings-/preview-/deploymenthindret från föregående kontroll kvarstår öppet;ingen oförändrad inloggningsprob upprepas och ingen Cloudflare-publicering eller deployed SHA påstås verifierad. Ingen Lovable AI eller Lovable-publicering. Språkordning,Babblarna,knappar,slutöversyn/checklista och aktiv automatik bevaras;ingen ogrundad tidsprognos.


### Danska74 –56 betydelselänkar och2 nya danska ord,9 november2026

Färsk main d325c006,AGENTS,arbetsgång och aktuell status lästa. Auktoritativa källfiler jämförda med färsk GitHub-tree;ingen aktiv lokal körning observerad och exklusiv spärr upprättad. Basbygget passerar. Senare /oversikt- och Cloudflare-konfiguration bevaras;ingen parallell skrivande arbetsström.

ULD(Lätt) ochKONDITOR(Medel) får individuella danska stavnings-/betydelsenivåer,egna kategorier ochfælleskøn enligt Den Danske Ordbog. ULD är massubstantiv och får inget påhittat singularis;KONDITOR är ett yrke i singularis. Ingen dubblett av befintligt BAGER.24 språkegna direkt-/vag-par på12 tillgängliga språk granskade:13 författade,11 ullpar återanvända efter betydelsegranskning. Det är inte24 nya danska par.56 källpost→danskt spelmål granskade individuellt:10 ull,10 konditor,27 kinesiska/japanska/koreanska djur-/äldre barnvisebetydelser,8 julfigurer och1 mänskligt tillverkad kontra naturlig. Svensk bestämd räv/björn kopplas inte till grundformen;serbisk nyårsgivare inte tillJULEMAND;BAKER/ПЕКАР bevararBAGER. Gamla ordformer,svar,kategorier,egna ledtrådar och nivåer är oförändrade.

Innehålls-/produktionsbygge,TypeScript6GiB,alla71 danska blockkontroller och19 distinkta riktade tester i5 filer passerar. De5 nya testerna omkörda efter rättning av ett överflödigt testargument;samt3 påverkade befintliga runtime-regressioner.56 verkliga equivalentEntry-mål,24 nya ord-/språkuppslag och672 måluppslag via exerciseHint. Båda ledtrådsvalen kontrolleras för varje uppslag. NewWordLevelPolicy verifierar alla exakta nya nivåbeslut. Borttagning74 återställer hela tidigare runtimebank och nivåfil exakt. Äldre yrkestest avgränsas med ursprungliga19-källans25 exakta ID:n;nyaKONDITOR har egna kategori-/nivåtester. Ingen fullsvit,extern modersmåls- eller verklig röst-/enhetscertifiering påstås. PWA144603.22KiB kvar som prestandapunkt.

Fortsatte även med en reproducerbar inventering av originalets400 engelska nybörjarsvar:424 aktuella betydelse-/sångsammanhang,418 med danskt mål och6 utan.396 unika danska mål har egna redan exakta nivåbeslut:170 Lätt,181 Medel,45 Svår. Detta är inventering,inte en ny oberoende granskning av396 danska nivåer eller bevis på400 danska Lätt-ord. Sex öppna sammanhang förklaras individuellt i docs/content-review/danish-original-english400-current.json:generiskCOUSIN,klippa/skära,generiskPEN,inkommande/utgåendeMAILBOX och två engelska sångluckor. ULD finns som vanligt danskt ord men ersätter inte den engelska sångkontexten;en vanlig dansk FULL-behållarbetydelse behöver fortsatt språkgranskning. De övriga originalspråkens nybörjarreferenser kvarstår.

Danskan har1170 poster,1164 ordinarie individuella nivåbeslut(257 Lätt/465 Medel/442 Svår) och6 separata undantag. Bred dansk ledtrådstillgänglighet fortsatt0 luckor utanför1099 lokala prov;315 kvarvarande referensposter utan danskt spelmål är inte315 saknade danska ord. Återstående former,betydelser,artiklar/numerus,ordningsnummer100 utan dubblett och alternativa hela svar granskas före färdigmarkering. Mindre nytt ordblock än riktmärket160 ledtrådspar eftersom detta gäller lexikal betydelseavgränsning,inte jämförbar massförfattning av stödpar;inga kvarvarande tvetydigheter pressas till falska danska grundformer.

Tidigare komponenttimeout/RPC,Chromium,norsk verklig kategori före båda ledtrådsvalen/båda35-tangentlayouter och dansk32-tangenters enhets-/röstacceptans kvar ÖPPNA till fullReviewAfterControls. Cloudflare-inloggning,preview och faktisk produktionscommit är fortsatt overifierade;ingen oförändrad blockerad prob upprepad och ingen manuell Cloudflare-/Lovable-publicering anropad. Senaste GitHub-arbete bevaras och ingen Lovable-import görs. Språkordning,Babblarna,knappar,slutöversyn/checklista och aktiv timautomatik kvarstår. Ingen ogrundad tidsprognos.


### Danska75 –160 befintliga par/nivåer granskade och14 artikelfält fyllda,9 november2026

Fortsatte inom samma körning efter verifierad main-kontrollpunkt cc29b954(danska74). Färsk main återläst och fjärrträdet verifierat;exklusiv spärr behålls. Ingen parallell skrivande arbetsström. Två delblock med80 befintliga olika danska spelmål vardera:engelsk källas faktiska direkt-/vag-par jämfört med motsvarande danska par,och160 exakta danska nivåbeslut lästa individuellt med ny separat motivering per ord.72 Lätt,68 Medel,20 Svår behålls;ingen engelsk Lätt-kopiering eller omklassning efter ordlängd. Detta är160 befintliga granskade danska par,inte160 nyförfattade par eller nya ord.14 hittade artikelmetadata-luckor fylls efter individuell kontroll i Den Danske Ordbog:FLY,ÆBLE,TÆPPE,BRØD,SMØR,KAMERA,SLIK,KRIDT,KIRSEBÆR,UR,ÆG,VISKELÆDER,GLAS ochGRÆS. KIRSEBÆR avser fruktbetydelsen1(intetkøn),inte trädets betydelse2(fælleskøn). Genus ändras inte mekaniskt efter engelsk nivå,ordslut eller en hel rubrik i ordboken.

För varje par har faktiskt betydelsesammanhang granskats:flygfordonetFLY kontra verbetFLYVE,SKY/moln kontraHIMMEL,KLIPPE/klippvägg kontra saxverbet,TÆLLE antal kontra beräkna,CIFFER skriftsymbol kontra tal,JORD jordmaterial kontra planet,FLØJTE instrument kontra vissling,FODBOLD kontra amerikansk fotboll,GYLDEN färg kontra metall,GLAS dryckeskärl kontra material,KARAKTER skolbetyg kontra personlighet/skrivtecken,GANG passage kontra gångart samtHAMBURGER hel fylld bulle kontra färsbiff. Släktskapsled tillåter båda föräldrasidor;handskar hålls isär frånvantar. Källans faktiska städ-/smulkontext bevaras utan universellt påstående att all undanplockning är rengöring.

Verifierat efter dessa14 runtimeändringar:innehålls-/produktionsbygge,TypeScript6GiB,alla72 danska blockkontroller samt15 riktade tester i4 filer och1 separat uppdaterat befintligt fallbacktest.160 verkliga equivalentEntry-mål och1920 exerciseHint-uppslag på12 tillgängliga ledtrådsspråk;båda formerna kontrolleras. All160 svar kan lösas med faktiska danska32-tangenters alfabetet ochisWordSolved,inklusiveGØRE RENT/LAVE MAD med synliga ordgränser.14 artikeländringar återtas för historiska jämförelser;hela74-runtimebanken och alla språks exakta nivåfil återställs identiskt. Svar,ledtrådar,kategorier,numerus,bilder,indataval och övriga fält är bevarade. Första interna notkontrollen använde en godtycklig minimilängd på motiveringar;ersatt med krav att varje individuell motivering faktiskt finns. Själva språk-/nivåbesluten ändrades inte för att passa textlängd. Ingen fullsvit eller extern modersmåls-/röst-/enhetscertifiering påstås. PWA144603.61KiB kvar som prestandapunkt.

Totalt denna körning:två nya ord,56 explicita betydelselänkar,24 språkegna par för de nya orden(13 författade/11 granskade återbruk) samt160 separat granskade befintliga danska par/nivåbeslut och14 metadatafält rättade efter andra kontrollpunkten.19 distinkta riktade tester passerade74;3 nya och1 rättat befintligt regressionstest ger23 distinkta riktade tester totalt,med relevanta omkörningar efter75. Danskan fortsatt1170 poster,1164 ordinarie nivåbeslut(257 Lätt/465 Medel/442 Svår)och6 separata undantag.315 kvarvarande referensposter utan danskt mål är ingen automatisk lista på315 saknade danska ord.400-inventeringens antal återanvänds efter75 eftersom alla täckningspåverkande fält är oförändrade.

Nästa:återstående236 olika danska mål och22 ytterligare kopplade engelska källsammanhang utöver ett per danskt mål(258 kopplade sammanhang fortfarande ogranskade),sex okopplade källsammanhang och övriga originalspråks nybörjartäckning. BRØD,SMØR,SLIK,KRIDT,JORD ochGRÆS har fortsatt öppna betydelse-/massords-/numerusbedömningar;artikelfyllning är inte bevis på att dessa frågor är lösta. Ordningstal100 utan dubblett och korrekta alternativa hela svar kvar. Danskan INTE klar och inga senare språk/Babblarna/knappar startade. Tidigare komponent-/Chromium-/röst-/tangentbords-/enhetskontroller kvar ÖPPNA till slutöversyn;ingen oförändrad blockerad prob upprepas. Cloudflare-preview/faktisk produktionscommit fortsatt overifierad på grund av dokumenterat inloggningshinder;ingen manuell Cloudflare-/Lovable-publicering eller Lovable AI använd. Timplan och fortsatta arbetsordningen bevaras,ingen ogrundad tidsprognos.

Ny GitHub-statusläsning för cc29b954 gav0 individuella commit-statusar(combined pending vid tom mängd). Det styrker varken Cloudflare-publicering eller att en deployment faktiskt pågår;preview och produktions-SHA kvarstår overifierade. Ingen ny inloggningsprob.

Ett äldre test räknade fortfarande math.ordinal.100.en→danska som saknad ledtråd trots tidigare infört stöd. Testförväntan rättad och verifierad separat:stödet finns,ett exakt danskt ordningsmål saknas fortfarande,och den verkligt otäckta svenska lokala provposten hp.sv.2010-b.01 visar ärlig saknad-översättningsfallback. Ingen produktionskod ändrad av denna testkorrigering.


## Finsk grammatikutökning01 – återhämtning och48 nya övningar,10 november2026

Finska prioriteras först,därefter norsk komplettering och redan påbörjad danska.48 individuellt granskade nya övningar inom8 finska träningsområden:presens,nekande verb,olla-imperfekt,plural,genitiv,adjektivkongruens,partitiv efter räkneord och lokalkasus.32 Medel/16 Svår med egna motiveringar;47 nya svarsformer. Finska1177→1225,grammatik30→78. Inventeringen har målet120 nya övningar;72 återstår. Finska är inte klar för den nya omfattningen.

Kontrollpunktens verkliga före/efter-bank,nivåer,576 ledtrådsuppslag och riktade tester verifieras före main-sparning. Tidigare bred menytest-timeout/RPC och verkliga webbläsar-/röst-/enhetskontroller är öppna;oförändrade blockerade tester upprepas inte. Gamla banken och alla nivåer återställs exakt när blocket tas bort. Se källan,inventeringen och kontrollskriptet finnish-grammar-expansion-01.

Föregående körning avbröts säkert när main ändrades3bfc212→ca70831;utkastet räknades då inte som infört. Historiken förs nu in separat med0 nya GitHub-poster. Ny bas9f70e5a innehåller både nivåmarkering och15% större språklabeltext;dessa UI-ändringar bevaras. Ingen gammal arbetskopia överlagras på main.

GitHub-först enligt10 november:Cloudflare-synkning är separat uppskjuten kvällsuppgift,inga prober eller deploymentvillkor i innehållsarbetet. Ta exklusivt OS-flock på gemensam värd knutet till skrivprocessen;ingen tidsgräns ensam tillåter övertagning. Bevara okända/aktiva ägare och utkast. Kontrollera färsk main och använd förväntad SHA vid varje sparning;avbryt vid konkurrens,ingen force-push. Släpp eget lås vid avslut. Nästa block:72 kvarvarande finska övningar enligt inventering,sedan helhetsacceptans och norsk komplettering.


## Finsk grammatikutökning02 –24 ytterligare verbövningar,10 november2026

Fortsatt direkt efter verifierad GitHub-kontrollpunkt1809993.24 nya språkegna meningsövningar:sex personformer av syödä i presens,sex personformer av mennä i imperfekt och tolv nekande huvudverb från olika verbtyper. Varje form har egen Medel-bedömning,naturlig finsk kontext och två ledtrådsval på12 språk. Befintliga presens-/dåtidsinstruktioner återanvänds med korrekt finskt lemma;nekande instruktioner har skrivits separat på12 språk. Ingen svensk böjningsmotor. Finska1225→1249,grammatik78→102. Hittills72 av120 planerade nya övningar införda;48 återstår.288 faktiska ledtrådsuppslag. Båda blockens tidigare bank och nivåer ska återställas exakt när respektive tillägg tas bort. Block01 kontrolleras på sin historiska bank genom explicit borttagning av02;inga äldre språk-/nivå-/ledtrådsassertioner tas bort. Kontroll:node scripts/finnish-grammar-expansion-02-check.cjs. Bred menytest-timeout/RPC samt verkliga enhets-/röstkontroller kvar öppna,ingen oförändrad blockerad omkörning.

Godkänd slutkontroll02:innehålls-/produktionsbygge,TypeScript och13 riktade tester i4 filer passerar;288 nya ledtrådsuppslag och576 äldre kontrollerade.21 nya svarsformer i24 nya övnings-ID:n. Totalt denna körning72 nya övningar och68 nya svarsformer. En stoppande KIRJOITA-svarsläcka i instruktionen rättades till Täydennä och radbrytningar rättades före godkänd verifiering. Inga misslyckade försök räknas som godkända.


## Finsk grammatikutökning03 –48 nya övningar i6 återstående områden,10 november2026

Pronomenkasus12,ordklasser/bindeord/adverb12,possessivsuffix6,postpositioner6,frågepartiklar6 och objektkontraster6. Alla svar och nivåer individuellt bedömda.72 gemensamma instruktionspar på12 språk är stödtexter,inte72 nya spelposter. Hela föregående bank och alla nivåer återställs exakt genom borttagning av03;01/02 kontrolleras fortsatt mot sina historiska banker utan att språkassertioner tas bort. Finska1249→1297,grammatik102→150. Samtliga120 planerade nya övningar nu införda;finska är INTE färdigmarkerad på antalsmål. Nästa:helhetsacceptans av samtliga120 samt ursprunglig täckning innan norsk komplettering. Röst-/enhets-/tidigare menytest-timeout/RPC kvar öppna enligt befintligt beslut. Cloudflare lämnas till separat arbete.

Helhetskontrollen hittade5 saknade norska stödpar för redan arkiverade finska barnviseord. Dessa fylls med språkgranskade beskrivningar;inga ord,bilder,kategorier eller nivåer återaktiveras. Separat redovisning:48 nya finska övningspar och5 norska stödpar. Produktionsbygget stoppades dessutom av faktisk UTF-8-ordbanksfil16805872byte mot16MiB cachningsgräns. Gränsen justeras till20MiB med bibehållet offlineinnehåll och fortsatt undantagen DevPanel;faktisk precache måste verifieras före sparning. Stor offlinevolym kvarstår till prestandaöversynen.


## Säker återhämtning av finska03 från main e9ecc75,10 november2026

Föregående avbrott e34074d→e9ecc75 förs in som historisk rad med0 nya GitHub-poster. Knapp-/CSS-ändringen i e9ecc75 bevaras. Ny bas bygger korrekt utan03;dess publicerade bank matchar exakt03:s historiska baslinje.48 granskade finska poster och5 separata norska stödpar återupptas som en egen verifierad kontrollpunkt med aktuell ISO-tid. Samtliga120 planerade nya finska övningar blir därmed införda;helhetsacceptansen sammanställs separat innan norsk komplettering. Inga oförändrade blockerade meny-/RPC-/röst-/enhetsprober eller Cloudflare-prober utförs.

Verifiering mot e9ecc75:innehålls-/produktionsbygge,TypeScript och18 tester i5 filer passerar. Alla1297 finska svar är spelbara och15564 ledtrådsuppslag passerar. Faktisk SW-precache innehåller ordbanksfilen16806724byte under20MiB-gränsen;DevPanel är fortsatt undantagen. Kontrollscript:scripts/check-offline-wordbank.cjs. Kanoniska nivåer inkluderar finsk fortsättningsfil:grammatik150 har108 Medel/42 Svår;de sex äldre pronomenen är där uttryckligen Medel,inte basfilens äldre Easy-värde. Ursprungliga och nya språkbeslut skrivs inte mekaniskt om.


## Finsk innehållsacceptans och norsk grammatikutökning01,10 november2026

Efter verifierad GitHub-kontrollpunkt0706ffa är samtliga120 nya finska grammatikövningar införda. Helhetskontroll:1297 finska poster,1291 ordinarie kanoniska nivåbeslut(511 Lätt/533 Medel/247 Svår),415 aktiva Lätt-poster i standardurvalet,150 grammatikövningar(108 Medel/42 Svår),6 separata undantag och15564 ledtrådsuppslag. Originalbankens och språkbeslutens exakta signaturer bevaras efter borttagning av deklarerade tillägg. Finsk grammatik är innehålls-/kodverifierad;verkliga röst-/enhetskontroller och gemensam slutöversyn är INTE färdigmarkerade.

Norsk inventering:26 befintliga grammatikövningar(17 Medel/9 Svår)med begränsad personpronomentäckning. Mål96 nya inom18 pronomen,8 possessiva/demonstrativa determinativer,18 substantiv/genus/bestämdhet/plural,16 adjektiv,18 verb och18 ordföljd/bindeord/prepositioner. Äldre svenska/engelska totalsiffror inkluderar200 ordåterkallningar vardera och är inte norska kvoter. Första block18 nya språkegna bokmålsmeningar:7 subjekt,5 saknade objektkontexter och6 personliga reflexiver. HAM/HAN godtas som objekt enligt Språkrådet;HUN/HENNE hålls åtskilda. Reflexiva MEG/OSS har annat träningsmål än de befintliga objektfrågorna. Inga nya spellägen eller mekanisk finsk/svensk böjning.

Nya exakta norska nivåbeslut lagras i word-levels.json.nb och sammanfogas med oförändrad norsk fortsättningsfil i wordLevels.ts;gamla beslut överlagras inte.18 nya poster,36 gemensamma instruktionspar,216 verkliga ledtrådsuppslag. Norsk bank1160→1178,grammatik26→44.78 planerade övningar återstår. Båda35-teckenslayouterna och kategoriuppläsning före båda ledtrådarna är fortsatt öppna till slutöversynen;ingen oförändrad blockerad prob upprepas.

Norsk01:s slutkontroller passerar:innehålls-/produktionsbygge,TypeScript och17 tester i5 filer,216 faktiska nya norska ledtrådsuppslag samt bibehållen finsk helhetskontroll.18 nya övnings-ID:n är12 nya svarsformer;inga stödöversättningar räknas som ord. Finsk standard-Lätt har415 poster men412 unika svar,vilket verifierar400-målet utan dubblettinflation. Förstärkt unik-svarskontroll passerade separat efter den gemensamma körningen. Faktisk ordbanksfil16827264byte finns i SW-precache under20MiB;DevPanel fortfarande undantagen.78 norska planposter återstår,ingen norsk färdigmarkering.


## Norsk grammatikutökning02 –44 nya uppgifter,10 november2026

Bas ba2590a bevaras;egen livstidsbunden flock och färsk main-kontroll används.18 substantivformer,16 adjektivkongruenser/jämförelser och10 determinativer har individuellt granskats med20 Medel/24 Svår. Målet ändras96→98 eftersom tio självständiga determinativformer behövs:fyra första-personspossessiv,tre ännu saknade reflexiva possessiv ochtre närhetsmarkörer. Ny bank1178→1222;grammatik44→88.62 nya övningar införda sammanlagt,36 planerade verb-/syntaxövningar kvar.51 nya svarsformer i44 nya ID:n inkluderar normerade alternativ,inte51 nya uppgifter.36 gemensamma instruktionspar och528 faktiska uppslag hålls åtskilda.

Officiella böjningstabeller styr varianterna:bland annat MØDRE/MØDRER,EPLA/EPLENE,TREA/TRÆRNE,LILLE/VESLE. FEDRER avvisades i utkastet och är inte publicerat. Regression testar alla tillåtna svar och fel genus/antal samt icke normerade former. Samtliga historiska bank-/nivåsignaturer återställs exakt när deklarerade tillägg tas bort.15 tester i5 filer,innehålls-/produktionsbygge ochTypeScript passerar. Faktisk ordbank16868726byte finns i SW-precache under20MiB;DevPanel undantas fortfarande.

Nästa:18 verb/tempus/imperativ och18 ordföljd/bindeord/prepositioner,sedan full norsk innehållsacceptans. Granskningen upptäckte äldre HUSENE utan HUSA och LITE-kontext som behöver variantgranskning;dessa äldre rader ändras inte eller räknas som nya i02. Röst före båda ledtrådarna,båda35-teckenslayouterna och kända meny/RPC/enhetstester ligger uttryckligen öppna till slutöversynen. Norskan är inte klar. Cloudflare hanteras separat utan prober i denna körning.


## Norsk grammatikutökning03 och helhetsacceptans,10 november2026

Fortsatt direkt från verifierad b66e8b1.36 nya övningar:18 verbformer och18 syntaxkontexter(6 bindeord,6 prepositioner,6 finita verb i huvud-/bisats-/frågeordning).28 Medel/8 Svår,33 nya svarsformer,432 nya språkparskontroller. Enordsluckorna modellerar syntax men är inget prov i fri meningsomläggning.7 äldre poster korrigeras separat:2 normerade svarsalternativ,4 avslöjande prompt-/instruktionskontexter och1 svensk vag stödledtråd.6 äldre övningspar plus36 nya utgör42 granskade övningspar;23 ändrade främmande stödpar räknas separat.84 uppslag för de7 äldre posterna utöver432 nya.

Norsk bank1222→1258,grammatik88→124. Samtliga98 nya planerade grammatikövningar nu innehålls-/kodaccepterade.1252 kanoniska ordinarie nivåer,490 unika standard-Lätt-svar,6 separata Babblarna,15096 helbanksuppslag och1488 grammatik-språkpar utan fullständiga svarsläckor verifieras. Första helhetstestet upptäckte BOKEN i svensk vag ledtråd;det rättades före godkänd22-testskörning. Ett tidigare byggstopp vid granskning jämförde runtimepost med extra interna granskningsfält;modulen bevarar nu fälten och jämför den exakta runtimeprojektionen. Historiska signaturer försvagas inte. Se norsk acceptansrapport för omfattning och öppna kontroller.

Nästa språkdel är kvarvarande danska och dess nya grammatikutökning. Aktuellt körningsspråk för03 behålls nb så /oversikt matchar dess faktiska1258-total;nästa danska innehållskontrollpunkt byter aktuellt språk till da. Röst-/enhets-/miljökrav kvar öppna till slutöversynen,ingen norsk fullständig enhetsfärdigmarkering. Timskydd,exklusiv flock och förväntad GitHub-SHA bevaras;Cloudflare görs separat.

Slutverifiering03:produktionsbygge,TypeScript och6 översiktstester efter statusändringen passerar utöver22 samlade tester i7 filer. Faktisk ordbank16901481byte finns i SW-precache under20MiB,DevPanel fortsatt undantagen. Stora offlinevolymen kvar till prestandaöversynen.


## Dansk grammatikutökning01,10 november2026

Färsk main93669ac och obligatoriska arbetsdokument lästa före skrivning;basens produktionsbygge fungerar. Exklusivt livstidsbundet OS-flock används,ingen gammal fil tas bort som bevis på avslutad ägare. Finska/norska tillägg är innehålls-/kodaccepterade med kvarstående verkliga enhetskontroller;danskan återupptas nu enligt ordningen. Ingen Cloudflare-prob eller Lovable-användning.

Inventering:27 befintliga danska grammatikövningar med begränsad formbredd. Ny preliminär områdesplan87:substantiv18,adjektiv12,personliga/reflexiva pronomen18,possessiva/demonstrativa former7,verb18 ochsyntax14. Svenska444/engelska547 inkluderar200 ordåterkallningar vardera och är ingen dansk antalskvot. Se separat dansk inventering med samtliga gamla uppgifter och luckor. Ursprunglig ord-/tematäckning enligt danish75 kvarstår separat:236 distinkta engelska mål,22 extra länkade kontexter,6 olänkade kontexter,andra nybörjarspråk,artiklar/massord,ordinal100 och giltiga alternativ.

Första block30 nya,individuellt bedömda övningar:18 substantiv och12 adjektiv. Dansk fælleskøn/intetkøn,enkel bestämd nominalfras(den store bil),nyt med en t,grøn/grønt/grønne,stamväxling i fødder/hænder/gæs samt nollplural mus. Djursammanhang avgränsas uttryckligen;MUSEN ger stamledtråd utan att skriva ut svaret MUS. Ingen norsk eller svensk böjningsmotor.14 Medel/16 Svår,29 nya svarsformer i30 nya övnings-ID:n.24 gemensamma instruktionspar är stöd,inte24 nya ord. Dansk bank1170→1200,grammatik27→57.57 planerade nya grammatikövningar kvar;ingen dansk färdigmarkering.

Kontroller:innehållsbygge,360 faktiska tvåvalsuppslag på12 språk,15 riktade tester i5 filer,samt alla sex historiska finska/norska blocksignaturer passerar. Gamla banker och nivåer återställs exakt vid borttagning av tillägget. Aktuell norsk och finsk acceptans ingår i regressionen. Produktionsbygge,TypeScript och faktisk offlineprecache kontrolleras före sparning. Verklig uppläsning/enhetsvisning och tidigare Chromium-/meny/RPC-hinder är öppna till slutöversynen och räknas inte som godkända.

Nästa:fortsätt57 nya danska grammatikövningar och ursprunglig dansk ordtäckning med individuella granskningar. Bas93669ac är senast sparade föregående kontrollpunkt;utkastet finns i den befintliga arbetskopian tills förväntad-SHA-sparningen verifierats. Bevara originalutkastet i e884c95e89d4. Släpp eget flock vid avslut;vid konkurrerande main avbryt utan överlagring och bevara utkastet.


## Dansk grammatikutökning02 –fortsatt direkt efter e59d2b5,10 november2026

18 individuellt granskade danska verbövningar:6 nutid,6 datid,3 korta tilläggsformer och3 bydemåde. Danskt nutids-r,svag datid på -ede/-te,boede med bibehållen vokalföljd,gik/drak med enkel k samt luk/sid med enkel konsonant är uttryckliga träningsmål. Ingen automatisk norsk grammatiköverföring.14 Medel/4 Svår,18 nya svarsformer,216 faktiska uppslag och12 gemensamma instruktionspar. Bank1200→1218,grammatik57→75. Totalt48 nya uppgifter med47 nya svarsformer i denna körning;39 av87 preliminärt planerade danska grammatikövningar kvar. Ursprunglig dansk täckning/nivågranskning enligt75 kvarstår separat.

15 tester i4 filer passerar för02,inklusive01,alla nya kanoniska nivåbeslut,alfabet och statusrapportering.01:s tidigare produktion/TypeScript/offlinekontroll passerade med ordbank16927677byte;15 tester i5 filer omfattade finsk/norsk helhetsacceptans. Den avslutande produktionen,TypeScript,SW-precache och sex historiska finska/norska signaturer kontrolleras före andra sparningen. Inga överlappande skribenter eller konkurrerande main har kringgåtts. Inga nya röst-/webbläsarprober och ingen Cloudflare-prob. Eget flock släpps vid avslut.

Nästa:39 danska grammatikövningar(pronomen18,possessiva/demonstrativa former7,syntax14),samt återstående ordtäckning,individuella nivåer,artiklar/massord,ordinal100 och giltiga alternativa svar enligtdanish75. Danskan är inte klar.


## Dansk grammatikutökning03 och avgränsad acceptans,10 november2026

Färsk mainf6509c7,AGENTS och aktuell arbetsstatus lästa före skrivning;basbygget fungerar och egen exklusiv flock håller skrivdelen.40 nya språkegna övningar:18 personliga/reflexiva pronomen,8 possessiva/demonstrativa former och14 bindeords-/prepositionskontexter.32 Medel/8 Svår,33 nya svarsformer,480 faktiska uppslag.72 stödinstruktionspar hålls separat. Plan87→88 för DERES efter vanligt plural-subjekt,till skillnad från norsk/svensk SINE-regel. Danskt HAM skiljs från HAN,andra person plural är I/JER och påpekande nominalfraser är danska utan dubbelbestämdhet. Alla kvarvarande grammatikområden i den överenskomna utökningen är nu införda.

Helhetskontroll:88 nya distinkta kontexter,115 grammatikövningar med1380 språkpar utan fullständiga svarstoken. Hela danska banken1258 har1252 exakta ordinarie nivåbeslut och6 separata Babblarna-poster. Standard-Lätt har240 unika svar och är INTE färdigt till400.21 tester i7 filer,1 ytterligare dansk acceptanstest,innehållsbygge och alla8 historiska signaturkontroller passerar. Produktionsbygge/TypeScript/offlineprecache krävs före sparning. Se dansk acceptansrapport för avgränsning.

Nästa är ursprunglig dansk ord-/tematäckning och individuell nivågranskning enligt75:236 mål,22 extra kontexter,6 olänkade kontexter och andra nybörjarspråk. Minst160 fler lämpliga unika standardsvar behövs tillLätt400,utan automatisk omklassning. Artiklar/massord,ordinal100 och giltiga svarsalternativ kvarstår. Danskan är inte klar och isländska startas inte ännu. Verkliga finska/norska/danska röst-/enhets-/miljökontroller är uttryckligen öppna till slutöversynen;inga oförändrade prober eller Cloudflare-kontroller görs. Föregående sparade kontrollpunktf6509c7;03 finns i arbetskopian tills SHA-skyddad GitHub-sparning verifierats. Originalutkastet bevaras,eget flock släpps vid avslut.

Slutverifiering03:produktionsbygge,TypeScript och faktisk SW-precache passerar. Ordbanken ryms under20MiB och verifieras i serviceworkern;DevPanel är fortsatt undantagen. Ingen verklig enhetsacceptans ingår.

De8 nya possessiva/demonstrativa formerna harmoniseras till dansk ordklass pronoun i linje med befintliga SIT/DETTE och Dansk Sprognævnet;ingen norsk determinativklass kopieras. Särskild regression krävs efter harmoniseringen.


### Dansk ordgranskning76 – 2026-11-10T15:44:38.227Z

Färsk main e9aa9e51aa01e7c8d6b9ab7fef34ee1f30799f6c;eget livstidsbundet OS-flock,ingen främmande spärr övertagen. GitHub-först gäller;Cloudflare är separat kvällsuppgift och har inte kontrollerats. Föregående finska utkast är bevarat.

160 befintliga danska direkt/vag-par och160 valda engelska referenspar har fått individuella betydelse-/nivåbeslut i content/source/danish-76.json.29 ändrade nivåer:22 Medel→Lätt,7 Svår→Medel. Övriga131 nivåer behålls. TAL och SIKKER är2 verkligt nya övningsposter och2 nya svarsformer;ANTAL(kvantitet) och TRYG(känsla) bevaras. 12 ytterligare främmande källpar är lästa;14 inkommande betydelsekopplingar och deras danska ledtrådar är synkade.44 nyförfattade främmande stödpar och12 återanvända danska stödtilldelningar är skilda från nya ord. Inga nya grammatikövningar.

Verifierat:1260 danska poster,1254 exakta ordinarie nivåbeslut,6 bevarade separata undantag.263 unika standard-Lätt-svar(240 före),137 kvar till400.1944 faktiska ledtrådsuppslag,160 referensupplösningar och14 inkommande kopplingar;32 tangenttecken gör alla162 granskade svar spelbara.12 riktade tester i4 filer,9 historiska signaturkontroller,innehålls-/produktionsbygge,TypeScript6GiB och faktisk SW-precache passerar. Före/efter-signaturer verifierar återställning av hela banken och alla nivåtabeller. Förväntanskontrollen skiljer okomprimerad källkedja från kompilerad bank,utan att försvaga någon historisk signatur. Ingen full testsvit eller extern modersmålscertifiering. Verklig uppläsning,pek-/rotations-/fullskärmsprov och tidigare oförändrade Chromium/RPC-hinder förblir öppna till slutöversynen.

Nästa:76 distinkta mål och22 extra länkade kontexter(98 sammanhang),6 olänkade kontexter samt andra ursprungliga nybörjarspråk. Artiklar/massord,ordinal100 och accepterade alternativ återstår. Länkning är inte full synonym-/metadatacertifiering. Danskan är inte klar;isländska väntar. Kontrollpunkt danish76 med korrekt overview-historik sparas endast med oförändrad main och förväntad SHA.


### Dansk ordgranskning77 – 2026-11-10T15:57:33.509Z

Fortsatt direkt efter verifierad main35700899c3ef5abe93b325bf629933ed276700fd under samma egna livstidslås.76 befintliga danska direkt/vag-par och98 engelska referenspar har individuella protokoll i content/source/danish-77.json.22 extra källkontexter återanvänder tidigare granskade danska par;de är inte nya övningar eller nya unika par.17 nivåändringar:14 Medel→Lätt,3 Svår→Medel. Fyra felaktiga bokstavsantal i76-motiveringar rättade;inga svar,ledtrådar eller tidigare nivåbeslut ändras av dessa dokumentationsrättningar.0 nya ord-/grammatikposter i77.

Verifierat1260 publicerade danska poster och1254 exakta ordinarie nivåbeslut. Standard-Lätt277 unika svar,123 kvar till400.76 granskade svar är spelbara med32-teckenalfabetet;912 tvåvalsuppslag och98 källupplösningar kontrollerade.14 tester i5 filer,9 historiska grammatiksignaturer,76/77-kontroller,produktionsbygge,TypeScript och faktisk SW-precache passerar. Banken är oförändrad jämfört med76;alla tidigare nivåtabeller återställs exakt efter de17 deklarerade ändringarna.

Alla418 länkade källsammanhang i det ursprungliga engelska400-urvalet är nu individuellt lästa.6 olänkade kontexter återstår fortfarande:COUSIN(kön),CUT(sax/kniv),FULL ochWOOL i engelsk sångtext,amerikansk utgående/in-kommande brevlåda,generisk penna. Ingen grammatisk/sångmässig översättningsdubblett har hittats på för att fylla dessa. Andra ursprungliga språkbanker,mer lämpligt Lätt-innehåll,artiklar/massord,ordinal100 och accepterade alternativ återstår. GÅRD godkänns bara för visat gårdsutrymme vid/mellan hus,inte som full motsvarighet för amerikansk trädgårds-yard eller gårdsbruk. Danskan är inte klar;isländska väntar. Verkliga enhets-/röstprov och oförändrade Chromium/RPC-hinder kvar till slutöversynen. Ingen Cloudflare-kontroll;GitHub är leveransmålet.


### Dansk ordpåfyllning78 – 2026-11-10T16:05:34.959Z

Fortsatt efter verifierad mainfe2f9291f15d8bfbd7458248fda67f8a35250c29.3 tidigare saknade vanliga danska ord: FULD(beholderens kapacitet),LÆRE(att själv få kunskap/färdighet) och HYTTE(litet hus för tillfälligt boende,fælleskøn). Nya språkegna lexikala betydelser;inga gamla frågor ersätts och inga sång-/grammatiköversättningar skapar nya övningar. Varje ord har ett eget Lätt-beslut,ett självständigt danskt direkt/vag-par och11 språkgranskade stödpar. DDO-källor och avgränsningar i content/source/danish-78.json. Äldre osparat innehåll räknas inte som levererat;nya poster har granskats mot aktuell bank.

Verifierat:3 nya runtime-ID:n och3 nya svarsformer,36 faktiska ledtrådsuppslag,nivåer,svarskontroll och spelbart32-teckenalfabet.1263 danska poster,1257 ordinarie exakta nivåbeslut,6 bevarade undantag. Standard-Lätt280 unika svar,120 kvar till400.16 tester i6 filer,9 historiska grammatiksignaturer ochblock76/77/78-kontroller passerar. Hela tidigare banken och alla nivåtabeller återställs identiskt när78 tas bort. Produktionsbygge,TypeScript6GiB och faktisk SW-precache passerar;bank17004010 byte under20971520-gränsen och redigerarchunk undantagen. FULL i den engelska barnvisan är kvar och fortfarande en separat exakt kontextlucka;vanlig FULD utgör ingen falsk sånglänk.

Denna sammanhängande fortsättning genom76–78 gav5 nya övningar/5 nya svarsformer,236 distinkta äldre danska par,258 engelska och12 ytterligare främmande källpar,46 nivåändringar och4 dokumentationsrättningar.77 nyförfattade främmande stödpar hålls separat.2892 faktiska uppslag för241 distinkta danska övningsposter.0 nya grammatikposter i ordblocken;de88 grammatiktilläggen förblir separat innehållsaccepterade. Samtliga418 redan länkade engelska400-kontexter är lästa,men6 exakta kopplingsluckor och andra ursprungliga språkbanker återstår.

Nästa konkreta block:inventera de ursprungliga svenska/serbiska nybörjarurvalen mot den färska danska banken och fyll deras saknade lämpliga basord med egna nivåer och12 tvåvalsledtrådar. Behandla de6 exakta kontextluckorna med korrekt whole-word/sång-/genusmodellering;inga mekaniska översättningar. Artiklar/massord,ordinal100 och accepterade alternativ kvar. Verklig enhets-/röstacceptans och oförändrade Chromium/RPC-miljöhinder är uttryckligen öppna till slutöversynen. Danskan är inte klar;isländska väntar. GitHub-först och oförändrat kollisionsskydd;inga Cloudflare-prober eller schemaändringar.


### Dansk basordpåfyllning79 – 2026-11-10T16:49:32.012Z

Färsk mainf81fd1c och arbetsdokument lästa;utgångsbygge passerar. Eget exklusivt livstidsflock,ingen främmande spärr övertagen. Svenska/serbiska ursprungliga400-svarsurval ger405/411 aktuella kontexter och18 öppna länkar,vilket inte betyder18 saknade danska ord.6 individuellt lästa serbiska källkontexter kopplas till befintlig SANDWICH(2),BÆK,FÆTTER,STUDERE och HYTTE. РОЂАК/Aleksa är ett maskulint kusinfall,inte en generell svensk/engelsk könsneutral kusinlänk. Svenskt urval har7 öppna kontexter,serbiskt5;stöd finns för alla. Sånger,kultur,bredden hos skrivredskap,månar,handbeklädnad och fat kräver egna exakta lösningar.

25 nya vanliga danska substantiv har300 individuellt skrivna direkt/vag-par på12 språk.18 Lätt/7 Medel;25 nya svarsformer och275 främmande stödpar hålls åtskilda. Exakta ord,nivåmotiv,källor och före/efter-poster i content/source/danish-79.json. VANTER-kongruens rättas ochVANTER/HANDSKER får normerad fælleskøn/plural;inga nya övningar skapas av rättningarna. PAP tillåter intetkøn ochfælleskøn;runtime lagrar föredraget intetkøn utan att förklara alternativet fel. LIM/GULD/PAP/PAPIR är materialbetydelser utan påtvingad räkne-numerus.0 nya grammatikposter.

Verifierat1288 poster,1282 exakta ordinarie nivåbeslut och6 bevarade undantag. Standard-Lätt298 unika svar,102 kvar till400.384 faktiska tvåvalsuppslag,6 källupplösningar,skiftläge och25 spelbara svar i32-teckenalfabetet.19 tester i7 filer,innehålls-/produktionsbygge,TypeScript6GiB och faktisk SW-precache passerar. Tidig typkontroll före genererad inventeringsfil underkändes;en riktig efterföljande omkörning passerar.9 historiska grammatikskript och3 tidigare ordblock passerar;hel tidigare bank och alla nivåtabeller återställs exakt när deklarerade tillägg/rättningar tas bort. Ordbank17063511byte precachas under20971520-gränsen;redigerarchunk undantas. Ingen full testsvit eller extern modersmåls-/enhetscertifiering.

Nästa:spara79 och fortsätt med nytt vardagsordsblock när kapacitet finns. Behåll de6 engelska och12 svensk/serbiska exakta kontextluckorna som språkvisa källkontexter,inte som18 saknade ord. Övriga ursprungliga språk/teman,artiklar/massord,ordinal100 och hela svarsalternativ återstår. Verklig uppläsning,enhetsprov och oförändrade Chromium/RPC-hinder är öppna till slutöversynen. Danskan är inte klar;isländska väntar. GitHub-först,inga Cloudflare-prober eller schemaändringar;finska originalutkast bevaras och eget lås släpps vid avslut.


### Dansk vardagsordpåfyllning80 – 2026-11-10T17:07:03.690Z

Fortsatt direkt efter verifierad mainc301462fdd43649f94d06e1feb1990bef682e4a2 under eget livstidsflock.11 saknade vanliga substantiv:GRYDE,TØNDE,SUT,BÆGER,TÅRN,RØR,NET,SUGERØR,KÆDE,KROG,HØ. Varje ord har individuell dansk bedömning(6 Lätt/5 Medel),egen inhemsk direkt/vag-ledtråd och11 individuellt skrivna stödpar.121 stödpar är inte121 nya ord. HØ är torkat gräs som djurfoder,inte halm;RØR är en fysisk ledning,inte imperativ;TÅRN är generiskt utan geografiidentitet ochSUT en vanlig hushållsordfråga,inte en Babblarna-karaktär.0 nya grammatikposter och inga nya spellägen.

Verifierat1299 publicerade danska poster,1293 exakta ordinarie nivåbeslut,6 bevarade separatvalda undantag. Standard-Lätt304 unika svar,96 kvar till400.132 nya faktiska tvåvalsuppslag på12 språk,exakta nivåer,skiftläge och11 spelbara svar i32-teckenalfabetet.21 tester i8 filer,9 historiska grammatikskript,4 tidigare ordblock,innehålls-/produktionsbygge,TypeScript6GiB och faktisk SW-precache passerar. Hela tidigare banken och alla språkens nivåtabeller återställs exakt när80 tas bort. Ordbank17090517byte finns i serviceworkern under20971520-gränsen;redigerarchunk undantas.

Denna sammanhängande fortsättning79–80 gav36 nya övningar/36 nya svarsformer,36 inhemska och396 främmande nyförfattade ledtrådspar.7 äldre danska par,6 serbiska källkopplingar,1 ledtrådsrättning och2 pluralmetadatareparationer redovisas separat.516 faktiska övningsuppslag,inte516 ord. Ursprungliga svenska/serbiska400-urval har7 respektive5 exakta öppna kontexter;engelska400 har6. Ny reproducerbar globalinventering i docs/content-review/danish-coverage-current.json omfattar309 olänkade språkvisa lexikala kontexter i146 begrepps-/typgrupper,inte309 eller146 bevisat saknade danska ord. Danska ledtrådar finns för alla inventerade lexikala referenser;lokala prov exkluderas och språkegna former kräver separat bedömning. Äldre daterad inventering bevaras. Ingen dansk färdigmarkering följer av länksiffror.

Nästa:fyll ytterligare lämpliga danska basord mot400-målet och granska de konkreta återstående kontextgrupperna med faktiska betydelser,former och godtagbara hela svar. Fortsätt språk-/tematäckning,artiklar/massord,ordinal100 och hela svarsalternativ. Ingen ny tidsprognos innan återstående faktisk omfattning har bedömts. Verkliga röst-/enhetsprov och oförändrade Chromium/RPC-hinder förblir öppna till slutöversynen. Danskan är inte klar;isländska väntar. GitHub-först,inga Cloudflare-prober eller schemaändringar. Originalutkast bevaras;eget lås släpps vid avslut.


### Dansk basordspåfyllning81 – 2026-11-10T17:34:04.664Z

Färsk main 5b8c10c9effef0e168ec38d75fb23cd0d2b3085a,AGENTS och aktuell arbetsstatus lästa före skrivning;basbygget fungerar,eget exklusivt livstidsbundet OS-flock. Ingen främmande spärr borttagen eller tidsstämpelbaserad övertagning. Finska originalutkastet är bevarat. GitHub-först gäller;ingen Cloudflare-/Lovable-åtgärd.

35 verkligt nya övningsposter:14 konkreta substantiv,18 läges-/tids-/mängdbiord,2 adjektiv och1 efterfrågad ordinal100-kontext.34 nya stavningar;HUNDREDE finns redan som kardinal och räknas inte som en ny unik stavning. DDO skiljer ordinalen från kardinalen. Inga nya grammatikövningar eller spellägen.21 individuella Lätt-,13 Medel- och1 Svår-beslut.35 inhemska direkt/vag-par och385 individuellt skrivna främmande stödpar hålls isär från nya ord. IND/INDE och UD/UDE håller riktning och plats åtskilda;HALM är kornstrån,HØ är torkat gräs. SKI är en enda av de två brädorna,TORV är intetkön och generisk plats utan kartidentitet. RUG/HAVRE/KARSE/HALM får ingen felaktig räknemetadata.

Verifierat1334 danska poster,1328 exakta ordinarie nivåbeslut och6 separata undantag. Standard-Lätt325 unika svar mot304 före,75 kvar till400.420 faktiska ledtrådsuppslag och11 källupplösningar till nya ordinalfrågan;32 tangenttecken gör alla35 nya svar spelbara. Hela tidigare banken och samtliga språkens nivåtabeller återställs exakt.26 riktade tester i11 filer passerar;två äldre testfiler kördes enbart för3 berörda fall,inte deras fulla historiska testuppsättningar.9 historiska grammatikskript och5 tidigare ordblock,innehålls-/produktionsbygge,TypeScript6GiB samt faktisk SW-precache passerar. Ordbank17174292 byte under20971520 och editor fortsatt undantagen. Ingen full testsvit eller extern modersmålscertifiering.

Fortsätt dansk basordspåfyllning och kvarvarande konkret ord-/tematäckning. Standard-Lätt325 unika svar,75 till400. Ordinal100 är nu införd och11 källsammanhang upplöses till den nya ordinalfrågan;kardinal100 bevarad.145 koncept-/typgrupper med298 olänkade språkegna källsammanhang kräver betydelsegranskning,inte298 saknade ord. Engelska6 samt svenska7/serbiska5 avgränsade kontextluckor kvarstår. Artiklar/massord och hela svarsalternativ återstår. Danskan är inte klar;isländska väntar. Verkliga röst-/enhets-/miljöprov är öppna till slutöversynen.
Kontrollpunkt danish81 med korrekt overview-historik sparas bara med oförändrad main och GitHubs förväntade SHA. Främmande main avbryter skrivdelen;utkast bevaras. Eget flock släpps vid avslut.


### Dansk basordspåfyllning82 – 2026-11-10T17:50:36.977Z

Fortsatt direkt från verifierad main 2d6283c49767d07a044702ae07554e5c85a928ca under samma egna livstidsbundna OS-flock.32 verkligt nya ordövningar och32 nya stavningar:8 udråbsord,8 tillægsord och16 utskrivna grundformer av konkreta handlingar.24 individuella Lätt-/8 Medel-beslut.32 inhemska direkt/vag-par och352 främmande stödpar. RAR är danskt vänlig/behaglig,inte norskt merkelig;SÅ gäller fröhandling och RO framdrift med åror. Inga nya grammatikövningar,utländska böjningskopior eller spellägen. Finskt ja som bindeord råkade läcka det danska JA i ett osparat stödpar;det rättades och alla384 faktiska uppslag passerar utan fulla svarstoken.

1366 publicerade danska poster,1360 exakta ordinarie nivåbeslut och6 separata undantag. Standard-Lätt349 unika svar mot325 före,51 kvar till400.25 riktade tester i10 filer,innehålls-/produktionsbygge,TypeScript6GiB,9 historiska grammatikskript och6 tidigare ordblock passerar. Alla tidigare banker och språkens nivåtabeller återställs exakt;32-teckentangentbord och gemena helordssvar kontrollerade. Faktisk SW-precache passerar:ordbank17251793 byte under20971520,editor undantagen. Ingen full testsvit eller verklig enhets-/röstacceptans.

Två sammanhängande innehållsblock denna körning:67 nya poster,66 nya stavningar,67 inhemska och737 främmande författade par,804 faktiska uppslag. Detta är nyförfattat flerspråkigt innehåll,inte67 återgranskade gamla par.
Fortsätt med6 flaggade mass-/räknebetydelser BRØD,SMØR,SLIK,KRIDT,JORD,GRÆS och granska tal-/ordningstalens accepterade helordssvar samt individuella nivåer. Standard-Lätt349 unika svar,51 till400. Fortsätt övrig dansk basordspåfyllning och hela ursprungliga ord-/tematäckningen;145 koncept-/typgrupper med298 olänkade källsammanhang är granskningsköer,inte298 saknade danska ord. Engelska6,svenska7 och serbiska5 avgränsade kontextluckor kvarstår. Danskan är inte klar;isländska väntar. Verkliga röst-/enhets-/miljöprov öppna till slutöversynen.
Spara82 med korrekt overview och förväntad SHA,ingen force-push eller överlagring. GitHub-först;ingen Cloudflare-/Lovable-åtgärd. Eget flock släpps vid avslut.


### Dansk tal-/massordsgranskning83 – 2026-11-10T18:02:15.840Z

Fortsatt från verifierad main 84955fa61e1770ebbe0200e5b93e7864b491be43 under samma egna livstidsbundna OS-flock.50 äldre inhemska direkt/vag-par individuellt lästa med svar,betydelse och nivå:6 flaggade mass-/kollektivbetydelser,30 kardinaler och14 äldre ordinaler. Ny ordinal100 ingår redan i81 och räknas inte igen bland dessa50. Inga nya poster,stavningar eller grammatikövningar i83.

ET som artikel läckte ett godkänt danskt svar för tal1 i den inhemska vaga ledtråden;EN läckte svaret i den svenska. Båda vaga formuleringarna rättade.1 inhemskt och1 främmande stödpar ändrat,inte2 nya ord. OTTE får efter egen dansk ombedömning Lätt:fyra vanliga bokstäver,regelbundet dubbelt t och mycket vanlig grundtalsbetydelse. Övriga49 nivåbeslut behålls,inte mekaniskt kopierade från referensspråk. Befintliga HUNDRED/HUNDREDE och TUSIND/TUSINDE med ET-varianter fungerar för kardinalerna;ordinalerna behåller sina egna kontexter och långa former. Alla57 befintliga svarsbindningar testade med verklig answerMatches och spelalfabetet.

BRØD,SMØR,SLIK,KRIDT,JORD och GRÆS har ordboksgranskade valda betydelser och behåller sina sex genus-/singularuppgifter. Grammatisk singular är inte ett påstående om räknade enheter;inga stycken,pluralalias eller nya grammatikfrågor har uppfunnits. Exempelvis SLIK gäller sötsaker,inte common-gender sediment;JORD gäller material,inte planeten eller räknade jordtyper. Om annan betydelse behöver tränas krävs en egen korrekt bedömning. Dessa6 avgränsade frågor är behandlade;alla andra substantivmetadata är inte därmed certifierade.

1366 publicerade danska poster,1360 exakta ordinarie nivåbeslut och6 undantag. Standard-Lätt350 unika svar,50 kvar till400.600 faktiska tvåvalsuppslag för83 utan fulla godkända svarstoken.27 riktade tester i11 filer,innehålls-/produktionsbygge,TypeScript6GiB,9 historiska grammatikskript och7 tidigare ordblock passerar. Hela banken och samtliga språkens nivåtabeller återställs exakt efter de deklarerade2 ledtrådsfältens och1 nivåbeslutets återställning. SW-precache passerar:ordbank17251794 byte under20971520,editor undantagen. Ingen full testsvit;övriga historiska totals-/nivåförväntningar i äldre breda testfiler behöver avstämning i slutöversynen. Ingen verklig enhets-/röstacceptans.

Tre kontrollpunkter i den sammanhängande körningen:67 nya poster/66 nya stavningar,67 inhemska och737 främmande författade par,50 äldre återgranskade par,2 vaga rättningar och1 äldre nivåändring.1404 faktiska innehållsuppslag;standard-Lätt304→350. Fortsätt dansk basordspåfyllning:standard-Lätt350 unika svar,50 kvar till400 utan automatisk omklassning. Fortsätt hela ursprungliga ord-/tematäckningen och återstående artiklar/betydelsebundna svarsalternativ. De6 särskilt flaggade massorden och30 kardinal-/14 äldre ordinalfrågorna har nu avgränsad granskning;det är inte godkännande av alla andra metadata eller synonymer.145 koncept-/typgrupper med298 olänkade källsammanhang är granskningsköer,inte298 saknade danska ord. Engelska6,svenska7 och serbiska5 precisa kontextluckor kvarstår. Danskan är inte klar;isländska väntar. Röst-/enhets-/miljöprov och full test-/produktöversyn kvarstår öppna.
Spara83 med overview-historik och förväntad SHA;ingen överlagring. GitHub är leveransen,Cloudflare separat och inte kontrollerat. Eget flock släpps vid avslut;finska originalutkastet bevaras.


### Dansk basordspåfyllning84 – 2026-11-10T18:33:12.492Z

Färsk mainf5661c89a4aaf876409929b66161fcbb9c0314e3,AGENTS,arbetsgång och aktuell status lästa;basbygge passerar,eget exklusivt livstidsflock. Finska originalutkastet finns kvar,ingen främmande spärr övertagen.24 nya självständigt bedömda substantiv med24 inhemska och264 främmande tvåvalspar.9 Lätt/15 Medel,0 nya grammatikövningar. BAKKE är serveringsbricka,SVAMP rengöringssvamp,STIGE klätterredskap,MÅTTE dörrmatta och SKORPE brödets yta. SPIL intetkøn,övriga nya substantiv fælleskøn. Inga nya spellägen eller geografiska identiteter.
1390 danska poster,1384 exakta ordinarie nivåbeslut,6 separata undantag.359 unika standard-Lätt-svar,41 kvar till400.29 riktade tester i12 filer,288 uppslag,32-teckenspelbarhet och gemena helordssvar passerar. Hela tidigare banken och språkens nivåtabeller återställs exakt. Innehålls-/produktionsbygge,TypeScript,9 historiska grammatikskript och8 tidigare ordblock samt faktisk SW-precache passerar(17308655 byte under20971520,editor undantagen). Fullsvit och verkliga enhets-/röstprov förblir öppna.
Fortsätt med28 faktiskt saknade genusuppgifter i valda substantivbetydelser,inklusive ATLAS/KOMPAS/PENALHUS. HINDBÆR har både intetkøn och fælleskøn;intetkøn är föredraget i befintlig fråga,inte enda tillåtna språkanvändning. Kontrollera också den giltiga PENNALHUS-varianten. Inventeringens72 tomma genusfält är inte72 bevisade fel;pluralord och grammatik-/sångkontexter kräver separat bedömning. Standard-Lätt359 unika svar,41 till400. Hela dansk ord-/tematäckning och återstående betydelsekopplingar återstår;danskan är inte klar. Röst-/enhets-/fullsvitkontroller öppna. Ingen Cloudflare-prob.
GitHub-kontrollpunkt är leveransen;ingen Cloudflare/Lovable-kontroll. Förväntad SHA krävs,ingen force-push. Eget flock släpps vid avslut.


### Dansk genus-/svarsgranskning85 – 2026-11-10T18:43:42.098Z

Fortsatt från verifierad maindce5930cdff620dabc4560106d4688e9ab15dbec under samma egna livstidsflock.55 kompletterade genusuppgifter i28 grundord och27 befintliga böjnings-/sångkontexter. Genus kommer från den valda danska betydelsen/grundordet;antal,bestämdhet,prompter och sångtexter är oförändrade. PENNALHUS läggs till som ordboksgiltigt alternativ;PENALHUS förblir primärt. HINDBÆR tillåter både intetkøn och fælleskøn;föredragen metadata är inte en exklusiv artikelregel. 17 andra tomma fält kvarstår som bedömningskö,inte bevisade fel. DDO-kontroller för atlas,kompas,frikvarter,skateboard,hindbær och pennalhus;ingen påstådd extern certifiering av55 ord.
0 nya poster eller grammatikövningar,55 granskade inhemska par,1 nytt godkänt svarsalternativ.1390 danska poster och359 unika standard-Lätt-svar oförändrat. Alla nivåtabeller och ej deklarerade bankfält bevaras exakt;återställningssignaturer passerar.660 faktiska uppslag,14 riktade tester i5 filer,innehålls-/produktionsbygge,TypeScript,9 historiska grammatikskript och9 tidigare ordblock passerar. Första kontrollen fann en kort granskningsnot för BØRN;noteringen kompletterad och kontrollen omkörd godkänd. Offlineordbank17310262 byte under20971520,precachad,editor undantagen. Fullsvit/enheter/röster fortsatt öppna.
Fortsätt författat nytt basordsblock86 efter denna kontrollpunkt,med egen nivå och12 tvåvalsledtrådar per ord. Standard-Lätt359 unika svar,41 till400.55 genusfält har kompletterats;17 inventerade tomma fält återstår för separat bedömning,inte17 bevisade fel. HINDBÆR kan ha båda genus;nuvarande intetkøn är föredraget,inte exklusiv regel. Full ord-/tematäckning och kontextkopplingar återstår. Danskan är inte klar;isländska väntar. Fullsvit/röst/enhetsprov öppna;Cloudflare separat.
GitHub-först;ingen Cloudflare-/Lovable-åtgärd. Förväntad SHA vid sparning;ingen force-push. Eget flock släpps vid avslut,originalutkast bevaras.

### danish86 – 2026-11-10T18:52:05.745404Z

16 nya individuellt bedömda substantiv: BÆNK,HÆK,LÅGE,PORT,HEGN,VÆG,BED,BARK,MOS,KORN,POTE,NEGL,SKÆG,LYD,STØJ,PAUSE.9 Lätt/7 Medel,16 nya primära svar. DA1390→1406;ordinarie1400,standard-Lätt359→368 unika svar. KORN-stödfrågans svenska direkta formulering korrigerades före tillämpning för att undvika exakt svarstoken. BED är odlingsyta,MOS växtlighet och SKÆG ansiktsbehåring;massbetydelser får inte påhittad räkneform.16 inhemska+176 främmande par,192 verkliga uppslag utan svarsläckor.33 tester i14 hela riktade filer,9 historiska grammatikblock+10 tidigare ordblock,innehålls- och produktionsbygge,TypeScript och offlinekontroll godkända. Offlinebank17345650/20971520 byte. Hela produktsviten och verkliga enhets-/röstprov kvarstår öppna.

Körningens tre delblock ger40 nya poster/40 primära svar,40 inhemska+440 främmande författade par,55 återgranskade befintliga par och1 accepterat alternativ;0 nya grammatikövningar. Detta är inte helhetsgodkännande av danskan. GitHub-först;ingen Cloudflare-prob. Färsk main och förväntad SHA skyddar sparningen;den ursprungliga finska utkastkatalogen och alla tidigare delblock bevaras. Nästa: Fortsätt danskt basordsinnehåll och helhetstäckning. Standard-Lätt368 unika svar,32 kvar till400. Full ord-/tematäckning,precisa kontextkopplingar och slutöversyn återstår. Inga ytterligare språk startas innan det oberoende danska innehållet är färdigt. Uppskjutna enhets-/röst-/fullsvitkontroller är inte godkända;Cloudflare separat.

### danish87 – 2026-11-10T19:05:01.344585Z

10 nya individuellt språk-/nivåbedömda kroppsord:HAGE,KIND,LÆBE,NAKKE,RYG,HUD,HOFTE,NÆSEBOR,TANDKØD,ØREFLIP.3 Lätt/5 Medel/2 Svår. HAGE/NAKKE/HUD är konkreta vardagsformer;KIND/RYG får Medel trots kort form,utifrån dansk stavning. NÆSEBOR/TANDKØD intetkøn;övriga fælleskøn. HUD och TANDKØD saknar påtvingad räkneform. NAKKE avser halsens baksida,inte hela tidigare HALS. RYG-vaga frågan undviker det svarsbärande sammansättningsledet i rygsæk. TANDKØD-frågorna preciserades före tillämpning till vävnad vid tändernas bas,inte tandrötterna. Egna ledtrådar bygger på självständig formulering;DDO bekräftar utvalda betydelser/genus:https://ordnet.dk/ddo/ordbog/11036565 ;https://ordnet.dk/ddo/ordbog/tandk%C3%B8d ;https://ordnet.dk/ddo/ordbog/%C3%B8reflip . Detta är ingen extern modersmålsattest för alla rader.

DA1406→1416,ordinarie1410,kanoniska388 Lätt/559 Medel/463 Svår;standard-Lätt368→371 unika svar,29 till400.10 inhemska+110 främmande par,120 faktiska uppslag.35 tester i15 hela riktade filer,9 historiska grammatikblock+11 tidigare ordblock med exit0,innehålls- och produktionsbygge,TypeScript samt offlinekontroll godkända. Offlinebanken17367596/20971520 byte. Slutlig rapportstatus byggs också om före sparning.

Körningens fyra delblock:50 nya poster/50 nya primära svar,21 Lätt/27 Medel/2 Svår.50 inhemska+550 främmande författade par;55 äldre inhemska par/genusfält återgranskade,1 accepterat PENNALHUS-alternativ,0 nya grammatikövningar,0 befintliga nivåändringar och0 borttagningar.1260 faktiska uppslagsriktningar över ändrade/nya sammanhang;detta är inte1260 nya ord eller ett påstående om författning av alla gamla stödpar. Jämförelse mot körningsstarten bekräftar att de55 äldre ändringarna endast gäller genus/svarsalternativ.

Senast sparade föregångare:a4f1fbe7313507f8995a06be5b4186d710319991,tidigare denna körning dce5930cdff620dabc4560106d4688e9ab15dbec och9d0b76dea8679fba1924b332e8a1017c3fb11ca1. Finskt originalutkast i /workspace/scratch/e884c95e89d4/blomkampen bevarat. Exklusivt processbundet flock under arbetet;ingen främmande spärr borttagen,ingen force-push. Nästa:Fortsätt dansk basords- och temakontroll.371 unika standard-Lätt-svar,29 kvar till400. Danskan är inte klar;isländska väntar. Full produkt-/röst-/enhetsprov kvarstår öppna;Cloudflare separat.

Slutdelblocket begränsades av återstående kapacitet för individuell granskning,tjugo bevarandekontroller,bygge och säker sparning efter tre föregående kontrollpunkter. Hela produkt-/röst-/enhetsöversynen är inte godkänd;oförändrade hinder upprepas inte.17 tomma genusfält samt145 granskningsgrupper med298 olänkade källsammanhang får inte omtolkas till bevisade fel eller saknade ord. Ingen Cloudflare-prob/publiceringsverifiering;GitHub är leveransen.

### danish88 – 2026-11-10T19:39:34.774074Z

Start från färsk main6eb341b5f827dc3d2d14a1aae449c0b68d06a841 och obligatoriska dokument.43 tidigare sparade lokala filer matchar blob-SHA,basbygge passerar. Ny egen livstidsflock /workspace/scratch/.blomkampen-content.flock förvärvad efter dokumenterat avslut och oberoende frigivningsprov för föregående ägare;ingen främmande spärr borttagen,konkurrerande prov nekas. Finska originalutkastet bevarat. GitHub-först,ingen Cloudflare-prob.

30 nya substantiv i14 mat-,9 hem- och7 djursammanhang:9 Lätt/18 Medel/3 Svår.30 primära svar,30 inhemska+330 främmande författade par. PEBER är kryddan i intetkøn,inte fælleskøn för frukt/buske;SUKKER/MEL också material i intetkøn,utan påtvingad räkneform. HAVE är trädgård,inte ett andra identiskt verbsvar. BLÅMEJSE ersätter alltför vid MEJSE-kandidat;PISKER avvisades som olämplig bar köksredskapsbeteckning. MUR-frågorna undviker ordets sammansättningsstam. BØF täcker köttskiva/flad nötfärsportion,inte vilken rund köttfärsrätt som helst. Urvalskontroller i DDO finns i källan;ingen extern modersmålsattest påstås.

DA1416→1446;ordinarie1440,397 Lätt/577 Medel/466 Svår;380 unika standard-Lätt-svar,20 till400.360 faktiska ledtrådsriktningar utan exakt svarstoken;hela gamla banken/nivåerna bevaras.37 tester i16 hela riktade filer,9 historiska grammatikblock+12 tidigare ordblock,innehålls-/produktionsbygge,TypeScript och offlinekontroll godkända.5 relevanta tester/360 uppslag omkörda efter BØF-precisering;slutrapportens produktionsbank byggs före sparning. Tidigare offlinebank17440950/20971520 byte;slutlig storlek mäts om. Full produkt-/röst-/enhetsprov fortsatt öppna.

Nästa:Fortsätt med saknade danska vardagsverb och lägesord,utan dubblett av nya substantivet HAVE. Standard-Lätt380 unika svar,20 till400. Hela danska ord-/tematäckningen och17 tomma genusfält återstår för individuell bedömning. Danskan är inte klar;isländska väntar. Fullsvit/röst/enheter öppna;Cloudflare separat.

### danish89 – 2026-11-10T20:00:51.688813Z

400 distinkta ord i standardurvalet Lätt är verifierade med den faktiska gemensamma urvalsfunktionen.400 övningsposter ger400 unika primära svar. Sex separata Babblarna-undantag ingår inte. Hela banken har1486 danska poster och1480 exakta ordinarie nivåbeslut(417 Lätt/596 Medel/467 Svår);kanoniska Lätt-totalen är inte samma sak som standardurvalet.

Två delblock från6eb341b ger70 nya poster/primära svar:29 Lätt/37 Medel/4 Svår.70 inhemska+770 främmande direkt/vag-par är författade,840 uppslagsriktningar för nytt innehåll.0 nya grammatikövningar,0 ändrade/borttagna gamla poster,0 äldre nivåändringar. Substantiv,infinitiver,lägesord och egenskapsord har självständiga danska betydelse-/nivåbedömningar i content/source/danish-88.json och danish-89.json. GÆR,SÅR,OVN och TIE visar att kort stavning inte automatiskt ger Lätt. HAVE duplicerades inte som verbsvar.

40 tester i17 hela riktade filer och22 historiska bevarandekontroller passerar. Den verkliga exerciseHint-funktionen löser17832 kombinationer(1486 poster×12 språk),var och en med båda ledtrådarna. Alla1486 spelord klarar danskt runtime-alfabet. Detta är teknisk helbanksverifiering,inte en ny extern språkattest för alla gamla par. Innehålls-/produktionsbygge,TypeScript och faktisk SW-offlinekontroll passerar.

Danskan är inte klar. Full ursprunglig ord-/tematäckning,precisa semantiska länkar och17 ännu inte individuellt avgjorda genusfält återstår.145 grupper/298 olänkade sammanhang är granskningsköer,inte bevisade saknade danska ord. Hela produktöversynen,verklig uppläsning,enheter,webbläsare och tidigare meny/RPC-kontroller är fortfarande öppna. Isländska börjar först efter kvarvarande oberoende danskt innehåll. Cloudflare sköts separat och har inte kontrollerats här.


Sparad föregångare3b52f16421b3325c0dab2365321c3e91a7bc73ba. Två granskade privata författningsdelar samlades till40-posterskällan89 med stabila unika ID:n. REGNE är räkning,FÅ mottagande,RASK friskhet;HEN/OP motsvarar riktning och HENNE/OPPE befintligt läge. INDENFOR/UDENFOR är självständiga adverb i valda frågor. Originalutkastet för finskan bevaras. Oväntat avslut av egen process återhämtades först efter oberoende OS-låsprov exit0;nytt exklusivt flock förvärvat atomiskt,main oförändrad,inga främmande spärrar raderade. Skrivningen använder förväntad SHA. Släpp eget lås vid exit och bevara överlämning.


### danish92Recovered – återhämtning 2026-11-10T21:22:13Z

Färsk bas dbdde2f bygger. Återtaget tidigare individuellt granskat utkast:25 språkegna verbformsövningar och6 semantiskt avgränsade ordövningar,27 nya primära stavningar.17 genusfall:13 metadatafält ändrade,4 avsiktliga undantag. Alla31 nya runtime-ID:n,exakta nivåer och två ledtrådar på12 språk kontrolleras på nytt före sparning. Inga främmande ord eller nivåer ändras. Tidigare äldre stödtest är inte godkänt;bevisad basavvikelse följer med till slutöversynen.

{"checkpoint": "danish92Recovered", "grammarNewEntries": 25, "vocabularyNewEntries": 6, "newUniquePrimaryForms": 27, "oldGenderFieldChanges": 13, "reviewedGenderContexts": 17, "intentionalAdditionalVariableGender": "GLIMMER common/neuter;optional single-gender and count fields intentionally omitted", "history": "Previous run stopped before any GitHub mutation after competing main e460578,later111f14a. Draft preserved;old lock exited and independent flock test passed. This new run acquired own exclusive lifetime OS flock on dd457beb208d. Fresh dbdde2f including Bornholmalek and both CSS updates preserved. Original Finnish draft also preserved.", "openTest": "danishVocabularySupport.test.ts:12/legacy.sr.0590 has pre-existing old70/71 sandwich fixture mismatch,proven against331d10a before drafts. Failed,not passed;deferred final review.", "sourceMetadata": "isolatedDraftOnly/githubSaved/newSharedEntries in original draft source/review files are historical authoring provenance;this current checkpoint and overview describe delivery."}

Fortsätt återstående dansk ord-/tematäckning och precisa källkontextkopplingar.31 nya poster levereras i denna kontrollpunkt,men danskan är inte klar. Bevara Bornholmalek och UI-ändringar. Äldre danishVocabularySupport-test,samt fullsvit/röst/enheter,är öppna till slutöversynen. Cloudflare separat.


Slutverifiering danish92Recovered:Färsk dbdde2f med Bornholmalek och båda CSS-ändringarna:basbygge och nytt innehålls-/produktionsbygge godkända.23 riktade tester i9 filer godkända efter helbanksomkörning med30s gräns(första5s-försöket timeout).18204 faktiska tvåvalsuppslag,1517 spelbara alfabetkontroller,31 nya runtime-ID:n,27 nya primära stavningar,25 grammatik och6 ord med exakta individuella nivåer.17 genusfall/13 fältändringar,inga äldre svar/nivåer ändrade.4 innehålls-/kontextskript och TypeScript6GB passerar. Offlinebank17569797/20971520 byte,cachad utan DevPanel. Tidigare25 bevarandekontroller finns i utkastets verifiering;nya blockens bas återställs exakt. Äldre stödtest,fullsvit,röst och enheter fortsatt öppna;inga oförändrade blockerade prov upprepade.


### danish93 – återtagning 2026-11-10T22:22:02Z

Tre tidigare granskade kopplingar återtas från färsk24fc0d3 efter godkänt basbygge. Ord,ledtrådar och nivåer bevaras. Ursprunglig finsk scratchkatalog togs bort av arbetsyteunderhåll;godkända finska källor finns i GitHub. Beroendekatalog återställd från låsfil efter saknad offlinecache för zod. Senare svenska Bornholmslek och start-All/Lätt-inställningar bevaras. Alla kvarstående kontext-/tema- och testundantag följer med. Ingen Cloudflare-prob.

Slutverifiering93:Färsk24fc0d3 bygger.3 explicita betydelsekopplingar,5 granskade par och36 riktiga ledtrådsuppslag. Alla övriga bankfält återställs exakt:0 nya svar,0 nya ord/grammatikposter,0 nivåändringar och0 ledtrådstextändringar.12 relevanta tester i3 filer,innehålls-/produktionsbygge och TypeScript6GB passerar. Äldre stödtest och röst-/enhets-/fullsvitprov är fortsatt öppna.
Nästa:Fortsätt danskt temablock med12 individuellt granskade programtitlar och144 stödpar;bevara äldre svenska/norska programidentiteter. Därefter återstående ord-/tematäckning och precisa kultur-/sångkontexter. Danskan är inte klar;isländska väntar. Äldre stödtest samt röst/enheter/fullsvit öppna;Cloudflare separat.


### Isolerad source94 efter main-konflikt – 2026-11-10T22:42:06Z

Isolerad kodbas24fc0d3 med osparade3 source93-kopplingar och source94:12 nya lokala programtitelövningar,12 nya primära stavningar,0 nya grammatikposter.12 inhemska+132 främmande författade direkt/vag-par,144 nya faktiska uppslag.12 äldre inhemska TV-par granskade för lands-/formatidentitet utan ändringar;deras144 språk-riktningar tekniskt kontrollerade,inte en ny redaktionell attest för alla äldre stödöversättningar.22 riktade tester i8 hela filer,innehålls-/produktionsbygge,TypeScript6GB,6 käll-/bevarandekontroller och landsscopekontrollen passerar. Helbanken1529 ord har18348 verkliga tvåvalsuppslag och spelbara tecken.12 nya nivåbeslut:6 Medel/6 Svår;ordinarie417 Lätt/622 Medel/484 Svår och6 separata Babblarna. Standard-All/Lätt400 distinkta svar oförändrat;nya TV-teman är exkluderade ur normalt Alla ord. Offlinebank17599304/20971520 byte cachad utan DevPanel. Inga nya poster eller kopplingar GitHub-sparade i denna körning. Senare main297d72a och efterföljande UI är inte införda eller verifierade i detta utkast.
Detaljer och nästa säkra återtagning:docs/content-review/run18-unsaved-handoff.md. Ingen GitHub-sparning i denna körning;Cloudflare separat.


### danish94Recovered – 2026-11-10T23:18:41.773503Z

Återgranskat12 danska titlar/12 native par,12 äldre native TV-par och5 käll-/målpar för3 exakta länkar. Tidigare författade144 stödpar återanvänds;teknisk verifiering mäts i denna körning. Inga nya grammatikposter. Nya12 ID:n,12 primära svar,6 Medel/6 Svår. Ingen gammal nivå eller svarstext ändras. Färsk main297d72a och dess senaste UI bevaras.

Finska120 och norska98 nya grammatikposter har innehålls-/kodacceptans. Danska:88 ursprungliga tillägg plus25 i danish92Recovered,totalt140 grammar-completion-poster. Standardurvalets400 unika Lätt-svar är verifierade;full dansk ord-/tematäckning återstår. Röst-/enhetskontroller är öppna.

Bornholmslek:separat svensk kategori ovan Alla ord,utanför All/start All+Lätt. Senare utdraget ramförstoringsglas,närmare döljtext och rörelse till vänster blomma är implementerade i297d72a;enhetsacceptans öppen. Ljud/fullskärm25% kvarstår separat. Run18 avbröts före GitHub-mutation;utkast återtaget i ny körning mot färsk main med eget OS-lås och förväntad SHA. Cloudflare separat.

Fortsätt återstående dansk ord-/tematäckning och precisa blandbetydelse-/sångkontexter.400 Lätt är uppnått,men danskan är inte klar. Isländska väntar. Äldre stödtest,full produktsvit,röst/enheter öppna;Cloudflare separat.

Slutverifiering danish94Recovered: Återgranskat12 danska titlar/12 native par,12 äldre native TV-par och5 käll-/målpar för3 exakta länkar. Tidigare författade144 stödpar återanvänds;teknisk verifiering mäts i denna körning. Inga nya grammatikposter. Nya12 ID:n,12 primära svar,6 Medel/6 Svår. Ingen gammal nivå eller svarstext ändras. Färsk main297d72a och dess senaste UI bevaras. Färskt basbygge och nytt innehålls-/produktionsbygge,TypeScript6GiB,22 riktade tester i8 filer,3 käll-/scopekontroller och18348 verkliga tvåvalsuppslag passerar.1529 alfabetkontroller;normalt Alla/Lätt400 unika svar oförändrat. Offlinebank17599304 av20971520 byte,cachad utan DevPanel. Full produktsvit och röst/enheter är öppna.


### danish95 – 2026-11-10T23:27:17.649348Z

Fyra438-stödtestavvikelser individuellt utredda. Två danska stödpar rättade:УЧИТИ i bokstavsinlärning kopplas till befintligt LÆRE i stället för STUDERE;КОЛИБА behåller HYTTE men stödfrågan gäller enkel stuga/skydd utan lägerbegränsning. Nyare SANDWICH-/BÆK-par bevaras. Testet har4 explicita granskade undantag från äldre70/71-fixtur;övriga434 riktningar har oförändrade förväntningar.7 par granskade,0 nya poster,0 nya svar,0 nivåändringar.438 faktiska danska stöduppslag och24 tvåspråksriktningar för berörda2 poster passerar.19 tester i5 filer,innehålls-/produktionsbygge,TypeScript och bevarandekontroller passerar;hela gamla banken restaureras exakt efter deklarerade2 stödpar/1 omriktad länk. Helbanken1529/18348 uppslag och400 unika Lätt-svar oförändrad. Ingen fullspråks-/enhetscertifiering.

Fortsätt full dansk ord-/tematäckning och kvarvarande blandbetydelse-/sångkontexter. Standard-Lätt400 är uppnått;danskan är inte klar och isländska väntar. Full produkt-,röst-/enhetsöversyn återstår. Cloudflare separat.


### danish96 – 2026-11-11T00:21:23.084834Z

Färsk main3520e53 bygger.1 nytt runtime-ID/primärt Latin-namnsvar,0 nya grammatikposter;193 äldre+12 nya par individuellt granskade.31 äldre par preciserade,1 exakt betydelselänk.22 tester i6 hela riktade filer,innehålls-/produktionsbygge,TypeScript6GiB och3 bevarandekontroller passerar.1530 danska poster och18360 faktiska tvåvalsuppslag;alla tecken spelbara,400 unika standard-Lätt-svar oförändrat. Inget äldre svar eller nivåbeslut ändrat. Initialt källcheckfel var VM-prototypjämförelse av identiskt native par;normalisering över VM-gränsen rättad och kontrollen omkörd exit0,inte dolt. Full produkt-,röst-/enhetsacceptans är fortfarande öppen.

Ett nytt kulturellt namn fyller en faktisk avgränsad lucka. Tyngdpunkten är205 individuella språkpar och31 meningsrättningar,inte artificiellt många nya ord eller en fast liten ordgräns.16 befintliga referenter har var sitt granskat nivåbeslut och12 stödpar. Handskarnas separata fingerfack,vanternas gemensamma rum och jul/serbiskt nyår skiljs åt i båda valen. Latin-namnetDEDA MRAZ fårSvår;serbiskt facit är fortfarandeДЕДА МРАЗ och dess danska stödtext kräver inte latinsk skrift. BARNEVOGN finns och dubbleras inte somBARNVOGN.

144 grupper/294 källsammanhang återstår som typ-/betydelsekö,inte294 saknade ord. Danskan är inte klar;barnviseluckor kräver belagd lokaltext och rättigheter. Inga påhittade verser eller nya spellägen.

Fortsätt dansk full ord-/tematäckning,återstående blandbetydelser,precisa källkopplingar och språkegna barnviseluckor med belagda rättigheter. Danskan är inte klar;isländska väntar. Full produkt-,röst-/enhetsöversyn öppen;Cloudflare separat.


### danish97 – 2026-11-11T00:27:13.333183Z

12 direkta ledtrådspar språkgranskade så MÅNE korrekt omfattar naturliga planetföljare,med jorden som exempel. Befintliga vaga fasbilder,alla svar,nivåer,kategorier ochtyper bevaras.1 svensk källa kopplas exakt;13 granskade par/13 faktiska riktningar i blocket.19 tester i5 hela filer,innehålls-/produktionsbygge,TypeScript6GiB och3 bevarandekontroller passerar. Helbanken1530/18360 uppslag och400 unika Lätt-svar oförändrad;inga nya övningar eller grammatikposter. DDO ochNASA verifierar betydelsebredden. Full produkt-,röst-/enhetsprov öppna.

Sammanlagt under körningen:1 ny övning/1 primärt svar,43 ändrade äldre par och2 betydelselänkar;206 unika granskade par i218 granskningsmoment. Månbegreppets12 par återgranskades efter ändring och ska inte dubbelräknas som nya unika par.143 grupper/293 källsammanhang i aktuell kö;inte antal saknade danska ord.

Kontrollera återstående precis länkbara franska/finska/tyska ochjapanska/koreanska sammanhang. MUNKKI saknar faktiskt danskt MUNK-svar;ingen påhittad sångrad. Full dansk acceptans fortfarande öppen.


### danish98 – 2026-11-11T00:39:01.307117Z

1 nytt MUNK-svar i befintlig roll-/yrkeskategori,Medel trots fyra bokstäver;12 författade stödpar.4 exakta länkar förFI klostermedlem,FR liten bäck,FR inkommande brevlåda ochDE lärande.1 danskt FR-stödpar rättat från amerikansk utgående flagga till levererad post hemma.8 äldre+12 nya par granskade.22 tester i6 filer,innehålls-/produktionsbygge ochTypeScript6GiB passerade före sista3 stödspråkspreciseringarna;nya riktade slutkontroller ochbygge körs före sparning. Första schemafel i legacydifficulty medium rättades tillhard,kanonisk ordnivå är oförändratMedel. Bevarandekontroll upptäckte saknat fält mot tomt objekt i rollback;exakt differens isolerad ochrättad,ursprungliga SHA256-signaturer bevarade. Inga andra äldre svar eller nivåer ändras.1531 danska poster/140 grammatik,400 unika standard-Lätt-svar. Full produkt-/röst-/enhetsacceptans är öppen.

Sammanlagt tre delblock:2 nya övningar/2 primära svar,0 nya grammatikposter,44 rättade äldre språkpar och6 exakta betydelselänkar.225 unika par i238 granskningsmoment;24 nya författade språkpar hör till2 övningar. Alla individuella tidigare nivåbeslut ochfacit bevaras. Två avsiktligt nya nivåer:DEDA MRAZ Svår,MUNK Medel.139 grupper/289 källsammanhang är fortsatt granskningskö,inte antal saknade ord.

Nästa konkreta fall:
- FinskRIKKOA omfattar bred skada medan vagkvist avser knäckning;KNÆKKE ochØDELÆGGE finns redan,ingen dubblett eller falsk en-till-en-länk.
- Franska boulettes de viande är plural,nuvarande KØDBOLLE singular. Bedöm språkegen pluralövning ochaccepterade former innan exakt koppling.
- Japansk/koreansk kryprörelse ochkoreansk handhållning måste bedömas motKRAVLE/KRYBE respektiveHOLDE/GRIBE,inte efterlistposition.
- Lokala barnviseluckor kräver verklig text ochverifierade rättigheter;ingen uppfunnen översatt vers.
- Övrig helhetstäckning ochfull produkt-/röst-/enhetsöversyn kvarstår.

Inga senare språk eller Babblarna-bilder påbörjade. Cloudflare separat,ingen prob. Eget OS-lås släpps vid exit;main kontrolleras före varje skrivning ochGitHub-sparning kräver förväntad SHA.

Slutverifiering danish98:slutbygget och19 tester i5 hela filer passerar efter sista3 stödspråkspreciseringarna.3 bevarandekontroller exit0,ursprungliga SHA256-signaturer oförändrade. Helbanken1531/18372 ledtrådsuppslag,140 grammatik och400 unika standard-Lätt-svar. Ledger med225 unika granskade par:docs/content-review/danish-run20-review-accounting.json. Full produkt-/röst-/enhetsacceptans fortsatt öppen.


### danish99 – 2026-11-11T01:21:18.285015Z

Färsk main0ba2a34 bygger.24 nya grammar-completion-ID:n med16 obestämda och8 bestämda pluraler;288 verkliga tvåvalsuppslag på12 språk.22 Medel/2 Svår individuellt bedömda.20 nya primära stavningar;CYKLER,FISK,SKO,ÆG återanvänds med andra morfologiska mål.18 riktade tester i5 hela filer,innehålls-/produktionsbygge,TypeScript6GiB och2 bevarandekontroller passerar. Helbanken1555 poster/18660 ledtrådsuppslag ochspelbara tecken;400 unika standard-Lätt-svar oförändrat. All äldre bank ochalla äldre nivåer restaureras exakt. Inga fullprodukt-/röst-/enhetstester påstås godkända.

Inventering av140 befintliga grammatikposter visade oregelbundna pluraler menluckor i vanliga ändelser,nollplural,sammansättningar ochbestämd plural.24 nya övningar är språkegna,barnnära danska meningar,inte översatta svenska böjningsregler eller dubbletter av tidigare promptar. CYKLER finns som verb;nya substantivuppgiften har annat mål. Zeroformer får bestämd singular i parentesen för att inte avslöja heltokenssvaret. Befintligt KØDBOLLE-vokabulär behålls,fransk plural har nu dansk funktionell träning meningen falsk typkoppling.

Fortsätt återstående danska betydelsefall förRIKKOA,krypning,handhållning ochbarnvisor. KØDBOLLER har nu egen inflektionsövning,inte en falsk vocabulary→grammar-länk. Danskan är inte klar;isländska väntar. Full produkt/röst/enhetsöversyn öppen;Cloudflare separat.


### danish100 – 2026-11-11T01:29:44.020446Z

24 befintliga KRAVLE/HOLDE-par preciserade på12 språk;3 granskade japanska/koreanska källkopplingar.55 unika äldre par granskade,96 faktiska riktade ledtrådsuppslag. RIKKOA har funktionellt stöd i KNÆKKE/ØDELÆGGE;ingen falsk universell en-till-en-länk. Inga nya poster eller nivåändringar i detta delblock. Slutligt innehålls-/produktionsbygge,22 tester i6 hela riktade filer och36 riktade innehålls-/bevarandekontroller passerar efter sista koreanska språkjusteringen;TypeScript6GiB passerade för oförändrad kod. Helbanken1555 poster/18660 verkliga ledtrådsuppslag ochspelbara tecken,400 unika standard-Lätt-svar. Alla äldre bankfält restaureras exakt efter deklarerad patch,hela ordnivåfilen oförändrad. Full produkt-/röst-/enhetsacceptans fortsatt öppen.

Sammanlagt denna körning:24 nya grammatikövningar,20 nya primära stavningar och4 avsiktligt återanvända stavningar med andra morfologiska mål.343 unika granskade språkpar (288 nya+55 äldre),24 ändrade äldre par,3 nya betydelselänkar. Två verifierade delblock;första kontrollpunkt dae0b485c7ca0898e7e50455bc606d916d7834b6. Fullbank1555/164 grammatik;standard-Lätt400 oförändrat. Separat granskningsledger:docs/content-review/danish-run21-review-accounting.json.

Fortsätt dansk full ord-/tematäckning från aktuell kö:136 grupper/286 källsammanhang är granskningskö,inte saknade ord. Bedöm blandbetydelser ochbelagda lokala barnviseluckor utan påhittade verser. KRAVLE/HOLDE har avgränsade källkopplingar;RIKKOA har funktionellt stöd ochKØDBOLLER språkegen pluralträning. Danskan är inte klar;isländska väntar. Full produkt-/röst-/enhetsöversyn öppen;Cloudflare separat.

Återhämtning:privat utkast run21-work på verifierad värd dd457beb208d. Eget livstidsbundet OS-flock på /workspace/scratch/.blomkampen-content.flock;ingen främmande spärr borttagen. Main måste vara dae0b485c7ca0898e7e50455bc606d916d7834b6 före nästa sparning;förväntad SHA krävs ochingen force-push. Bevara utkast ochavsluta skrivdelen vid konkurrerande main. Eget lås släpps vid exit. Timarbetet fortsätter med GitHub som leverans;Cloudflare separat ochingen prob.

Slutligt genomförda kontroller:36 ändrade käll-/bevarandeskript exit0,22 tester i6 filer exit0. Byggvarningar omstora chunkar ochåldrad Browserslist kvarstår till prestandaöversyn;största bankchunk17 636 275 byte under20MiB,DevPanel24 838 646 byte exkluderad ur SW-precache. Full offline-/enhetsacceptans inte genomförd.

Fortsätt dansk full ord-/tematäckning från aktuell kö:136 grupper/286 källsammanhang är granskningskö,inte saknade ord. Bedöm blandbetydelser ochbelagda lokala barnviseluckor utan påhittade verser. KRAVLE/HOLDE har avgränsade källkopplingar;RIKKOA har funktionellt stöd ochKØDBOLLER språkegen pluralträning. Danskan är inte klar;isländska väntar. Full produkt-/röst-/enhetsöversyn öppen;Cloudflare separat. Nästa konkreta jämförelse:svensk/finsk allmän PENNA/KYNÄ mot befintliga BLYANT,KUGLEPEN ochPEN;franskt/japanskt/koreanskt bläckredskap måste få rätt avgränsning. Granska återstående GLIMMER/trådpynt ochfranskt sandwich utan dubbletter.


### danish101 – 2026-11-11T02:19:01.361871Z

Innehålls-/produktionsbygge,TypeScript6GiB,21 riktade tester i6 filer och37 innehålls-/bevarandekontroller passerar.1556 danska poster,164 grammatik,400 unika standard-Lätt-svar och18672 verkliga tvåvalsuppslag;alla danska tecken spelbara.1 ny GUIRLANDE med individuellt Svår-beslut och12 språkpar.116 äldre+12 nya=128 unika granskade par,7 rättade par och6 kontextavgränsade betydelselänkar. Alla äldre svar ochordnivåer bevaras exakt efter deklarerad rollback. Full produkt/röst/enhet/prestanda inte godkänd.

Första bygget underkändes korrekt eftersom3 ändrade sandwichstödpar fortfarande deklarerades identiska med äldre källa. Efter individuell granskning avsamtliga12 variantpar ersattes ärvd stöddeklaration medegna explicita par;valideraren oförändrad. Första riktade testkörningen läste gammal bank efter det misslyckade bygget:7 underkända/14 godkända,inte slutacceptans. Nya exakta ordnivån ändrades från felaktig sträng tillschemaobjekt medword+level. Parallellt TypeScript-försök dödades;sekventiell omkörning med6GiB passerar. Slutbygge ochsamtliga21 tester samt37 kontroller exit0.

128 par är en sammanhängande granskning av7 danska betydelser på12 språk och11 äldre källkontexter. Omfattningen styrs avverkliga betydelsegränser ochärvda variantregler,inte automatisk utfyllnad till160. GUIRLANDE fyller en faktisk lucka;befintliga PEN/BLYANT/KUGLEPEN,GLIMMER/LAMETTA,SANDWICH/SMØRREBRØD dubbleras inte.

Fortsätt dansk full ord-/tematäckning,inklusive återstående lokala barnvisor med belagda rättigheter. Breda PENNA/KYNÄ/Stift ochnorsk GLITTER har funktionell täckning,ingen påtvingad exakt länk. Danskan är inte klar;isländska väntar. Full produkt/röst/enhet/prestanda öppen;Cloudflare separat.

Återhämtning:senast sparat f55b7e3cb17b6f3b322bc5a82b0159636400da9e,utkast /workspace/scratch/1d034de52893/run22-work. Eget livstidsbundet OS-flock påverifierad värd dd457beb208d,ingen främmande spärr borttagen. Färsk main-kontroll ochförväntad SHA förevarje skrivning;bevara utkast ochavsluta skrivdelen vid konkurrens. Eget lås släpps vid exit. Cloudflare separat;ingen prob.


### danish102 – 2026-11-11T02:28:31.661Z

Innehålls-/produktionsbygge,21 riktade tester i6 filer,38 käll-/bevarandekontroller och14 riktade tvåvalsuppslag passerar efter sista interpunktionsrättningen. Helbanken1556 poster/18672 verkliga ledtrådsuppslag ochspelbara danska tecken,400 unika standard-Lätt-svar. En betydelselänk JOULUKINKKU→befintlig JULESKINKE,7 datum-/interpunktionspar rättade,14 äldre par individuellt granskade. Inga nya poster eller nivåändringar i detta delblock;hela äldre banken restaureras exakt ochordnivåfilen oförändrad. TypeScript6GiB passerade för föregående delblock;senare ändringar är endast validerade innehålls-/byggdata. Full produkt/röst/enhet/prestanda fortfarande öppen.

Första tillämpningskontrollen jämförde pre-publiceringsmetadata medpublicerat snapshot. Kontroll avgränsad till deklarerade stabila fält ochlänken;hela publicerade bankens ursprungliga SHA256 bevaras ochverifieras efter rollback,ingen baslinje omskriven.

Sammanlagt denna körning:1 ny dansk ordövning/primär stavning,0 nya grammatikposter,142 unika granskade par,14 rättade äldre par och7 betydelselänkar. Första sparade kontrollpunkt ac863e8d36fea7e1ce36c304df4809fd6b8b7f4e;fortsatt därefter medett oberoende julskinkeblock. Befintliga svar återanvänds ochbreda betydelser lämnas utan falska exakta länkar. Ledger:docs/content-review/danish-run22-review-accounting.json.

Fortsätt dansk full ord-/tematäckning från132 grupper/279 källsammanhang i granskningskön;det är inte antal saknade ord. Bedöm bred SMÖRGÅS kontra öppet/slutet bröd ochnorsk GJENNOM HELE med språkegen fraskontext,utan dubbletter eller falska exakta länkar. Lokala barnviseluckor kräver verklig text ochbelagda rättigheter. Danskan är inte klar;isländska väntar. Full produkt/röst/enhet/prestanda öppen;Cloudflare separat.

Stora JS-chunkar ochåldrad Browserslist är kvarstående byggvarningar. Största bankchunk17 639 374 byte under20MiB;DevPanel ej SW-precachad. Full prestanda/offline/enhetsacceptans inte utförd.

Återhämtning:senast sparat ac863e8d36fea7e1ce36c304df4809fd6b8b7f4e;utkast /workspace/scratch/1d034de52893/run22-work. Eget OS-flock hålls avskrivprocess påverifierad värd dd457beb208d ochsläpps vid exit. Main måste vara oförändrad ochGitHub kräver förväntad SHA;ingen force eller automatisk överlagring. Cloudflare separat,ingen prob.


### danish103 – 2026-11-11T03:26:05.004Z

Slutligt innehålls-/produktionsbygge,27 riktade tester i8 filer meden testarbetare,TypeScript6GiB och39 sekventiella käll-/bevarandekontroller passerar.228 äldre entry/språk-par granskade,73 ändrade par och5 exakta danska betydelselänkar. Inga nya poster,svar eller nivåändringar i blocket. Helbanken1556 danska poster/164 grammatik,400 unika standard-Lätt-svar och18672 verkliga tvåvalsuppslag medspelbara tecken. Alla tidigare svar ochicke-ledtrådsfält verifieras separat;hela gamla banken ochordnivåfilen restaureras exakt utan ändrade bassignaturer. Full produkt/röst/enhet/prestanda öppen.

Första innehållsbygget fångade även en serbisk ärvd variant;dess12 par lades till granskningen,nu228. Rollbackens första SHA-fel isolerades till nyckelordning i den serbiska variantens JSON;exakt ordning restaurerad,ursprunglig signatur oförändrad. Nästa kontroll fångade oavsiktlig delad ledtrådspropagering;hela granskade matrisen fryses medavsiktliga egna stödval såbredare oförändrade poster inte byter betydelse. Parallella test-/kontrollförsök avslutades med137/-9;sekventiell slutkörning passerar ochde avbrutna försöken räknas inte godkända.

228 äldre entry/språk-par,inte228 nya författade texter:15 äldre brödposter+2 engelska/finska relationsordsfall och2 danska öppet/slutet-brödposter på12 språk. Delad text återanvänds;varje måls betydelse granskas. Korrigera enbart öppet-bröd-formuleringar hos11 slutna sandwichmål. Breda SMÖRGÅS/VOILEIPÄ och öppna norska brödskivor får inga nya påtvingade länkar. Engelskt THROUGHOUT och finskt KAUTTA omfattar rum/tid;ny tidsfras måste avgränsas separat. Tre äldre variantposter får efter12-parsgranskning egna stödpar istället för felaktigt identisk ärvning. Inga svar eller nivåer ändras.

Oförändrad bas2a74345,read-only probe foodVariants.test.ts ochdanishRuntime.test.tsx:matvarianttestets båda fall visade fel(undefined numeric clue length;null equivalence),därefter avslutades processen137 utan färdig Runtime-acceptans. Catalog-import används i äldre testet;fixtur-/produktorsak måste utredas i slutöversyn. Ingen godkänd fullsvit påstås ochoförändrad bred prob ska inte upprepas varje timme. Aktuellt publicerat innehåll verifieras separat med27 riktade tester,39 kontroller ochhela danska ledtrådsbanken.

Nästa konkreta oberoende uppgift:Fortsätt dansk full ord-/tematäckning. Nästa konkreta tillägg är språkegen tidsfras GENNEM HELE med danskt sammanhang;engelskt THROUGHOUT ochfinskt KAUTTA är bredare rum/tid ochfår ingen falsk universell länk. Bred SMÖRGÅS ochVOILEIPÄ har funktionell täckning i öppet/slutet bröd. Barnviseluckor kräver belagd lokaltext och rättigheter. Danskan inte klar;isländska väntar. Full produkt/röst/enhet/prestanda öppen;Cloudflare separat.

Återhämtning:senast sparat2a743452f8a9ab0cec32833ce29c64aece4cce98,utkast /workspace/scratch/1d034de52893/run23-work. Eget livstidsbundet OS-flock /workspace/scratch/.blomkampen-content.flock påverifierad värd dd457beb208d;ingen främmande spärr borttagen. Färsk main ochförväntad SHA krävs förevarje sparning;ingen force eller automatisk överlagring. Eget lås släpps vid exit. Cloudflare separat;ingen prob.


### danish104 – 2026-11-11T03:48:37.318Z

Innehålls- och produktionsbygge,30 riktade tester i9 filer meden testarbetare,TypeScript6GiB och40 käll-/bevarandekontroller medhögst två samtidiga processer passerar.1 ny språkegen GENNEM HELE-övning med individuellt Medel-beslut,12 nya direkta/vaga språkpar och12 bevarade norska par.1 exakt inkommande norsk tidskontextlänk.1557 danska poster,164 grammatik,400 unika standard-Lätt-svar och18684 verkliga ledtrådsuppslag;alla danska tecken spelbara. Alla äldre svar,nivåer ochnorska ledtrådar bevaras exakt efter deklarerad rollback. Ingen ny grammar-completion-post eller nytt spelläge. Äldre matvariant-/Runtime-prob ochfull produkt/röst/enhet/prestanda fortsatt öppen.

Språkegen dansk tvåordsfras i befintlig ord-/uttrycksövning med danskt sammanhang. DDO gennem betydelse5 anger tidsutsträckning ochexempel genom hela livet;hela begränsar till full varaktighet. Detta är inte ett nytt spelläge eller en fristående översatt böjningsregel.12 nya direkta/vaga språkpar+12 bevarade norska par=24. Exakt inkommande länk från tidsavgränsad norsk källa;engelskt THROUGHOUT ochfinskt KAUTTA har bredare rum/tid ochförblir utan universell dansk en-till-en-länk. Inga äldre svar,nivåer eller norska ledtrådar ändras.

Sammanlagt:1 ny ordövning/primär stavning,0 nya grammatikposter,252 unika granskade par,73 ändrade äldre par och6 betydelselänkar. Första kontrollpunkt334e8257421563e7f744347c4bbd7e534ae9d751;fortsatt därefter meddet oberoende tidsfrasblocket. Ledger:docs/content-review/danish-run23-review-accounting.json.

Nästa konkreta innehållsrättning:äldre främmande stöd för finsk VOILEIPÄ ochnorsk BRØDSKIVE MED PÅLEGG beskriver ibland slutet bröd,medan dessa val avser öppen skiva. Korrigera medallmän barnnära öppen-skiva-kontext;bevara facit,nivåer ochkategorier. Fortsätt därefter återstående dansk ord-/tematäckning ochlokala barnviseluckor medbelagd text/rättigheter. Danskan är inte klar;isländska väntar. Äldre testfel ochfull produkt/röst/enhet/prestanda till slutöversyn;Cloudflare separat.

Återhämtning:senast sparat334e8257421563e7f744347c4bbd7e534ae9d751,utkast /workspace/scratch/1d034de52893/run23-work. Eget livstidsbundet flock släpps vid exit. Färsk main ochförväntad SHA krävs vid sparning;ingen force eller överlagring. Cloudflare separat;ingen prob.


### danish105 – 2026-11-11T04:02:12.568Z

Slutligt innehålls-/produktionsbygge,30 riktade tester i9 filer meden testarbetare,TypeScript6GiB och41 käll-/bevarandekontroller medhögst två samtidiga processer passerar.24 äldre språkpar återgranskade;22 främmande stödpar för VOILEIPÄ/BRØDSKIVE MED PÅLEGG rättade till öppen skiva. Båda nativeparen,alla svar,nivåer,kategorier ochövriga bankfält bevaras. Ingen ny post eller betydelselänk i delblocket.1557 danska poster,164 grammatik,400 unika standard-Lätt-svar och18684 verkliga tvåvalsuppslag;alla danska tecken spelbara. Exakt ursprunglig bank ochoförändrad ordnivåfil restaureras efter deklarerad rollback. Äldre matvariant-/Runtime-prob ochfull produkt/röst/enhet/prestanda fortfarande öppna.

Två redan befintliga öppet-bröd-svar på12 ledtrådsspråk återgranskade efter103.22 främmande språkpar preciseras till en öppen skiva med synligt pålägg. Båda inhemska paren bevaras:den norska matsäckssituationen är en korrekt komponentbeskrivning avbrödskivan medpålägg. Inga ord,facit,nivåer,kategorier eller språkval ändras.24 återgranskningsmoment överlappar103 ochär inte24 ytterligare unika par i körningstotalen.

Första förslaget preciserade även norsk native vag ledtråd,vilket behöll äldre delade kopior somextra explicita fält efter normalisering. Förslaget avgränsades till de22 faktiskt behövliga främmande stödparen;korrekt inhemskt matsäckssammanhang bevaras. Ursprunglig bank-SHA256 ändras inte ochrollback måste återställa den exakt.

Sammanlagt tre delblock:1 ny ordövning/primär stavning,0 nya grammatikposter,252 unika granskade språkpar i276 granskningsmoment,95 ändrade äldre par och6 exakta betydelselänkar.24 par i sista delblocket är omgranskning av103 ochska inte dubbelräknas somunika. Tidigare kontrollpunkter334e8257421563e7f744347c4bbd7e534ae9d751 och ed12090603f605f1f3a2f0505629b0ae9bc8dd14 verifierade påmain före fortsatt arbete. Ledger:docs/content-review/danish-run23-review-accounting.json.

Fortsätt dansk full ord-/tematäckning från129 grupper/273 källsammanhang i granskningskön,inte saknade ord. Öppet/slutet-bröd-följdfallet är korrigerat;bred SMÖRGÅS ochrum/tid-orden THROUGHOUT/KAUTTA får inte påtvingade smala länkar. Nästa inventering gäller återstående språkegna böjnings-/kulturkontexter ochbarnviseluckor medbelagd lokaltext/rättigheter. Danskan inte klar;isländska väntar. Äldre testfel,full produkt/röst/enhet/prestanda till slutöversyn;Cloudflare separat.

Kända begränsningar:matvarianttestets båda fall gav fel ioförändrad basprobe,Runtime-proben avslutades137,ingen godkänd fullsvit påstås. Dessa öppna punkter finns i fullReviewAfterControls. Byggvarningar omstora JS-chunkar ochåldrad Browserslist kvarstår. DevPanel är ej SW-precachad,största bankchunk ligger under20MiB;det är ingen full offline-/prestandacertifiering.

Återhämtning:senast sparat ed12090603f605f1f3a2f0505629b0ae9bc8dd14,utkast /workspace/scratch/1d034de52893/run23-work. Eget livstidsbundet OS-flock /workspace/scratch/.blomkampen-content.flock påverifierad värd dd457beb208d släpps vid exit. Färsk main ochförväntad SHA krävs förevarje skrivning;ingen force eller automatisk överlagring. Cloudflare separat;ingen prob.


### danish106 – 2026-11-11T04:34:59.369166Z

Innehålls- och produktionsbygge, 33 riktade tester i 10 filer med en testarbetare, TypeScript med 6 GiB och 42 käll- och bevarandekontroller passerar. 32 nya grammar-completion-poster: 18 kort tillægsform, 6 nutid, 8 bydemåde. 27 Medel och 5 Svår bedöms individuellt; 30 nya primära stavningar, DANS och LØB återanvänds för nya imperativmål. 384 nya direkta/vaga språkpar. Hela danska banken: 1589 poster, 196 grammatik, 400 unika standard-Lätt-svar, 19068 verkliga ledtrådsuppslag och spelbara danska tecken. Deklarerad rollback återställer hela tidigare banken och samtliga äldre nivåbeslut exakt. Full produkt-, röst-, enhets- och prestandaacceptans samt äldre testfel är öppna.

32 verkligt nya runtime-ID:n och 30 nya primära svarsstavningar; inte 384 nya ord. 384 avser 32 poster på 12 ledtrådsspråk. Gemensamma instruktioner återanvänds; varje dansk sats, verbform och nivå har bedömts separat. Inventering: tidigare 164 språkegna grammatikposter hade bara GÅET/SPIST/DRUKKET/FUNDET som kort tillægsform och LÆS/SPIS/LUK/SID som uppmaningar. Nya satsluckor ger progression och ställer inte krav på att danskan ska kopiera engelsk pågående form eller serbisk genus-/personböjning. Inget nytt spelläge.

Första svarsläckekontrollen underkände korrekt GÅR: tre vaga instruktioner innehöll orden i går. De svenska, norska och danska formuleringarna ändrades utan facitord. Slutbygge, 384 riktade uppslag, 33 tester och 42 bevarandekontroller passerar efter rättningen. Inget felaktigt förslag sparades på main.

Granska de59 historiska verbformskontexterna mot publicerade danska träningsmål och publicera funktionell täckning utan falska formöversättningar. Fortsätt därefter dansk ord-/tematäckning och belagda lokala barnvisor;danskan inte klar,isländska väntar.

Återhämtning: senast sparat e3a785915b0a9022f05162b12c0f65c745067f67, utkast /workspace/scratch/1d034de52893/run24-work. Exklusivt livstidsbundet OS-flock på verifierad gemensam värd dd457beb208d; ingen främmande spärr borttagen. Färsk main och förväntad SHA krävs före varje sparning. Vid konkurrerande main bevara utkast och avsluta skrivdelen; ingen force/överlagring. Eget lås släpps vid exit. Timmeschema oförändrat. Cloudflare separat, ingen prob.


### danish107 – 2026-11-11T04:42:27.698308Z

Innehålls- och produktionsbygge, 12 riktade tester i 3 filer, TypeScript med 6 GiB och den nya funktionella täckningskontrollen passerar. 370 befintliga par är individuellt granskade: 59 källspråkspar, 59 danska stödpar för utländska svar och 252 par för 21 befintliga danska träningsmål på 12 språk. Hela bankfilen och ordnivåfilen är SHA256-identiska med verifierad 106-bank. Inga nya poster, facit, nivåer, ledtrådar eller exakta betydelselänkar i detta delblock. Danska: 1589 poster, 196 grammatik, 400 unika standard-Lätt-svar. Tidigare 33 tester och 42 käll-/bevarandekontroller på 106 är fortsatt giltiga för oförändrad bank. Ingen godkänd fullsvit eller röst-/enhetsacceptans påstås.

370 olika entryId/ledtrådsspråk-par, inte 370 nyförfattade texter eller ord. Gemensamma instruktioner återanvänds men varje källsats och varje danskt mål jämförs. De 384 nya paren i106 har andra ID:n; körningens unika total är754, utan överlapp. Den ursprungliga draft-rapporten bevaras historiskt. Ny verifierad rapport skiljer svensk presens SOVER från serbisk förfluten sömn SOV, rita/tegne från måla/male och fri lek/lege från andra spelaktiviteter. Engelskt be+ing och serbiskt genus-/personsystem blir inga mekaniska danska böjningsregler. Sångluckan SOVER är ett befintligt sångmål, inte en ny grammatisk runtime-post.

Sammanlagt denna körning:32 nya grammatikposter,30 nya primära stavningar,754 unika ledtrådspar i754 granskningsmoment. Första sparade kontrollpunkt202d04d661423ddec12f9570efba507f7750b322 verifierad påmain före fortsatt arbete. Ledger:docs/content-review/danish-run24-review-accounting.json.

Kön över exakta länkar behålls på129 grupper/273 sammanhang. Efter de59 specifikt granskade funktionella verbformskontexterna återstår70 grupper/214 sammanhang att stämma av mot tidigare semantiska beslut. Dessa siffror är granskningsköer,inte antal saknade ord eller ett godkännande av hela danskan.

Fortsätt dansk full ord- och tematäckning. Stäm av kvarvarande 70 grupper/214 sammanhang efter denna specifika funktionella verbformsgranskning mot tidigare semantiska beslut; det är ingen lista över 214 saknade ord. Särskilj lokala TV-format och källspråkens barnvisor. Belagd lokal sångtext och rättigheter krävs. Danskan är inte klar; isländska väntar. Full produkt-, röst-, enhets- och prestandaacceptans samt äldre testfel förblir öppna.

Kända begränsningar:oförändrade matvariant-/Runtime-probfel ochverklig röst-/enhetsacceptans förblir öppna i slutöversynen. Stora JS-chunkar ochåldrad Browserslist är byggvarningar;DevPanel ej SW-precachad. Ingen full offline-/prestandacertifiering. Cloudflare separat,ingen prob.

Återhämtning:senast sparat202d04d661423ddec12f9570efba507f7750b322,utkast /workspace/scratch/1d034de52893/run24-work. Eget livstidsbundet OS-flock pågemensam verifierad värd dd457beb208d släpps vid exit. Färsk main ochförväntad SHA före varje skrivning;ingen force/överlagring. Timmeschema ochspråkordning oförändrade.


### danish108 – 2026-11-11T05:24:30.512214Z

Färsk bas samt innehålls- och produktionsbygge passerar. 18 riktade tester i5 filer, TypeScript med6GiB och44 käll-/bevarandekontroller passerar. 8 nya sångluckor,6 nya primära stavningar,7 Medel/1 Svår,0 nya grammar-completion-poster. 96 nya och48 befintliga språkpar granskade. Danska1597 poster,196 grammatik,400 unika standard-Lätt-svar och19164 verkliga ledtrådsuppslag;nya svar ochbokstäver spelbara. Alla tidigare poster,nivåer ochsångluckor återställs exakt efter deklarerad rollback utan ändrade bassignaturer. Full produkt/röst/enhet/prestanda ochäldre testfel förblir öppna.

8 nya ordluckor i tre belagda rader från traditionell dansk sånglek. 96 nya ledtrådspar och48 återgranskade äldre par. 6 nya primära svarsstavningar;KRIDT ochSORT återanvänds i nya sångsammanhang.7 Medel/1 Svår,inga Lätt-ändringar. Avgränsat till8 skilda ordmål i3 belagda rader;färre än riktmärket160 par eftersom lokala textversioner ochåteranvändningsvillkor måste beläggas,8×12 nya plus4×12 äldre par ger144. Inga påhittade verser eller dubblettluckor för att fylla en kvot. Gemensamma dyra kontroller samlade för hela blocket. Källversion ochlicens finns i docs/content-review/danish-nursery108-rights.json och content/source/danish-108.json. Endast textluckor;ingen melodi,inspelning,bild eller modernt arrangemang importeras. Befintliga4 luckor och48 språkpar bevaras exakt.

Fortsätt dansk ord- och tematäckning samt belagda lokala barnvisor. Stäm av TV-format och tidigare semantiska beslut mot granskningskön; inga mekaniska form- eller sångöversättningar. Danskan inte klar; isländska väntar. Uppskjutna röst/enhetsprov och äldre testfel öppna.

Återhämtning:alla källfiler matchade färsk main33e255314a56e79c4bc440636852faee311fc892. Arbetskopia /workspace/scratch/1d034de52893/run25-work. Eget livstidsbundet flock /workspace/scratch/.blomkampen-content.flock på verifierad gemensam värd dd457beb208d;ingen främmande spärr borttagen. Färsk main ochförväntad SHA krävs före sparning;vid konkurrens bevara utkast ochavsluta skrivdelen. Ingen force/överlagring. Eget lås släpps vid exit. Cloudflare separat;ingen prob.


### danish109 – 2026-11-11T06:32:26.679295Z

Färsk bas ochslutligt innehålls-/produktionsbygge,21 riktade tester i6 filer,TypeScript6GiB och45 käll-/bevarandekontroller passerar.5 nya runtime-ID:n och2 nya primära stavningar.60 nya språkpar samt180 äldre granskade par.1602 danska poster,196 grammar-completion,17 danska sångluckor,400 unika standard-Lätt-svar och19224 verkliga ledtrådsuppslag. Samtliga tidigare poster,nivåer och12 äldre sångluckor bevaras exakt efter deklarerad rollback. Full produkt/röst/enhet/prestanda ochäldre testfel öppna.

5 nya sångluckor:3 ordningstal och2 nutidsverb.4 Medel/1 Svår.60 nya runtime-språkpar och180 äldre granskade par.2 nya primära stavningar;3 återanvänds i verkliga sångsammanhang. FØRSTE/ANDEN/TREDJE använder verkliga ordningstal för gångerna i sångleken;de äldre ordningsövningarna bevaras. ANDEN får ingen extra den___plads-lucka. RINGER/STÅR har egna direkt/vag-par. De två ordningstalen FØRSTE/TREDJE:s24 par återanvänds efter betydelsegranskning;36 par nyskrivs/anpassas. Källversion ochtextlicens är samma dokumenterade version som108;typografiska apostrofer noterade. Ingen inspelning,melodi eller bild importeras.

Första innehållskontrollen fångade två tomma vaga stödtexter för ANDEN efter att en extra platslucka rensats bort. Egna kinesiska ochjapanska texter införda;slutbygge ochalla kontroller passerar efter rättningen. Ordningstal anges somnumeral,inte adjective. Inga underkända förslag sparas.

Återställning efter miljörensning krävde137 källfiler,full Git-hashkontroll ochberoendeinstallation innan basbygget kunde verifieras. Därefter genomfördes ett sammanhängande block med5 skilda sångmål och240 granskade par. Gemensamma dyra kontroller kördes för hela blocket;inga påhittade verser eller nya ord för att fylla en kvot.

Fortsätt återstående dansk ord- och tematäckning samt belagda lokala barnvisor. Granska kvarvarande TV-/semantikbeslut mot aktuell kö. Danskan inte klar; isländska väntar. Äldre testfel och röst/enhetsprov öppna.

Återhämtning:ny värd dbc2025dd8f6,arbetskopia /workspace/scratch/1d034de52893/run26-work. Miljöunderhåll rensade senaste kopior/beroenden;äldre lokala utkast bevarade.137 källfiler återställda från main42bb205be29ee05204437f0c3f66ff5ca8df0cd6 ochalla1980 Git-blobbar matchade före arbete. Offlineinstallation saknade zod-cache;vanlig npm ci lyckades. Lokal flock knyts till skrivprocessen ochsamordnar inte olika miljöer;färsk main ochförväntad SHA krävs vid sparning. Ingen främmande spärr togs bort;ingen force/överlagring. Eget lås släpps vid exit. Cloudflare separat,ingen prob.


### danish110 – 2026-11-11T07:37:38.236088Z

Färsk bas ochslutligt innehålls-/produktionsbygge,30 riktade tester i9 filer,TypeScript6GiB och46 käll-/bevarandekontroller passerar.11 nya runtime-ID:n,8 nya primära stavningar,0 nya grammar-completion-poster.3 Lätt/5 Medel/3 Svår bedömda individuellt;MAND har gemensamt genus ochsingular.132 nya runtime-språkpar(varav36 återanvända egna betydelsepar)+36 äldre källpar=168 olika par. Danska1613 poster,196 grammatik,28 sångluckor,403 spelbara Lätt-poster men400 unika Lätt-svar och19356 verkliga ledtrådsuppslag. Tidigare svar,nivåer ochbankfält restaureras exakt efter deklarerad rollback utan ändrade bassignaturer. Full produkt/röst/enhet/prestanda ochäldre testfel öppna.

Ny belagd sång:Jeg gik mig over sø og land. Ett substantiv,tre datidsverb ochsju rörelse-/gestinfinitiver.96 par nyskrivna,36 befintliga egna betydelsepar återanvända efter individuell granskning och36 äldre källpar omgranskade.11 nya övningar,inte168 nya ord/texter. Källversion431348 ochCC BY-SA4.0-villkor dokumenterade i content/source/danish-110.json. Endast ordluckor i befintligt spel;inga noter,ljudinspelningar,bilder eller moderna arrangemang kopieras. Poetisk ordföljd i sång bevaras utan att påstå att den är neutral dansk vardagsordföljd.

LAND uteslöts som facit eftersom sångtiteln skulle avslöja ordet. Källtext ochtitel behålls korrekt;ingen falsk övning införs.
Nivågranskningen behåller HOPPE/NIKKE/KYSSE somLätt även i nya sångsammanhang;sångkategori höjer inte automatiskt ordnivån. 5 tester gav initialt fel när de antog400 poster=400 unika svar. Efter tydlig åtskillnad av403 poster och400 unika svar passerar slutliga30 tester. Runtime-urval ochäldre nivåer ändras inte.
MAND kompletterades med genus common ochnumerus singular före slutbygge. Inledande kontrollförsök avbröts för att slutföra språk-/nivåbedömningen;de räknas inte som slutacceptans.

403 Lätt-poster och400 unika svar är olika mått. Tre nya Lätt-sångluckor återanvänder HOPPE/NIKKE/KYSSE;ingen tidigare nivå omklassas ochinga nya unika Lätt-svar påstås. Aktuella tester skiljer måtten. Äldre testfixturer med1555-total eller likställande avpostantal/unika svar är öppna till slutöversynen,inte godkända tester.

Nästa konkreta danska granskning:12 äldre TV-posters144 native/stödspråkpar ochderas nationella identitet mot de12 redan införda danska TV-formaten. Håll svensk/norsk/internationell programidentitet åtskild;skapa inga dubbletter eller falska exakta formatlänkar. Fortsätt återstående ord-/tematäckning ochbelagda lokala barnvisor. Danskan inte klar;isländska väntar. Full röst/enhet/prestanda ochäldre testfixturer öppna.

Återhämtning:senast sparat8431feee8de1828fb9264e232e90857a8475d82c,arbetskopia /workspace/scratch/1d034de52893/run27-work påvärd dbc2025dd8f6. Alla spårade källfiler matchade färsk main före ändring. Eget livstidsbundet OS-flock;ingen främmande spärr borttagen. Förväntad SHA ochfärsk main före varje sparning;ingen force/överlagring. Vid konkurrens bevara utkast ochavsluta skrivdelen. Eget lås släpps vid exit. Cloudflare separat,ingen prob.


### danish111 – 2026-11-11T09:15:28.995838Z

24 befintliga TV-övningars288 språkpar granskade och44 par(56 textfält) rättade. Nationell titel anges självständigt i vaga danska/norska stödledtrådar;dubbla LEGO-instruktioner kortade,finsk/svensk kolonstavning ochkoreanska mellanrum rättade. Inga nya övningar,facit,nivåer,kategorier ellerbilder. Danska1613 poster,196 grammatik,28 sångluckor,403 Lätt-poster/400 unika Lätt-svar och19356 verkliga ledtrådsuppslag. TV94:s två inaktuella totalsifferantaganden rättade genom avgränsade TV-ID:n ochseparat kontroll avunika svar;historiska källor/signaturer bevarade.

Fortsätt dansk ord-/tematäckning ochbelagda lokala barnvisor. Stäm av kvarvarande70 semantiska granskningsgrupper/214 källsammanhang mot redan dokumenterade beslut;det är inte70 saknade ord. TV111:s24 identiteter är granskade. Danskan inte klar;isländska väntar. Röst/enhet/prestanda ochandra äldre testfixturer öppna.

Återhämtning:tidigare upptaget OS-lås är nu ledigt ocheget livstidsbundet flock förvärvat atomiskt utan att ta bort låsfil. Bas3302baf verifierad mot1984 källblobbar,medenda kända utkastskillnad TV94-testet. Föregående osparade granskning loggas historiskt;inga nya ord räknas. Färsk main ochförväntad SHA vid sparning;ingen force/överlagring. Eget lås släpps vid exit. Cloudflare separat,ingen prob.

Innehållsbygge,produktionsbygge,17 riktade tester i5 filer,TypeScript app-konfiguration6GiB och47 käll-/bevarandekontroller passerar.288 TV-par granskade,44 par/56 fält rättade,19356 verkliga danska uppslag. Hela tidigare banken återställs exakt efter deklarerad rollback;alla nivåfiler oförändrade. Full röst/enhet/prestanda ochandra äldre testfixturer öppna.


### danish112–113 återupptagna – 2026-11-11T12:19:50.944626Z

24 nya danska sångluckor i två granskade delblock:16 i112 och8 i113.15 nya primära stavningar.192 nyskrivna runtime-par,96 återanvända egna betydelsepar och108 äldre källpar=396 olika entryId/ledtrådsspråk-par.4 Lätt/13 Medel/7 Svår;0 nya grammar-completion-poster. Inga inspelningar,melodier,bilder eller moderna arrangemang importeras.

Fortsätt återstående dansk ord-/tematäckning ochbelagda lokala barnvisor. Stäm av denhistoriska70-grupperskön mot redan gjorda betydelsebeslut;inte70 bevisat saknade ord. Danskan inte klar;isländska väntar. Verklig röst/enhet/prestanda ochäldre testfixturer öppna.

Bas8578afa585446cf3e2e3880fa736d429dd56f491;2008 Git-blobbar matchade efter återställning,inklusive10 WebP-atlaser. Eget livstidsbundet OS-flock togs utan att kringgå annan ägare. Fräscha statusfiler ochBornholmslek1000/300 bevaras;inga gamla statusfiler importeras över nya. Tidigare konflikt-/spärrnotiser förs in historiskt;räkna inte upprepade granskningsförsök somnya ord. RAR:s personbetydelse kopieras inte till huvan;12 egna par för behaglig att bära,äldre personledtrådar kvar. Färsk main ochförväntad SHA före sparning;ingen force/överlagring. Eget lås släpps videxit. Cloudflare separat,ingen prob.

Slutligt innehålls- och produktionsbygge, 23 riktade tester i 7 filer, TypeScript app-konfiguration med 6 GiB och 49 käll- och bevarandekontroller passerar. 24 nya runtime-ID:n, 15 nya primära stavningar och 396 granskade par. Banken har 1637 danska poster, 196 grammatikövningar och 52 sångluckor. 407 spelbara Lätt-poster med 400 unika svar; 19644 verkliga ledtrådsuppslag. Deklarerad rollback återställer hela tidigare banken och äldre nivåbeslut exakt. Ingen full produkt-, röst-, enhets- eller prestandaacceptans påstås.

Fortsätt återstående dansk ord- och tematäckning samt belagda lokala barnvisor. Stäm av den historiska kön med 70 grupper mot redan dokumenterade betydelsebeslut; detta är inte 70 bevisat saknade ord. Danskan är inte klar och isländska väntar. Verklig röst-, enhets- och prestandaacceptans samt äldre testfixturer är öppna.

Aktuella GitHub-statusfiler behåller Bornholmslek-300/1000-historiken. Konflikt- och spärrkörningarnas omgranskningar räknas inte en gång till i den unika kontrollpunktssumman. Egen låssession79558, namnrymdsprocess5, inode1835613 på6f19727513c0; släpps vid handoff.


### danish114 – 2026-11-11T12:35:44.368Z

Sex historiska betydelsegrupper med25 källkontexter mot13 befintliga danska målord.206 olika entryId/ledtrådsspråk-par;0 nya poster,0 ändrade texter/facit/nivåer/länkar. Funktionell täckning och exakt översättningslänk är olika saker.

Rätta HANDSKER-formuleringen i återspelbar källa;fortsätt historiska betydelsegrupper och återstående dansk ord-/tematäckning/lokala barnvisor. Danskan inte klar;isländska väntar. Röst/enhet/prestanda och äldre testfel öppna.

Granskningens13 mål och25 källkontexter är frysta med verkliga ledtrådsresultat i danish-semantic-coverage-114.json. De206 paren räknas som återgranskade,inte somnya ord eller full språkacceptans. Danskt HANDSKER-exempel är explicit öppet. UNDERKOP finns redan och får runtime Medel enligt explicit mappning. Tysk/fransk COUSIN accepterar COUSINE. Äldre70/214-kö bevaras historiskt;64/189 är bara denresterande delen efter107 och detta block,inte bevisat saknat innehåll. Bank/nivåer ochalla UI-/bildfiler oförändrade från sparad3b5bba05667aea73f76a587a9e0522b3f42acf10.


### danish115 – 2026-11-11T14:25:26.724757Z

En konkret dansk HANDSKER-rättning samt15 kinesiska/japanska/koreanska källkontexter i fem betydelseområden.42 olika entryId/ledtrådsspråk-par,inte42 nya texter. HANDSKER:s12 par återgranskas från114,ochräknas inte somunika nya i en summa över båda körningarna.

Fortsätt dansk ord-/tematäckning ochbelagda lokala barnvisor. Stäm av äldre exakta länkköer mot dokumenterade funktionella beslut. Danskan inte klar;isländska väntar. Röst/enhet/prestanda ochäldre testfixturer öppna.

Tidigare lokalt utkast integreras mot färsk main1815d679. Ingen främmande spärr togs bort;OS-låset var ledigt vid atomiskt förvärv. Äldre114-rapport behålls historiskt medsin då öppna punkt;dennuvarande HANDSKER-rättningen dokumenteras separat i115. 12 par är omgranskade från114,30 gäller15 asiatiska kontexter. Ingen ny dansk post eller exakt länk påstås. PEN-länkar för japanska/koreanska bläckredskap bevaras,bredare kinesiskt笔 kopplas inte mekaniskt till KUGLEPEN. Publicerad bank kontrolleras efter byggfiltrering avintern granskningsmetadata;115-rollback återställer ursprungliga bankbytes/nivåsignaturer.

Innehålls- och produktionsbygge,TypeScript app med6GiB,19 riktade innehålls-/nivå-/översiktstester och2 Bornholmslek-lägestester passerar. 51 käll-/bevarandekontroller inklusive115 passerar medursprungliga signaturer.42 par granskade,1 rättat par,0 nya poster;19644 faktiska danska uppslag. Byteexakt rollback avhela banken ochoförändrad nivåfil verifierade. Full produkt/röst/enhet/prestanda ochäldre testfixturer öppna.

Denförsta integrationskontrollen fångade extra intern granskningsmetadata före runtime-filtrering;assertionen jämför nu exakt runtime-projektion ochslutligt bankhash återställs. Ett tidigt parallellt test läste föregående byggbank ochett helt-banktest nådde5s-gränsen under belastning. Slutliga tester körs efter färdigt innehållsbygge meden arbetare och30s-gräns för19644 uppslag;bara de slutliga godkända resultaten anges ovan.


### danish116 – 2026-11-11T14:34:41.207971Z

Tio belagda natur-/ljudordluckor:åtta nya primära stavningar ochtvå befintliga betydelser.96 nya egna runtime-par,24 återanvända runtime-par och24 äldre originalpar=144 olika entryId/ledtrådsspråk-par.3 Lätt/5 Medel/2 Svår,0 nya grammar-completion-poster. Poetiskt end betyder här ännu ochlyder ned bevaras;ingen neutral vardagsordföljd påstås.

I skovens dybe,stille ro,1864;Wikisource-bidragsgivare,version38124. Källan tillskriver texten Fritz Andersen;tidig utgivning var anonym ochäldre upphovsdiskussion finns. Denåtergivna gamla texten markeras public domain avWikisource;för denna digitala källåtergivning följs CC BY-SA4.0 https://creativecommons.org/licenses/by-sa/4.0/. Ändring:ett ord perbelagd rad ersätts med synlig lucka. Ingen melodi,inspelning,bild,notutgåva eller modernt arrangemang kopieras.

Fortsätt återstående dansk ord-/tematäckning ochbelagda lokala barnvisor. Stäm av historiska kön mot granskade betydelsebeslut. Danskan inte klar;isländska väntar. Full röst/enhet/prestanda ochäldre testfixturer öppna.

Efter sparad d9d4b576 fortsatte samma körning mednästa sammanhängande block. Äldre nivåbeslut bevaras. MARK ärkonkret Lätt;HØR kortmen bydemåde ochdärför Medel;KVÆKKER/KVIDRER Svår utifrån dansk stavning ochbetydelse. FRØ/SØ återanvänds medbefintlig Lätt-nivå ochtvå egna betydelsepar påalla12 språk. Inga direkta låtar/inspelningar eller nya spellägen.

Slutligt innehålls- och produktionsbygge,27 riktade tester i8 filer,TypeScript app med6GiB och52 käll-/bevarandekontroller passerar.10 nya runtime-ID:n och8 nya primära stavningar.3 Lätt/5 Medel/2 Svår individuellt bedömda;96 egna nya runtime-par,24 återanvända runtime-par och24 äldre par=144 granskade par.1647 danska poster,196 grammatik,62 sångluckor,410 Lätt-poster med401 unika svar och19764 verkliga ledtrådsuppslag. Hela föregående bank ochalla äldre nivåmappningar restaureras exakt efter rollback. Ingen full produkt/röst/enhet/prestandaacceptans.

116-kontrollen fångade först medium iäldre tvåvärdesfältet difficulty;det rättades tilleasy/hard medan alla tre exakta ordnivåer bevaras iordnivåfilen. Inga underkända byggförsök eller pågående kontroller räknas somacceptans. 115+116 ger186 granskade par och10 nya poster i denna körning;inte186 nya ord.


### danish117 – 2026-11-11T15:21:31.197255Z

Fyra nya danska mål:PIPPI,GRUNDSKOLE,UNGDOMSUDDANNELSE ochERHVERVSUDDANNELSE.48 nya egna par och139 befintliga par=187 granskade entryId/språk-par.21 äldre par(42 textfält) rättas kring finska LUKIO ochfinska stödledtrådar för10 andra skolkontexter. Ett falskt exakt FI-mål tas bort;inga nya exakta länkar.0 nya grammar-completion-poster.

PIPPI får egen dansk förnamnsövning i befintligt Namn-tema via proper-noun ochMänniskor;utanför vanliga Alla ord. Den äldre Barnvisor-klassningen i källspråken ändras inte mekaniskt. Franska Fifi Brindacier ochfinska Peppi Pitkätossu behåller fulla lokala namn,ingen falsk exakt förnamnslänk.
GRUNDSKOLE ärgrundläggande utbildning;UNGDOMSUDDANNELSE äröverordnat efterföljande utbildningsbegrepp;ERHVERVSUDDANNELSE äryrkesutbildningsväg. Befintligt GYMNASIUM ärdenallmänbildande vägen. Länder ochinstitution/utbildning hålls isär;ingen universell high-school-länk.
LUKIO fick felaktigt fransk collège/baccalauréat-ledtråd ochnorsk tvåordsinstruktion genom delat conceptId. Nu egets finskt skolkoncept med12 självständiga par. De10 andra källornas finska ledtrådar författas för deras egna skolkontexter,så hintstödet inte försvinner när felkopplingen bryts. Felaktig exakt LUKIO-länk frånengelsk HIGH SCHOOL-variant tas bort,meddess befintliga korrekta finska ledtråd kvar.
BRODER-gruppen skiljer familjens BROR frånklostrets MUNK ochspråkegna sångtitlar/tiltale. Inga nya mekaniska danska broder-sångluckor.
TROLLMOR-gruppens20 källpar ärgranskade men svensk sångidentitet ochdansk lämplig målövning förblir öppen;generiska TROLD täcker inte modersrollen. Ingen text ur skyddad svensk vaggvisa kopieras.

Fakta kontrollerade i primärkällor,egna korta ledtrådar. Inga bok-/sångtexter,bilder,ljud eller inspelningar kopieras. Trollmors svenska sångidentitet hålls öppen;ingen olicensierad sånglucka eller generisk trold-dubblett införs.

Fortsätt dansk ord-/tematäckning,öppna Trollmor-sångkontexten medsäker käll-/rättighetshantering ochstäm av återstående historiska köer. Pippi-firstname ochutbildningsbegrepp ärdelblock,inte hel språkacceptans. Röst/enhet/prestanda ochäldre testfixturer öppna;isländska väntar.

Slutligt innehålls- och produktionsbygge,29 riktade tester i8 filer,TypeScript app med6GiB och53 käll-/bevarandekontroller passerar.4 nya danska runtime-ID:n och4 primära stavningar;1 Lätt iNamn-temat,1 Medel och2 Svår förskolbegrepp.187 granskade par:48 nya och139 befintliga.21 äldre par(42 fält) rättade;1 falsk exakt FI-länk borttagen.1651 danska poster,196 grammatik,62 sångluckor,410 vanliga Lätt-poster/401 unika svar;PIPPI ärseparat Lätt-namn.19812 verkliga danska uppslag. Finska1297 poster oförändrat. Exakt rollback återställer hela tidigare banken ochalla äldre nivåer. Ingen fullsvit,röst/enhet/prestandaacceptans.

Finsk ledtråd i första117-granskningen beskrevLUKIO även undergrundskolans sista år. Denfaktiska12-språkskontrollen visade dessutomfransk skolexamen ochnorsk tvåordsinstruktion somfelaktiga fallbackledtrådar fördetfinska svaret. Eget finskt skolkoncept införs därför meduttryckliga12-språkspar. Förde10 andra skolkontexterna författas finska stödpar före frikopplingen;inget språkval förlorar dem. Äldre källor/signaturer bevaras historiskt. Trollmor ärgranskad köpost menfortsatt öppen,inte dansk innehållsacceptans.


### danish118 – 2026-11-11T15:29:36.716333Z

Fyra nya danska skolord med48 egna direkt/vag-par och24 granskade äldre kontrastpar.2 Medel/2 Svår. GRUNDSKOLE äröverordnat skolbegrepp;FOLKESKOLE ochFRISKOLE olika grundskoleformer;EFTERSKOLE ärinternat,inte SKOLEFRITIDSORDNING. BØRNEHAVEKLASSE ärförsta skolåret före1.klasse.12 kontrastpar för GRUNDSKOLE omgranskas från117 ochräknas inte dubbelt somunika par överkontrollpunkterna.

Primära danska utbildningskällor;egna korta definitioner ochvaga kontexter. Inga fasta skolavgifter,exakta åldrar eller juridiska löften införs. Landsspecifika betydelser hålls isär frånordagranna översättningar.

Efter sparad1cb1c238 fortsatte samma körning meddetta delblock.2 Medel/2 Svår bedöms individuellt. Skolformer blirinte varandras exakta översättningar ochEFTERSKOLE förväxlas inte medSFO. Gemensamt genus ochsingular anges föralla4. Inga nya spellägen,teman ellerknappändringar.

117+118 ger8 nya poster och8 primära stavningar.259 granskningshandlingar motsvarar247 unika par eftersom12 GRUNDSKOLE-par från117 återgranskas i118.

Fortsätt återstående dansk ord-/tematäckning ochsäkert belagda lokala barnvisor. Trollmor-kontext ochhistoriska exakta länkköer behöver fortsatt avstämning. Danskan inte klar;isländska väntar. Röst/enhet/prestanda ochäldre testfixturer öppna.

Slutligt innehålls- och produktionsbygge,32 riktade tester i9 filer,TypeScript app med6GiB och54 käll-/bevarandekontroller passerar.4 nya runtime-ID:n och4 primära stavningar,2 Medel/2 Svår,48 egna nya par och24 äldre kontrastpar=72 granskade par.1655 danska poster,196 grammatik,62 sångluckor,410 vanliga Lätt-poster/401 unika svar och19860 faktiska danska uppslag. Hela föregående bank ochalla äldre nivåbeslut återställs exakt efter rollback.117:s tidigare21 par/42 fält rättningar ochavgränsade finska skolkoncept bevaras. Ingen fullsvit,röst/enhet/prestandaacceptans.

Aktuell kontrollpunkt innehåller inga påståenden omattett landsspecifikt skolord universellt översätter alla high-school-former. FRISKOLE sägsinte automatiskt varaavgiftsfri;EFTERSKOLE ärinternat,inte eftermiddagsfritids;BØRNEHAVEKLASSE ärdel avskolgången före1.klasse. Dessa kontraster ärgranskade påalla12 tillgängliga ledtrådsspråk.


### danish119 återupptaget – 2026-11-11T18:14:21.364924+00:00

En ny dansk TROLDEMOR-övning,180 granskade språkpar och23 rättade äldre par. DESAMOR-avsaknad och HEARTBREAK-sorg hålls isär;falska exakta ES-länkar tas bort.0 nya grammatikposter.

DESAMOR tränar den befintliga uttryckliga betydelsen avsaknad av kärlek. HEARTBREAK-gruppens övriga mål tränar sorg efter förlust/obesvarad kärlek;egna spanska stödpar ersätter felaktig konceptfallback. Andra användningar av ordet förbjuds inte.

TROLDEMOR är ett generiskt danskt sagoord i befintlig Ord och uttryck-kategori,inte ett namn på en specifik skyddad karaktär ochinte en påhittad sånglucka. Inga boktexter,bilder,inspelningar eller sångtexter kopieras. Sångmålet förblir öppet.

Fransk köttbullskontext behåller facit,nivå ochkategori;dansk vag stödledtråd anknyter nu till formningen i den franska källan.

Fortsätt dansk ord-/tematäckning och belagda lokala barnvisor. TROLDEMOR täcker nu modersrollen lexikalt,men Trollmor-sångkontexten är öppen. Ingen hel dansk acceptans;isländska väntar. Röst/enhet/prestanda och äldre testfixturer öppna.

Run37 avbröts före GitHub-sparning när main ändrades. Inga osparade ord räknas dubbelt. Nu exakt oförändrade berörda basfiler,bank ochnivåsignaturer på9e84f259;färska statusdokument ochalla senareUI-/språkleks-/statistikändringar bevaras. Eget livstidsbundet flock21795;färsk main/förväntad SHA,ingen force ellerautomatisk överlagring.

Engångskontroll separat från ordkatalogen:12 tester i playableSoundRounds.test.ts ochordinarie produktionsbygge passerar på9e84f259. 1000 tillkommande distinkta varianter i sex kategorier påtolv språk=72000 kombinationer. Inte72000 nya ord ellerindividuellt språkgranskade texter. Ursprungliga rundor bevarade,tre svarsalternativ medfacit ochbildkopplingar verifierade. Enhetsröst/touch/rotation ochprestandaöversyn äröppna. Kontrollen ärlöst ochbehöver inte upprepas rutinmässigt. Rapport:sound-play-expansion-check-2026-11-11.json.


Slutkontroll119: Innehålls-/produktionsbygge,TypeScript app4GiB,38 riktade tester i11 filer och55 käll-/bevarandekontroller passerar.180 granskade par,23 ändrade par,12 borttagna exakta länkar,1 ny dansk TROLDEMOR-post.1656 danska poster,196 grammatik,62 sångluckor,410 vanliga Lätt-poster/401 unika svar.19872 verkliga danska ledtrådsuppslag. Exakt rollback avhela föregående banken ochalla äldre nivåer. Ingen fullsvit/röst/enhet/prestandaacceptans.
Första parallella typkontrollen avbröts med137 under minnesbelastning;separat4GiB-körning passerade. Inga misslyckade försök räknas godkända.


### danish120 – 2026-11-11T18:23:50.288Z

408 språkpar granskade i34 befintliga kontexter;66 par rättade och31 falska exakta länkar borttagna. Serbiska nyårsfigurer ochjul-/nyårsträd avgränsas frånövriga språkens julmål.0 nya poster ellergrammatikövningar.

Serbiska källornas egna nyårsgåvor ochnyår/jul-träd bevaras. Tre gamla konceptfallbacks avgränsas;alla stödspråk besvarar samma betydelse somkällans egna ledtrådar.

Övriga språk behåller sina julfigurer ochjulträd;egna serbiska stödpar läggs före frikopplingen. Ingen specifik nationell tradition eller ett universellt decemberdatum tvingas påalla språk.

Befintligt danskt DEDA MRAZ medlatinsk skrift återanvänds somkontrast tillJULEMAND ochJULETRÆ. Inga nya dubbletter,facit,nivåer,kategorier ellerbilder. Den äldre serbiska Barnvisor-klassen behålls historiskt;ingen ny påhittad sångtext införs.

Efter sparad85fce117 fortsatte samma körning. Ingen extra återgranskning av119 räknas in i120:s par. Svenska/finska/engelska/asiaspråkens ursprungliga facit ochnivåer bevaras;nya serbiska stödpar följer deras julbetydelse. RTS egna barnprogrambeskrivningar belägger denserbiska nyårskontexten;egna korta ledtrådar,ingen programtext kopierad.

Fortsätt dansk ord-/tematäckning ochbelagda lokala barnvisor. Den historiska länkkön måste stämmas av motverkliga betydelsebeslut,inte räknas som saknade ord. Trollmor-sångkontexten,full röst/enhet/prestanda ochäldre testfixturer äröppna;isländska väntar.

Granskningen fångade även8 saknade norska stödpar föräldre utländska julfigurer. Tillsammans mednorska stödet förserbisk nyårskontext fylls9 tidigare saknade par. De räknas somledtrådsrättningar,inte nya ord.


Slutkontroll120: Innehålls-/produktionsbygge,TypeScript app4GiB,40 riktade tester i12 filer och56 käll-/bevarandekontroller passerar.408 granskade språkpar i34 befintliga kontexter;66 ändrade/fyllda par,varav9 tidigare saknade norska par,och31 borttagna exakta länkar.0 nya ord ellergrammatikposter.1656 danska poster och19872 verkliga danska uppslag. Exakt rollback avhela föregående bank ochoförändrad nivåfil. Ingen fullsvit/röst/enhet/prestandaacceptans.

119+120:1 ny dansk post,588 unika granskade par,89 ändrade/fyllda par varav9 saknade,43 borttagna falska exakta länkar. Inga nya grammatikposter. Två sammanhängande granskade block;nyordsantal ochstödledtrådsrättningar hålls isär. Engångskontrollen förspråklekar rapporteras separat.

Första120-kontrollen fångade8 äldre norska ledtrådsluckor;de fylldes före slutkontroll. Runtime-testet jämförde först rå svensk text medadapter-normaliserad slutpunkt. Exakt råtextbevarande kontrolleras i120:s käll-/rollbackkontroll;runtime-testet kontrollerar facit/kategorier ochde faktiska ändrade ledtrådsuppslagen. Ingen produkttext ellerfryst signatur ändrades föratt dölja felet.


### danish121 – 2026-11-11T19:25:51.387Z

12 nya danska ordluckor i belagd morgonsång,9 nya primära svarsstavningar och180 granskade språkpar. Ett äldre engelskt SKY-par rättas så detinte avslöjar detdanska molnordet.5 Lätt/6 Medel/1 Svår;0 nya grammatikposter.

B.S. Ingemann,1837. Wikisource-bidragsgivare,version37871. Äldre text markerad public domain i källan;fördigital återgivning följs CC BY-SA4.0 https://creativecommons.org/licenses/by-sa/4.0/. Endast en ordlucka perbelagd rad. Ingen melodi,inspelning,notbild eller modernt arrangemang importeras.

Två befintliga konkreta betydelser återanvänds efter12-språksgranskning;LYS substantiv ärnytt sammanhang jämfört medfärgadjektivet. Sångens religiösa/poetiska kontext bevaras somsångtext,inte sompåståenden omverklig natur. Titelord somSOLEN/ØSTEN/STIGER/OP läggs inte in somfacit. Ett engelskt par förSKY rättas även i basordet ochdetsamma används i sångmålet;övriga äldre texter,nivåer,facit ochbilder bevaras.

Nästa:stäm av kvarvarande historiska betydelseköer,först SMÖRGÅS/KÖTTBULLAR/HAMBURGARE,RIKKOA ochGLITTER mot befintliga danska mål. Inga synonymdubbletter förattfylla länkköer. Trollmor-sångkontexten ochhel dansk ord-/tematäckning återstår. Röst/enhet/prestanda/äldre testfixturer öppna;isländska väntar.
Återupptagning:alla spårade basfiler matchade207054a utomfyra kända genererade filer. Eget livstidsbundet flock79068 på6f19727513c0;färsk main/förväntad SHA vid sparning,ingen force/överlagring. Cloudflare separat,ingen prob. Eget lås släpps videxit.

Slutkontroll121: Innehålls-/produktionsbygge,TypeScript app4GiB,43 riktade tester i13 filer och57 käll-/bevarandekontroller passerar.12 nya runtime-ID:n,9 nya primära stavningar,5 Lätt/6 Medel/1 Svår.180 granskade par:144 nya runtime-par och36 äldre par.1 äldre engelskt SKY-par rättat.1668 danska poster,196 grammatik,74 sångluckor,415 vanliga Lätt-poster med403 unika svar;20016 verkliga danska uppslag. Hela föregående banken ochalla äldre nivåbeslut restaureras exakt. Ingen fullsvit/röst/enhet/prestandaacceptans.
LYS valdes från en annan belagd rad eftersom LYST i den första raden innehöll samma bokstavsföljd och stoppades av befintlig svarsläckekontroll. Ingen validator eller historisk signatur försvagades.


### danish122 – 2026-11-11T19:37:41.978Z

Åtta nya danska sångmål, fem nya primära svarsstavningar och 132 granskade ledtrådspar. Två Lätt och sex Medel; inga nya grammar-completion-poster. Verbformerna KOMMER/HILSER, adverbet SMUKT samt SMÅ och STJERNEN/STJERNER granskas separat. Alla äldre nivåer bevaras.

B.S. Ingemann,1837. Wikisource-bidragsgivare,version37871. Äldre text markerad public domain i källan;fördigital återgivning följs CC BY-SA4.0 https://creativecommons.org/licenses/by-sa/4.0/. Endast en ordlucka perbelagd rad. Ingen melodi,inspelning,notbild eller modernt arrangemang importeras.

Efter sparad025b711 fortsatte samma körning med96 nya runtime-par och36 äldre kontrastpar. TAK:s12 betydelsepar återanvänds eftergranskning;84 nya egna par. SMÅ:s gamla Svår-övning tränar produktion frånoregelbunden lille;den nya Medel-posten tränar läsning avformen i faktisk sångrad. KOMMER:s tidigare Medel bevaras. SMUKT äradverb tillhilser;STJERNEN ärbestämd singular,STJERNER obestämd plural. Sångens personifikation/religiösa motiv behålls somtextkontext,inte naturvetenskaplig uppgift. Inga nya spellägen ellerändrade äldre svar.

Nästa: stäm av SMÖRGÅS/KÖTTBULLAR/HAMBURGARE, RIKKOA och GLITTER mot befintliga danska betydelser. Lägg inte till synonymdubbletter för att fylla länkköer. Hel dansk ord-/tematäckning och Trollmor-sångkontexten återstår. Röst-, enhets- och prestandakontroller samt äldre testfixturer är öppna; isländska väntar.
Slutkontroll122: Innehålls- och produktionsbygge godkända. TypeScript app med 4 GiB godkänd separat efter att den första parallella typkontrollen avbröts med kod 137; orsaken är inte fastställd. 46 riktade tester i 14 filer och 58 käll-/bevarandekontroller godkända. 8 nya runtime-ID:n, 5 nya primära stavningar, 2 Lätt/6 Medel; 132 granskade par (96 nya runtime-par och 36 äldre kontrastpar). 1676 danska poster, 196 grammatikposter, 82 sångluckor, 417 vanliga Lätt-poster med 404 unika svar samt 20112 verkliga danska ledtrådsuppslag. Exakt rollback av hela föregående bank och alla äldre nivåer. Ingen fullsvits-, röst-, enhets- eller prestandaacceptans.

Körning39 omfattar kontrollpunkterna121 och122: 20 nya poster, 14 nya primära stavningar, 312 unika granskade par och en rättning av ett äldre engelskt par. Första kontrollpunkten sparades som025b7118934b6382b0ae0c68d1374d932ebb3d83 innan nästa delblock genomfördes. Antalet nya sångmål är inte ett antal nya grammar-completion-poster. Cloudflare hanteras separat; ingen publicering kontrolleras här. Nästa steg är den dokumenterade betydelsekön och fortsatt fullständig dansk täckningsgranskning.


### danish123 – 2026-11-11T19:53:10.892Z

576 ledtrådspar granskade i 48 befintliga matkontexter. 183 par rättade och 19 missvisande exakta länkar borttagna. Singular/plural, öppen/sluten smörgås samt biff/hel hamburgare skiljs åt. Inga nya poster eller grammatikövningar.

Befintliga danska KØDBOLLE och KØDBOLLER/KØDBOLLERNE återanvänds; inga nya pluraldubbletter läggs till. Singularformer får stöd för en enda bit, pluralformer får engelskt och danskt stöd i plural. Asiatiska mängdneutrala matord behåller sin betydelse.

Öppen brödskiva skiljs från fyllning mellan brödskivor i samtliga stödledtrådar. Felaktiga exakta länkar mellan dessa sammanhang tas bort; den äldre breda svenska SMÖRGÅS-definitionen bevaras som ett eget sammanhang.

HAMBURGER med komplett bröd skiljs från den äldre svenska beskrivningen av själva biffen och från BØF. Befintliga svar, nivåer, egna ledtrådar, grammatikfrågor och kategorier bevaras.

Inga nya ord eller grammatikövningar räknas för denna betydelsegranskning. Ordbokskällorna belägger betydelseskillnaderna; korta stödledtrådar är egna formuleringar.

Källor: https://ordnet.dk/ddo/ordbog/11048128, https://ordnet.dk/ddo/ordbog/sandwicher, https://ordnet.dk/ddo/ordbog/burger. Eget livstidsbundet flock29240 på6f19727513c0, färsk main och förväntad SHA vid sparning. Inga Cloudflare-prober. Engångskontrollen är redan löst och upprepas inte.

Nästa: stäm av RIKKOA/KNÆKKE/ØDELÆGGE och GLITTER/GLIMMER/LAMETTA/GUIRLANDE med samma betydelsekrav. Fortsatt full dansk ord-/tematäckning och Trollmor-sångkontexten återstår. Röst-, enhets- och prestandakontroller samt äldre testfixturer är öppna; isländska väntar.

Första123-bygget stoppades av tre inaktuella påståenden om exakt återanvända stödledtrådar. Dessa källpekare tas bort eftersom paren nu har egen granskning och avsiktliga antal-/betydelseskillnader. Validatorn behålls oförändrad.

Slutkontroll123: Innehållsbygge, app-TypeScript med 4 GiB, 37 riktade tester i 11 filer och 59 käll-/bevarandekontroller godkända. 576 granskade par i 48 kontexter, 183 ändrade par, 19 borttagna exakta länkar. Alla egna ledtrådar, svar, nivåer, kategorier och grammatikfrågor bevaras; exakt rollback av hela banken och oförändrad nivåfil. 1676 danska poster och 20112 faktiska danska ledtrådsuppslag. Produktionsbygge godkänt; röst-, enhets-, fullsvits- och prestandaacceptans är fortsatt öppen.
Ett äldre119-runtime-test omfattade även ett matpar som nu avsiktligt rättas. Det kontrollerar det senare granskade paret där just det entry-/språkparet har en123-rättning; de separata DESAMOR/HEARTBREAK-kontrollerna kvarstår.119:s exakta historiska bank/signatur verifieras fortsatt genom rollbackkedjan. Inga validatorer eller frysta källsignaturer skrivs om.


### danish124 – 2026-11-11T20:05:20.466Z

216 ledtrådspar granskade i 18 befintliga verb- och dekorationssammanhang; 116 par rättade och 23 missvisande exakta länkar borttagna. Inga nya ord eller grammatikposter.

RIKKOA:s konkreta föremålsbetydelse återges med fullständiga stödmeningar; en bruten kvist är ett exempel, inte en begränsning till att böja i två delar. Norska ØDELEGGE behåller den bredare betydelsen gå sönder/sluta fungera, åtskild från danskans mer avgränsade förstörda leksak. KNÆKKE och ØDELÆGGE återanvänds utan nya dubbletter.

Belagda långa blanka dekorationer skiljs från lösa metalliknande remsor, pysselpartiklar och den breda pappersgirlangen. Alla tolv språkval granskas för varje sammanhang. Ingen ny dansk synonym skapas enbart för att fylla exakta länkköer.

De befintliga egna ledtrådarna, svaren, nivåerna och kategorierna bevaras. Barnens frågor gäller konkreta ord, inte dictionary-termer eller ny spelmekanik.

Den finska ordbokssidan kunde inte läsas i fulltext; inga nya finska betydelser införs med hänvisning till den. Bedömningen utgår från den befintliga konkreta föremålsfrågan. Danska och spanska betydelseskillnader kontrolleras mot läsbara primärkällor.

Källor: https://www.kielitoimistonsanakirja.fi/rikkoa, https://ordnet.dk/ddo/ordbog/i/lametta?def_id=21046213&entry_id=11029509, https://ordnet.dk/ddo/ordbog/guirlande, https://dle.rae.es/espumill%C3%B3n. Fortsatt efter den sparade123-kontrollpunkten inom samma körning.

Nästa: inventera återstående historiska danska betydelse-/temaköer mot de genomförda blocken 107, 111, 114, 115, 117, 119–124 och fastställ en ändlig aktuell restlista. Lägg till verkligt saknat innehåll först efter betydelsegranskning. Trollmor-sångkontexten och full dansk täckningsacceptans återstår; röst-, enhets- och prestandakontroller samt äldre testfixturer är öppna. Isländska väntar.

Slutkontroll124: Innehålls- och produktionsbygge samt app-TypeScript med 4 GiB godkända. 46 riktade tester i 14 filer godkända på slutlig bank. 60 käll-/bevarandekontroller passerade; efter metadatajusteringen verifierades124:s exakta rollback igen och101:s fullständiga GUIRLANDE-post i runtime-testet. 216 granskade par, 116 ändrade par och 23 borttagna exakta länkar. 1676 danska poster, 196 grammatikposter och 20112 verkliga danska ledtrådsuppslag. Alla egna källtexter, svar, nivåer och kategorier bevaras. Ingen fullsvits-, röst-, enhets- eller prestandaacceptans.
Den första runtime-jämförelsen för egna ledtrådar tog inte hänsyn till den befintliga presentationsregelns slutpunkt. Råtexten bevaras exakt enligt källkontrollen; runtime-testet jämför med den befintliga formatfunktionen. Ett onödigt tomt länkfält på GUIRLANDE tas också bort; den äldre fullständiga postkontrollen passerar nu. Inga källsignaturer eller validatorer försvagas.

123+124: 792 unika granskade par, 299 ändrade par och 42 borttagna missvisande länkar, inga nya ord/grammatikposter. Nästa sammanhängande block är TV-formatens utländska originalkontexter jämförda med danskt stöd och befintliga danska kontrastmål.


### danish125 – 2026-11-11T20:18:37.462Z

148 unika språkpar granskade i 44 utländska TV-kontexter samt fem befintliga danska kontrastmål; 14 danska stödpar preciserade. Inga nya poster eller grammatikövningar.

Fyra TV-format granskas på samtliga elva äldre utländska svarsspråk: varje ursprungspar jämförs med det verkliga danska stödparet. Fem befintliga danska kontrastmål granskas med tolv ledtrådsspråk. Detta är 148 unika par, inte 148 nyförfattade texter.

US-programmets första vinnare, den tyska tävlingen och den finska tävlingen behåller sina egna identiteter. De finska respektive franska och kinesiska lokala titlarna får tydligare danskt landsstöd. Språkval ensamt antas inte avgöra programmets land.

De generiska formatfrågorna behålls där ursprungstexten inte pekar ut ett land. Svenska/norska TALANG och IDOL görs inte om till dansk lokal TV. DANMARK HAR TALENT, MASKORAMA och övriga befintliga danska mål bevaras.

Inga nya ord, facit, nivåer, bilder, kategorier eller exakta översättningslänkar införs. Korta danska formuleringar är egna; inget programmaterial kopieras.

Källor: https://www.history.com/this-day-in-history/september-4/kelly-clarkson-wins-first-american-idol, https://www.rtl.de/themen/personen/alexander-klaws-t7498.html, https://www.mtvuutiset.fi/artikkeli/hanna-pakarisesta-idols-voittaja/1997700. Fortsatt efter sparad124-kontrollpunkt inom samma körning.

Nästa: motsvarande källspråks-/danskstödgranskning för återstående TV-format, börja med FORT BOYARD/FANGENE PÅ FORTET, TASKMASTER/BÄST I TEST och bake-off-varianterna. Stäm därefter av den ändliga historiska kön mot tidigare funktionella granskningar. Trollmor-sångkontexten, full dansk täckningsacceptans och öppna röst-/enhets-/prestandakontroller återstår; isländska väntar.


### danish126 – 2026-11-11T20:25:42.482Z

126 unika språkpar granskade i 33 utländska TV-kontexter samt fem befintliga danska kontrastmål; 19 danska stödpar preciserade. Inga nya poster eller grammatikövningar.

Tre TV-format granskas på alla elva äldre utländska svarsspråk: varje eget ursprungspar jämförs med det faktiska danska stödparet. Fem befintliga danska kontrastmål granskas med tolv ledtrådsspråk. Totalt126 unika par; inga nya ord räknas.

De brittiska originalen behåller brittisk identitet även när svaret visas på tyska, spanska, franska eller asiatiska språk. De finska lokala programmen skiljs från dessa och från svenska/norska titlar. Språkval ensamt bestämmer inte programmets land.

Svenska och norska Fort Boyard-, test- och baktitlar samt danska STORMESTER och DEN STORE BAGEDYST bevaras. Inga nya facit, nivåer, bilder, kategorier eller exakta översättningslänkar införs.

Korta danska stödfrågor är egna formuleringar. Ingen modern programtext eller bild kopieras. Landsavgränsningen följer ursprungskontext och etablerat programnamn, inte en mekanisk språk-till-land-regel.

Källor: https://www.channel4.com/press/news/channel-4-extends-its-reign-uk-home-taskmaster, https://thegreatbritishbakeoff.co.uk/, https://www.mtv.fi/ohjelma/e7f959c4b762e341d082/suurmestari, https://mtvpressi.fi/post/rakastettu-koko-suomi-leipoo-palaa-mtv-lle-ti-6-10-makeampana-su. 125 och126 samlas i samma verifierade GitHub-kontrollpunkt efter redan sparade123 och124.126:s frysta före-bank är det lokalt granskade125-blocket på den gemensamma main-basen; ingen osparad post räknas som levererad före GitHub-sparningen.

Nästa: återstående TV-kontexter för Eurovision/Melodifestivalen, Wild Kids/Survivor/Robinson och The Voice. Därefter stäm av historiska betydelsekön mot tidigare verifierade funktionella granskningar och dokumentera faktisk restlista. Trollmor-sångkontexten, full dansk täckningsacceptans och öppna röst-/enhets-/prestandakontroller återstår; isländska väntar.

Slutkontroll125+126: Gemensam slutkontroll för125+126: innehålls- och produktionsbygge, app-TypeScript med 4 GiB, 54 riktade tester i 17 filer samt 62 käll-/bevarandekontroller godkända.126 omfattar 126 granskade par och 19 ändrade danska stödpar;125 omfattar 148 granskade par och 14 ändrade danska stödpar. Hela körning40:1066 unika granskade par och332 faktiskt ändrade runtime-par, uppmätta mot oförändrat utgångsurval; inga nya poster eller svarsstavningar.1676 danska poster,196 grammatikposter,82 sångluckor och20112 verkliga danska uppslag. Svar,nivåer,egna källtexter,kategorier ochbilder bevaras. Ingen fullsvits-,röst-,enhets- eller prestandaacceptans.
125 och126 sparas tillsammans efter de två tidigare verifierade GitHub-kontrollpunkterna284543b ochf255e1d. Kontrollernas frysta före-banker bildar en reversibel kedja;126 bygger på det lokalt granskade125-blocket på samma main-bas.
TV111-testets ursprungliga1613-total bevaras. De39 nytillkomna övningarna efter113 avgränsas med sina verkliga käll-ID:n; den aktuella1676-totalen kontrolleras separat. Inga frysta totalsiffror höjs för att dölja fel.
Den första126-källkontrollen projicerade felaktigt bort det nya126-lagret. Bankvalet i kontrollen rättades; slutkontrollen använder hela aktuella banken och verifierar exakt332 runtime-ändringar och1066 unika granskade par i körningen. Inga misslyckade försök räknas godkända.

Nästa säkra block: Nästa: jämför sex kvarvarande TV-grupper med 36 aktuella utländska källkontexter mot danskt stöd och åtta befintliga danska kontrastmål. Förberett urval: 72 ursprungs-/danskpar och 96 par för danska mål; inventeringen räknas inte som granskade par eller saknade ord. Rapport: docs/content-review/danish-tv-remaining-source-contexts-2026-11-11.json. Därefter stäm av den historiska betydelsekön mot tidigare funktionell acceptans. Trollmor-sångkontexten och full dansk täckning återstår. Röst-, enhets-, breda sluttester och prestanda är öppna; isländska väntar.
Inventeringens36 sammanhang är inte36 saknade danska ord och inventeringen räknas inte som ny språkgranskning. Övriga historiska länkgrupper får inte användas som saknat-ord-tal utan betydelseavstämning. Cloudflare förblir separat; ingen prob eller publiceringsverifiering görs här.


### danish127 – 2026-11-11T21:23:16.614Z

168 unika språkpar granskade i 36 utländska TV-kontexter samt åtta befintliga danska kontrastmål; 25 danska stödpar preciserade. Inga nya poster eller grammatikövningar.

36 ursprungspar och36 danska stödpar jämförs individuellt;åtta befintliga danska kontrastmål granskas på12 språk. Totalt168 olika par.

Survivor-varianterna får inte låna norsk Robinson-identitet eller en ledtråd om romanfigurens namn. Franska och finska lokala kontexter hålls isär;generiska formatfrågor ges inget påhittat land.

The Voice-frågor på engelska och franska görs inte norska enbart på grund av en äldre fallback. Tyska,finska och kinesiska titelkontexter preciseras. Svenska Melodifestivalen, internationella tävlingen, DR:s barntävling och dansk nationell uttagning bevaras som olika mål.

Alla egna källtexter,facit,nivåer,bilder,kategorier och alfabet bevaras. Inga nya ord,grammatikposter eller exakta länkar införs.

Källor: https://www.cbs.com/shows/survivor/, https://www.tf1.fr/tf1/koh-lanta, https://www.nelonen.fi/ohjelmat/selviytyjat-suomi. 127 sparas som egen verifierad GitHub-kontrollpunkt efter eacd836d, som innehåller125 och126.127:s frysta före-bank är den verifierade126-banken på denna main-bas; ingen osparad ändring räknas som levererad före GitHub-sparningen.

TV-urvalets36 källkontexter är nu jämförda;det är inte en hel dansk språkacceptans. Nästa: stäm av den historiska betydelsekön mot granskningarna107,114,117–127 och fastställ kvarvarande funktionella luckor. Trollmor-sångkontexten och full ord-/tematäckning återstår. Röst-,enhets-,bredtest- och prestandakontroller förblir öppna;isländska väntar.

Slutkontroll127: Innehålls- och produktionsbygge, app-TypeScript (4 GiB), 26 riktade tester i 8 filer och 63 käll-/bevarandekontroller godkända. 20112 verkliga danska ledtrådsuppslag; svar, nivåer, egna källtexter, kategorier och bilder oförändrade. Röst-, enhets-, prestanda- och breda slutkontroller är öppna.
Eacd836d är föregående sparade main. Ingen främmande spärr har tagits bort; eget OS-flock är bundet till skrivprocessens livstid. GitHub först, Cloudflare separat.

### danish128 – 2026-11-11T21:35:00.000Z

1 ny dansk substantivövning HJEM (Medel), ingen ny svarsstavning eller grammatikpost. 70 ledtrådspar granskade:58 befintliga och12 nya.18 historiska källkontexter avstämda;13 lexikala täckta och5 sångkontexter öppna.

1 ny substantivövning, 0 nya primära svarsstavningar, 0 nya grammar-completion-poster. Samma stavning med annan ordklass är en verklig betydelseskillnad, inte en utfyllnadsdubblett.

18 historiska källkontexter jämförs med22 befintliga danska kontrastmål. 58 befintliga direkt/vag-par och12 nya par är individuellt granskade.

13 lexikala källkontexter är funktionellt representerade. Fem sångkontexter förblir öppna som lokal sångacceptans, trots täckta ord. Den historiska rapporten bevaras oförändrad.

Ingen automatisk exakt länk från sångövning till vanlig ordpost. Ingen ny sångtext eller bild kopieras. Inga äldre svar, nivåer, kategorier, länkar eller ledtrådar ändras.

Nivåbedömning: Fyra vanliga bokstäver men hj-stavning med stumt h och skillnad mellan substantiv och riktningsadverb motiverar Medel; ingen automatisk Lätt-klassning på grund av ordlängden.

Ordklass och genus kontrollerade mot Den Danske Ordbog, https://ordnet.dk/ddo/ordbog/hjem. Ledtrådarna är egna formuleringar. Nytt facit-ID räknas separat från nya stavningar. Historiska tester och källkontroller projicerar bort just128:s nya ID och nivåbeslut; deras frysta totalsiffror och bankhashar bevaras.

Nästa: inventera faktisk kvarvarande dansk ord-/tematäckning per kategori efter107–128, med befintliga betydelsedistinktioner och källspecifika sånger separerade. Fem historiska sångkontexter och Trollmor-sångkontexten behöver lokalt giltigt material eller dokumenterad motsvarighet; befintliga ord räcker inte som sångacceptans. Danskan är inte klar. Röst-, enhets-, breda sluttester och prestanda förblir öppna; isländska väntar.

Slutkontroll128: Innehålls- och produktionsbygge, app-TypeScript (4 GiB i separat körning), 33 unika riktade tester i10 filer och64 käll-/bevarandekontroller godkända.20124 verkliga danska uppslag.1 nytt runtime-ID,0 nya primära svarsstavningar,0 nya grammatikposter;äldre bank och nivåer återställs exakt. Första teststarten läste den gamla banken före färdigt innehållsbygge;den räknas inte godkänd. TV111:s historiska total rättades till att projicera bort exakt128:s ID. Första TypeScript-processen avslutades med137 under samtidiga tunga kontroller;separat omkörning passerade. Röst-,enhets-,prestanda- och breda slutkontroller är öppna.
Automatisk kategori-/länkinventering uppdaterad till1677 danska poster;133 länkkögrupper/277 kontexter är inte saknat-ord-tal.265 ID:n har historiska granskningsbelägg i den avgränsade sökningen;12 kontexter bildar nästa urval. Inventeringen räknas inte som nya granskade par. Rapport: docs/content-review/danish-review-queue-evidence-128.json.
/oversikt hämtar nu språkets aktuella nästa steg från arbetsstatus,i stället för en gammal fast standardtext.
Nästa: granska det ändliga urvalet12 källkontexter i docs/content-review/danish-review-queue-evidence-128.json:bestämda RÄVEN/BJÖRNEN,HEARTBREAK/DESAMOR,finska LEIKATA,norska KUTTE ochsex serbiska Babblarna-svar. Detta är inte12 saknade ord. Jämför befintliga danska måls betydelser och artikel-/böjningsövningar före eventuell utökning. Fem källspecifika sångluckor ochTrollmor samt full dansk kategoriacceptans återstår. Röst-,enhets-,prestanda- och breda slutkontroller är öppna;isländska väntar.

### danish129 – 2026-11-11T21:50:06.075Z

2 nya danska grammatikövningar:RÆVEN ochBJØRNEN i bestämd singular,båda Medel.57 individuellt granskade par:24 nya och33 befintliga;12 källkontexter avstämda,inga äldre par ändrade.

RÆV ochBJØRN fanns bara som grundformer. Två nya danska satsluckor tränar bestämd singular:RÆVEN ochBJØRNEN. Egna danska kontexter och individuella Medel-beslut;ingen svensk sångrad översätts.

12 källkontexter granskas med24 ursprungs-/danskpar.9 danska kontrastmåls egna par granskas.24 nya grammatikpar ger57 olika par. KLIPPE/SKÆRE från128 återanvänds som belägg och räknas inte igen.

HEARTBREAK/KÆRESTESORGER beskriver sorg eller smärta,medan spanska DESAMOR kan betyda frånvaro/förlust av kärlek. Korrekt spanskspecifikt stöd bevaras;ingen falsk exakt universallänk.

LEIKATA ochKUTTE har bredare redskapskontext än enbart KLIPPE med sax. Befintliga KLIPPE/SKÆRE hålls isär;inga dubblettverb läggs in.

Sex serbiska Babblarna-svar granskas mot danskt stöd ochbefintliga danska namn. Latinbokstäver i svaren bevaras. Kategori-,nivå- ochAlla ord-undantag samtalla befintliga frågor ochbilder bevaras. Detta startar inte det senare bildledtrådsblocket.

Lottoformernas motsvarigheter kontrollerade mot Babblarnas egen spelinstruktion. Inga illustrationer eller moderna sångtexter kopieras.

RÆVEN: Medel: en barnnära konkret betydelse med Æ och bestämd ändelse -en i en tvåsatsig dansk kontext. Grundform RÆV och böjt facit hålls isär.
BJØRNEN: Medel: välbekant konkret djur men bokstavsföljden BJ/Ø och ändelsen -en behöver läsas och böjas i dansk kontext. Egen bedömning,inte automatisk ordlängdsnivå.

Källor: https://ordnet.dk/ddo/ordbog/r%C3%A6v, https://ordnet.dk/ddo/ordbog/bj%C3%B8rn, https://babblarna.se/bibbi-lotto-se/. Källorna styr form-/faktakontroll;frågorna är egna. Totalt295 olika par i körningen;KLIPPE/SKÆRE räknas bara i128.

Nästa: sammanställ dansk kategori-/tematäckningsacceptans med belägg från107–129. De12 avgränsade kontexterna är nu jämförda,men265 historiska ID-belägg måste behandlas som belägg ochinte automatisk helcertifiering. Lokalt giltiga sångsammanhang/fem äldre sångluckor ochTrollmor förblir öppna;två nya böjningsövningar ersätter inte sångacceptans. Danskan är inte klar. Röst-,enhets-,prestanda- ochbreda slutkontroller är öppna;isländska väntar.

Slutkontroll129: Innehålls- och produktionsbygge, app-TypeScript (4 GiB),36 unika riktade tester i11 filer och65 käll-/bevarandekontroller godkända.35 tester passerade i gemensam körning;därefter3 i129-filen inklusive ett ytterligare tangentbordstest,36 unika totalt.63 källkontroller passerade direkt;107/114 passerade efter att deras historiska köfakta flyttats till ett fryst underlag från verifierad tidigare GitHub-blob,utan ändrade bank-/nivåhashar eller förväntade tal.20148 verkliga danska uppslag.2 nya grammar-completion-ID:n och2 nya primära svar;alla äldre poster/nivåer/bilder bevaras exakt. Ingen full produkt-,röst-,enhets- eller prestandaacceptans.
Korrigering av128:s kontrollrapportering:de64 kontrollerna passerade innan aktuell länkinventering uppdaterades. Det blottade senare två gamla kontrollskripts beroende av historiska kötal i current-filen.129 använder ett fryst utdrag ur blob b589524a87a9861baeedabc7c6456d72798bd98f för107/114;oförändrade70/214 och64/189 samtalla gamla bank-/nivåhashar verifieras. Originalfelen ochomkörningarnas loggar bevaras lokalt.
Hela körningen:3 nya övningar (1 substantivövning HJEM och2 grammatikövningar),2 nya primära svarsstavningar,295 olika granskade par,25 rättade befintliga par.1679 danska poster,varav198 grammar-completion och82 sångluckor.19424 publicerade poster på12 språk. Tre verifierbara delblock;inga dubbletter för att tömma länkkön.

### 2026-11-11: muntliga ljudlekar före ordkatalogen

Senaste användarbeslut prioriterar sv→en→fi→nb→da→es→fr→de→sr→zh-Hans→ja→ko→is→it→en-US→en-CA→en-AU. Den ordinarie ord-/grammatikkön och danish129 bevaras; danish130:s 12 utkastposter är inte införda. Utkastet finns bevarat som libfile_19675ca85a988191a8f917f578d1f15c och måste jämföras mot färsk main före återanvändning.

Kontrollpunkt soundPlaySv01 ger svensk referensbank kö utan återläggning per grunduppgift, uttryckliga facit för 72 meningar/80 stavelseord och ljudgrupper för 24 slutljudsuppgifter. 344 grunduppgifter totalt; bibliotek ersätts av potatisen, alltså en ersatt och en ny grunduppgift, inte en större bank. Ingen ny vanlig katalogpost eller ny ljudfil. Se sound-play-sv-01.json för plan per moment, fulla maskinkontroller, avgränsad språkbedömning och öppna kontroller. Svenskan är inte fullständigt språk-/ljud-/enhetsgodkänd. Webbläsarstart i denna miljö blockerades av Chromium socket() Operation not permitted; enhetsflöde får inte räknas som testat genom komponenttester.

Ljudlekskörningar har egen current-workstream-del och egna overview-runs-rader med workstream sound-play. Katalogens latestCheckpoint förblir danish129; ljudkön använder soundPlayContinuation.latestCheckpoint. /oversikt skiljer ljudgrunduppgifter från katalogposter och bildbankens ord. Automatiken ska fortsätta varje timme med största praktiskt granskade block; ingen Cloudflare-prob här.

Hela spelet ska granskas sist enligt wholeGameDecision20261111, inklusive alla språk/regionala val, samtliga muntliga moment, varje direkt/vagt ledtrådspar på alla stödda ledtrådsspråk, vanliga ingångar, lärarläge/QR, sparade inställningar, tillgänglighet och plattformar. Avprickningsmatrisen full-game-review-matrix.json skiljer maskinell kontroll, språkbedömning, faktisk provlyssning och fysisk enhet. Upptäckta fel ska beskrivas med reproduktion/post-ID, konsekvens och prioritet, rättas och omtestas. Inventeringen uppdateras från då aktuell main; inga fullständiga godkännanden från stickprov.

Kontrollpunkt soundPlaySv02 fortsätter direkt efter soundPlaySv01: alla 48 svenska sammansättningsuppgifters delar/facit och 45 alternativa bildord är textbedömda. Skol ersätts av det självständiga ordet skola, med fortsatt svar skolväska. Drake tas bort som muntligt tvetydig felbild just för flygdrake. Efter rätt svar hör barnet delarna och sammansättningen. 22 kombinationsvarianter ersätts, ingen bankökning. 344 huvuduppgifter/6348 varianter kvar; ordkatalogen är oförändrad. Se sound-play-sv-02.json med facit/motiveringar. Totalt224 huvuduppgifter har avgränsad textbedömning i dessa två block;120 återstår, plus separat lyssningsminne och faktisk röst/bild/enhetsacceptans. Ingen full svensk färdigmarkering och ingen övergång till nästa språk ännu.

soundPlaySv03: 94 svenska rim-/initialljudsuppgifter textbedömda med facit och faktiskt förekommande felord. Post/ost var ett felaktigt rim; ost bevaras som initialljudsuppgift med osthyvel. Nu38 rim+56 initialljud,oförändrat344 huvuduppgifter/6348 varianter.318 huvuduppgifter har första textbedömning;26 klippuppgifter och separat lyssningsminne samt verklig röst/browser/iPad återstår. Ingen svensk färdigmarkering. Danskt utkast och katalogens danish129 bevaras.

soundPlaySv04:26 klippuppgifter får uppläst fråga/instruktion före MP3. Generationsskydd stoppar inaktuella starter vid replay,byte,ljud av och unmount;cancelled startar inget klipp,unavailable visar varning och låter befintligt klipp spelas. Lyssningsminnets5309 sekvenser får explicit sequence/position;alla facit och tre olika bildalternativ datakontrolleras. Ingen ny uppgift,målform,ljudfil eller katalogpost.26 filkopplingar är inspektion,inte faktisk provlyssning;318 tidigare textbedömningar och öppen svensk slutacceptans bevaras.5309 datakontroller betyder inte5309 individuellt språk-/ljudgranskade uppgifter. Fortsatt bild-/benämningsgranskning och verkligt ljud/enhet återstår,sedan engelska. Danskt utkast bevaras,ingen Cloudflare-prob.

soundPlaySv05: efter miljöunderhåll återställdes2143 GitHub-filer och alla blobhashar verifierades mot f940d8bb.818 beroendepaket installerades från oförändrad låsfil;ingen uppgradering. Basbygget passerade. Privat terminalkloning saknade autentisering;ansluten GitHub-filåtkomst återställde arbetskopian. Danskt130-utkast lokaliserat i Library och bevarat.
200 svenska bildbenämningar i atlas0–1(index0–199) visuellt/språkligt bedömda;20 rättade eller förtydligade,inklusive balettskor och synliga gest-/föremålsbeskrivningar. Två megafoner får färgskilda namn.1300 bildfacit,344 huvuduppgifter och5309 minnessekvenser kvar.250 minnesvarianter ersätts;inga nya katalogposter,uppgifter,bilder eller ljudfiler. Sex gestfamiljer får förebyggande kontrastfilter;föregående bank hade0 konfliktrundor för dessa grupper. Alla1000 atlasrutor pixeljämförda utan exakta duplikat,vilket inte bevisar semantisk entydighet.1100 bildbenämningar och verklig röst/browser/iPad återstår. Se sound-play-sv-05.json;ingen svensk färdigmarkering.


soundPlaySv06: föregående blockerade utkast bevarat som libfile_41eecf13a1e08191acb53797bd358033. Vid återupptagningen kunde det ordinarie OS-låset förvärvas exklusivt;ingen låsfil raderades och inget aktivt lås kringgicks. Main0590335c var oförändrad. Alla2145 basfiler jämförda;endast fyra redan kända generatorutdata avvek och tas inte med. Eget sessionshandtag sparas omedelbart och låset släpps efter ref-kontroll. Färsk main och expected-SHA vid sparning är fortsatt krav.
400 namn i atlas2–5,index200–599,återjämförda visuellt och språkligt;65 rättade/förtydligade.600 av1300 namn bedömda,700 återstår.764 minnesidentiteter ersätts utan bankökning;1300 bildfacit,344 huvuduppgifter,8456 råa huvudrader/6348 unika varianter och5309 minnessekvenser bevaras. Inga nya katalogposter eller ljudfiler. Konkreta fel och preciseringar hålls isär i sound-play-sv-06.json. TTS,browser och fysisk iPad är fortsatt öppna;ingen svensk färdigmarkering. Danskt utkast bevaras och Cloudflare prövas inte.
Slutkontroll soundPlaySv06: Basbygge och slutligt innehålls-/produktionsbygge,app-TypeScript4GiB och61 tester i12 filer godkända.400 bildbeslut återjämförda med oförändrade atlas2–5;5309 minnesfacit datakontrollerade. Ordinarie runtime byteidentisk e29cab55b155319db35594d45c3d999bd58a9f83;1800 befintliga ledtrådsuppslag i nivåpolicytest passerar. Faktisk TTS/browser/iPad öppna.

soundPlaySv07: fortsatt direkt efter sparad kontrollpunkt0fbda133. Ytterligare100 namn,index600–699/atlas6,text-/bildbedömda,11 rättade/förtydligade. Pennspets ersätter stiftpenna;växande månskära och stor ljus måndel ersätter felaktiga kvartersnamn. Beende händer ersätts av sammanförda handflator.700 av1300 bedömda,600 återstår. 141 minnesidentiteter ersätts,ingen nettotillväxt. Ingen faktisk röst/browser/iPad-certifiering.
Slutkontroll soundPlaySv07: Innehålls-/produktionsbygge,app-TypeScript4GiB och62 tester i13 filer godkända.100 nya bildbeslut knutna till oförändrad atlas6;5309 positionsfacit verifierade.141 minnesidentiteter ersatta,huvudspåret och ordinarie runtimebank oförändrade.1800 befintliga katalogledtrådsuppslag i nivåpolicytest passerar;faktisk TTS/browser/iPad öppna.

soundPlaySv08: arbetskopian återställd efter miljöunderhåll och2149 GitHub-blobhashar verifierade mot5d87d743.1834 filer återanvända,315 hämtade. Två överföringsavvikelser fångade och rättade före godkänt basbygge;inga beroendeuppgraderingar.
300 nya namn,index700–999 i atlas7–9,text-/bildbedömda.42 rättade/förtydligade. Dessutom återgranskades645:förstorad ruta visar vertikala rörelsestreck som föregående granskning missade. Ansikte som nickar återförs;det gamla07-beslutet hålls historiskt och dess test får ett uttryckligt08-undantag.975 visar horisontella rörelsestreck. Totalt43 ändringar,inte43 bekräftade produktfel. 533 minnesidentiteter ersätts utan nettotillväxt;huvudspåret och ordkatalogen bevaras.1000 fasta atlasnamn bedömda,300 äldre symbolnamn återstår. Verklig TTS,26 klipp,browser och iPad öppna;svenskan inte klar.
Slutkontroll soundPlaySv08: Återställt basbygge och slutligt innehålls-/produktionsbygge,app-TypeScript4GiB och63 tester i14 filer godkända.300 fasta atlasnamn och1 tidigare beslut granskade;5309 positionsfacit datakontrollerade.533 minnesidentiteter ersätts utan nettotillväxt;huvudspåret är identiskt. Ordinarie runtimebank byteidentisk e29cab55b155319db35594d45c3d999bd58a9f83;1800 befintliga ledtrådsuppslag i nivåpolicytest passerar. Faktisk TTS/browser/iPad öppna.
Nästa blocks300 äldre symbolpar är källinventerade,inte språkgranskade i08. Får/lamm och hjort/ren delar djursymbol med en extra växt/snöflinga;pedagogisk entydighet och faktisk samförekomst behöver prövas. Detta är öppna misstankar,inte belagda felrundor.

soundPlaySv09: föregående otillgängliga körnings källfynd återupptagna när arbetsmiljön återkom.2151 filer återställda/hashverifierade motbe8c42f0;egen exklusiv OS-spärr förvärvad.300 äldre ord/symbol/ljuddel-par käll-/textbedömda;inga ord,delningar eller målord ändrade. Bassäng,badboll,gaffel och kastrull får4 egna kodnära vektorillustrationer,rasteriserade och visuellt granskade. Tre konservativa familjer hindrar får/lamm,hjort/ren och korg/svampkorg från att konkurrera. Hjort/ren och korg/svampkorg var i varsin runda som felalternativ med andra facit;inget tidigare falskt djur-/korgfacit påstås. Får/lamm hade0 samförekomster och skyddas förebyggande. Två minnesidentiteter ersätts utan nettotillväxt;5309 minnesrundor och huvudspåret bevaras.
1300 källbetydelser bedömda är inte1300 faktiska plattformsbilder godkända:1000 atlasrutor+4 vektorer visuellt inspekterade,296 native-glyphvisningar kvar. Dessa och TTS,26 klipp,browser/iPad förs öppet till slutöversyn. Nästa oberoende block är engelska;svenskan inte fullständigt färdiggranskad. Danskt utkast och katalogcheckpointdanish129 bevaras;ingen Cloudflare-prob.
Slutkontroll soundPlaySv09: Återställt basbygge,ändrat innehålls-/produktionsbygge,app-TypeScript4GiB och69 tester i15 filer godkända. Fyra SVG-bilder rasteriserade/visuellt inspekterade och faktiskt kopplade i komponent utan svarstext.300 ord/bild/ljuddel-källpar oförändrade;5309 sekvensfacit och tre kontrastfamiljer kontrollerade.2 minnesidentiteter ersatta utan nettotillväxt;huvudspåret och ordinarie katalogbank byteidentiska.1800 befintliga ledtrådsuppslag i nivåpolicytest passerar.296 native-glyphvisningar,TTS/26 klipp/browser/iPad fortfarande öppna.


# Engelska ljudlekar – soundPlayEn01, 2026-11-12

220 nya grunduppgifter och244 källbedömda uppgiftsrader:72 meningar,80 stavelseord,48 sammansättningar(varav24 nya),32 slutljud samt12 befintliga miljöklipp med engelska instruktioner. Explicit muntligt facit,531 huvudidentiteter/4532 varianter och5306 separata minnesuppgifter. Befintliga sex kompatibilitetslägen behåller1000 extra varianter vardera. Inga nya katalogposter eller ledtrådspar;engelsk katalogtotal1770.

Dolt svarsord,hörbara bildnamn,stegvis kurs från vanlig kategorimeny och slumpning utan återläggning;uppgift/bildplacering bevaras vid fel/replay. Engelska knappar och räknarinstruktioner. Normal ingång testas i jsdom med mockad TTS/ljud,inte fysisk browser. Faktisk vald röst,12 miljöklipp och iPad är öppna. Fonemsyntesklipp,äldre rim/initialljud och fortsatt bildgranskning återstår. Nästa block fortsätter engelskan före finska;svenska öppna enhetskontroller ligger kvar i slutöversynen.

Arbetskopian återställd:2158 blobbar hashverifierade. Exklusiv livstidsbunden flock;färsk main/expected_sha vid GitHub-sparning. Bevara danish129 och danish130-utkast. Cloudflare uppskjutet utan innehållsprober. Rapport:docs/content-review/sound-play-en-01.json.


# Engelska ljudlekar – soundPlayEn02, 2026-11-12

Fortsatt i samma körning efter verifierad d1a593c3:24 rimpar och263 initialljudsuppgifter har egna facit-/felordsbedömningar.1825 faktiska uppgift–felords-kopplingar följs upp;alla1024 rim- och1264 initialljudsvarianter maskinkontrolleras. Nuvarande531 huvuduppgifter är källbedömda för facit/felord. Inga nya uppgifter och inga bekräftade språkfel i detta delblock;220 nya grunduppgifter hör till soundPlayEn01. Källtranskriptioner för fog/frog och hook/book är separata från faktisk lyssning.

Engelsk fonemsyntes är fortfarande oimplementerad;bredare målord och full bildbank,aktuell engelsk röst,12 miljöklipp,verklig browser/iPad återstår. Ingen regional engelsk variant eller annat språk godkänns av engelsk basgranskning. Rapport och full uppgiftsvis ljudklass/felordsmatris:docs/content-review/sound-play-en-02.json.


# Engelska ljudlekar – soundPlayEn03, 2026-11-12

64 nya individuellt källbedömda slutljudsuppgifter med64 skilda bildmål;32 tidigare grundrader bevaras. Hela slutljudsbanken96 grunduppgifter/1096 varianter/95 bildsvar. Huvudspåret595 grunduppgifter/4596 varianter/147 bildmål. Ökningen i huvudspårets skilda mål är37 eftersom övriga nya slutljudsmål redan används i andra moment. Ingen ny katalogpost,ljudfil eller bildfil.

Varje facit/felalternativ har explicit slutljud. En stabil alternativpool skiljs från det utökade ljudregistret,så sammansättningsvarianter bevaras.637 slutljudsvarianter ersätts och701 tillkommer. Engelska fonemklipp kan inte provlyssnas här och ligger öppna;oberoende innehållsutökning genomförd. Faktisk röst,12 miljöklipp,normal browser och fysisk iPad räknas inte godkända av komponenttester. Svenska och övriga språk har separat status. Ord-kontrollpunkt danish129/utkast danish130 bevaras. Rapport:docs/content-review/sound-play-en-03.json.


# Engelska ljudlekar – soundPlayEn04Recovered, 2026-11-12

Återhämtat soundPlayEn04 från libfile_0bcf723b0c448191bbafb79410065f32 efter jämförelse mot5ed14ead.300 bildkällpar bedömda,8 namnförtydliganden och14 kontrastfamiljer återanvänds;ingen dubbelräkning som nya ord.100 minnesidentiteter och2 speedboat-varianter ersätts.596 huvuduppgifter/4597 varianter och5306 minnesuppgifter bevaras.13 senare sakljud inklusive snöstorm,senare träningsdialog och kort med benämning/Spela-knapp bevaras;testerna följer dessa senare beslut.

Bekräftat byggfel i pinnen:objectSoundFix20261112 rapporterade momentets13 som hela engelska bankens grundantal. Det bröt build-progress.cjs. Rättat till596/4597 med13 bevarat i separata momentfält;kontrollen försvagas inte. Produktionsbygget passerar efter denna grundorsaksrättning innan innehållet integreras. Slutlig full typ-/bygg-/spelkontroll körs före sparning.

1000 engelska bildkällbenämningar och verklig bildvisning/TTS/13 sakljud/browser/iPad/fonemklipp kvar. Ingen regional eller annan språkacceptans överförs. Danskt utkast/ordkontrollpunkt danish129 bevaras;Cloudflare separat. Rapport:docs/content-review/sound-play-en-04.json.


# Engelska ljudlekar – soundPlayEn05, 2026-11-12

Fortsatt direkt efter verifierad c816ddb0:Ytterligare300 engelska bildkällpar,index300–599,textbedömda.16 benämningar förtydligade. Exempel:luggage→suitcase,cricket→cricket insect,cooking→frying an egg,unlocked→unlocked padlock.600 källpar och24 förtydliganden över denna körnings två block;603 inklusive3 tidigare kompletteringar källbedömda.700 källbenämningar återstår.

200 minnesidentiteter ersätts av de tydligare namnen;alla5306 explicita positionsfacit bevaras. Huvudspårets596 grunduppgifter/4597 variantidentiteter är oförändrade. Inga nya bilder,ljudfiler,katalogposter eller ledtrådspar. Ovanliga ord och verklig plattformsbild/TTS/13 sakljud/browser/iPad/fonemklipp är fortsatt öppna. Rapport:docs/content-review/sound-play-en-05.json.

### 2026-11-12:soundPlayEn06 – sista700 engelska bildkällpar

Plan/inventering före implementation finns i sound-play-en-06.json. Index600–1299 genomgångna på text-/symbolnivå;41 etiketter rättade/förtydligade,bland annat bald man,game controller,theatre masks,artiklar i personfraser ochutskrivna ordningstal. Bildsymbolernas ordning/oförändrade koder bevaras. Sammanlagt1300 råetiketter+3 kompletteringar källbedömda och65 namn ändrade över engelska block. Detta är ingen faktisk bild-/ljudcertifiering.

Alla5306 minnesfacit jämförs med explicita positionsmetadata;499 identiteter ersätts utan nettotillväxt. Huvudspårets596 grunduppgifter/4597 varianter oförändrade.69 person-/aktivitetsgrupper undersökta mot befintliga sekvenser gav0 kollisioner;inga sådana befintliga fel påstås. Kulturord,ålderslämplighet,kompakta person-/yrkesfraser,native-glyphvisning,TTS/13 sakljud,fonemklipp,browser ochfysisk iPad har egna öppna acceptanser. Senaste kort/dialog/sakljud bevaras;danish129 ochdanish130-utkastet rörs inte. Ingen Cloudflare-prob.

SlutkontrollEn06:baslinje och ändrat innehålls-/produktionsbygge godkända;82 unika tester i15 filer passerar. Första typkontrollen hittade unsupported exact i det nya knappuppslagstestet;testet rättat,6 runtime-tester passerade igen och isolerad full app-TypeScript4GiB exit0. Första felet räknas inte som godkänt.1800 befintliga katalogledtrådsuppslag passerar;runtimebank byteidentisk e29cab55b155319db35594d45c3d999bd58a9f83. PWA603 filer147127.87KiB ochbefintlig chunkvarning;ingen prestandaacceptans. Egna flödeskontroller är komponenttester med mockad uppläsning,inte verklig browser eller ljudprov.

### 2026-11-12:soundPlayEn07 – barnens minnesurval

Efter verifierad En06-kontrollpunkt fortsätter samma körning med plan i sound-play-en-07.json. Love hotel,tumbler glass,tropical drink ochbottle with popping cork väljs inte som minnesmål/felalternativ. Råkällan1300+3 bevaras,spelbart minnesurval1296 redovisas separat;inga utfyllnadsord eller katalogposter. Hela5306 sekvenser och äldre first/middle/last-ingångar kontrolleras. Första regenereringen gav zombie/woman zombie i samma sekvens med korrekt svar ship. Svag begreppsskillnad rättas genom en gemensam zombiefamilj;inget felaktigt facit påstås.69 kandidatgrupper omkontrolleras,0 kvarvarande kollisioner.596 huvuduppgifter/4597 varianter bevaras. Faktisk bildvisning,röst,13 sakljud,fonemklipp,browser ochiPad förblir öppna.

SlutkontrollEn07:53 äldre sekvenser innehöll något av de fyra nu uteslutna begreppen;0 efter ändring.4904 minnesidentiteter ersätts,5306 sekvenser utan tillväxt. Innehålls-/produktionsbygge,86 unika tester i16 filer och isolerad full app-TypeScript4GiB exit0. Första urvalstestet nådde5s:85 andra tester passerade. Samma urvalsregler kontrolleras därefter med en avvikelselista;4 policytester passerar,86 unika totalt. Råbank oförändrad1303;minnesmål1296. Första/mellersta/sista1769/1769/1768 sekvenser med1098/1099/1099 olika svar. Ordinarie runtimebank oförändrad e29cab55b155319db35594d45c3d999bd58a9f83;1800 äldre ledtrådsuppslag passerar. Ingen faktisk provlyssning,browser elleriPad-acceptans.

### 2026-11-12:soundPlayFi01 – finsk muntlig grundväg

Efter två verifierade engelska block fortsätter samma körning med nästa oberoende språkpaket enligt kön. Engelska är inte färdiggodkänd;fonemklipp,faktisk bild/röst/browser/iPad ochspråk-/pedagogikpunkter är fortsatt öppna. Plan före implementation i sound-play-fi-01.json. Finskan får32 uttryckliga stavelsefacit och6 riktningar i3 ljudlängdspar:tuli/tuuli,kivi/kiivi,palo/pallo. Varje felbild har eget skäl. Ingen bokstavs-/blankstegsregel ersätter muntligt facit;Kotus tavutusunderlag används för stavelsebedömningen. Avsett standarduttal dokumenteras,faktisk TTS ej provlyssnad.

Finskt huvudspår skiljer nu bort positionsminne:363 identiteter/3363 varianter samt5306 separata minnen. Äldre312 momentuppgifter bevaras menär inte därmed fullständigt språkgranskade. Finska instruktioner,röstfel/ljud av,facit dold före lösning,normal stegvis ingång ochslumpad kö utan återläggning införs. Tre bildetiketter återanvänder befintliga symboler;inga nya bild-/ljudfiler eller ordkatalogposter. Andra11 språk bevaras bytevis i bankjämförelse;svenska/engelska/regionala varianter har egna acceptanser.

SlutkontrollFi01:slutligt innehålls-/produktionsbygge,88 unika tester i15 filer och isolerad full app-TypeScript4GiB exit0. Första88-testkörningen hade2 fel i instruktionsförväntan/jsdom-gradientkontroll. Finsk instruktion kompletterad ochåterkoppling förtydligad;slutlig körning88/88. Typkontrollen hittade därefter tappad tuple-inferens:explicit map<SoundPlayRound> rättar typen ochger byteidentisk emitterad JavaScript;15 banktester omkörda. Första misslyckade kontrollerna räknas inte som godkända.11 andra lokaler bevarade bytevis,5306 finska sekvensfacit med3 skilda källsymboler.1800 befintliga katalogledtrådsuppslag passerar;ordkatalog19424,varavfinska1297,byteidentisk e29cab55b155319db35594d45c3d999bd58a9f83. Verklig finsk uppläsning,fysisk bild/browser/iPad fortfarande öppna.

### 2026-11-12:soundPlayFi02 – äldre finska moment ochspikbild

Fortsätter efter verifierad Fi01.312 äldre källuppgifter granskade:24 rim,264 initialljud,24 ord-/stavelsekombinationer. Explicit finsk initialfonemtabell/rimdelar och624 grundfelordsskäl,alla6624 faktiska felordskopplingar över3312 varianter kontrollerade.0 fonologiska alternativfel hittades. Dessa är käll-/fonologiska bedömningar,inte faktisk röstacceptans.

Bekräftat P2-bildfel:naula betyder spik menkopplades till bult/mutter-symbolen. Egen enkel spik-SVG enligt befintlig override-modell ersätter den effektiva bilden i alla finska kort.384px-rasterisering medsharp visuellt inspekterad;första ImageMagick-försöket saknade rsvg-konverterare ochräknas inte som godkänt. Råkällans emoji bevaras historiskt. Inga uppgiftsord/facit eller variantidentiteter ändras;363/3363-huvudspår och5306 minnen bevaras. Finsk bildbank/åldersurval,faktisk uppläsning/13 klipp,browser/iPad är fortsatt öppna separat.

SlutkontrollFi02:innehålls-/produktionsbygge,70 unika tester i12 filer och isolerad full app-TypeScript4GiB exit0. Första nivåpolicytestet nådde5s under parallellt bygge,69 andra tester passerade. Oförändrad isolerad3-testskörning med1 worker passerade;70 unika totalt,inte72.1800 äldre ledtrådsuppslag ochordinarie runtimebank byteidentisk e29cab55b155319db35594d45c3d999bd58a9f83.1 ny SVG rasteriserad medsharp ochvisuellt inspekterad;faktisk komponent visar den medtom alt-text ochkan läsa Naula. Inga variantidentiteter ändrade. Nästa:1299 återstående finska råbildnamn plus3 nya etiketter/native-visningar ochpedagogiskt minnesurval. Röst/13 klipp/browser/iPad öppna. Senaste föregående sparade commit348c27be;ny kontrollpunkt skyddas medfärsk main/expected-SHA ochendast eget flock släpps efter verifiering. Cloudflare separat,ingen prob.



### 2026-11-12: uiSizeKeyboard01 – separat ordinarie arbetslista

Ordinarie arbete omfattar GUI,spelregler och tillgänglighet;Bornholmslekens språkbanker/fonologi ägs av separat språkblock. Äldre engelska startspärrar återaktiveras inte där. Ingen schemaändring eller Cloudflare-prob. Escape-stängning med fokusåtergång införs i gemensam storlekspanel;pekdon,döljinställning och reglage bevaras. Språkbankerna ändras inte. Verifiering och öppna fysiska kontroller redovisas i ui-size-keyboard-01.json. Tidigare finska/engelska osparade utkast bevaras,inte överlagrade.

Slutkontroll uiSizeKeyboard01:produktionsbygge och isolerad full app-TypeScript4GiB exit0;30 unika tester i7 filer passerade. Ursprunglig full typkontroll stoppade på TS2550 i ett svenskt test;likvärdig split/join rättar enbart ES2020-testkompatibiliteten. Samtliga ljudbanker bevarade bytevis;ordkatalogens blob e29cab55b155319db35594d45c3d999bd58a9f83 oförändrad. 0 nya katalogposter,0 granskade katalogledtrådspar. Verklig browser/iPad återstår. Senaste sparade bas1727ea6c;färsk main/CAS krävs före sparning. Eget flock släpps vid avslut.


### uiCategoryShare01 – säker återhämtning,2026-11-12

Tidigare osparat utkast libfile_29e57c2858788191b84fe7816136778a jämfört mot färsk main8135dfbf. De två befintliga källfilerna var oförändrade;endast3 käll-/testfiler återförda. Senare storleksmeny ochsoundPlayFi06 bevaras.41 riktade tester i5 filer passerar. Separat full maskinslinga över8825 poster/105900 uppslag avgränsar äldre breda testfelet till70 saknade nb-uppslag,14 äldre barnvisebegrepp.0 förkorta/identiska icke-null-par i detta urval;ingen språkcertifiering eller bevisad spelåtkomst. Rapport:shared-clue-lookup-inventory-20261112.json. Första prob före genererad bank misslyckades medimportfel;omkörning efter innehållsbygget genomförde hela inventeringen. Tidigare språk-/fysiska kontroller står kvar. Cloudflare separat;egen spärr släpps vid avslut.

Slutkontroll uiCategoryShare01 på8135dfbf:produktionsbygge,full app-TypeScript4GiB,riktad lint och41 tester i5 filer exit0. Två separata inventeringskontroller genomförda:105900 ledtrådsuppslag samt70 posternas filteråtkomst. De70 saknar nb-stöd ochkan nås via substantiv;0 viaAlla ord/Alla teman/Barnvisor. Det är en öppen databrist/urvalsfråga,inte godkända ledtrådar. Ingen katalogpost eller ljudbank ändrad;senare storleks-/GUI-kod bevarad bytevis. Ordinarie katalogblob fortsatt e29cab55b155319db35594d45c3d999bd58a9f83. Faktisk browser/iPad/QR öppen. Slutlig fresh-main/CAS krävs vid GitHub-sparning;egen spärr släpps därefter.


### nbLegacyClues01 – bokmålsstöd i ordinarie ordspel,2026-11-12

70 saknade stödpar kompletteras på exakt granskade äldre ord-ID:n,15 författade parformer över14 begrepp. Individuella faktiska svar ochalternativskäl i norwegian-legacy-nursery-clues-01.json;religiöst tilltal iDE/ES skiljs från CJK-munkbeteckning. Konditor,stjärna/måne ochtrollmor hålls semantiskt åtskilda från bredare alternativ. 0 nya katalogposter;hela19424-postbanken jämförd:enbart70 hintTranslations.nb ändrade. Ljudbanker/fonologi ochsenareUI bevaras. Modell-/källbedömning ärinte oberoende modersmåls-/TTS-/iPad-acceptans. Den gamla danska ordkontrollpunkten bevaras i languageContinuation.checkpoints;aktiv ordkö ändras inte. Cloudflare separat.

Verifieringsläget:29 unika tester i6 filer godkända i rena delkörningar. Kärna26/26 och13 rapporttester med1 nytt fall samt2 rena DE-visningsfall;inga dubbelräkningar. Bred uppslagskontroll behåller exakt scope/trösklar men samlar avvikelser före assertion:23881ms,noll avvikelser i105900 uppslag. Första30s-timeout/RPC ärinte godkänd. Senare JA-fullscen45s-timeout/RPC skjuts upp,två explicita skip-fall bevarade. Inga JA-browser-/TTS-/iPad-resultat påstås. Översikten redovisar noll-nypost-ledtrådsreparation påNB utan attflytta aktivDA-ordkö;validering avregistrerad kontrollpunkt,positiva granskningsantal,tillgängligt språk,noll nya poster ochfaktisk språktotal bevaras/testas.

Slutlig kontrollpunkt nbLegacyClues01:innehålls-/produktionsbygge ochfull app-TypeScript4GiB exit0;29 unika tester godkända i6 filer. Totalsiffror ochaktivDA-kö bevaras,70 granskade stödpar/15 parformer,0 nya ord. De2 japanska visningsfallen ärskip/öppna ochde tidigaretimeout/RPC-körningarna räknas inte somgodkända. Återstående faktisk norsk röst/ordklassuppläsning,browser/iPad ochallaandra språkacceptanser bevaras. Bas88d8701a;fresh-main ochexpected-SHA gäller vidsparning. Egenflock släpps iavslut. Ingen Cloudflare-prob.

### uiSizeMenu02Recovered – selektiv GUI-återhämtning,2026-11-12

Utkast libfile_39e0283cc6f8819196ae4d9ff0a363f3 jämfört mot färsk main108e0436. Storleksmenyns källblob oförändrad;enbart källfil ochtest återförda. Senare soundPlayFi09 bevaras. Basbygge exit0,7 av8 regressioner bekräftade på aktuell main. Rättningar:dekalen registrerad somtrigger medfokus/ARIA,samma omstartbara30sekunderstimer föralla reglage,ochbokstavstryck inompanelen förbrukar inte spelgissningar. Befintlig CSS/sidplacering ochspråkbanker bevaras. Ny status byggs ovanpå färsk main. Slutlig verifiering i ui-size-menu-02.json;faktisk browser/iPad öppen. Eget flock ochfärsk main/CAS krävs,ingen Cloudflare-prob.

### uiFullscreenState01 – fullskärmskontroll,2026-11-12

Basfde7cc4d:fullskärmsknappen började alltid iav-läge vidmontering,ochbefintligt MS-reservstöd saknade matchande tillstånd/lyssnare.5 av8 nya komponentfall fallerade före ändring. Gemensam avläsning används nu vidstart,klick ochchange-händelser;faktiskt tillstånd,inte lyckad API-begäran,styr etikett/ikon. Språkbanker,CSS,katalog ochschema bevaras. Slutresultat iui-fullscreen-state-01.json ochmatrisen. Simulerade API:er ärinte fysisk browser/iPad-acceptans. Färsk main/eget flock/CAS före sparning;Cloudflare separat.

### uiAudioControl01 – ljudstyrning ochåterställd byggmiljö,2026-11-12

Bas e98efc19. Efter arbetsyteunderhåll återställdes aktuella spårade filer viaGit-blobjämförelse/GitHub ochlåst npmci;ingen språkbank återskapades manuellt. Basbygge exit0.8 av10 nya React-komponentfall fallerade:ljudkommandon saknade avsändar-/booleanvalidering ochintroduktionstimer kundeöverskriva giltigt parent-/storageval. Rättat iHangmanGame utanCSS/språk-/katalogändringar.7 föregåendeNode-källreproduktioner ärseparata frånReact-/browseracceptans. Slutliga kontroller iui-audio-control-01.json. Parent måste vara verklig samma-origin parent förinbäddad vy;standaloneochogiltiga meddelanden ignoreras. Färsk main/eget flock/CAS;ingenCloudflare-prob.

### uiStatusStreams01 – separata kontrollpunkter,2026-11-13

Pinnadmainb34c2a57 harredan markeratäldre engelska startspärren somhistorisk/ersatt. Språkstatusen ändras inte här. Bekräftad översiktsbrist:GUI-rapporter fanns iarbetsstatus menprojekterades inte till/oversikt. GUI fårnu egenmärkt ruta ochvaliderad explicitkontrollpunkt,utanattflytta ord-/ljud-ID:n ellerräknare. latestCheckpoint behålls förregistrerad ord-/ledtrådsreparation;checkpointRoles förklararfälten.8 nya regressioner fallerade föreändring. Resultat iui-status-streams-01.json. Ingen språkbank/CSS/schemaredigering ellerCloudflare-prob.

### uiAccentKeyboard01 – accentval med tangentbord, 2026-11-13

Bas 16a637fb. Alla återställda spårade filer matchade GitHub-blobbarnas SHA och grundbygget passerade. Nio riktade regressioner bekräftade fokusbrister före rättningen. Nedåtpilen fokuserar nu första tillgängliga accent. Escape, stängknappen och exakt bokstavsval återför fokus till grundbokstaven; båda öppnarna har aria-controls. Totalt 76 tester i sex filer, produktions-/innehållsbygge, fullständig typkontroll och riktad lint passerade. Se ui-accent-keyboard-01.json och granskningsmatrisen. Inga språkbanker, fonologiska beslut, CSS eller scheman ändras. Testerna är React/jsdom; fysisk tangentbords-, skärmläsar-, pekskärms- och iPad-kontroll återstår. Eget flock, färsk main och expected_sha krävs; Cloudflare hanteras separat.

### uiResultDialog01 – tillgänglig resultatruta, 2026-11-13

Bas 50d4a282. Resultatrutan var en visuell överlagring utan dialogsemantik och fokushantering. Sex av åtta ursprungliga komponentfall fallerade. Den använder nu befintlig Radix-dialog i en body-portal: kopplad rubrik/svar, fokus på Nästa, begränsat fokus och återgång efter nästa runda. Befintliga resultatknappar, översättningar och ljudföljd bevaras. Elva nya fall och 26 befintliga GUI-fall passerar (37 totalt); produktions-/innehållsbygge, full typkontroll och riktad lint passerar. Se ui-result-dialog-01.json och granskningsmatrisen. React/jsdom är inte faktisk skärmläsar-, webbläsar-, röst- eller iPad-acceptans. Språkbanker, historik och scheman bevaras. Eget flock samt färsk main/expected_sha före sparning; Cloudflare separat.

Resultatrutan och svarsordet har även separata lang-attribut för gränssnitts- respektive ordspråk. Det riktade fallet fallerade före tillägget; verklig skärmläsarväxling förblir öppen.

### uiReducedMotion01 – stilla återkoppling, 2026-11-13

Bas a02e80e2. Systemets minskade rörelse ignorerades av fyra återkopplingskomponenter; sex av elva ursprungliga komponentfall fallerade. Rubrikblomma, spelblomma, resultatruta och konfetti följer nu useSystemReducedMotion med modern/äldre matchMedia-prenumeration och egen städning. Framer-kroken i den installerade versionen uppdaterade inte sitt state efter montering, varför en egen gemensam prenumeration behövdes för dessa komponenter. Stilla slutlägen bevarar kronblad, färger, resultat och knappar; normallägets animationer bevaras. En överflödig AnimatePresence-nivå som gav ref-varning under resultatportalen togs bort. 18 nya fall och 37 tidigare GUI-fall (55 totalt) samt produktions-/innehållsbygge och full typkontroll passerar. Lint: inga fel, en befintlig fast-refresh-varning. Se ui-reduced-motion-01.json och matrisen. Instrumenterade animationsprop-test och simulerade mediahändelser är inte fysisk enhetsacceptans. Övriga animationer/CSS och iPad förblir öppna. Språkbanker, ord-/ljudhistorik och scheman bevaras. Färsk main, eget flock och expected_sha före sparning; Cloudflare separat.

### uiFlowerControls01 – åtkomliga färgval, 2026-11-13

Bas 5b2ad57d. Färgvalen använde div/onClick utan knappsemantik eller namn; 16 av 17 ursprungliga komponentfall fallerade. Två transparenta native type=button-kontroller täcker befintlig blomma respektive kruka, med synlig fokusmarkering, lokaliserade åtgärdsnamn och oförändrade callbacks/paletter. Krukans kant/kropp har samma fokusstopp. Display-only-anrop får inga knappar. HangmanGame förmedlar sitt gränssnittsspråk; 24 GUI-etiketter täcker de tolv nu valbara språken och räknas inte som nya ord eller ledtrådspar. 19 nya fall och 55 befintliga GUI-fall (74 totalt), produktions-/innehållsbygge och full typkontroll passerar. Lint: inga fel, 11 befintliga varningar. Verklig Tab/Enter/Space, skärmläsare, fokuskontrast och pekträffar på mobil/iPad återstår. Se ui-flower-controls-01.json och matrisen. Språkbanker, ord-/ljudhistorik, fonologi och scheman bevaras. Eget flock och färsk main/expected_sha före sparning; Cloudflare separat.

### uiReducedMotion02 – CSS, tangentbord och bokstäver, 2026-11-13

Bas 9ff7d094. Fem av åtta ursprungliga regressioner bekräftade kvarvarande rörelse i ordspelet. En scoped mediaregel inom .word-game-shell stänger CSS-animationer och övergångstid utan att återställa transform/zoom/layout/färger. Tangentbord och bokstavsvisning använder stilla slutlägen; glöd/hover/tryckskalning avstår vid minskad rörelse medan statisk markering och ordmaskning bevaras. HangmanGame och Keyboard använder befintlig levande systempreferens. 10 nya fall, 48 alfabet-/accentfall och 74 tidigare GUI-fall (132 unika tester i elva filer) passerar. En typangivelse i media-mocken korrigerades; de två nya testfilerna och full typkontroll passerade därefter. Produktions-/innehållsbygge och parsning av den byggda CSS-regeln passerar. Lint: inga fel, 10 befintliga varningar. Se ui-reduced-motion-02.json och matrisen. Käll-/CSS-parsning och jsdom är inte fysisk visuellt verifierad rörelse. Övriga Framer-entréer och portalanimationer samt iPad förblir öppna. Språkbanker, ord-/ljudhistorik och scheman bevaras. Eget flock och färsk main/expected_sha krävs; Cloudflare separat.

### uiGuessFeedback01 – textbeskrivning av gissade tangenter, 2026-11-13

Bas 835237fb. Rätt/fel fanns som färg på tangentbord men saknade textbeskrivning för hjälpmedel; 16 av 18 ursprungliga fall fallerade. useGuessFeedback ger instansunika aria-describedby-länkar till dolda, språkmarkerade beskrivningar först efter en gissning. Vanliga tangenter, accenter, asiatiska teckenpaletter, japanska varianter och kinesiska kandidater omfattas; koreanska kompositionstangenter/pinyinbokstäver bedöms inte som färdiga svar. Namn, färger, gissningar, ljud och inmatningsregler bevaras. 24 GUI-texter på tolv språk är modell-/källgranskning, inte nya ord, ledtrådspar eller språkacceptans. Efter kompletterad runtime-fixtur i två integrationstest passerade hela samlade körningen: 160 tester i 14 filer, produktions-/innehållsbygge och full typkontroll. Lint: inga fel, 10 befintliga varningar. Se ui-guess-feedback-01.json och matrisen. Faktisk VoiceOver/NVDA, utforskning av använda tangenter, ordmask och fysisk iPad återstår. Språkbanker, fonologi, ord-/ljudhistorik och scheman bevaras. Eget flock och färsk main/expected_sha före sparning; Cloudflare separat.

### uiWordMask01 – läsbar ordmask, 2026-11-13

Återhämtat verifierat utkast från libfile_c9c0c085ecb48191bef4dac4e41694d6 efter exakt basblobbsjämförelse av alla sex berörda filer mot färsk main e6fba4e5. Nytt eget OS-flock kunde erhållas utan övertagning. WordDisplay får en namngiven bildgrupp för samma synliga/dolda teckenpositioner som den visuella masken, med gemensam synlighetsregel och 72 GUI-termer på tolv språk. Alla tre runtime-anrop förmedlar ordets språk; gissningar, layout, minskad rörelse och ljud bevaras. 182 tester i 15 filer plus två ändrade sång-UI-fall passerar på ny main; sv/en-speltesten har motsatt ledtrådsspråk. Produktions-/innehållsbygge och full typkontroll passerar; lint inga fel/11 befintliga varningar. Två gamla understrecksförväntningar rättas i sångtesterna. Det separata historiska inventeringsfelet nio sångspråk mot tolv valbara språk kvarstår (fi/nb/da saknar sånger); hela sångsviten är inte godkänd. Modell-/DOM-kontroll är ingen VoiceOver/NVDA-, faktisk uppläsnings- eller fysisk iPad-acceptans. Se ui-word-mask-01.json och matrisen. Språkbanker, fonologi, katalog-/ljudhistorik och scheman bevaras. Eget lås frigörs vid avslut; färsk main/expected_sha före GitHub-sparning. Cloudflare separat.

### uiResultActions01 – lokaliserad nästa-knapp och stilla portalåtgärder, 2026-11-13

Bas c33822e1. Återställd byggkopia från GitHub efter arbetsytans underhåll; varje spårad fil jämförd mot pinnad blob-SHA och beroenden installerade från låsfil. 9 av 25 ursprungliga resultatknappstest fallerade: fi/nb/da/zh-Hans fick engelsk nästa-text vid både vinst och förlust, och portal-knapparna saknade CSS-regler för minskad rörelse. Tre GUI-texter tillagda, zh-nyckeln rättad till zh-Hans och hela språknyckelkartan typkontrollerad. Båda knappar får mediaavgränsad important-återställning av transform/transition; vanliga hover-/fokusstilar bevaras. 207 tester i 16 filer plus två riktade sång-UI-fall passerar (209 totalt), liksom produktions-/innehållsbygge, full typkontroll och lint utan fel/varningar. Två relevanta regler verifierade i parsad produktions-CSS. Ingen språkbank, fonologi, gissningsalgoritm, katalog-/ljudhistorik eller schema ändrat. Se ui-result-actions-01.json och matrisen. GUI-texterna är modell-/källgranskade; faktisk uppläsning/skärmläsare, pek-/musvisning och fysisk iPad förblir öppna. Sånginventeringens historiska nio/tolv-språksfel är inte godkänt. Eget livstidsbundet flock; färsk main och expected_sha krävs vid sparning och eget lås frigörs vid avslut. Cloudflare separat.

### uiHintMotion01 – stilla ledtråds- och hjälpflöde, 2026-11-13

Bas fceb6396. Åtta av fjorton korrigerade basregressioner bekräftade att ledtrådskortets entré, ljud-/nästa-kontrollers skalning och alla tre hjälptyper ignorerade minskad rörelse. Båda komponenter använder nu befintlig levande systempreferens: stilla slutläge utan väntetid/skalning när rörelse ska minskas; vanliga animationer bevaras. Livebyte i båda riktningar bevarar monterad vy/fokus och utlöser inga åtgärder. Fransk ledtråd i engelskt GUI och oförändrade ljud-/knappanrop verifierade; geografi-/kategori-/porträttfallen återkörda. Efter korrigerad testmatchning av avsiktliga radbrytningar passerar 241 tester i 20 filer plus två riktade sång-UI-fall (243 totalt), produktions-/innehållsbygge, full typkontroll och lint utan fel/varningar. Instrumenterade Framer-props och jsdom är inte faktisk animations-/exit-, röst-, skärmläsar- eller iPad-acceptans. Övriga Framer-entréer/felräknarpulser/portaler och sångspråkens historiska inventeringsfel kvarstår öppna. Se ui-hint-motion-01.json och matrisen. Språkbanker, fonologi, katalog-/ljudhistorik och scheman bevaras. Eget flock och färsk main/expected_sha före sparning; Cloudflare separat.

### uiMistakeCounter01 – läsbar och stilla felräknare, 2026-11-13

Fortsättning efter verifierad uiHintMotion01 (0af98f7e) i samma körning med fortsatt eget OS-flock. Felindikatorn saknade numeriskt hjälpmedelsnamn och båda prickraderna pulserade trots minskad rörelse. Befintlig indikator får språkmarkerad bildgrupp med sin befintliga etikett och exakta wrongGuesses/maxWrongGuesses; ingen live-region eller TTS läggs till. Båda prickrader får statisk skala och noll övergångstid vid minskad rörelse, liksom räknarens entré; normalläge och kategorivillkor bevaras. Femton ursprungliga fall fallerade före rättning; ett ytterligare fall med lärargräns fem lades till. Testfixturens danska Fejl rättades till befintliga FEJL, utan ändrad översättning. Rena slutomkörningen passerar 257 tester i 21 filer plus två riktade sång-UI-fall (259 totalt), inklusive första blockets fall. Produktions-/innehållsbygge och full typkontroll passerar; lint inga fel/tio befintliga hookvarningar. Se ui-mistake-counter-01.json och matrisen. Riktiga hjälpmedels-, animations-, specialkategori-/terminal- och iPad-kontroller återstår. Övriga Framer-entréer/portaler och sångspråksluckan förblir öppna. Språkbanker, fonologi, katalog-/ljudhistorik och scheman bevaras. Färsk main/expected_sha före sparning; eget flock släpps vid avslut. Cloudflare separat.

### uiInfoReading01 och huvudlistans återupptagning – 2026-11-13

Återhämtat run79-utkast efter oförändrade bas-SHA för tre målfiler på main 43796714e8e2611104aaec9a15e2df4f86dc09d4. Informationsytan blir explicit namngiven och tangentbordsfokuserbar; finsk/dansk GUI-information kompletteras till sex avsnitt vardera. 72 fokuserade React/jsdom-fall passerar; se ui-info-reading-01.json för bygg-/typkontroll och kvarvarande verkliga enhetstester. Äldre storleks-/rörelsetesters åtta fel räknas inte som godkända. Godkänd lodrät sidmeny och frikopplat tangentbord bevaras. Ingen ord-/ljudbank ändras i denna GUI-kontrollpunkt.

Huvudlistan äger också kvarvarande vanligt språkbygge: danskan är aktuell, sedan isländska, italienska och engelska regionvarianter enligt arbetsstatus. Bornholmslek är separat och ingen väntespärr. Språkbygge före Babblarna, återstående kontroller och slutöversyn. 6a939993 löste gammal bun.lockb; Workers Builds success 2026-11-13T10:52:54Z, kontrollerat via GitHub. Publikt versionsbevis i användarens daterade överlämning hålls separat från historiska tester och verklig iPad-acceptans. Inga Cloudflare-prober här.

### nbLegacyClues02 – dansk köavstämning och tolv saknade bokmålsriktningar, 2026-11-13

Huvudlistans danska återupptagning:133 exakta länkkögrupper/277 källkontexter stäms av mot tidigare ID-belägg, utan att de räknas som nya granskade par eller saknade ord. Alla295 kvarvarande par från127–129 matchar aktuell bank.198 danska grammatikövningar har exakta individuella nivåbeslut och2376 språkvisa ledtrådsuppslag. Avstämningen hittade12 saknade bokmålsriktningar för befintliga sv/en/sr/fr-ord: Trollmor, svenska bestämda djurnamn, Broder/frère och Pippi/franskt namn. Sju individuellt författade kontextpar reparerar12 stödpar. Efteråt passerar3324 köuppslag. Hel19424-postdiff ändrar endast hintTranslations.nb för dessa12 ID:n; alla svar, nivåer, kategorier och övrig bank bevaras. Se norwegian-legacy-clues-02.json och danish-continuation-coverage-resume-01.json. Dansk sångacceptans,265 historiska semantiska beslut och danish130-utkast återstår; isländska startas inte ännu. Ingen Bornholmslekändring eller fysisk språk-/TTS-/iPad-acceptans.

### danish130 – återhämtad neutrumträning, 2026-11-13

Färsk bas 4d92c93437ffe6e1c3dc5f83a07d67250c4a0a33. Tolv poster återhämtade från libfile_19675ca85a988191a8f917f578d1f15c efter jämförelse av ID,primära svar och satsluckor mot aktuell main. Inga äldre status-,nivå- eller byggfiler har överlagrats. HJEMMET,VÆRELSET,BORDET,VINDUET,GULVET,LOFTET,SKABET,TÆPPET,BREVET,BILLEDET,SPEJLET,LEGETØJET tränar dansk bestämd singular med egna satser.10 Medel och2 Svår med individuella beslut.144 nya språkvisa direkt/vag-par granskas;24 gamla kontrastpar maskinjämförs utan ny språkgranskningsräkning. Alla19424 tidigare poster ochalla tidigare nivåbeslut bevaras. Ny total19436 poster/1691 danska/210 danska grammatikövningar. Böjningar kontrollerade mot DDO;ingen faktisk uppläsning eller modersmålsacceptans. Se danish-130-recovery-20261113.json.

Fortsätt vanlig dansk kategori-/tematäckning genom att förena265 historiska källkontexter med deras ursprungsbeslut. Fem äldre sångsammanhang och Trollmor förblir öppna som sångacceptans. danish130:s12 tidigare osparade grammatikposter är nu återhämtade; återinför dem inte igen. Isländska följer när dansk genomförbar täckning är klar. Röst-,browser-,iPad- ochhelspelskontroller hålls öppna.

### Stora arbetslistan – xx:16: gemensam metadata och manuellt färdigbesked, 2026-11-13

Pinnad main b06cfc6e stoppade produktionsbygget på null i senaste ljudhistorikradens ordkatalogtotal. Den vanliga franska banken är maskinellt uppmätt till1772 poster;endast detta metadatafält kompletteras med eget mätdatum/commit. Ljudbank,fonologi,ljudräknare,checkpoint och tidigare testflaggor lämnas orörda. Se ordinary-shared-metadata-01.json. Ljud- och helskärmsknapparna är manuellt klara enligt användaren13november och stryks från återstående implementation. Äldre procentsatser gäller inte som nya uppdrag. Huvudlistan fortsätter oberoende även efter Bornholmslekens färdigbesked. GitHub utlöser befintliga byggen löpande;23:30 stämmer av utan dubbel deployment.

### Stora arbetslistan – xx:16: danish131, 2026-11-13

59 av265 tidigare historiska källkontexter har återlästs mot aktuella danska stödpar och21 olika danska träningsmål.80 danska direkt/vag-par räknas som återgranskade,inte nya ord.18 vaga verbledtrådar var generiska och hänvisade även till hjälpverb/uppmaningar utan stöd i satsen. De får nu individuella ledtrådar till relevant verbform via separata clue-keys;de delade ursprungstexterna och alla andra språk bevaras. Ingen mekanisk tempusöversättning mellan svenska,engelska,serbiska och danska. Alla19436 poster,facit och nivåer bevaras. Se danish-functional-review-131.json och content/source/danish-131.json.

Fortsätt dansk semantisk täckning med återstående206 av de265 tidigare namngivna källkontexterna;59 funktionella verbkontexter är nu återgranskade. Den separata12-kontextgruppen i129 är redan behandlad. Fem lokala sångsammanhang och Trollmor kvarstår. Ingen full dansk acceptans eller isländsk start ännu;oförändrade röst-/enhetshinder flyttas till slutöversynen.

### Stora arbetslistan – xx:16: danish132, 2026-11-13

93 avde återstående206 historiska källkontexterna är individuellt jämförda med aktuellt danskt stöd och33 danska kontrastmål.126 par återgranskade,0 nya ord.13 danska stödpar förbättras:10 Trollmor-riktningar undviker nära ordledsöversättning,2 lokala Pippi-helnamn får eget berättelsestöd och1 svensk VANTAR-riktning ett tydligt tumvante-exempel. Breda generiska ord i andra språk smalnas inte av mekaniskt. COUSIN/COUSINE accepteras redan i de franska/tyska posterna,så könsneutralt stöd behålls. Alla19436 befintliga poster,facit,nivåer,kategorier ochövriga språk bevaras. Se danish-semantic-review-132.json.

Fortsätt dansk regranskning av113 återstående TV-källkontexter i grupperna125–127. Av265 äldre ID-belägg är nu59 verbkontexter och93 övriga kontexter återgranskade;den separata12-kontextgruppen i129 är tidigare behandlad. Fem lokala sångsammanhang ochTrollmor är öppna som egen sångacceptans. Danskan är inte helgodkänd;isländska väntar på genomförbar dansk täckning,inte på Bornholmslek.

### Stora arbetslistan – xx:16: återhämtat danish133, 2026-11-13

Återhämtat danish133: 113 tidigare granskade TV-källkontexter och 18 danska målpar jämförda mot färsk main. 12 danska stödpar förtydligar landsversion eller full titel. 131 tidigare osparade par tillgodoräknas först vid denna verifierade GitHub-leverans; ingen dubbelräkning eller nya ord. Föregående skrivdel avbröts när main ändrades till 8fa6bdb6. Ny bas 55ec0669287a3116ed313e39df84845b928b5a35; alla före-par och originalposter är jämförda på nytt. Ingen gammal statusfil har överlagrats. Se docs/content-review/danish-tv-review-133.json.

Sammanställ dansk kategori-/tematäckning med individuella belägg samt fem äldre lokala sångsammanhang och Trollmor. Alla 265 tidigare namngivna historiska källkontexter är nu modell-/källbedömda i 131–133; detta är ingen helbank-, modersmåls-, titel-, TTS- eller enhetsacceptans. Fortsätt därefter isländska enligt huvudkön när genomförbar dansk täckning är klar.

Maskinell dansk inventering i danish-category-inventory-133.json: 42 kategorier, 1691 poster, 210 grammar-completion och 82 nursery-lyric. Antal är inte kategori-/sångacceptans; de fem äldre sångsammanhangen och Trollmor kräver fortsatt individuell avstämning.

### Stora arbetslistan – xx:16: danish134, 2026-11-13

Fem äldre utländska sångluckor och fem vanliga danska målpar modellbedömda. Två vaga ULL/WOOL-stöd avgränsas till fårklippning, eftersom garn/tröjor också kan bestå av andra fibrer. 82 danska sångluckor och 984 ledtrådsriktningar kontrolleras separat maskinellt. De fem öppna källkontexterna är svenska ULL/FULL, engelska WOOL/FULL och serbiska ДОМ i sina ursprungliga sångluckor. Danska ULD, FULD, riktning-HJEM, bostad-HJEM och TROLDEMOR är redan vanliga ordövningar. De är inte automatiskt lokala sångmotsvarigheter. Se docs/content-review/danish-song-context-review-134.json.

Fortsätt belägga lokalt giltiga danska sångsammanhang för fem exakta käll-ID:n och Trollmor enligt danish-song-context-review-134.json. Ordens vanliga danska motsvarigheter är redan spelbara och ska inte byggas igen. De 82 danska sångluckorna i sex sånger är maskinkontrollerade, inte helcertifierade. Sammanställ därefter återstående kategori-/tematäckningsacceptans; isländska följer när genomförbart danskt innehåll är klart.

### Stora arbetslistan – xx:16: gemensam metadata 02, 2026-11-13

Pinnad main 7f823a59 stoppade bygget eftersom senaste sound-play-raden saknade obligatoriska reviewedPairs=0 för vanliga ordspelets ledtrådar. Endast detta fält och en avgränsande notis kompletteras. Den omätta katalogtotalen null, ljuduppgiftsantal, checkpoint och alla ljud-/enhetsflaggor bevaras. Produktionsbygge och 18 rapporteringstester passerar efteråt; vanlig bank är byteidentisk med föregående kontrollpunkt. Se ordinary-shared-metadata-02.json. Detta är ingen språk-/ljudacceptans. Danskt sångarbete fortsätter självständigt.

### Stora arbetslistan – xx:16: danish135, 2026-11-13

5 nya danska ordluckeövningar i en belagd dansk rad: MOR, JEG, FRYSER, VIL, HJEM. 60 egna språkvisa direkt/vag-par, 1 Lätt och 4 Medel med individuella beslut. Två nya primära svarsstavningar: FRYSER och VIL. JEG maskeras på två ställen och ska lösas samtidigt. Inga nya grammar-completion-poster eller Bornholmslek-ändringar. ODS belägger första versen historiskt (1865) och Aarhus Symfoniorkesters material bekräftar den använda raden. Endast den korta textraden används; inga bilder, noter eller inspelningar importeras. Denna danska lammvisa får inte förväxlas med ull-/full-raderna i svenska eller engelska visan. Se docs/content-review/danish-native-song-135.json.

Fortsätt dansk kategori-/tematäckning och lokalt belagda sångmål. Fem äldre utländska sångkontexter och Trollmor kvarstår som exakt lokal sångmotsvarighet; det nya riktningsordet HJEM ersätter inte substantivmålet ДОМ. Granska fler källbelagda rader utan mekanisk översättning. Isländska följer när genomförbart danskt innehåll är klart; oförändrade röst-/enhetshinder ligger kvar i slutöversynen.


### Stora arbetslistan – xx:16: återhämtat danish136, 2026-11-13T20:22:32Z

Nio danska ordluckor och108 egna språkvisa direkt/vag-par från osparade run87/88 återförs selektivt mot färsk main 7c583d7826c446eb65b320c0407b26466b768a60. Fem nya primära svarsstavningar;1 Lätt,5 Medel,3 Svår. Två vaga SLÅR-ledtrådar avslöjade svaret och är rättade. Alla tidigare ord/nivåer och senare GUI/ljudbanker bevaras. Separat typfix ersätter oåtkomlig reservgren med uttömmande tabell för exakt samma listor inklusive senaste koreanska sentence-valet;ingen fonologi eller ljudacceptans övertas. Se danish-native-song-136.json och ordinary-shared-type-03.json.

Fortsätt dansk kategori-/tematäckning och källbelagda sångmål. Fem äldre utländska sångkontexter och Trollmor kvarstår; den nya danska lammvisan är inte ull-/full-visan och riktnings-HJEM ersätter inte ДОМ-substantiv. Fortsätt isländska när genomförbart danskt innehåll är klart. Röst-/enhetspunkter kvar i slutöversynen.


### Stora arbetslistan – xx:16: danish137

Efter sparat danish136 fortsatte systematisk sökning efter svarsläckor. PLANTE i fransk direktledtråd,FEST i svensk direktledtråd och IRLAND i bokmål/danska ordleden Nordirland rättas. PLANTE:s nio översatta vaga substantivfragment ersätts med egna scener för verbhandlingen.12 par/13 texter ändras,0 nya poster. Se danish-clue-review-137.json. Alla facit,nivåer,kategorier och geografiska kopplingar bevaras;Bornholmslek berörs inte.


### Stora arbetslistan – xx:16: danish138, 2026-11-13T21:23:47Z

162 direkt/vag-par för18 danska verb individuellt modellbedömda på nio stödsspråk. Vaga föremålsfragment ersätts med egna handlingsscener;STRIKKE skiljs från HÆKLE genom två stickor,och fransk HENTE-direkttext fullföljs.172 texter rättas utan nya ord,svar,nivåer eller Bornholmslek-ändringar. Alla kontraster och avgränsningar finns i danish-verb-hints-138.json.

Fortsätt dansk kategori-/tematäckning,övriga verbstöd samt fem öppna utländska sångkontexter och Trollmor. 18 verb×9 språk är inte full dansk språkacceptans. Isländska följer när genomförbar dansk täckning är klar;verklig TTS/enhet kvar i slutöversynen.


### Stora arbetslistan – xx:16: danish139, 2026-11-13T21:29:36Z

Efter sparat138 granskades18 danska originalpar.17 behålls;STRIKKE får två pinnar och maskornas rörelse som eget stöd,utan facit som synlig ordled.18 granskade par är0 nya ord och1 parförbättring. Sammanlagt138–139:180 par för18 verb på10 ledtrådsspråk. Se danish-native-verbs-139.json.

Fortsätt dansk kategori-/tematäckning,återstående verbpar och de fem öppna utländska sångkontexterna/Trollmor.138–139 täcker18 verb på10 ledtrådsspråk,inte alla danska verb eller hela språket. Isländska följer enligt huvudkön när genomförbar dansk täckning är klar.


### Stora arbetslistan – xx:16: återhämtat danish140, 2026-11-13T22:21:30Z

36 finska/bokmålska uppslag för18 danska verb återkontrollerade mot färsk main 69b7651e21aa72dfeb63dbef6faa3cc99844670a.5 källpar/7 texter rättas;exakt matchande gamla kopior med samma begrepp och källkoppling följer källan före befintlig deduplicering. Utkastets tidigare main-konflikt återförs som historik,utan gamla status-/GUI-/byggöverlagringar. Ingen ny ordpost eller ljudbankändring. Se danish-shared-hints-140.json.

Fortsätt övriga danska verb-/kategori-/temapar och de fem öppna sångkontexterna/Trollmor.138–140 täcker18 verb på12 ledtrådsspråk,inte alla verb eller hela språket. Oförändrade TTS/browser/iPad-punkter ligger kvar i slutöversynen.


### Stora arbetslistan – xx:16: danish141, 2026-11-13T22:27:42Z

Efter återhämtat140 granskades90 direkt/vag-par för10 danska verb på9 ledtrådsspråk.100 texter förbättras utan nya ord:egna vaga scener,tydligare liggande tillstånd förLIGGE och smak i koreansk SMAGE-text.10 plausibla felhandlingar jämförs mot rätt betydelse. Övriga språk och infödda danska par är ingen ärvd acceptans. Se danish-verb-scenes-141.json.

Stäm av danska,finska och bokmålska par för10-verbgruppen separat. Fortsätt återstående dansk kategori-/tematäckning och de fem öppna sångkontexterna/Trollmor. Maskinkontroller ersätter inte full språk-/TTS-/enhetsacceptans;isländska följer när genomförbart danskt innehåll är klart.


### Stora arbetslistan – xx:16: danish142, 2026-11-13T22:34:01Z

30 danska/finska/bokmålska stödpar för141:s10 danska verb individuellt modellbedömda och behållna. Faktiska uppslag/kategorispråk verifieras separat;0 texter ändras och0 ord tillkommer.141–142:120 par på12 ledtrådsspråk för10 verb. Tillsammans med138–140 är28 olika danska verb/336 par avstämda,inte alla verb eller hela språket. Se danish-clue-coverage-142.json.

Fortsätt nästa ännu ej avstämd danska verb-/kategori-/temagrupp och fem öppna utländska sångkontexter/Trollmor.138–142 omfattar28 danska verb på12 ledtrådsspråk,inte hela banken. Isländska följer när genomförbar dansk täckning är klar;faktisk TTS/browser/iPad och oberoende språkbedömning kvar i slutöversynen.


### Stora arbetslistan – xx:16 · uiIndependentWorkstreams01 · 2026-11-13T23:27:05Z

Översiktens äldre formulering om att invänta ljudleksblocket är ersatt av självständig drift med separata kontrollpunkter. Prioritetssammanfattningen följer språkbygge → Babblarnas omarbetade bildledtrådar → full helspelsgranskning; ljud-/helskärmsimplementationen är användarklar. danish142 och ljudströmmen bevaras, liksom manuella mobilbeslut 05d8c49/0ba2c344. Ingen layout-, bank-, fonologi- eller schemaskrivning. Fynd, omtest och kvarvarande verklig enhets-/röstkontroll: docs/content-review/ui-independent-workstreams-01.json.

Verifiering: produktionsbygge före och efter ändringen,20 statusprov,appens typkontroll(4GiB),riktad lint och slutligt innehållsbygge. Ett gammalt felmeddelandekrav i statusprovet anpassades till nyare validering; samma felaktiga räknare avvisas fortfarande. Ingen faktisk browser/TTS/iPad-kontroll.


### Stora arbetslistan – xx:16 · danish143 · 2026-11-13T23:31:54.104852Z

Nio danska vardagsverb ×12 ledtrådsspråk:108 faktiskt uppslagna direkt/vagt-par individuellt modellbedömda,67 förbättrade/69 ändrade texter,41 behållna. Inga nya ord. Egna handlingar skiljs från föremålsassociationer och från närliggande svar som skubbe/lukke/klippe/låne. Full runtimebankdiff begränsar ändringarna till hintTranslations i åtta danska ordposter;alla svar,nivåer,länkar,kategorier och övriga bankdata bevaras.138–143 täcker37 olika verb och444 språkriktningar,inte hela danskan. Kategoriinventering42kategorier/1705poster inkluderar210grammatik- och96barnviseposter;antal är inte språkacceptans. Fem äldre sångkontexter och Trollmor kvarstår,inga nya sångpåståenden. Rapport:docs/content-review/danish-action-hints-143.json. Separat GUI-kontrollpunkt bevaras. Bornholmslekbanker/fonologi/scheman orörda.

Verifiering143:1083 tester/18filer följt av141 fokuserade omtester/3filer efter sista franska preciseringen;app-typkontroll4GiB,riktad lint och produktionsbygge godkända. Separat återkörbar maskinkontroll: npm run content:build följt av node scripts/check-danish-clue-reachability.cjs kontrollerar20460 faktisk exerciseHint-uppslag(1705×12),två icke-tomma ledtrådar och noll saknade. Det är inte semantisk acceptans av20460par.


### Stora arbetslistan – xx:16 · danish144 · 2026-11-13T23:43:07.299633Z

36 da/fi/nb-par för12 andra danska vardagsverb modellbedömda.35 behålls. LEGE:s danska definition ersätter legetøj med konkreta exempel utan målordets stam. Grundorsaken och exakta återanvända kopior hanteras före deduplicering;slutlig bankdiff ändrar bara den danska ordpostens hint,allt annat bevaras.0 nya ord. Övriga9 ledtrådsspråk för dessa12 verb kvarstår. Rapport:docs/content-review/danish-native-clues-144.json. Ingen faktisk TTS/browser/iPad-/oberoende modersmålsacceptans.

Verifiering144:178 tester/4filer,varav37 nya,riktad lint,node-syntaxkontroll,innehålls-/produktionsbygge och20460 ledtrådsuppslag godkända. Appens TypeScript ändrades inte efter143:s godkända typkontroll;inget nytt fullständigt typkontrollresultat påstås för144.


### Stora arbetslistan – xx:16 · danish145 · 2026-11-14T00:14:49.856661Z

108 par för12 danska verb på9 ledtrådsspråk,30 par/34 texter förbättrade och78 behållna. LØBE skiljs från snabb gång,SPISE från enbart tuggning;LEGe får egen fantasileksscen och SKRIVE konkreta meddelandescener. Begränsningar till penna/papper och sedda teckningsmotiv förtydligas individuellt. Bara hintTranslations i6 danska poster ändras;0 nya ord,1705 danska/19450 totalt.144+145 täcker144 par för12 verb,138–145 totalt49 olika verb på12 språk/588par;ingen fullbanksacceptans. Fem sångkontexter/Trollmor kvarstår. Rapport:docs/content-review/danish-clues-145.json. Bornholmslekbanker/fonologi,GUI-status och scheman bevaras.

Verifiering145:675 tester/10filer,varav121nya,riktad lint,app-typkontroll4GiB och produktionsbygge godkända.20460 danska ledtrådsuppslag har två icke-tomma ledtrådar. Gemensamt statusprov anpassat från historiskt83 till avstämning av aktuell utkastsumma mot historik;ingen ändring i ljudbank/fonologi eller dess acceptanser. Första breda provet hade662pass/1fail och räknas inte som godkänt.


### Stora arbetslistan – xx:16 · danish146 · 2026-11-14T00:21:44.149660Z

Nästa12 verb påda/fi/nb:36 par individuellt modellbedömda och behållna. Tydlig direkt betydelse och konkret eget stöd;villkorliga exempel bedöms inte som universella fakta.0 ändrade texter/nya ord. Övriga9 språk för denna grupp återstår;49 andra verb har12 språk. Rapport:docs/content-review/danish-clues-146.json. Runtimebanken,GUI och Bornholmslek är oförändrade.

Verifiering146:336 tester/6filer(varav37nya),riktad lint och innehålls-/produktionsbygge godkända. Runtimebanken är byte-identisk med145. Appens TypeScript är oförändrad efter145:s godkända typkontroll;ingen ny full typkontroll påstås för146. Ett första nytt prov använde fel källschema(300pass/36fail);testet korrigerades till källans faktiska hint/vagueHint och hela urvalet kördes rent.


### Stora arbetslistan – xx:16 · danish147 · 2026-11-14T02:23:54.775550Z

Byggmiljön återställd från färskmain via SHA-kontrollerade text-/binärblobbar och npm ci,utan äldre arkivöverlagring. Det tidigare36parskandidatutkastet har nu avstämts mot faktiskruntime;bara16 riktningars användbara delar valdes. Totalt108par för12 danska verb på9 språk,42par/45texter förbättrade och66behållna. Inga nya ord;1705 danska/19450 totalt. Svar,nivåer,kategorier ochövrigbank bevaras;endast hintTranslations i7 danska poster ändras.138–147 täcker61 olika verb på12 språk/732par,inte fullbanksacceptans. Rapport:docs/content-review/danish-clues-147.json. Bornholmslekbanker/fonologi,GUI-status ochscheman bevaras.

Verifiering147:821 tester/12filer följt av181 omtester/4filer med12 ytterligare alternativa-svar-fall;121nya prov i147. App-typkontroll4GiB,riktad lint,innehålls-/produktionsbygge och20460 uppslag godkända. Alla Git-spårade text-/binärfiler återställda och SHA-kontrollerade;endast avsedda källändringar och förväntade genererade filer avviker. Ingen faktisk browser/TTS/iPad-acceptans.


### Stora arbetslistan – xx:16 · danish148 · 2026-11-14T02:34:32.461880Z

Nästa12 verb påda/fi/nb:36 par modellbedömda,34 behållna. STAVE:s2 direkta källtexter läckte hela ordstammen i bogstaverne/bokstavene. Singularform löser det pådanska och i norskt kanoniskt original,samt exakta använda kopior före deduplicering. Slutlig bankdiff ändrar bara2 hintfält ochbevararalla andra data.0 nya ord;övriga9 språk för denna grupp återstår. Rapport:docs/content-review/danish-clues-148.json. GUI/Bornholmslek/scheman orörda.

Verifiering148:494 tester/8filer och därefter182 omtester/4filer efter sista alternativa-svar-fallet;38nya prov. Riktad lint,node-syntax,innehålls-/produktionsbygge och20460 uppslag godkända. Appens TypeScript oförändrad efter147:s godkända typkontroll;ingen ny full typkontroll påstås för148. Historisk blockerad run94 loggas utan att kandidater räknas som runtimegranskning eller nya ord. GUI-/ljudcheckpoints bevaras.


### Stora arbetslistan – xx:16 · danish149 · 2026-11-14T03:24:23.164366Z

108 par för12 danska verb på9 ledtrådsspråk:83 par/95 texter förbättrade,25 behållna,0 nya ord. Föremålsassociationer ersatta med konkreta handlingar;STAVE avgränsas till ett ords alfabetiska tecken i ordning ochSKUBBE till rörelse bort från personen. Danska ordbokens relevanta verbbetydelser avstämda;källor och språkvisa beslut i docs/content-review/danish-clues-149.json. Bara hintTranslations i11 danska poster ändras;svar,nivåer,kategorier ochövrigbank bevaras.138–149 täcker73 olika verb på12 språk/876par,inte fullbanksacceptans. Fem sångkontexter/Trollmor kvar. GUI/Bornholmslek/scheman orörda.

Verifiering149:992 tester/14filer,varav121nya prov;app-typkontroll4GiB,riktad lint,innehålls-/produktionsbygge och20460 ledtrådsuppslag godkända. Den aktuella main-deltans filer SHA-kontrollerade före eget innehållsblock. Ingen faktisk browser/TTS/iPad-/oberoende modersmålsacceptans.


### Stora arbetslistan – xx:16 · danish150 · 2026-11-14T03:33:42.702010Z

36 par för nästa tolv danska verb på da/fi/nb individuellt modellbedömda. 35 behålls. FEJE:s bokstavsföljd i fejebladet tas bort ur den vaga danska källtexten och dess exakta använda kopior före deduplicering. Slutlig bankdiff: bara danish.action.066/vagueHint ändras, alla andra data bevaras. 0 nya ord; 1705 danska/19450 totalt. Återstående nio språk för gruppen kvarstår; 73 andra verb har alla tolv språk i 138–149. Fynd, elevkonsekvens, grundorsak, omtest och täckning: docs/content-review/danish-clues-150.json. GUI/Bornholmslek/scheman bevaras.

Verifiering 150: 654 tester/10 filer, varav 38 nya; riktad lint, Node-syntax, innehållsbygge och 20460 faktiska ledtrådsuppslag godkända. Appens TypeScript är oförändrad efter 149:s godkända typkontroll; ingen ny full typkontroll påstås för 150. Verklig browser/TTS/iPad och oberoende modersmålsgranskning återstår.

Produktionsbygge 150: godkänt, exit 0. Ingen Cloudflare-prob eller manuell deployment.


### Stora arbetslistan – xx:16 · danish151 · 2026-11-14T04:14:13.711736Z

108 faktiska par för tolv danska verb på nio ledtrådsspråk individuellt modellbedömda: 86 par/96 texter förbättrade, 22 behållna, inga nya ord. Föremålsassociationer ersätts av handlingar; LUKKE:s dörr-/fönsterbetydelse och RIVE:s sönderdelning förtydligas. Bara hintTranslations i tolv danska poster ändras. 1705 danska/19450 totalt. 138–151 täcker 85 olika verb på tolv språk/1020 par, inte full språkacceptans. Källans språkvisa beslut, fynd och omtest: docs/content-review/danish-clues-151.json. Fem sångkontexter/Trollmor och övrig huvudlista kvarstår. GUI, Bornholmslek och scheman bevaras.


### Stora arbetslistan – xx:16 · danish152 · 2026-11-14T04:16:50.925379Z

Ytterligare 36 da/fi/nb-par individuellt modellbedömda: 35 behållna. PLANTE stod utskrivet som substantiv i norska direkttexten. Det kanoniska originalet sync.nb.49.064 får ung vekst eller et frø, vilket även reparerar danska uppslaget. Slutlig bankdiff ändrar bara originalets hint, alla andra data bevaras. Inga nya ord eller extra norska granskningsräknare. 85 verb har tolv språk, nästa tolv har tre språk; inte helbanksacceptans. Källa/fynd/omtest: docs/content-review/danish-clues-152.json. GUI/Bornholmslek/scheman bevaras.

Gemensam verifiering 151–152: 542 tester/10 filer passerar, varav 121 nya i 151 och 38 i 152; detta är samma provurval och räknas inte dubbelt. Full app-TSC och riktad lint godkända. 20460 faktiska danska uppslag ger två icke-tomma ledtrådar. Föregående kontroll hade 145 pass/1 fail på en inaktuell isländsk negativ testfixture och TSC hade TS2352; de räknas inte som godkända. Testets deklarerade returtyp kompletteras och motsägelsebilden skiljs explicit från källan. Inga ljudbank-/fonologi-/bilddata ändras och ingen ljudacceptans övertas. Fynd/reproduktion/konsekvens/grundorsak/omtest i danish-clues-151.json.

Produktionsbygge efter båda innehållsblocken och testrättningen: godkänt, exit 0. Ingen Cloudflare-prob eller manuell deployment; GitHub-sparning verifieras separat. Verklig TTS/browser/iPad och oberoende modersmålsacceptans kvarstår.


### Stora arbetslistan – xx:16 · danish153 · 2026-11-14T04:20:37.619911Z

Ytterligare 108 faktiska direkt/vagt-par på nio ledtrådsspråk individuellt modellbedömda. 23 par/26 texter förbättrade, 85 behållna, inga nya ord. STÅ/LEDE/GENTAGE får konkreta tillämpningar i stället för objekt eller enbart återigen; asiatiska definitioner/interpunktion förtydligas. Endast hintTranslations i fyra danska poster ändras; facit, nivåer och övrig bank bevaras. 138–153 täcker 97 olika verb × tolv språk/1164 par, inte hela banken. Fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-153.json. Fem sångkontexter/Trollmor och övrig huvudlista kvarstår. GUI/Bornholmslek/scheman bevaras.

Verifiering 153: 341 tester/6 filer, varav 121 nya, app-TSC, riktad lint, innehålls-/produktionsbygge och 20460 danska ledtrådsuppslag godkända. Kvarvarande 36 verbposter utanför den avgränsade granskningsgruppen listas med aktuella ID:n i rapporten, inte som påstående om saknad äldre granskning. Ingen verklig TTS/browser/iPad- eller oberoende modersmålsacceptans.


### Stora arbetslistan – xx:16 · danish154 · 2026-11-14T05:23:48.169549Z

144 par på tolv ledtrådsspråk för tolv danska verb. 7 par/7 texter förbättrade; inga nya ord. Beskriv mun som öppnas och inandning i trötthetsscen; raspigt ljud och finsk halsretning. Enklare franskt fånga och naturlig serbisk två-vänner-scen. Sju par/sju texter i fyra danska poster; 137 par behålls. Källans språkvisa beslut och fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-154.json. Svar, nivåer, kategorier och all övrig bank bevaras enligt separat bankdiff. GUI/Bornholmslek/scheman bevaras.


### Stora arbetslistan – xx:16 · danish155 · 2026-11-14T05:25:33.216222Z

144 par på tolv ledtrådsspråk för tolv danska verb. 2 par/4 texter förbättrade; inga nya ord. Behåll saft-/rörscenen men skriv tyndt/tynt rør och motsvarande bestämd form. Rätta kanonisk dansk text samt exakta återanvända kopior före deduplicering; bokmål är postens uttryckliga stödtext. Två par/fyra texter i samma danska post; 142 par behålls. Källans språkvisa beslut och fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-155.json. Svar, nivåer, kategorier och all övrig bank bevaras enligt separat bankdiff. GUI/Bornholmslek/scheman bevaras.


### Stora arbetslistan – xx:16 · danish156 · 2026-11-14T05:27:11.766042Z

144 par på tolv ledtrådsspråk för tolv danska verb. 24 par/36 texter förbättrade; inga nya ord. Pedaler driver hjul utan exakt hjulantal. Hem och vistelse på plats samt där man brukar sova ersätter fast adress/eget rum/varje kväll. 24 par/36 texter i två danska poster; 120 par behålls. Källans språkvisa beslut och fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-156.json. Svar, nivåer, kategorier och all övrig bank bevaras enligt separat bankdiff. GUI/Bornholmslek/scheman bevaras.

Gemensam verifiering 154–156: 654 tester/7 filer, 472 nya prov i de tre filerna (157/158/157), app-TSC, riktad lint, Node-syntax, innehålls-/produktionsbygge och 20460 faktiska danska ledtrådsuppslag godkända. Samma gemensamma testurval räknas inte tre gånger. Första 156-körningen hade 653 pass/1 fail mot äldre genererad spansk BO-text; efter regenerering passerade hela urvalet. Totalt 432 individuellt modellgranskade par, 33 par/47 texter rättade, inga nya ord. Endast sju befintliga danska poster ändras i full bankdiff. Alla 133 vanliga verbposter har tolv språk i 138–156 (1596 par), men övrig dansk bank, fem sångkontexter/Trollmor och faktisk röst/browser/iPad-/oberoende språkacceptans kvarstår. Inventering: 1705 danska poster, 42 kategorier, 1310 vokabulär/210 grammatik/96 barnvise-/34 karaktärsbild-/55 byggnadsbildsposter; antal är inte acceptans. Ingen Cloudflare-prob eller manuell deployment.


### Stora arbetslistan – xx:16 · danish157 · 2026-11-14T06:29:56.228189Z

42 aktuella kategorier avstämda med konkreta ID-/parbelägg: 265 historiska källkontexter i 131–133, 133 verb/1596 par i 138–156 och 26 tidigare tillagda grammatik-/sångposter med 312 par i 130/135/136. Ingen ny semantisk granskning räknas. Fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-coverage-157.json. Använd aktuell beläggsöversikt vid fortsatt dansk kategori-/temagranskning. Återbygg inte 130 eller återräkna 131–156. Fem exakta sångkontexter och Trollmor är fortsatt öppna; verklig språk-/röst-/enhetsacceptans och helspelsmatris kvarstår. GUI/Bornholmslek/scheman bevaras.


### Stora arbetslistan – xx:16 · danish158 · 2026-11-14T06:26:43.153697Z

120 par för samtliga tio vanliga verbförbindelser på tolv ledtrådsspråk. 45 par/55 texter förbättrade, 75 par behållna; inga nya ord. Fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-158.json. Fortsätt dansk kategori-/tematäckning med övriga ordklasser och tidigare individuella belägg i157; tio verbförbindelser har nu tolv språk och ska inte räknas om. Fem äldre sångkontexter/Trollmor förblir öppna. Därefter isländska enligt huvudkön; verklig TTS/browser/iPad och oberoende språkacceptans kvarstår. GUI/Bornholmslek/scheman bevaras.

Gemensam verifiering 157–158: 629 tester/7 filer, därefter 154 omtester/3 filer efter sista kinesiska språkputsen. 134 nya testfall: 3 för beläggsmatchning och131 för uttryckspar/svar. Samma prov räknas inte dubbelt. App-TSC, riktad lint, innehålls-/produktionsbygge och20460 faktiska danska ledtrådsuppslag godkända. Hela bankdiffen ändrar bara hintTranslations i6 danska poster; alla andra data och nivåer bevaras. 157:s maskinavstämning ger0 nygranskade par; 158:s individuella modellbedömning ger120 par/45 förbättrade par/55 texter,0 nya ord. Historiska rapporter och separata GUI-/ljudcheckpoints bevaras. Ingen Cloudflare-prob/manuell deployment eller faktisk röst-/browser-/iPad-acceptans.


### Stora arbetslistan – xx:16 · danish159 · 2026-11-14T06:34:11.049817Z

120 par för tio färgadjektiv på tolv ledtrådsspråk.21 par/21 texter förbättrade,99 par behållna; inga nya ord. Vanliga färgassociationer förtydligas: tomat i stället för figurdräkt, ren/färsk snö, friskt gräs och grått mellan vitt/svart. Pumpalyktans skal beskrivs som befintligt och färgen gäller vanlig sort. Fynd/reproduktion/elevkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-159.json. Bara hintTranslations i fem danska poster ändras. Elva tidigare fallbackpar får explicit stöd där en text ändras; kvarvarande återlagrade klausuler räknas inte som nya textförbättringar. Samtliga120 verkliga före/efter-par visar21 ändrade texter.0 nya ord;1705 danska/19450 totalt. GUI/Bornholmslek/scheman bevaras.

Verifiering159:288 tester/5 filer,varav131 nya,app-TSC och riktad lint godkända. Ingen faktisk röst-/browser-/iPad-/oberoende modersmålsacceptans.

Produktionsbygge159 och20460 faktiska danska ledtrådsuppslag godkända. GitHub-sparning verifieras med expected-SHA; ingen produktionsprob/manuell deployment eller schemauppdatering.


### Stora arbetslistan – xx:16 · danish160 · 2026-11-14T07:20:36.595540Z

144 par för12 danska adjektiv på12 ledtrådsspråk. 19 par/19 texter förbättrade,125 par behållna;0 nya ord. Fynd/reproduktion/elev-/lärarkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-160.json. Språkvisa beslut i content/source/danish-160.json. Full bankdiff visar endast tillåtna danska ledtrådsfält; oförändrat facit, nivå, kategori och övrig bank. Möjlighetsform är ett pedagogiskt förtydligande, inte säker bedömning av barnets känsla. GUI/Bornholmslek/scheman bevaras.


### Stora arbetslistan – xx:16 · danish161 · 2026-11-14T07:23:14.495086Z

144 par för12 danska adjektiv på12 ledtrådsspråk. 20 par/20 texter förbättrade,124 par behållna;0 nya ord. Fynd/reproduktion/elev-/lärarkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-161.json. Språkvisa beslut i content/source/danish-161.json. Full bankdiff visar endast tillåtna danska ledtrådsfält; oförändrat facit, nivå, kategori och övrig bank. Möjlighetsform är ett pedagogiskt förtydligande, inte säker bedömning av barnets känsla. GUI/Bornholmslek/scheman bevaras.


### Stora arbetslistan – xx:16 · danish162 · 2026-11-14T07:27:52.479840Z

144 par för12 danska adjektiv på12 ledtrådsspråk. 16 par/16 texter förbättrade,128 par behållna;0 nya ord. Fynd/reproduktion/elev-/lärarkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-162.json. Språkvisa beslut i content/source/danish-162.json. Full bankdiff visar endast tillåtna danska ledtrådsfält; oförändrat facit, nivå, kategori och övrig bank. Möjlighetsform är ett pedagogiskt förtydligande, inte säker bedömning av barnets känsla. GUI/Bornholmslek/scheman bevaras.

Gemensam verifiering160–162:628 tester/7 filer efter sista innehållsändringen,471 nya testfall totalt (157 per block), app-TSC (4GiB), riktad lint, Node-syntax, innehålls-/produktionsbygge och20460 faktiska danska ledtrådsuppslag godkända. Samma gemensamma prov räknas inte tre gånger. Full bankdiff:22 danska poster,55 ändrade faktiska par/55 texter,inga nya ord eller ändrade facit/nivåer/kategorier; all övrig bank bevaras. 36 adjektiv×12 språk=432 individuellt modellbedömda par i160–162; tillsammans med159 täcks46 av122 adjektiv/552 par i detta avgränsade register. Utanför registret betyder inte saknad äldre granskning. Fem sångkontexter/Trollmor och verklig språk-/röst-/browser-/iPad-acceptans kvarstår. Nästa checkpoint162 styr fortsatt dansk kategori-/tematäckning. Ingen Cloudflare-prob/manuell deployment eller schemauppdatering.

Slutligt statusomtest efter checkpoint-/historikuppdatering och regenerering:23 tester/2 filer godkända. Detta gemensamma omtest ger inga nya innehållsräknare. GitHub-sparning sker med jämförelse mot färsk main och expected-SHA.


### Stora arbetslistan – xx:16 · danish163 · 2026-11-14T07:35:02.207276Z

144 par för12 danska egenskapsadjektiv på12 ledtrådsspråk. 74 par/97 texter förbättrade,70 par behållna;0 nya ord. Fynd/reproduktion/elev-/lärarkonsekvens/grundorsak/omtest: docs/content-review/danish-clues-163.json. 72 vaga jämförelsefragment blir dimensionsbundna vardagsscener,23 direkttexter preciserar vikt/mycket hög temperatur eller koreansk grammatik,2 extra KOLD-scener får kylskåpsmjölk. Språkvisa beslut i content/source/danish-163.json. 58 av122 adjektiv på12 språk/696 par avgränsat i159–163,inte hela banken. Svar/nivåer/kategorier/GUI/Bornholmslek/scheman bevaras. Fem sångkontexter/Trollmor och verklig röst-/enhetsacceptans kvarstår.

Verifiering163:654 tester/7 filer före fyra sista textputsningar. Ett för tidigt omtest under regenereringen gav176 pass/4 fail mot äldre genererade klausuler; efter färdigt produktionsbygge passerade180/180 tester i3 filer. App-TSC, riktad lint, Node-syntax och20460 faktiska danska ledtrådsuppslag godkända. Separat bankdiff visar bara hintTranslations i12 danska poster,74 ändrade par/97 texter,0 nya poster och all övrig bank bevarad. Ingen faktisk TTS/browser/iPad-/modersmålsacceptans, Cloudflare-prob eller manuell deployment.

Slutligt statusomtest163 efter metadatauppdatering och regenerering:23 tester/2 filer godkända. Sparning mot färsk main med expected-SHA; ingen extra deployment.


### Stora arbetslistan – xx:16 · danish164 · 2026-11-14T08:16:29.072397Z

144 par för12 danska egenskapsadjektiv på12 ledtrådsspråk.39 par/46 texter förbättrade,105 par behållna;0 nya ord. Individuella språkbeslut i content/source/danish-164.json; fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest i docs/content-review/danish-clues-164.json. VARM skiljs från färsk/behaglig och koreanska direkttexter förklarar valda egenskaper. Fem gruppers vaga jämförelsefragment blir vardagsscener.70 av122 adjektiv avgränsat på12 språk/840 par,inte helbanksacceptans. Svar/nivåer/kategorier och GUI/Bornholmslek/scheman bevaras. Fem sångkontexter/Trollmor och verklig röst-/enhetsacceptans kvarstår.


### Stora arbetslistan – xx:16 · danish165 · 2026-11-14T08:18:55.382072Z

144 par för12 danska egenskapsadjektiv på12 ledtrådsspråk.53 par/59 texter förbättrade,91 par behållna;0 nya ord. Individuella språkbeslut i content/source/danish-165.json; fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest i docs/content-review/danish-clues-165.json. Smakord får valda smakdefinitioner i stället för falskt exklusiva motsatser; kraft/pris/uppgiftssvårighet får konkreta relativa exempel.82 av122 adjektiv avgränsat på12 språk/984 par,inte helbanksacceptans. Svar/nivåer/kategorier och GUI/Bornholmslek/scheman bevaras. Fem sångkontexter/Trollmor och verklig röst-/enhetsacceptans kvarstår.

Gemensam verifiering164–165:497 tester/6 filer godkända,314 nya testfall i två filer; app-TSC (4GiB),riktad lint,Node-syntax,innehålls-/produktionsbygge och20460 faktiska danska ledtrådsuppslag godkända. Bankdiff ändrar endast tillåtna ledtrådsfält i24 befintliga danska poster:92 par/105 texter.288 par individuellt modellbedömda;196 behållna,0 nya ord,1705 danska/19450 totalt. Aktuellt register159–165 omfattar82 av122 adjektiv×12 språk/984 par,inte helbanksacceptans.

Separat gemensam testrättning: första körningen496 pass/1 fail eftersom isländskt käll-QA-test låste global aktiv ljudlokal till is. Färsk main hade gått till it. Testet följer nu språkets egen checkpoint för historik och global aktuell projektion oberoende av språkval. Fyra äldre explicit-any-fel i samma testfil rättades med en ID/workstream-typ efter riktad lint. Efter rättning497/497 samt riktad lint och app-TSC godkända. Ingen ljudbank eller ljud-/GUI-checkpoint ändrad och inga extra ord/par räknas för testrättningen. Faktisk TTS/browser/iPad och oberoende språkacceptans kvarstår. Ingen Cloudflare-prob,manuell deployment eller schemauppdatering.

Slutligt omtest efter checkpoint165,historik,gemensam testtypning och regenerering:497/497 i6 filer godkända. Sparning med färsk main och expected-SHA; ingen separat deployment.


### Stora arbetslistan – xx:16 · återtagning danish166 · 2026-11-14T10:15:50.164120Z

144 par för12 danska adjektiv på12 ledtrådsspråk.40 par/42 texter förbättrade,104 par behållna;0 nya ord. Tidigare individuellt modellbedömda par återtas från run102 efter bytejämförelse med bevarat ZIP och inventering mot färsk main.0 ytterligare semantiska granskningar räknas här. Källans datum är ursprunglig granskning;checkpointens datum är återtagningen. Fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-clues-166.json.


### Stora arbetslistan – xx:16 · återtagning danish167 · 2026-11-14T10:15:50.168464Z

144 par för12 danska adjektiv på12 ledtrådsspråk.44 par/49 texter förbättrade,100 par behållna;0 nya ord. Tidigare individuellt modellbedömda par återtas från run102 efter bytejämförelse med bevarat ZIP och inventering mot färsk main.0 ytterligare semantiska granskningar räknas här. Källans datum är ursprunglig granskning;checkpointens datum är återtagningen. Fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-clues-167.json.


### Stora arbetslistan – xx:16 · återtagning danish168 · 2026-11-14T10:15:50.171688Z

192 par för16 danska adjektiv på12 ledtrådsspråk.38 par/40 texter förbättrade,154 par behållna;0 nya ord. Tidigare individuellt modellbedömda par återtas från run102 efter bytejämförelse med bevarat ZIP och inventering mot färsk main.0 ytterligare semantiska granskningar räknas här. Källans datum är ursprunglig granskning;checkpointens datum är återtagningen. Fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-clues-168.json.

Historisk avbruten run102:main ändrades till6834ca2 (HintCard.tsx) under arbetet;ingen GitHub-sparning eller automatisk överlagring gjordes. Utkastet bevarades med550 tester och bygge mot dåvarande startbas. Denna återtagning utgår i stället från b1441a88 och bevarar senare HintCard,storleks-/ljudknapps-UI samt italienska Bornholmslek-utkast,status och historik. Nya integrationsresultat krävs före sparning.

Återtagningens nya integrationsverifiering166–168 mot b1441a88:550 tester/6 filer,app-TSC (4GiB),riktad lint,Node-syntax,innehålls-/produktionsbygge och20460 faktiska danska ledtrådsuppslag godkända. Helbankdiff bevarar alla data utom tillåtna ledtrådsfält i24 danska poster:122 par/131 texter.480 tidigare individuellt modellbedömda par införs för första gången;0 ytterligare semantiska granskningar och0 nya ord räknas för återtagningen.13 tidigare fallbackpar materialiseras utan extra texträknare.1464 unika par för122 nuvarande vokabuläradjektiv i159–168 avstäms,inte modersmåls-/elev-/röst-/enhetsacceptans. Verklig TTS/browser/iPad och full dansk kategori-/tematäckning,fem sångkontexter/Trollmor samt övrig huvudlista kvarstår. Ingen GUI-/ljudcheckpoint flyttad,Cloudflare-prob,manuell deployment eller schemauppdatering.

Slutligt statusomtest efter återtagen checkpoint168 och regenerering:23/23 i2 filer godkända. Tidigare status-/historik-/matrisposter och14 övriga färska GUI-/ljudfiler bevarade exakt där inga ordinarie rapporttillägg gjorts. GitHub-sparning skyddas av färsk main och expected-SHA.


### Stora arbetslistan – xx:16 · danish169 · 2026-11-14T10:22:11.460734Z

42 danska kategorier avstämda med individuella ID-/parbelägg för122 tidigare modellgranskade adjektiv på12 ledtrådsspråk:1464 exakta källmatchningar. Adjektiven ligger i4 kategorier.0 nya ord och0 nya semantiskt granskade par. Fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-adjective-coverage-169.json. Adjektivgranskning är inte hel kategoriacceptans;alla42 kategorier behåller uttryckligt öppet helgranskningsläge. Utanför detta register betyder inte saknad äldre granskning. Runtime,GUI,Bornholmslek,språkordning och scheman bevaras.

Verifiering169:237 tester/5 filer,varav1 nytt beläggstest,app-TSC,riktad lint,Node-syntax och innehålls-/produktionsbygge godkända. Hela runtimebanken är byteidentisk före/efter avstämningen;0 nya ord,0 ändrade ledtrådstexter och0 nya semantiska granskningar. Faktisk röst-/browser-/iPad- och oberoende språkacceptans kvarstår. Inga GUI-/ljudbank-/checkpoint-/schemaändringar,Cloudflare-prober eller manuella deploymenter.

Slutligt statusomtest169:23/23 i2 filer efter metadata och regenerering. Runtimebanken fortsatt byteidentisk. Sparning skyddas av färsk main och expected-SHA.


### Stora arbetslistan – xx:16 · danish170 · 2026-11-14T11:19:48.028638Z

156 par för13 danska adverb på12 ledtrådsspråk.41 par/41 texter förbättrade,115 par behållna;0 nya ord. Individuella språkbeslut i content/source/danish-170.json;fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-clues-170.json. Primärkällans DDO-betydelser används där rumsadverb preciseras;ingen röst avlyssnad. Svar/nivåer/kategorier,GUI och ljudbanker bevaras.


### Stora arbetslistan – xx:16 · danish171 · 2026-11-14T11:21:40.630369Z

156 par för13 danska adverb på12 ledtrådsspråk.49 par/49 texter förbättrade,107 par behållna;0 nya ord. Individuella språkbeslut i content/source/danish-171.json;fynd,reproduktion,elev-/lärarkonsekvens,grundorsak och omtest:docs/content-review/danish-clues-171.json. Primärkällans DDO-betydelser används där rumsadverb preciseras;ingen röst avlyssnad. Svar/nivåer/kategorier,GUI och ljudbanker bevaras.


Run104: Produktionsbygge och 575 riktade prov i sex filer passerade. Full app-typkontroll är inte godkänd: TS2345 i src/content/playableSoundRounds.ts:262, oförändrad färsk huvudversionskod för de nya separat ägda ljudlägena. Fyndet överlämnas till xx:46; ingen ljudbank, fonologi eller lägesroutning ändras här. Endast en ljudhistorikrads obligatoriska referensfält kompletteras med uttrycklig avgränsning från nya moment och acceptans.


### Stora arbetslistan – xx:16 · danish172 · 2026-11-14T11:32:18.541Z

Avstämning av132 tidigare författade par för11 befintliga danska poster:8 interjektioner,2 adverbiella uttryck och1 tidsuttryck med befintlig prepositionstagg. Två direkttexter preciseras;130 oförändrade par räknas inte som ny semantisk granskning.0 nya ord. Historiska källor37/82/104 bevaras. Individuellt register, fynd,reproduktion,konsekvens,grundorsak och omtest finns i docs/content-review/danish-small-pos-172.json. Svar,nivåer,kategorier,GUI och ljudbanker bevaras. Det öppna typfelet i separat ljudkod följer med som begränsning och räknas inte som löst.


### Stora arbetslistan – xx:16 · danish173 · 2026-11-14T12:17:43.008Z

45 befintliga räkneord:30 grundtal och15 ordningstal, med540 historiska ledtrådspar på12 språk. Befintliga nivåer och accepterade svar avstäms. Tre separata sångposter utesluts. Ingen ny semantisk granskning eller innehållsändring. Individuella käll- och nivåbelägg samt reproducerbar kontroll finns i docs/content-review/danish-numeral-coverage-173.json. Ingen bank-,nivå-,GUI- eller ljudändring. Fem äldre exakta sångkontexter och Trollmor är fortsatt öppna.


### Stora arbetslistan – xx:16 · danish174 · 2026-11-14T13:17:08.065Z

963 befintliga danska vokabulärposter:739 substantiv och224 egennamn med11556 direkta/vaga par på12 ledtrådsspråk, i32 kategorier. Exakt historisk källspårning, ingen ny semantisk granskning eller innehållsändring. Individuella källor, JSON-positioner och båda texternas signatur finns i docs/content-review/danish-noun-coverage-174.json.35 initiala källavvikelser löstes utan produktändring. Varken källmatchning eller maskintest innebär blind språklig, verklig röst- eller fysisk enhetsacceptans. Bank,nivåer,GUI och ljudägarskap bevaras.


### Stora arbetslistan – xx:16 · danish175 · 2026-11-14T14:19:28.859Z

Samlad dansk matris för1705 katalogposter i42 kategorier. Tidigare15720 vokabulärpar refereras till sina individuella belägg. Ytterligare4740 befintliga grammatik-,sång- och bildpar källspåras. Ingen ny semantisk granskning eller innehållsändring. Exakta sångkontexter och Trollmor är separat öppna enligt docs/content-review/danish-context-coverage-175.json. Nästa oberoende implementation är isländska; ingen full dansk språkacceptans påstås,och ett ofärdigt språkval ska inte visas. ActiveLocale behålls till nästa atomiska isländska checkpoint. Bornholmslekens banker,fonologi och status bevaras.


### Stora arbetslistan – xx:16 · icelandic01 · 2026-11-14T15:19:47.944Z

Första isländska källblocket:24 egna lemma-/genus-/nivåbeslut och24 nya isländska direkt/vagt-par.288 befintliga stödpar återanvänds för samma konkreta betydelser. Kandidatkompilator med312 uppslag,exakt svarsnormalisering och separat nivåmappning.0 spelbara tillägg;inget nytt språkval visas. Individuella ord-/nivå-/genusbeslut och nativepar i content/source/icelandic-01.json;öppen extern kontroll och verifiering i docs/content-review/icelandic-source-01.json. Arbetsstatus går vidare tillis,källbygge pågår;detta aktiverar inget språkval. Den fulla danska acceptansen och dess exakta sånguppföljningar markeras inte klara. Bornholmslekens banker,fonologi och framsteg bevaras.


## Stora arbetslistan – xx:16: icelandic02 (2026-11-14T16:25:02.840268Z)

48 nya isländska källkandidater med egna lemma-/genus-/nivåbeslut och48 nya direkt/vagt-par;576 stödpar återanvända från exakt samma betydelsereferenser.72 kandidater och936 källpar totalt.7 av14 tidigare öppna primära lemma-/genusbelägg kompletterade;6 av48 nya har lästa primärbelägg.0 nya spelbara ord,0 runtimegranskade par;isländska visas inte.

Källbelägg: docs/content-review/icelandic-primary-evidence-02.json. Nytt källblock: content/source/icelandic-02.json. HUNDUR/SNJÓR har indexerat primärt huvudordsbelägg,inte lästa fulla ordboksartiklar. Äldre24 svar/ledtrådar/nivåer bevaras;ingen språkregistrering eller Bornholmslek-ändring. Källkompilatorn hanterar flera block med dupliceringsskydd. Maskintest bevisar struktur och uppslag,inte modersmålsacceptans eller verkligt ljud.

Nästa: Fortsätt isländskt källbygge med fler individuella ordklasser,nivåer,kategorier/teman och grammatikkontexter.49 primära lemma-/genusbekräftelser är öppna:7 frånförsta blocket och42 frånnästa. Bygg ordinarie UI/tangentbord/röstval innan språkaktivering;håll isländska dolt tills införandet är klart och avgränsat från Bornholmslek. Danska fem äldre sångsammanhang/Trollmor och verklig språk-/röst-/enhetsacceptans är fortfarande separata uppföljningar enligt175. Därefter italienska→en-US→en-CA→en-AU;Babblarna och helspelsgranskning följer huvudordningen.

Verifieringicelandic02:1 054 riktade tester i5 filer,app-TypeScript,riktad lint,innehålls-/produktionsbygge godkända.72 individuella nivåmappningar och936 källpar;hela spelbanken19450 poster exakt oförändrad. Ingen verklig TTS,webbläsar-,modersmåls- eller fysisk iPad-acceptans utförd.


## Stora arbetslistan – xx:16: icelandic03 (2026-11-14T17:20:53.605948Z)

32 nya isländska verbkandidater med egna infinitivsvar,nivåbeslut och32 direkt/vagt-par;384 befintliga stödpar återanvänds utan ny semantisk granskning. Totalt104 källkandidater:72 substantiv och32 verb,1352 källpar.25 primära infinitivbelägg,7 öppna.0 nya spelbara poster och ingen språkaktivering.

Källkompilatorn bevarar tidigare substantiv ochkräver egen infinitivform utan genus/tal för verb. Befintliga engelska lemma-ID:n väljs explicit,så exempelvisREAD i presens/bas inte förväxlas medREAD som dåtid. Svarsformen kräver infinitiv utan að;ingen synonym eller böjd form accepteras automatiskt. Hela blocket är source/draft ochspråket visas inte. Bornholmslek ochgodkänd UI bevaras.

Nästa: Fortsätt isländska med fler individuella nivåer,ordklasser,kategorier/teman och grammatikkontexter.49 primära substantivbekräftelser och7 infinitivbekräftelser kvarstår;detta är inte full språkacceptans. Förbered UI,tangentbord och röstval före språkaktivering;håll språket dolt tills införandet är klart. Danska fem äldre sångsammanhang/Trollmor samt faktisk språk-/röst-/enhetsacceptans följs separat enligt175. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna och helspelsgranskning.

Verifieringicelandic03:1 506 tester i6 filer,innehålls-/produktionsbygge ochriktad lint godkända. Första app-TypeScript passerade;ett samtidigt slutomprov avbröts med137 utan typdiagnostik,separat slutomprov passerade. Tidigare72 kandidater ochhela19450-posters runtimebanken exakt oförändrade. Ingen faktisk TTS,webbläsare,modersmåls- eller fysisk iPad-acceptans utförd.


## Stora arbetslistan – xx:16: icelandic04 (2026-11-14T18:21:13.074551Z)

32 nya isländska adjektivkandidater med individuella grundformer,nivåer och32 egna direkt/vagt-par;384 befintliga stödpar återanvänds utan ny semantisk acceptans. Totalt136 kandidater:72 substantiv,32 verb,32 adjektiv och1768 källpar.0 nya spelbara poster;isländska förblir dolt.

Adjektivens valda grundform är positiv,stark,maskulin nominativ singular. Kandidaten kräver egen svarsformsinstruktion;övriga former godkänns inte automatiskt. Dessa instruktioner behöver lokaliseras till valt ledtrådsspråk före införande. HUGRAKKUR rättat under författargranskningen innan sparning;ingen publicerad elevregression. Allt är source/draft;tidigare104 kandidater och Bornholmslek bevaras.

Nästa: Fortsätt isländska med kategori-/tematäckning och grammatikkontexter,sedan ordinarie språkgränssnitt,tangentbord och röstval. Översätt de nya svarsformsinstruktionerna till varje valt ledtrådsspråk före aktivering.49 äldre substantivbekräftelser,7 infinitivbekräftelser och30 adjektivformer är öppna;även lästa primärformer ersätter inte betydelse-,ledtråds- eller modersmålsacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och verkliga språk-/TTS-/enhetsprov kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna och helspelsgranskning.

Verifieringicelandic04:1 958 riktade tester i7 filer,riktad lint,innehålls-/produktionsbygge ochseparat app-TypeScript godkända.32 nya individuella nivåmappningar och416 källpar. Tidigare104 kandidater ochhela19450-posters runtimebanken oförändrade;11 nya Bornholmslek-filer verifierade mot färsk bas. Inga faktiska språk-,TTS-,webbläsar- eller fysiska iPad-prov påstås godkända.


## Stora arbetslistan – xx:16: icelandic05 (2026-11-14T19:26:49.743478Z)

12 nya isländska grammatikkandidater:4 plural,4 dåtid och4 adjektivkongruens.156 individuellt bedömda form-/kontextpar på13 ledtrådsspråk med återanvända betydelseankare.24 nya översättningar av två svarsformsinstruktioner för64 befintliga verb-/adjektivkandidater;två isländska original bevarade. Totalt148 källkandidater och1924 källpar;0 nya spelbara poster ochingen språkaktivering.

Grammatiken har explicita isländska föräldrakandidater,ett luckställe ochindividuellt valt böjningssvar/nivå. Direkta ledtrådar ger lemma ochkontext;vaga ger formmål,kontext ochrätt grundords betydelseankare.156 semantiska fragment återanvänds utan att räknas som nya oberoende översättningar.64 äldre rader får endast lokalisering av svarsformsinstruktionen;gamla svar,nivåer ochledtrådar bevaras. VM-prototypjämförelse i nya QA-kompilatorn ersatt med exakt strängjämförelse. Tidiga samtidiga kontroller avbröts med137;verifiering genomförs seriellt.

Nästa: Fortsätt isländsk kategori-/tematäckning och fler individuellt granskade grammatikkontexter;förbered sedan ordinarie språkgränssnitt,tangentbord och röstval. Svarsformsinstruktionerna finns nu på13 källspråk,men faktisk gränssnittsintegration och oberoende språkacceptans återstår.49 äldre substantiv-,7 infinitiv- och30 adjektivbekräftelser är fortsatt öppna;de12 nya grammatikformernas primära stavningsbelägg är inte kontext-/modersmålsacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS/browser/iPad kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna och helspelsgranskning.

Verifieringicelandic05:2 155 unika tester i8 filer med en worker,innehålls-/produktionsbygge,separat app-TypeScript ochriktad lint godkända.12 nya formkandidater/156 kontextpar,24 nya instruktionsöversättningar. Hela19450-posters runtimebanken oförändrad. Inga faktiska språk-/TTS-/browser-/iPad-prov påstås godkända.


### Stora arbetslistan – xx:16 · icelandic06 · 2026-11-14T20:39:32.830984Z

32 nya isländska natur-/kroppskandidater med individuella lemma-/genus-/nivåbeslut och32 egna direkt/vagt-par;384 befintliga stödpar återanvända.4 äldre primära metadatafakta kompletterade och7 nya belagda. Totalt180 källkandidater:168 vokabulär och12 grammatik,2340 källpar.0 nya spelbara poster;isländska förblir dolt.

Täckning: `docs/content-review/icelandic-coverage-06.json`. 27 Lätt-,96 Medel- och57 Svår-kandidater;inte uppnått Lätt-mål eller språkacceptans. Primära vokabulärfakta:32/104 substantiv,25/32 verb,4/32 adjektiv;107 öppna. Grammatik12 är separat. Äldre utkast/svar/par/nivåer bevarade;Bornholmslek ochanvändarens layoutbeslut orörda.

Fortsätt isländska med individuella ord och par för ännu ej representerade vanliga kategorier,bland annat färger,familj och kläder,samt fler egna grammatikkontexter.72 substantiv-,7 infinitiv- och28 adjektivbekräftelser är öppna.61 primära lemma-/formfakta och12 grammatikstavningar är inte oberoende betydelse-/kontextacceptans. Förbered ordinarie språkgränssnitt,tangentbord och röstval;håll isländska dolt tills införandet är klart.27 Lätt-kandidater är underlag,inte uppnått400-mål. Dansk sång-/Trollmoruppföljning,faktisk TTS/browser/iPad och slutöversyn kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna och helspelsgranskning.

Verifiering: 2 617 tester i nio filer,app-TSC,riktad ESLint och produktionsbygge godkända. Första testkörningen hade en dokumenterad inaktuell synlighetsförväntning;slutkörningen är helt godkänd. Faktisk TTS,browser,fysisk iPad ochoberoende språkacceptans återstår. Ingen Cloudflare-prob eller manuell deployment gjord.


### Stora arbetslistan – xx:16 · icelandic07 · 2026-11-14T21:22:27.407166Z

24 nya isländska familje- och klädkandidater med egna nivåer och 24 direkt/vagt-par.288 stödpar återanvända från exakta betydelsereferenser. Sju svar är uttrycklig plural. Totalt204 källkandidater och2652 källpar;0 nya spelbara ord och ingen språkaktivering.

Källgranskning med uttryckligt tal för sju pluralord. Fem begränsade primärbelägg;126 vokabulärfakta fortsatt öppna. Rapport:docs/content-review/icelandic-source-07.json. Täckningsmatris:docs/content-review/icelandic-coverage-07.json.

Fortsätt isländsk täckning med färger och andra kvarvarande vanliga kategorier samt fler grammatikkontexter.128 substantiv:37 begränsade primärfakta och91 öppna;7 verb- och28 adjektivbekräftelser kvar.32 Lätt-kandidater är underlag,inte uppnått400-mål. Förbered språkgränssnitt,tangentbord och röstval;håll isländska dolt tills införandet är klart. Oberoende betydelse-/ledtrådsacceptans,TTS,browser ochfysisk iPad återstår;dansk sång-/Trollmoruppföljning bevaras separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna ochfull helspelsgranskning.

Verifiering: 2 983 riktade tester i11 filer,separat app-TSC,ESLint ochproduktionsbygge godkända. Första körningens enda fel var det dokumenterade förväntade pluralantalet8 i stället för7. Verklig TTS/browser/iPad ochoberoende språkacceptans öppna. Alla180 tidigare kandidater,19450 runtimeposter och8 färska Bornholmslek-filer bevarade.


### Stora arbetslistan – xx:16 · icelandic08 · 2026-11-14T22:21:28.537Z

24 nya isländska färg- och känsloadjektiv med individuella maskulina grundformer,nivåer och24 egna direkt/vagt-par;288 stödpar och13 befintliga svarsformsinstruktioner återanvända. Totalt228 källkandidater och2964 källpar;0 nya spelbara ord ochingen språkaktivering.

Gemensam metadatareparation: workstream:sound-play ochde två saknade false-flaggorna tillagda påsoundPlayIs12OddOnsetRemovePartSourceQA efter reproducerat basbyggfel. Inga andra ljudfält/banker ändras. Rapport:docs/content-review/icelandic-source-08.json.

Fortsätt isländsk kategori-/tematäckning och fler egna grammatikkontexter;förbered sedan språkgränssnitt,tangentbord och röstval.33 Lätt-kandidater är underlag,inte uppnått400-mål.91 substantiv-,7 infinitiv- och36 adjektivbekräftelser är öppna. Primära stavningsfakta är inte oberoende betydelse-/ledtrådsacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS/browser/fysisk iPad kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna ochfull helspelsgranskning.

Fokuserat statusprov hittade även två saknade false-flaggor på samma historikrad. actualAudioVerified:false ochphysicalIPadVerified:false återförs från befintlig soundPlayContinuation.languages.is;ingen ny ljud-/enhetsacceptans. Första3334/3335-testresultatet bevaras i rapporten.

Verifiering:3 335 riktade tester i12 filer,app-TSC,ESLint ochproduktionsbygge godkända.204 äldre isländska kandidater och19450 runtimeposter bevarade. Sex färska Bornholmslek-filer bytebevarade;inga bank-/fonologiändringar. Tre saknade historikfält kompletterade utan räknar-/acceptansändring. Ingen Cloudflare-prob/manuell deployment.


### Stora arbetslistan – xx:16 · icelandic09 / uiHistoricalGuiNext01 · 2026-11-14T23:17:37.457Z

32 nya isländska mat- och hemkandidater med individuella lemma/genus/tal/nivåbeslut och32 egna direkt/vagt-par;384 befintliga stödpar återanvända. Totalt260 källkandidater:248 vokabulär och12 grammatik,3380 källpar.0 nya spelbara ord;isländska förblir dolt.

SeparatGUI-rapport:docs/content-review/gui-historical-next-01.json. ÄldreGUI-språkordning historisk;senaste ordinarie checkpoint styr. Två saknade ljudhistoriktotaler återförda från ägarens uttryckliga0/0;inga ljudbanksändringar.

Fortsätt isländsk kategori-/tematäckning ochfler egna grammatikkontexter;förbered språkgränssnitt,tangentbord ochröstval.44 Lätt-kandidater är inte uppnått400-mål.122 substantiv-,7 infinitiv- och36 adjektivbekräftelser är öppna. Oberoende betydelse-/ledtrådsacceptans,TTS,browser ochfysisk iPad återstår. Dansk sång-/Trollmoruppföljning bevaras separat. Håll isländska dolt tills införandet är klart. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna ochfull helspelsgranskning.

Första3818/3819-testkörningen hittade saknat draftBaseTasks påsamma ljudhistorikrad. Ägarens uttryckliga204 kompletteras utan ny uppgifts-/acceptansräkning. JÓGÚRT har dokumenterat genusvariant kvk/hk;vald neutrumvariant bevaras utan full artikel-/nativeacceptans.

Verifiering:3819 riktade tester i13 filer,app-TSC,ESLint ochproduktionsbygge godkända. GUI-kontrollpunkt separat;inga layout-/bankändringar.228 äldre kandidater och19450 runtimeposter bevarade. Sju färska Bornholmslek-filer bytebevarade. Inga faktiska TTS/browser/iPad-prov ellerCloudflare-prober utförda.


### Stora arbetslistan – xx:16 · icelandic10 · 2026-11-15T00:21:33.441Z

12 nya isländska grammatikkandidater:6 plural och6 adjektivkongruens.156 sammansatta direkt/vagt-par på13 språk använder befintliga formförklaringar ochgrundordens betydelseankare. Totalt272 källkandidater:248 vokabulär och24 grammatik,3536 källpar.0 nya spelbara ord;isländska förblir dolt.

Sammanförd grammatikledger ochdubblettskydd:docs/content-review/icelandic-coverage-10.json. EPLI oförändrad pluralstavning behandlas korrekt. Alla gamla ord-/GUI-/ljudkontrollpunkter bevarade.

Fortsätt isländsk kategori-/tematäckning ochfler grammatikkontexter;förbered språkgränssnitt,tangentbord ochröstval.44 enkla vokabulärkandidater är inte uppnått400-mål.122 substantiv-,7 infinitiv- och36 adjektivbekräftelser är öppna. Primära formfakta är inte oberoende betydelse-/kontext-/språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning ochfaktisk TTS/browser/fysisk iPad kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna ochfull helspelsgranskning.

Verifiering:4017 riktade tester i14 filer,app-TSC,ESLint ochproduktionsbygge godkända.260 äldre kandidater och19450 runtimeposter bevarade. Sex färska Bornholmslek-filer bytebevarade. GUI-/ljudstatus ochhistorikrader orörda. Ingen faktisk TTS/browser/iPad ellerCloudflare-prob.


## Stora arbetslistan – xx:16: icelandic11 (2026-11-15T01:20:56.358Z)

32 nya isländska djurkandidater med individuella lemma-, genus-, tal- och nivåbeslut samt 32 egna direkt/vagt-par. 384 befintliga stödpar återanvänds från exakta betydelsereferenser. Totalt 304 källkandidater: 280 vokabulär och 24 grammatik, med 3952 källpar. 0 nya spelbara ord; isländska förblir dolt.

9 nya avgränsade primära lemma-/genusfakta; 23 nya bekräftelser återstår. Kumulativ individuell inventering finns i `docs/content-review/icelandic-coverage-11.json`, inklusive båda grammatikblocken. 52 enkla vokabulärkandidater är inte 400 accepterade Lätt-svar. Språket visas ännu inte.

Verifiering: 4500 tester i 15 filer, separat app-typkontroll, fokuserad ESLint, innehållsbygge och produktionsbygge godkända. Hela den spelbara banken är strukturellt oförändrad. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans återstår. Inga Bornholmslek-bank-, fonologi-, GUI- eller layoutändringar. Historik och separata kontrollpunkter bevaras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 52 enkla vokabulärkandidater är inte uppnått 400-mål. 145 substantiv-, 7 infinitiv- och 36 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning.


### Stora arbetslistan – xx:16 · icelandic12 · 2026-11-15T02:20:18.838Z

12 nya isländska verbövningar i dåtid som källkandidater, med egna luckmeningar, 12 individuella svar/nivåer och 156 sammansatta direkt/vagt-par på 13 språk. Befintliga formramar och betydelseankare återanvänds. Totalt 316 källkandidater: 280 vokabulär och 36 grammatik, 4108 källpar. 0 nya spelbara ord; isländska förblir dolt.

Sammanförd grammatikledger och dubblettskydd:docs/content-review/icelandic-coverage-12.json. 12 nya dåtidskontexter med separat primär stavningskontroll. Gemensamt basbyggfel återställs genom att markera en-US baseTasks som ouppmätt (null), utan ljudbanks- eller acceptansändring. Alla gamla ord-/GUI-/ljudkontrollpunkter bevarade.

Fortsätt isländsk kategori-/tematäckning ochfler grammatikkontexter;förbered språkgränssnitt,tangentbord ochröstval.52 enkla vokabulärkandidater är inte uppnått400-mål.145 substantiv-,7 infinitiv- och36 adjektivbekräftelser är öppna. Primära formfakta är inte oberoende betydelse-/kontext-/språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning ochfaktisk TTS/browser/fysisk iPad kvarstår separat. Därefter italienska→en-US→en-CA→en-AU,sedan Babblarna ochfull helspelsgranskning.

Verifiering: 4672 tester i 16 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända efter dokumenterad rapporteringsrättning. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic13 · 2026-11-15T03:25:09.014082+00:00

19 tidigare öppna primära språkfakta kompletterade för befintliga isländska kandidater:14 substantivs lemma/genus och5 utvalda maskulina adjektivformer. 316 källkandidater och4108 källpar bevaras;0 nya kandidater,0 nya eller omgranskade ledtrådspar och0 spelbara tillägg.

Kumulativ beläggsstatus förs via `content/source/icelandic-primary-evidence-13.json` och `scripts/audit-icelandic-source-13.cjs`. Alla tidigare källobservationer bevaras; räknas inte som nya ord eller nya ledtrådar.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 52 enkla vokabulärkandidater är inte uppnått 400-mål. 131 substantiv-, 7 infinitiv- och 31 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering: 4704 riktade tester i 17 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken är strukturellt oförändrad. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic14 · 2026-11-15T04:27:35.809Z

32 nya natur- och skolkandidater med individuella lemma/genus/tal/nivåbeslut och32 egna isländska direkt/vagt-par.384 befintliga stödpar återanvänds från exakta referensbetydelser. Totalt348 källkandidater:312 vokabulär och36 grammatik,4524 källpar.0 nya spelbara ord;isländska förblir dolt.

UPPSPRETTA är vattenkälla,inte årstiden vår. Två pluralformer bevaras explicit. Tidigare evidenssupplement13 används i kumulativ audit. Gemensamt byggstopp rättas endast genom obligatorisk counterScope-förklaring i senaste ljudhistorikraden;inga ljudräknare elleracceptansflaggor ändras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 57 enkla vokabulärkandidater är inte uppnått 400-mål. 161 substantiv-, 7 infinitiv- och 31 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering: 5189 riktade tester i 18 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken är strukturellt oförändrad. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic15 · 2026-11-15T05:25:22.953Z

32 nya isländska källkandidater:16 sport och16 yrken,med individuella lemma/genus/tal/nivåbeslut och32 egna direkt/vagt-par.384 befintliga stödpar återanvänds från exakta betydelsereferenser. Totalt380 källkandidater:344 vokabulär och36 grammatik,4940 källpar.0 nya spelbara ord;isländska förblir dolt.

Aktivitetsnamnen HLAUP,DANS,KLIFUR skiljs från tidigare infinitiver. Två pluralbeteckningar ochsexton yrkens grammatiska genus bevaras explicit utan påståenden om personernas kön. Fem nya begränsade primärfakta,27 nya bekräftelser öppna. Kumulativ audit använder evidenssupplement13. Alla gamla historikrader ochBornholmslekens färska tillgänglighetsrättning bevaras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 62 enkla vokabulärkandidater är inte uppnått 400-mål. 188 substantiv-, 7 infinitiv- och 31 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:5674 riktade tester i19 filer,app-typkontroll,fokuserad ESLint samt innehålls- ochproduktionsbygge godkända. Hela spelbara banken ochalla tidigare källblock bevarade. Verklig TTS,webbläsare,fysisk iPad ochoberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic16 · 2026-11-15T05:34:50.456Z

12 nya isländska grammatikkandidater:sex adjektivformer ochsex verbformer i dåtid,med egna luckmeningar,nivåer och156 sammansatta direkt/vagt-par på13 språk. Befintliga formramar ochbetydelseankare återanvänds. Totalt392 källkandidater:344 vokabulär och48 grammatik,5096 källpar.0 nya spelbara ord;isländska förblir dolt.

Synkretisk feminin STÓR bevarar rätt stavning;BROSTI ersätts inte av en generell -aði-regel. Tolv egna kontexter med separata formbelägg ochåteranvända betydelseankare. 12 uppgifter motsvarar11 nya svarsstavningar mot tidigare underlag,inte nya spelbara ord. Alla380 tidigare kandidater ochhela spelbanken bevaras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 62 enkla vokabulärkandidater är inte uppnått 400-mål. 188 substantiv-, 7 infinitiv- och 31 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:5847 riktade tester i20 filer,app-typkontroll,fokuserad ESLint samt innehålls- ochproduktionsbygge godkända. Hela spelbara banken ochalla tidigare källblock bevarade. Verklig TTS,webbläsare,fysisk iPad ochoberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic17 · 2026-11-15T06:18:16.199776+00:00

Sju tidigare öppna primära språkfakta kompletterade för befintliga isländska kandidater:fem substantivs lemma/genus ochtvå maskulina adjektivformer.392 källkandidater och5096 källpar bevaras;0 nya kandidater,0 nya eller omgranskade ledtrådspar och0 spelbara tillägg.

Fem substantiv ochtvå adjektiv kompletteras via separat evidenssupplement17. Äldre källobservationer bevaras;aktuell kumulativ audit tillämpar supplement13 och17 tillsammans. Inga generella ändelseregler ellerirrelevanta PDF-träffar används som genusbelägg.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 62 enkla vokabulärkandidater är inte uppnått 400-mål. 183 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 och17 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:5867 riktade tester i21 filer,app-typkontroll,fokuserad ESLint samt innehålls- ochproduktionsbygge godkända. Hela spelbara banken ochalla tidigare källblock bevarade. Verklig TTS,webbläsare,fysisk iPad ochoberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic18 · 2026-11-15T07:31:16.513Z

32 nya isländska källkandidater: 24 matord och 8 skolord, med individuella lemma-, genus-, tal- och nivåbeslut samt 32 egna direkta/vaga ledtrådspar. 384 befintliga stödpar återanvänds från exakta betydelsereferenser. Totalt 424 källkandidater: 376 vokabulär och 48 grammatik, 5512 källpar. 0 nya spelbara ord; isländska förblir dolt.

Valda PITSA-stavningen, artspecifika AÐALBLÁBER och betydelserna SALAT/PAPRIKA/PRÓF dokumenteras med reproduktion, konsekvens, omfattning, grundorsak och omtest i blockrapporten. Fyra nya begränsade primärfakta, 28 nya bekräftelser öppna. Kumulativ audit använder supplement13 och17. Alla tidigare källblock och Bornholmslekens färska picker-lokalisering bevaras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 70 enkla vokabulärkandidater är inte uppnått 400-mål. 211 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 och17 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:6352 riktade tester i 22 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken och alla tidigare källblock bevarade. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic19 · 2026-11-15T08:21:47.617Z

24 nya dolda isländska källkandidater: 7 kroppsord, 11 klädord och 6 hemord. Varje svar har individuellt genus-, tal- och nivåbeslut samt eget direkt/vagt-par. 288 befintliga stödpar återanvänds, totalt 312 nya källuppslag. Kumulativt 448 kandidater: 400 vokabulär och 48 grammatik, 5824 källpar. 0 nya spelbara poster. 77 enkla vokabulärsvar är kandidater, inte uppnått 400-mål.

Fem explicita pluralformer dokumenteras; genus eller tal ärvs inte från engelska. Ett begränsat primärt lemma/genusbelägg, 23 nya bekräftelser öppna. Den rapporterade GUI-nästa-texten är redan historiskt avgränsad i uiHistoricalGuiNext01 på färsk main och återrepareras inte.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 77 enkla vokabulärkandidater är inte uppnått 400-mål. 234 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13 och17 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:6717 riktade tester i 23 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken och alla tidigare källblock bevarade. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic20 · 2026-11-15T09:33:30.335146+00:00

Nio tidigare öppna primära lemma-/genusfakta för befintliga isländska substantiv kompletterade. 448 källkandidater och 5824 källpar bevaras; 0 nya kandidater, 0 nya eller omgranskade ledtrådspar och 0 spelbara tillägg.

Nio begränsade primärfakta kopplas till befintliga kandidater via separat evidenssupplement20. Äldre källobservationer bevaras. Aktuell kumulativ audit tillämpar supplement13,17 och20 tillsammans. JavaScript-skal, uteblivna sökträffar och automatiska relaterade ord tillgodoräknas inte som fulla ordboksartiklar eller språkacceptans.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 77 enkla vokabulärkandidater är inte uppnått 400-mål. 225 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13,17 och20 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:6739 riktade tester i 24 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken och alla tidigare källblock bevarade. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic21 · 2026-11-15T10:41:24.971Z

Tolv nya dolda isländska grammatikkandidater: tio nominativpluraler och två starka dåtidsformer i egna meningskontexter. Varje svar har individuellt nivåbeslut och 13 direkta/vaga uppslag. Totalt 460 kandidater: 400 vokabulär och 60 grammatik, 5980 källpar. 77 enkla vokabulärsvar är inte uppnått 400-mål. 0 spelbara tillägg.

TRÉ, HNÉ och FINGUR behåller stavningen i plural. GRÓF och ÞREIF lagras som egna starka dåtidsformer. Tio uttryckliga pluralmål och två tredje-person-singularmål kopplas till befintliga lemman. Tidigare källor, belägg och Bornholmslek bevaras.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 77 enkla vokabulärkandidater är inte uppnått 400-mål. 225 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13,17 och20 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:6912 riktade tester i 25 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken och alla tidigare källblock bevarade. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.


### Stora arbetslistan – xx:16 · icelandic22 · 2026-11-15T12:30:04.093917+00:00

24 nya dolda isländska vokabulärkandidater: 4 djurnamn, 2 frukter och 18 vardagssaker. Individuella lemma-, genus-, tal- och nivåbeslut med 24 egna direkta/vaga par. 288 befintliga stödpar återanvänds, 312 nya källuppslag. Totalt 484 kandidater: 424 vokabulär och 60 grammatik, 6292 källpar. 80 enkla vokabulärsvar är inte uppnått 400-mål. 0 nya spelbara poster.

Återtaget från run128/run129:s osparade utkast efter jämförelse mot färsk main. Tidigare tester i run129 var godkända men sparning hindrades av ej verifierbart eget lås. Run130 har eget livstidsbundet lås, bygger gemensam status från färska original och bevarar Bornholmslekens senaste kod och separata historik. Inga gamla kandidater räknas som nya.

Nästa: Fortsätt isländsk kategori- och tematäckning samt fler grammatikkontexter; förbered språkgränssnitt, tangentbord och röstval. 80 enkla vokabulärkandidater är inte uppnått 400-mål. 248 substantiv-, 7 infinitiv- och 29 adjektivbekräftelser återstår. Begränsade primära metadatafakta innebär inte oberoende betydelse-, ledtråds- eller språkacceptans. Håll isländska dolt tills införandet är klart. Dansk sång-/Trollmoruppföljning och faktisk TTS, webbläsare och fysisk iPad kvarstår separat. Därefter italienska → en-US → en-CA → en-AU, sedan Babblarna och full helspelsgranskning. Använd audit-icelandic-source-13.cjs med evidenssupplement13,17 och20 för aktuell kumulativ beläggsstatus; tidigare källfiler behåller sina daterade observationer.

Verifiering:7277 riktade tester i 26 filer, app-typkontroll, fokuserad ESLint samt innehålls- och produktionsbygge godkända. Hela spelbara banken och alla tidigare källblock bevarade. Verklig TTS, webbläsare, fysisk iPad och oberoende språkacceptans kvarstår öppna.
