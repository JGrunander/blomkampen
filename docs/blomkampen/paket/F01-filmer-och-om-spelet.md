# F01 – Nya texter till Om spelet och fyra nya filmer

Beställd av Joakim 27 december 2026. Svenska och engelska. Detta är ett eget arbete och ersätter inte körningarna :16, :46, :00 och 07:55.

**Varför:** dagens texter är korta och delvis gamla. Dagens filmer är 30 sekunder, tysta, tecknade och 768 × 432 med fem bilder i sekunden. De visar inte det riktiga spelet, och en av dem kallar Språklekar för "Bornholmslek". De nya ska vara utförliga, visa spelet som det är nu och hålla hög kvalitet.

**Så här ska det se ut i spelet:** `docs/blomkampen/bilder/om-spelet-forslag-20261227.png` (Joakims ja 27 december kl. 00.48). Claude bygger det. Texterna, stegen och startbilderna ska passa in där.

## Syftet styr allt (Joakim 27 december kl. 00.41)

Vi ska helt enkelt ge folk något de kan läsa och visa, så att spelet blir begripligt snabbt.

| Material | Vem visar | För vem | Efteråt kan de |
|---|---|---|---|
| Blomkampen: text och film 1 | Läraren, på storbild | Eleverna, 7 år och uppåt | Börja spela själva direkt |
| Språklekar och nybörjare: text och film 2 | Läraren eller en förälder | Barn under 7 år | Göra en övning utan att kunna läsa |
| Lärarläget: text, film 3 och 4 | En kollega eller rektor, till exempel på ett arbetslagsmöte | Pedagoger | Skapa och dela en egen gloslista samma dag |

Det betyder:
- **Elevmaterialet talar till eleven**, inte om eleven. En sjuåring ska förstå varje mening.
- **Pedagogmaterialet talar till pedagogen**: vad det är bra för, hur man gör och hur lång tid det tar.
- **Varje text börjar med en kort version**: rubriken "Kort version" och högst fem numrerade steg. Varje steg har en rubrik på högst fyra ord, en mening på högst tolv ord och en bild ur spelet som visar just det. Stegen ska också fungera ett i taget på storbild. Allt ska gå att läsa högt på under 30 sekunder. Den längre förklaringen kommer under.
- **Filmerna ska gå att visa i ett klassrum.** Text i bild ska gå att läsa från sista bänkraden, och det ska fungera att pausa mellan scenerna.
- Går något att säga kortare ska det vara kortare. Utförligt betyder att inget viktigt saknas, inte att det är långt.

## Ordning: allt görs klart utan stopp

Joakim 27 december kl. 00.37: ChatGPT gör hela partiet redo. Vänta inte på svar mellan stegen.

| Steg | Vad |
|---|---|
| 1 | **T01** Alla sex texter, svenska och engelska |
| 2 | **F00** Manus och bildmanus till alla fyra filmerna, svenska och engelska |
| 3 | **F01** Filmen om Blomkampen på svenska. Gå igenom den mot kontrollistan och rätta. Den blir mall för resten |
| 4 | **F02–F04** De andra tre på svenska |
| 5 | **F05** Alla fyra på engelska |
| 6 | **Slutleverans** Allt samlat, med en kort sammanfattning |

Lämna varje steg så fort det är klart, så att inget försvinner. Är något oklart: välj det som stämmer bäst med det publicerade spelet, skriv upp valet och fortsätt. Räcker inte ett arbetspass fortsätter nästa där det förra slutade.

## Språk: först svenska och engelska, sedan två i taget

Det här partiet är bara svenska och engelska. Gör inget på andra språk nu. När båda är godkända och inne i spelet beställs nästa två språk, och så vidare. Förbered för det redan nu:

