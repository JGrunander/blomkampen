# Barnvisor och sammansättningar – första genomgången

197 nya poster: återstående 137 poster inom Barnvisor på nio språk, 30 svenska sammansättningar och 30 engelska öppna, slutna och bindestreckssammansättningar. Den redan granskade posten i Barnvisor är bevarad. Arbetet följer ord/betydelse → lokal ordnivå → direkt och inferentiell ledtråd.

## Rättelser

- Serbiska СУНЦЕ (solen) i solsken-konceptet är rättat till СУНЧЕВА СВЕТЛОСТ (solljus), med motsvarande accepterat svar och svår nivå.
- 25 nivåer ändrade. Samma ord på samma språk behåller tidigare granskad nivå där betydelsen är densamma.
- Ofullständiga och ordagrant översatta sångrader ersatta av begripliga beskrivningar. Sångkoppling används bara där den hjälper; det förutsätts inte att en svensk sång har en etablerad lokal version.
- Svenska bestämda former RÄVEN, TOMTEN och BJÖRNEN efterfrågas uttryckligen i den direkta ledtråden.
- Serbiska ДЕДА МРАЗ får en nyårsledtråd i stället för att beskrivas som en specifikt julanknuten figur.
- Generiska vaga ledtrådar som endast hänvisade till barnvisor har ersatts av egenskaper, handlingar eller associationer.
- 48 variantposter återanvänder ledtrådspar från inspekterade, tidigare granskade poster med samma ord och betydelse, bland annat skillnaden mellan bagare och konditor.
- Engelska uttryck som meanwhile, furthermore och throughout får egna betydelsebaserade ledtrådar. Mellanslag, bindestreck, ordklasser och övningskategorier är bevarade.
- Solskydd syftar här på hudprodukten, i linje med postens befintliga översättningsstöd.

## Validering och avgränsning

`build-content.cjs` och `check-editorial-review.cjs` passerar. Återbygge från exakt upstream-råkatalog (blob 9a9aaff032de563b58f12a6182243687413873a1) ger byte-identiskt publicerat innehåll. Alla 5 620 tidigare signaturer och deras postinnehåll är bevarade. Inga granskningsflaggor på dessa 197 poster.

Totalt har 5 817 av 6 446 publicerade poster genomgått första granskningen; 629 återstår. Inga saknade ledtrådsuppslag, svarsläckor, identiska direkta/vaga par eller olösta nivåkonflikter. Fem tidigare nivåundantag kvarstår. I hela katalogen återstår 169 flaggor för återanvänd vag ledtråd, 26 för möjliga alternativa svar och 16 för långa svar.

Signaturen avser postens eget ord, nivå och egna ledtrådspar. Separata ännu ogranskade stödposter för uttryck, inklusive skolnivå/röntgen och vissa översatta stödledtrådar för sammansättningar, står kvar i kön. Detta är inte en färdigkalibrerad katalog. En andra genomgång av samtliga ledtrådspar återstår efter första genomgången. Full appbyggnad och visuell QA ingår inte i denna innehållsomgång.

## Källor för kontrollerade fakta och betydelser

- https://www.astridlindgren.com/de-sv-se/karaktarerna/pippi-langstrump
- https://astridlindgrensvarld.se/karaktar/pippi-langstrump/
- https://katalog.visarkiv.se/lib/views/visolat/ShowRecord.aspx?id=963139
- https://dictionary.cambridge.org/dictionary/english/meanwhile
- https://dictionary.cambridge.org/dictionary/english/furthermore
- https://dictionary.cambridge.org/dictionary/english/runner-up

## Exempel på svenska ledtrådspar

