# Ord som rösten kan läsa fel (1 januari 2027)

Joakim hörde att vår röst läste "kör" fel i ledtråden "Den har fyra hjul och kör på vägen." Här är fler ord att kontrollera, i samma ordning som vi gjorde med "brygga": prova, lyssna, byt.

**Joakims beslut 1 januari kl. 20.27: samma röst så långt det går.** Därför i den här ordningen för varje ord som låter fel:
1. Sofie (svenska) eller Sonia (engelska) med rätt uttal inskrivet.
2. Skriv om ledtråden så att ordet inte behövs, till exempel "rullar" i stället för "kör".
3. En annan röst bara när ordet självt måste läsas och inget annat hjälper.

**Hört av Joakim:** kör och planet är fel med Sofie. Mattias "brygga" är inte heller perfekt och provas om med Sofie. Provet ligger i PR #1052.

## Mätning av ljuden 1 januari kl. 20.50

**Bekräftat fel av Joakim:** kör och brygga. Planet hördes också som fel, men den ledtråden är utbytt och används inte längre. **Engelskan:** inget fel hittat än. En maskinell mätning av engelskan gick inte att lita på.

Alla 38 ljud med kör, körs och köra är mätta: ett riktigt tj-ljud brusar i 75 ms eller mer, ett k-ljud i högst 35 ms. Ord som köpa, kök och kött användes som facit för tj. 10 av 38 har k-ljud. **Åtta av dem används i spelet:**

| Ljud | Mening | Var i spelet |
|---|---|---|
| sv-auto-010-0002 | Den har fyra hjul och kör på vägen. | Blomkampen nybörjare, lätt: BIL |
| sv-auto-019-0185 | En bil som kör sjuka eller skadade människor till sjukhus. | AMBULANS, lätt |
| sv-auto-019-0180 | Föraren sitter på en sadel och kör med hjälm. | MOPED, vag |
| sv-auto-020-0341 | Där ska den som kör låta dig gå först. | ÖVERGÅNGSSTÄLLE, vag |
| sv-auto-003-0027 | När vännerna kör fast kan bibliotekets böcker ge henne en idé. | HERMIONE, vag |
| sv-auto-004-0083 | Bussen kör … stationen. | TILL, lätt och vag |
| sv-auto-004-0142 | … Det kör … berget. | GENOM, lätt och vag |
| sv-del-0825 | Skolbussen kör iväg. | Språklekar, Räkna ord |

Används inte längre: sv-auto-002-0582 (gammal DATOR) och sv-auto-012-0081 (gammal RATT). **Kön:** 23 av 24 är rätt. sv-auto-006-0175 "Vill att kön genast ska röra sig." har tj-ljud men används inte längre.

Mönster: efter "och" och "som" väljer rösten oftare fel. Nya ledtrådar bör därför undvika "och kör" och "som kör" tills uttalslistan finns.

**Så är listan gjord:** alla 25 120 inspelade texter är genomsökta efter ord som stavas lika men uttalas olika. Jag har läst texterna, inte lyssnat. Bara "kör" är hört av Joakim. Resten är misstänkta tills någon har lyssnat.

## Svenska (Sofie)

| Ord | Ska låta som | Kan bli fel som | Antal ljud | Exempel | Risk |
|---|---|---|---|---|---|
| **kör**, körs, köra | tj-ljud: ˈɕœːr, ˈɕœːrs, ˈɕœːra | en kör som sjunger (k-ljud) | cirka 36 | Bilen kör långsamt. | HÖG, hört |
| **kön** (i en kö) | k-ljud: ˈkøːn | tj-ljud | 24 | Platsen längst fram i kön. | HÖG |
| **fort** (snabbt) | kort o: ˈfʊʈ | fort som i borg | 11 | En mus springer fort. | MEDEL |
| **planet** (flygplanet) | ˈplɑːnet | planeten | 1 | Sitter längst fram i planet och styr … | MEDEL |
| **rom** (ensamt ord) | ˈrɔm eller ˈrʊmː, beror på betydelsen | det andra | 1 | rom | MEDEL |
| kex, sushi | två godkända uttal | – | 2 | kex | Joakim väljer |

Ska INTE ändras: "En kör." och "kören" (k-ljud), "Fort Boyard".

## Engelska (Sonia)

| Ord | Ska låta som | Kan bli fel som | Antal ljud | Exempel | Risk |
|---|---|---|---|---|---|
| **close** (nära) | kləʊs | kləʊz (stänga) | cirka 23 | The two buildings stand close together. | HÖG |
| **bow** (pilbåge, rosett) | bəʊ | baʊ (buga) | 12 | A tight bow. | HÖG |
| **tear, tears** (gråta) | tɪə, tɪəz | teə (riva) | cirka 12 | smiling face with tear | HÖG |
| **read** (har läst) | red | riːd | 2 | Our teacher read us a story. | MEDEL |
| **live** (direktsänd) | laɪv | lɪv (bor) | 2 | A camera that sends live video … | MEDEL |
| **wind** (linda) | waɪnd | wɪnd (blåst) | 1 | You wind the cable around … | MEDEL |
| **lead** (koppel) | liːd | led (bly) | 3 | When the lead appears, a tail starts wagging … | MEDEL |

Ska INTE ändras: "tear" och "Tear paper into pieces." (riva), "close" (stänga), "lives" (bor).

ChatGPT:s uttalslista med 289 ord finns på grenen `drafts/audio/shared/uttal-20261226` och används som stöd. Den gäller bara de första fem beställningarna.

## Plan

1. **Prov, cirka 12 korta ljud:** de höga och medelhöga orden, ett ljud av varje, med rätt uttal inskrivet. Joakim lyssnar på gammalt och nytt bredvid varandra. Kostar mindre än 1 kr.
2. **Joakim säger ja eller nej per ord.** Är det gamla ljudet rätt behålls det.
3. **Byt:** alla ljud med de ord som fick ja görs om, högst cirka 130 stycken och ungefär 3 kr. En gammal inspelning byts först när den nya är klar, så inget ord blir tyst.
4. **Så att det inte kommer tillbaka:** orden läggs i en gemensam uttalslista som alla nya beställningar använder. Det är en kodändring och kräver Joakims ja.

Hjälper inte det inskrivna uttalet gäller ordningen i Joakims beslut överst.