- Lämna varje film i två versioner: en med text i bild och en ren utan text (`-ren.mp4`). Texten ligger dessutom i `scener.json`.
- Spara inspelningen så att den kan göras om med ett annat språk: exakta klick, ord, väntetider och zoomlägen per scen, och skriptet om ett används.
- Välj scener som fungerar på alla språk. Rim och ljudexempel byts per språk, men scenens längd och upplägg är desamma.
- Lämna minst 25 procent luft i textplattor och mellan replikerna, eftersom andra språk ofta blir längre.

## Kvalitetsnivå: det här skiljer bra från godkänt

Målet är att en förälder eller lärare som aldrig har sett spelet kan använda det direkt efteråt, och vill göra det. Att allt är rätt räcker inte. Det ska också vara lätt, varmt och konkret.

### Så låter texterna

**I dag:** "Rätt gissningar fyller i svaret. Felgissningar påverkar blomman. När omgången är klar kan du gå vidare till nästa ord."

**Så ska det låta:** "Läs ledtråden och välj en bokstav. Finns den i ordet hamnar den på rätt plats, och finns den två gånger fylls båda platserna i. Finns den inte tappar blomman ett blad. Det gör inget, prova en ny bokstav. När hela ordet är klart trycker du på Nästa."

**I dag:** "Öppna lärarläget i spelinställningarna. Där kan du förbereda ordlistor och dela dem med en länk eller QR-kod."

**Så ska det låta:** "Har du veckans glosor i ett dokument? Kopiera dem och klistra in dem under Klistra in glosor, ett ord per rad. Skriv översättningen efter ett likhetstecken: `apple = äpple`. Tryck på Lägg in glosorna, så är listan klar att kontrollera."

Skillnaden:
- Läsaren gör något i varje mening.
- Man får veta vad som händer på skärmen efteråt.
- Det finns ett exempel i stället för en beskrivning.
- Oron tas bort där den uppstår: "Det gör inget, prova en ny bokstav."

Förebilderna visar tonen. Skriv egna texter, kopiera dem inte rakt av, och kontrollera även dem mot spelet.

**Undvik:** "kan användas för att", "möjliggör", "på ett roligt och lärorikt sätt", "olika funktioner", uppräkningar utan exempel och meningar som bara säger att något finns.

### Så ser filmerna ut

**En film är en liten berättelse, inte en rundtur i menyer.** Varje film följer en person som vill något och lyckas. Personen syns aldrig, bara det hen gör på skärmen:

| Film | Vem och vad | Känslan på slutet |
|---|---|---|
| Blomkampen | Ett barn vill lista ut ett klurigt ord | "Ett ord till!" |
| Språklekar | Ett barn som inte kan läsa klarar en hel uppgift själv | "Jag hörde det!" |
| Lärarläget | En lärare undrar om det är krångligt | "Var det inte svårare?" |
| Veckans glosor | En lärare har fem minuter före lektionen | "Klart, och klassen är i gång" |

**Regi**
- De första fem sekunderna visar det roligaste eller mest användbara, inte en logga.
- En sak i taget. Titta, handling, resultat, kort paus.
- Zooma in till att det viktiga fyller minst halva bilden. Mjuk zoom på 0,6–0,8 sekunder, aldrig studs.
- Markera tryck med en mjuk halvgenomskinlig cirkel. Pekaren rör sig lugnt, i en svag båge, och stannar kort före trycket.
- Klipp bort all väntan och allt letande. Skrivning av text visas i snabbare takt, med resultatet i vanlig takt.
- Visa ett ärligt fel i film 1 och 2. Det visar att spelet är snällt.
- Samma typsnitt, färger, textplatta och startbild i alla filmer, så att de hör ihop.
- Välj ord och uppgifter i förväg: vanliga, vackra bilder och inga tvetydiga svar.

**Förebild, film 4, scen 3**