| Ord | Direkt | Vagare |
|---|---|---|
| LAMM | Fårets unge, som är vit i en välkänd svensk barnvisa. | Det lilla djuret håller sig nära tackan på ängen. |
| ULL | Fårets mjuka päls som kan användas till garn. | Kan lämna fårets rygg och bli en varm tröja. |
| STJÄRNA | En lysande himlakropp som kan se ut som en liten punkt på natten. | En av många avlägsna prickar som mörkret låter oss se. |
| SPINDEL | Litet djur med åtta ben som kan spinna nät. | Den kan fånga sin middag i trådar den själv har gjort. |
| BUSS | Stort vägfordon som kör många passagerare mellan hållplatser. | Dörrarna öppnas vid hållplatsen så att flera kan åka med. |
| EKORRE | Litet trädklättrande djur med yvig svans som äter frön och nötter. | Den yviga svansen följer med mellan grenarna. |
| SOLSKEN | Ljus som kommer direkt från solen. | När molnen skingras kan det rita skarpa skuggor på marken. |
| TROLLMOR | Mamman som sjunger för sina små troll i en svensk vaggvisa. | Hon har elva små att natta innan sagoskogen blir tyst. |
| RÄVEN | Det röda hunddjuret med yvig svans som springer över isen i en svensk visa. Svara i bestämd form. | I sagor får det här röda djuret ofta vara den listiga. |
| TOMTEN | Figuren med röd luva som delar ut julklappar. Svara i bestämd form. | Säcken kan vara full på väg dit och tom på hemvägen. |
| BJÖRNEN | Det stora skogsdjuret som sover i en svensk sånglek. Svara i bestämd form. | I sångleken är det klokt att hålla avstånd när sovaren vaknar. |
| SOCKERBAGARE | Yrkespersonen som bakar sötsaker i en välkänd svensk barnvisa. | I verkstaden kan mjöl och socker bli något till födelsedagsbordet. |
| MÅNE | Jordens naturliga satellit, som ofta nämns i vaggvisor. | Ibland ser den ut som en skära, ibland som en hel skiva. |
| BRODER | Det ord som står före Jakob i namnet på visan om mannen som sover. | Titeln före Jakob kan också användas om en man i ett kloster. |
| PIPPI | Förnamnet på Astrid Lindgrens starka flicka med efternamnet Långstrump. | Hemma hos henne finns både en häst och en apa. |
| PANNKAKA | En tunn, platt maträtt som gräddas av smet i en panna. | Kan vikas eller rullas runt en fyllning och ätas med söta eller salta tillbehör. |
| JORDGUBBE | Ett rött sommarbär med små frön på utsidan. | Serveras ofta med grädde på sommaren och växer lågt nära marken. |
| FOTBOLL | Lagsport där man främst sparkar en boll mot motståndarnas mål. | Två lag försöker få bollen förbi målvakten, främst med fötterna. |
| SOLSKEN | Ljus som kommer direkt från solen. | Det kan lysa genom ett fönster och skapa skarpa skuggor. |
| LEKPLATS | Plats utomhus med exempelvis gungor och rutschkana. | Gungor och rutschkanor bjuder in till lek utomhus. |
| BARNBOK | Läsning som skrivits särskilt för unga läsare. | Kan bli en berättelse som en vuxen läser vid läggdags. |
| BLÅBÄR | Litet mörkblått skogsbär vars mörka fruktkött kan färga tungan och fingrarna. | Växer på låga ris i skogen och kan färga munnen när man äter dem. |
| BADKAR | Stort kärl som man fyller med vatten och sätter sig i för att bada. | En propp håller kvar vattnet medan du ligger eller sitter i det. |
| SMÖRGÅS | En brödskiva med pålägg, till exempel ost eller skinka. | Kan packas till en utflykt; pålägget ligger ovanpå eller mellan brödskivor. |
| BARNVAGN | Litet fordon där ett barn ligger eller sitter och en vuxen skjuter på. | Små hjul låter ett trött barn följa med på promenaden. |
| SJUKHUS | Plats där sjuka och skadade får medicinsk vård. | Avdelningar och vårdpersonal hjälper människor som behöver behandling. |
| TANDBORSTE | Redskap med små strån som rengör munnen där man tuggar. | Små strån hjälper dig att nå runt tänderna morgon och kväll. |
| FLYGPLAN | En luftfarkost med fasta vingar. | Vingarna bär farkosten när den färdas mellan flygplatser. |
| SKOLVÄSKA | Behållare som elever tar med läroböcker och pennor i. | Här får böcker och pennor följa med mellan hemmet och klassrummet. |
| GLASÖGON | Två linser i en båge framför ögonen som hjälper oss att se. | Skalmarna vilar vid öronen och håller linserna på plats. |
| KÖTTBULLAR | Små bollar av kryddad köttfärs som steks eller kokas. | Färsen formas i händerna till små runda bitar som kan serveras med sås. |
| POTATISGRATÄNG | En ugnsrätt med tunt skivad potatis i en krämig sås och gyllene yta. | Mjuka skivor ligger i lager under en brynt yta och skopas upp ur en ugnsform. |
| TVÄTTSTUGA | Rum med utrustning för att tvätta kläder. | Här kan smutsiga kläder komma ut rena ur en maskin. |
| FRUKTSALLAD | En blandning av olika frukter skurna i små bitar. | Bitar av exempelvis äpple, banan och apelsin blandas färgglatt i samma skål. |
| TOMATSOPPA | En flytande maträtt som görs av tomater och ofta serveras varm. | Den röda färgen kommer från samma frukt som används till ketchup, men rätten äts med sked. |
| GARAGEDÖRR | Stor dörr till ett rum där bilen parkeras. | Måste öppnas för att bilen ska kunna köras in under tak. |
| KAFFEKOPP | Litet kärl med öra för en varm dryck av rostade bönor. | Örat håller fingrarna borta från den varma drycken av rostade bönor. |
| CHOKLADKAKA | Mjukt sött bakverk som smakar kakao. | Kakao färgar smeten brun innan den gräddas och skärs i mjuka bitar till fika. |
| TRÄDGÅRDSMÄSTARE | Yrke där man planterar och sköter blommor, buskar och träd. | Kan beskära buskar, rensa ogräs och hjälpa rabatterna att blomma. |
| SKATEBOARD | Bräda med hjul | Fyra små hjul under brädan låter dig rulla och göra trick. |
| SOLSKYDD | Kräm eller sprej som skyddar huden mot solens strålar. | Kan packas med till stranden och smörjas på huden. |
| VATTENPISTOL | Leksak som sprutar en tunn stråle när man trycker på avtryckaren. | I vattenleken fyller du behållaren och trycker för att spruta. |
| HAMBURGARE | Rund brödbulle med stekt färsbiff och andra tillbehör. | Brödet har en över- och underdel som håller biffen och tillbehören på plats. |
| DISKMASKIN | Apparat som automatiskt rengör tallrikar, koppar och bestick. | Smutsig servis ställs i korgar och blir ren av vattenstrålar. |
| JULKALENDER | Föremål med små luckor där en öppnas varje dag före decemberhögtiden. | En ny lucka kan gömma en bild eller liten överraskning varje decemberdag fram till jul. |
