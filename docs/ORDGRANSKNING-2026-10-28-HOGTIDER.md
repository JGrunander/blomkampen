# Högtider: 279 poster på nio språk

Fortsättning på PR #45, bascommit `b2a5fe0e5ab13287fc8eb866e1f8f252af351fa2`. Saker-omgången bevaras. Denna omgång omfattar alla **279 publicerade poster**, 31 begrepp på nio språk. Betydelse, kultur- och kalenderavgränsning, kategori, ordform, stavning/läsning/inmatning, ordsvårighet samt båda ledtrådarna har bedömts. Redaktionell AI-granskning, inte oberoende modersmålsgranskning.

## Ändringar

- Alla indirekta ledtrådar får konkreta kännetecken i stället för generella uppmaningar om högtider.
- Jul beskrivs genom firandet av Jesu födelse, utan ett universellt decemberdatum. Påsk beskrivs genom Jesu uppståndelse och äggtraditioner utan att förutsätta vår på hela jorden. Lokala sekulära firanden och presentfigurer beskrivs som traditioner, inte något alla familjer gör.
- Advent är en förberedelsetid, inte fyra ljus. Fyra söndagar anges för västliga traditioner.
- Ballonger behöver inte sväva, presenter ges inte bara på födelsedagar, och påskägg är inte alltid fyllda med godis.
- Svenska BELYSNING preciseras till LJUSSLINGA, KOSTYM till MASKERADDRÄKT och TOMTEN till JULTOMTE. Franska illuminations blir guirlande lumineuse med feminin grammatisk genusmarkering.
- Franska table de fête preciseras till table de la Slava. Den generella fête de la Saint-Jean blir fête d'Ivanjdan, med bevarad feminin substantivfras. Serbisk stek och Ivanjdan får betydelser som avser köttets tillagning respektive Johannes döparens födelse. Serbiska traditioner likställs inte med svensk julbuffé eller svensk midsommar.
- Fem ordnivåer samordnas med befintliga motsvarigheter utan att ändra tidigare granskade poster.

## Verifiering

`build-content.cjs` och `check-editorial-review.cjs` passerar för **6 446 publicerade poster och 323 utkast/granskningsposter**. Nytt bygge från GitHubs råkatalog (blob `9a9aaff032de563b58f12a6182243687413873a1`) jämförs byte för byte med det först testade bygget.

Samtliga **4 795 tidigare granskningssignaturer och deras innehåll** är oförändrade. Alla 279 nya matchar aktuellt innehåll. Totalt **5 074 av 6 446** poster är granskade; **1 372 återstår**. Ingen saknad ledtrådsåtkomst, inga hela svar i ledtrådarna, inga identiska direkt/indirekt-par och inga olösta nivåkonflikter enligt inventeringen. De fem dokumenterade nivåundantagen består.

Flaggan för återanvända indirekta ledtrådar minskar från 706 till **543** poster. De 16 längdflaggorna och 26 flaggorna för utskrivna alternativ kvarstår i hela katalogen. Inga poster läggs till eller tas bort och inga utkast publiceras. Fullappbygge och visuell kontroll ingår inte. Ändringarna ligger i PR-utkastet, inte på main eller den offentliga sidan.

## Källor

- [UNESCO: Slava](https://ich.unesco.org/en/RL/slava-celebration-of-family-saint-patrons-day-01010): familjens skyddshelgon, ljus, bröd och gemensam måltid.
- [Serbiens etnografiska museum: Saint Patron’s Day](https://nkns.etnografskimuzej.rs/en/popis-nkns/saint-patrons-day): högtidens religiösa och sociala sammanhang.
- [Serbiska ortodoxa kyrkan i Linz: Ivanjdan](https://www.spc-linz.at/srpske-slave/rodjenje-svetog-jovana-pretece-krstitelja-gospodnjeg-ivanjdan/): Johannes döparens födelse och kalenderdatum.
- [RTS: Ivanjdan och blomsterkransar](https://www.rts.rs/vesti/drustvo/4877099/na-ivanjdan-se-beru-lekovite-trave-i-pletu-venci-od-cveca.html): folkliga sommartraditioner.
- [ISOF: Första advent](https://www.isof.se/utforska/kunskapsbanker/lar-dig-mer-om-arets-namn-och-handelser/handelser/forsta-advent): förberedelsetid med fyra söndagar före jul.

## Fortsättning

PR #45 omfattar nu Saker 555 + Högtider 279 = **834 nya granskningar**. Fortsätt med kvarvarande kategorier efter inventering av aktuella signaturer. High-school och x-ray har nio poster vardera kvar för särskild betydelsekontroll. Tidigare krav på separat godkännande före merge/publicering kvarstår.