| Fält | Innehåll |
|---|---|
| Tid | 0:21–0:36 |
| Skärm | Lärarläget, zoom på rutan Klistra in glosor |
| Händelse | Tio rader klistras in på en gång: `apple = äpple`, `bread = bröd` … Cirkel på Lägg in glosorna. Zooma ut mjukt till den färdiga listan med tio glosor. Håll 2 sekunder |
| Berättare | "Kopiera glosorna från ditt dokument och klistra in dem här. Ett ord på varje rad, med översättningen efter ett likhetstecken. Ett tryck, och alla tio ligger i listan." |
| Text i bild | Klistra in alla på en gång |

Alla scener ska vara så här noggranna.

### Arbetssätt: tre varv, inte ett

1. **Utkast.** Skriv eller spela in.
2. **Hård granskning.** Läs eller titta som tre olika personer: en sjuåring, en stressad lärare och en förälder som inte är van vid datorer. Skriv ner minst fem svagheter per text och film. Hittar du färre har du inte letat tillräckligt.
3. **Omarbetning.** Rätta allt och läs texten högt för dig själv. Stryk varje mening som inte hjälper läsaren att göra eller förstå något.

Sätt sedan betyg 1–5 på varje text och film:

| Fråga | Kräver |
|---|---|
| Stämmer allt med det publicerade spelet? | 5 |
| Kan en nybörjare göra det direkt efteråt? | 5 |
| Låter det naturligt på språket, inte översatt? | 5 |
| Är det varmt och konkret, utan tomma fraser? | minst 4 |
| Är filmen lugn, tydlig och läsbar på mobil? | minst 4 |

Når något inte gränsen görs ett varv till. Skicka med svagheterna du hittade, vad du ändrade och slutbetygen.

### Underkänns direkt

Påhittad funktion eller fel knappnamn. Text som bara är dagens text med fler ord. Engelska som följer svenskan ord för ord. Film med suddig text, hackig rörelse, synlig väntan eller scener som bara visar en meny. Berättartext som läser upp det som redan står i bild.

## Fakta: så här fungerar spelet

Använd bara detta och det du själv ser på https://bkse.pages.dev. Stämmer något inte med det publicerade spelet gäller spelet. Skriv upp skillnaden i leveransen. Hitta aldrig på en funktion.

**Start**
- Startrutan frågar hur gammal man är: under 7 eller 7 år och uppåt. Under 7 får Språklekar och Blomkampen för nybörjare.
- Man byter spel och kategori under Spelinställningar.

**Blomkampen (7 år och uppåt)**
- Man läser eller lyssnar på en ledtråd och hittar ordet bokstav för bokstav.
- Rätt bokstav fylls i på alla sina platser. Fel bokstav påverkar blomman.
- När ordet är klart visas en ruta med ordet, Läs upp igen och Nästa. Är alla tillåtna fel använda visas ordet med "Försök igen!" och Nästa. Nytt ord byter ord när som helst under spelet.
- Hör läser upp hela frågan. Hastighet ändrar takten.
- Språket för ordet och språket för ledtråden väljs var för sig.
- Ordens svårighetsgrad och ledtrådarnas (lätta eller svåra) är två olika val.
- Man kan träna på Alla ord, en kategori, flera kategorier eller en ordklass.
- Man kan svara med skärmens bokstäver eller tangentbord. I vissa kategorier drar man bokstäverna.

**Blomkampen för nybörjare:** ord med tre bokstäver, enkel ledtråd.

**Språklekar (under 7 år)**
- Man lyssnar och väljer en bild, eller räknar. Barnet behöver inte kunna läsa.
- Övningar: känna igen ljud, hitta rim, räkna ord i en mening, klappa stavelser, sätta ihop ord, ta bort en del av ett ord, första ljudet, börjar annorlunda, sista ljudet, ljuda ihop och minnas vilket ord som kom först, i mitten eller sist.
- Man kan välja en övning, flera eller blanda alla.
- Hör spelar frågan igen. Nästa ger en ny uppgift. Ångra tar tillbaka.
- Vid fel får man försöka igen. Efter rätt svar visas facit.

