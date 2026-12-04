# Tempus och Babblarna: 120 nya första-granskningar

Bas: PR #47 efter de första 60 sammansatta orden, commit `9bda7d72f6d2caf0d1824031daace905c6bdf7a0`. PR-utkastet omfattar nu totalt **180 nya poster** jämfört med main. Denna fortsättning omfattar **60 verbformsposter** på svenska, engelska och serbiska samt **60 Babblarna-poster** på nio språk, inklusive sex äldre serbiska namnvarianter med latinska bokstäver.

## Tempus
Alla 60 generella indirekta verbledtrådar ersätts med situationsbaserade luckmeningar. Meningarna står kvar på svarsspråket, även när instruktionen visas på ett annat språk. Språk, tempus och eventuell person/genus bevaras i alla nio instruktioner per övning. De 480 stödspråksparen har granskats uttryckligen.

Exempel: engelska SLEPT får nattkontexten ”Last night the baby ___ peacefully while the adults stayed awake.” Svenska SOVER, engelska SLEPT och serbiska СПАВАО kopplas inte ihop genom radnummer. Serbiska feminina former har feminina subjekt; tredje person plural har pluralsubjekt; ПЕЊЕ har reflexivt ”се” i luckmeningen. Engelska -ing-former kallas inte ett fristående presenstempus. READ har en explicit uttalsnotering för dåtid, utan att skriva ut svaret i ledtråden. Sömn begränsas inte till natten i definitionerna.

Ordens egna nivåer har bedömts per språk: **19 nivåer ändras**. Tidigare dokumenterad skillnad mellan verbformsövningen RUNNING och sportbegreppet bevaras med ny signatur för den nu omgranskade verbposten. Övriga fyra nivåundantag är oförändrade.

## Babblarna
Hela kategorin granskas på nio språk. Alla 60 egna ledtrådspar skrivs om. De direkta ledtrådarna använder figurernas färg och egenskaper; de indirekta ger en liten tänkt situation utifrån samma egenskaper, utan att återanvända färgen eller skriva namnet. Till exempel får den konstnärliga figuren en situation om ett vitt papper som snart kan få färg. Generella uppmaningar som ”en vän från en svensk barnserie” tas bort.

De sex ursprungliga figurernas presentationer kontrolleras mot Babblarnas egen webbplats. Alla befintliga namn, alfabet, translittereringar, läsningar, teckenenheter och stödrelationer bevaras. Befintliga translittereringar behandlas som befintliga spelbenämningar; ingen ny officiell lokalisering påstås. Alla poster behåller lätt nivå enligt kategorins beslutade användning. Kategorin och spelreglerna ändras inte. Bilder har inte ändrats eller fått en ny visuell granskning i denna omgång.

Samtliga nio effektiva ledtrådsspråk för var och en av de 60 posterna kontrolleras mot den explicit mappade figuren, även de sex serbiska namnvarianterna. Det ger ytterligare 480 granskade stödspråkspar.

## Verktygsstöd och verifiering
Korrigeringsverktyget kan nu spara granskade stödspråkspar per post. Hela korrigeringsmängden valideras före ändring. Okända språk, postens eget språk som stödspråk, saknade eller tomma fält, identiska ledtrådspar och oväntade fält avvisas utan delvis mutation. Språk som inte anges bevaras.

`reviewedSupportSignatures` kompletterar de äldre egna innehållssignaturerna för denna omgång. `scripts/check-support-review.cjs` verifierar **960** stödspråkspar och visar med en regression att en ändrad stödspråksinstruktion inte längre matchar granskningssignaturen. Dessa signaturer betyder första genomgången av just dessa par; de ersätter inte den andra kvalitetsöversynen enligt ORDGRANSKNING-PRINCIPER.md.

Utfört:
- `node scripts/check-editorial-review.cjs`: passerar på den nybyggda testbanken.
- `node scripts/check-support-review.cjs`: passerar, inklusive 960 aktuella stödledtrådssignaturer och atomiska avvisningar.
- Ny applicering av samtliga nio redaktionella källpaket på den oförändrade GitHub-publiceringsfilen ger exakt samma bank som den stegvisa bearbetningen.
- Alla **5 440 tidigare egna granskningssignaturer** från början av denna fortsättning matchar fortfarande. Efter tempus bevaras även dess 60 nya signaturer när Babblarna bearbetas.
- Totalt **5 560 / 6 446** poster har aktuell signatur från första genomgången; **886 återstår**.
- **54 387** befintliga ledtrådsspråksuppslag nåbara; inga saknade uppslag, identiska egna ledtrådspar, avslöjade hela svar enligt inventeringen eller olösta nivåkonflikter. Fem dokumenterade nivåundantag består.
- Återanvända indirekta ledtrådar flaggas för **284** poster, jämfört med 373 före denna fortsättning. De 26 alternativflaggorna och 16 längdflaggorna kvarstår.
- Denna fortsättning ändrar 64 egna direkta ledtrådar, 120 egna indirekta ledtrådar samt 19 ordnivåer. I explicit lagrade stödledtrådar ändras 80 direkta och 528 indirekta texter. Antalet granskade par är större än antalet ändrade par, eftersom korrekta texter bevaras.

Inga poster läggs till eller tas bort. Fullständigt innehållsbygge med TypeScript-valideringen, appbygge och visuell kontroll har inte körts här; testbanken är en direkt applicering av samma korrigeringsmodul på GitHubs publicerade JSON. Redaktionell AI-granskning, inte oberoende modersmålsgranskning. Utkastet är inte mergat eller publicerat.

## Källor
- [Babblarnas egna figurpresentationer](https://babblarna.se/om-babblarna/).
- [British Council: Past continuous](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/past-continuous): hjälpverb och -ing-form.
- [Cambridge Learner's Dictionary: read](https://dictionary.cambridge.org/dictionary/learner-english/read): dåtidsuttalet.
- [Svenska Akademiens grammatik, volym 2](https://svenska.se/SAG_Volym_2.pdf): starka verb och stamvariation.
- [Srpska enciklopedija: Glagolski pridevi](https://srpskaenciklopedija.rs/books/slovo-g/page/glagolski-pridevi): aktiva particip och genus-/numerusformer.

## Nästa arbete
Fortsätt med kvarvarande första-granskningar: bland annat populärkultur, barnvisor, franska uttryck, separata grammatikövningar och teckenspråk. High-school och x-ray har fortfarande sina nio kanoniska poster vardera kvar; de tidigare granskade engelska sammansättningsvarianterna räknas separat. Gör därefter den beslutade andra översynen av hela katalogens ledtrådspar. Merge och offentlig publicering ingår inte i denna fortsättning.
