# Redaktionell genomgång av återstående publicerade matord

Denna omgång omfattar 40 gemensamma begrepp på nio språk (360 poster) och 11 bevarade äldre varianter. Samtliga 578 publicerade poster i kategorin Mat har nu matchande granskningssignaturer. Opublicerade utkast ingår inte i denna slutsats. Arbetet är redaktionell AI-granskning, inte oberoende modersmålsgranskning.

## Innehåll

Glass, korv, godis, juice, kaka, smör, sylt, kött, pasta, choklad, kex, vatten, te, skinka, bulle, yoghurt, valnöt, mandel, broccoli, sallad, pannkaka, köttbullar, smörgås, ananas, avokado, paprika, champinjon, lingon, körsbär, persika, aprikos, melon, hamburgare, amerikanskt blåbär, potatisgratäng, fruktsallad, tomatsoppa, chokladkaka, varmkorv med bröd och jordnötssmör.

Betydelse, kategori, substantivform, stavning, befintliga läsningar/inmatningsenheter, två ledtrådsnivåer och språkets egen ordsvårighet har gåtts igenom. Användbara lätta ledtrådar behålls. Allmänna svåra ledtrådar ersätts med kännetecken eller användningsexempel. Godis kopplas inte längre till svensk lördagsvana på alla språk. Te beskrivs genom tillredning i stället för en utfästelse om lugnande effekt. Frukt, mjölkprodukter och maträtter tillåter relevanta lokala varianter.

Fem svar korrigeras eller preciseras: engelska ICECREAM → ICE CREAM, PEPPER → BELL PEPPER och BLUEBERRY → HIGHBUSH BLUEBERRY; franska brioche → petit pain sucré och serbiska ЗЕМИЧКА → СЛАТКА ЗЕМИЧКА i begreppet söt bulle. Den franska ersättningen har maskulint genus. Korrigeringsverktyget får validerat stöd för detta genusfält, med ett regressionstest som även kontrollerar att ogiltigt genus avvisas utan mutation.

Äldre varianter för pannkaka, jordgubbe, smörgås, köttbulle och vattenmelon på engelska/serbiska samt hamburgare på franska bevaras och granskas mot sina uttryckliga stödkopplingar. Singular och plural behålls. Den franska hamburgarvarianten hör nu även till Mat. Ingen post tas bort eller läggs till.

## Kontroller

- Innehållsbygget passerar: 6 446 publicerade poster och 323 utkast/granskningsposter.
- `check-editorial-review.cjs` passerar: identitet, idempotens, svar/inmatning, grammatiskt genus, översatta ledtrådar och granskningssignaturer.
- Alla 40 begrepp har exakt en publicerad post per språk. Alla 371 nytillkomna granskningsposter är substantiv, har Mat som kategori och har aktuella signaturer.
- Inga saknade ledtrådsuppslag, identiska lätta/svåra ledtrådspar eller hela svar avslöjade i ledtrådarna enligt projektets inventering. Fem redan dokumenterade skillnader mellan likadant stavade ord med olika betydelse/övning behålls. Inga olösta nivåkonflikter återstår i inventeringen.
- Franska `gratin de pommes de terre` behålls som svår fras. Den är fortfarande flaggad för längd. Källkomponenten WordDisplay stöder radbrytning och synliga mellanrum; visuell kontroll på olika skärmstorlekar har inte utförts.

Totalt har 3 261 av 6 446 publicerade poster matchande granskningssignaturer inklusive detta utkast; 3 185 återstår. Återanvänd indirekt ledtråd flaggas för 1 571 poster, jämfört med 1 796 före denna omgång. Tekniska flaggor är granskningssignaler, inte automatiska bevis på språkfel. Fullappbygge och den bredare testsviten har inte körts i denna omgång. Ändringarna är inte publicerade.

## Källkontroll för särskilda betydelser

- [Kew: Vaccinium corymbosum](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:261823-2/general-information) och [RHS: amerikanskt/högväxande blåbär](https://www.rhs.org.uk/plants/18670/vaccinium-corymbosum-f/details): art, ursprung och engelska namn. [NE](https://www.ne.se/uppslagsverk/skola/avancerad/amerikanskt-bl%C3%A5b%C3%A4r) stöder skillnaden i fruktkött mot skogens blåbär.
- [Kew: Vaccinium vitis-idaea](https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:293975-2/general-information) samt [serbisk officiell artlista](https://reg.pravno-informacioni-sistem.rs/api/Attachment/prilozi/429302/1.html): lingon och det serbiska namnet брусница.
- [iPlant: Prunus dulcis](https://www.iplant.cn/info/Prunus%20dulcis?t=z): det kinesiska mandelnamnet 巴旦木.
- [University of Washington, Burke Herbarium: Agaricus bisporus](https://www.burkeherbarium.org/imagecollection/taxon.php?Taxon=Agaricus+bisporus): odlad champinjon/button mushroom. [Kinas miljömyndighets artlista](https://www.mee.gov.cn/xxgk2018/xxgk/xxgk01/201805/W020180926382630924936.pdf) stöder namnet 双孢蘑菇.