**Teckenspråk:** svenska handalfabetet och vanliga svenska tecken. Bilden kan förstoras. Tecknen är svenska även när textspråket är ett annat. På engelska: "Swedish Sign Language".

**Dela:** under Dela övningen, med länk eller QR-kod. I Blomkampen följer antal tillåtna fel med, och man väljer om spelaren får ändra inställningarna. I Språklekar kan man låsa till övningen.

**Lärarläget**
- Skapa ordlista: namn, språk för orden (Ord på) och språk för ledtrådarna (Ledtrådar på).
- Sök färdiga ord, eller klistra in egna glosor: ett ord per rad, med egen ledtråd eller översättning efter `=`, semikolon eller tabb. Högst 100 per lista.
- Välj tillåtna fel per ord (1–12 eller "Räkna inte fel"), om eleven får ändra inställningarna, och lätta eller svåra ledtrådar. (Ändrat 27 december kl. 01.10: de gamla valen "Spela utan att kunna få fel", "Lås felläget för eleven" och "Låt eleven ändra svårighetsnivå" är borta. Filma Lärarläget först när spelet visar de nya valen.) Saknas en svår ledtråd används den lätta.
- Testa elevläget före delning.
- Dela med QR-kod eller Kopiera elevlänk. QR-koden kan laddas ner och skrivas ut.
- Eleverna behöver inget konto och inga resultat registreras.
- Länken innehåller listan som den är just då. Ändras listan delar man en ny länk.
- Listorna sparas på lärarens enhet. Exportera och importera säkerhetskopia för att flytta dem.

**Skriv inte om:** antal ord eller uppgifter (det växer varje dag), vilka röster som finns, kommande funktioner, forskning eller effekter på lärande, priser, eller funktioner på andra språk än svenska och engelska.

## T01 – Texterna

Sex texter, var och en på svenska och engelska:

| Nyckel | Titel | Ungefärlig längd | Ska svara på |
|---|---|---|---|
| `game` | Om Blomkampen | 250–350 ord | Vad är det, för vem, hur spelar man från start till nästa ord, vad händer vid fel, vilka val finns |
| `beginner` | Blomkampen för nybörjare | 100–150 ord | Vem det passar, hur man gör, hur en vuxen kan hjälpa |
| `soundPlay` | Om Språklekar | 300–450 ord | Hur man börjar, vad varje övning går ut på med ett exempel, hur en vuxen kan leka med |
| `sign` | Teckenspråk | 120–180 ord | Handalfabetet, tecknen, förstoring, att det är svenska tecken |
| `settings` | Spelinställningar och delning | 200–300 ord | Språk, svårighetsgrad, kategorier, zoom, dela med länk och QR-kod |
| `teacher` | Om lärarläget | 400–600 ord | Arbeta med veckans glosor steg för steg, dela med klassen, spara, vanliga frågor |

**Så ska texterna vara**
- Börja med den korta versionen. Se tabellen överst för vem som läser.
- Vanliga ord, korta meningar, du-tilltal. Förklara ord som stavelse första gången.
- Mellanrubriker som säger vad man får veta. Högst fyra meningar per stycke. Steg i nummerordning när man ska göra något.
- Knappar och rutor heter exakt som i spelet på respektive språk. Kontrollera varje namn i spelet.
- Konkreta exempel med vanliga ord. Avsluta `soundPlay` och `teacher` med 3–5 vanliga frågor med korta svar.
- Engelskan skrivs som naturlig brittisk engelska, inte som en översättning. Exempel på rim och ljud måste fungera på engelska (cat – hat, inte katt – hatt).
- Språklekar heter Language Play på engelska. Namnet Bornholmslek används inte någonstans.
- Inget reklamspråk och inga utropstecken på rad.

**Format:** samma som `src/content/aboutGame.ts`: `title`, `back`, `intro` och `sections` med `[rubrik, text]`. Lägg till `steps` för den korta versionen: en lista med `heading`, `text` och `picture`, där `picture` beskriver exakt vilken del av skärmen som ska visas och vad som står där.

**Lämnas:** gren `drafts/texts/about/T01-20261227`, fil `docs/content-review/drafts/texts/about/T01-20261227.json`. Överst: `packageId`, `status: "draft-awaiting-Claude"`, `texts.sv`, `texts.en` och `differencesFromBrief`. Ingen PR och ingen ändring i `src/`.

## F00 – Manus och bildmanus

Fyra filmer. Varje film ska gå att förstå både med ljud och helt utan ljud.

### Film 1: Så spelar du Blomkampen, för elever (60–75 sekunder)
1. Spelet öppnas. En mening om vad det är.
2. Välj 7 år och uppåt. Spelplanen visas.
3. Läs ledtråden till ett lätt djurord. Tryck på Hör.
4. En rätt bokstav som finns på två platser fylls i på båda.
5. En fel bokstav. Visa lugnt vad som händer med blomman. Fel är en del av leken.
6. Ordet blir klart. Tryck på Nästa.
7. Spelinställningar: välj kategorin Djur och byt svårighetsgrad.
8. Avslut: "Nu är det din tur" och spelplanen med ett nytt ord. Språkval och delning hör till texten, inte till elevfilmen.

### Film 2: Så leker du Språklekar, för barn (60–75 sekunder)
1. Välj under 7 år och Språklekar.
2. Vad är det som låter: lyssna och välj bild.
3. Hitta rim: visa hela uppgiften, även ett fel svar och Försök igen.
4. Klappa stavelser: räkna och kolla svaret.
5. Första ljudet: ett kort exempel.
6. Välj träning: byt övning eller blanda.
7. Avslut: "Nu är det din tur" och en ny uppgift på skärmen.

### Film 3: Kom igång med Lärarläget, för pedagoger (60–75 sekunder)
1. Var man öppnar Lärarläget.
2. Vad det är bra för: egna ord, egen svårighet, ingen inloggning för eleverna.
3. Överblick över Mina ordlistor och Skapa ordlista.
4. Inställningarna: tillåtna fel och ledtrådar.
5. Spara och säkerhetskopia: listorna ligger på den här enheten.

### Film 4: Veckans glosor, från lista till klass, för pedagoger (90–120 sekunder)
Den viktigaste filmen. Glosor är mycket vanligt i klassrummet.
1. Läraren har veckans glosor i ett dokument, tio ord på engelska med svensk översättning.
2. Skapa ordlista "Veckans glosor". Ord på engelska, Ledtrådar på svenska.
3. Klistra in glosorna, till exempel `apple = äpple`. Visa hela klistringen och resultatet.
4. Kontrollera ett ord och skriv en egen ledtråd.
5. Välj sex tillåtna fel och lätta ledtrådar.
6. Testa elevläget.
7. Dela: visa QR-koden på storbild, skriv ut den eller kopiera elevlänken.
8. Eleven öppnar länken på en surfplatta och spelar direkt, utan konto.
9. Läraren rättar ett ord och delar en ny länk. Förklara varför.
10. Avslut: samma lista kan användas igen till nästa läxförhör.

På engelska byter film 4 riktning: svenska elever är inte målgruppen, så använd tio engelska stavningsord med engelska ledtrådar.

**Manuset har en rad per scen:** nummer, start- och sluttid, exakt vad som syns och vad man klickar på, berättartext, text i bild (högst åtta ord) och vilken sida och skärmstorlek som filmas.

**Berättartexten**
- Lugn och vänlig, 120–135 ord i minuten. Den ska passa bilden, inte läsa upp texten i bild.
- Svenska och engelska skrivs var för sig.
- Skriv den så att den kan läsas av en talsyntes: inga förkortningar, inga tecken som måste tolkas.

**Lämnas:** gren `drafts/films/F00-20261227`, fil `docs/content-review/drafts/films/F00-20261227.md` och samma scener i `F00-20261227.json` med fälten `film`, `language`, `scene`, `start`, `end`, `screen`, `action`, `narration`, `caption`. Fortsätt sedan direkt med filmerna.

## F01–F05 – Filmerna

**Bild**
- Riktig skärminspelning av https://bkse.pages.dev. Inga tecknade kopior och inga AI-bilder av spelet.
- 1920 × 1080, 30 bilder per sekund, H.264 MP4, yuv420p, `faststart`. Högst 15 MB per film.
- Spela in i surfplattestorlek på liggande skärm så att knappar och text blir stora. Text ska gå att läsa både på en mobil i cirka 360 punkters bredd och från sista bänkraden i ett klassrum. Zooma in lugnt på det som händer.
- Tydlig markering där man trycker. Låt varje resultat synas minst 1,5 sekunder.
- Mjuka och få övergångar. Inget som blinkar.
- Text i bild: mörklila (#3b0a5a) på ljus platta i spelets stil, nederst, aldrig ovanpå det man ska titta på.
- Börja med titeln i högst två sekunder. Avsluta med Blomkampen och adressen.

**Syns aldrig:** webbläsarens ram, bokmärken, aviseringar, namn, e-post, konton, riktiga elever eller skolor, felmeddelanden.

**Använd inte:** Babblarna eller andra kända figurer, texter ur Barnvisor, låtar eller inköpt material.

**Ljud**
- Lämna filmerna utan berättarröst. **Claude gör rösten** och lägger på den, så att det blir samma röst som i spelet och inom kostnadstaket.
- Beställ ingen röst, musik eller ljudeffekt någonstans och köp inga krediter.
- Planera bilden så att berättartexten hinner läsas, med minst 0,4 sekunders luft mellan scenerna.

**Lämnas per film:** en ZIP med
- `blomkampen-<namn>-<sv|en>.mp4` (namn: `spela`, `spraklekar`, `lararlage`, `glosor`)
- `blomkampen-<namn>-<sv|en>.vtt` med undertexter i rätt tid
- `blomkampen-<namn>-<sv|en>.webp`, en startbild i 1280 × 720
- `blomkampen-<namn>-<sv|en>-ren.mp4`, samma film utan text i bild
- `scener.json` med de faktiska tiderna, `narration` och `caption`
- `manifest.json` med filnamn, storlek, längd, sha256, inspelningsdatum och värdet `commit` från https://bkse.pages.dev/build-info.json

Prova inspelningen med tio sekunder före steg 2. Går det inte att spela in i den kvaliteten: skriv det i leveransen, gör T01 och F00 helt klara och lägg till exakta klick, ord och väntetider i bildmanuset, så att Claude kan spela in direkt efter det. Lämna inte en sämre ersättning.

## Egen kontroll före varje leverans

- [ ] En elev kan börja spela, och en pedagog kan dela en gloslista, efter att bara ha sett eller läst detta
- [ ] Varje text har en kort version som ryms på en skärm
- [ ] Tre varv är gjorda och betygen når gränserna i avsnittet Kvalitetsnivå
- [ ] Varje påstående är provat i det publicerade spelet
- [ ] Varje knappnamn är exakt som på skärmen, på rätt språk
- [ ] Ingen text nämner Bornholmslek, antal ord eller något som inte finns
- [ ] Svenska och engelska är korrekturlästa var för sig
- [ ] Filmen går att förstå utan ljud och går att läsa på mobil
- [ ] Undertexterna stämmer med berättartexten och tiderna
- [ ] Inga personuppgifter, kända figurer eller lånat material syns

## Efter leverans

Claude granskar fakta och språk, gör rösten, lägger på den och visar Joakim. Inget byts i spelet förrän Joakim har sagt ja till den färdiga versionen. Övriga språk beställs först därefter.
