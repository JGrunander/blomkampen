# Siluetter – block 13, 2026-11-02

Bas: 2321f69e264645d6328ff13991c0ab153e00c73e. 18 nya motiv och 163 nya ordkopplingar: totalt 151 bilder, 152 täckta kandidatmotiv inklusive återbruk och 1 426 ordkopplingar. Samtliga nya motiv täcker nio språk.

| Fil | Motiv | Betydelse-ID |
|---|---|---|
| s136.png | GRADSKIVA | legacy.sv.0295 |
| s137.png | GRÄS | legacy.sv.0149 |
| s138.png | HALSDUK | subject.clothing.scarf |
| s139.png | HAND | subject.body.hand |
| s140.png | HJÄRNA | subject.body.brain |
| s141.png | HJÄRTA | subject.body.heart |
| s142.png | HUVUD | subject.body.head |
| s143.png | HÄXA | legacy.sv.0327 |
| s144.png | JACKA | subject.clothing.jacket |
| s145.png | JULGRAN | legacy.sv.0323 |
| s146.png | JULKULA | legacy.sv.0325 |
| s147.png | JULTOMTE | legacy.sv.0339 |
| s148.png | KAFFEKOPP | legacy.variant.legacy.sv.0607, shared.expression.coffee-cup |
| s149.png | KLOCKA | legacy.sv.0189 |
| s151.png | LASTBIL | legacy.sv.0200 |
| s152.png | LJUS | legacy.sv.0319 |
| s153.png | LUNGA | subject.body.lung |
| s154.png | MOLN | legacy.sv.0148 |

## Betydelsegranskning

LJUS i kandidatlistan innehöll både adjektivet legacy.sv.0073 (motsatsen till mörk) och substantivet legacy.sv.0319 (stearinljus). Endast substantivet får s152. Kandidatens conceptIds korrigeras, den uteslutna betydelsen dokumenteras separat. Katalogen ändras inte. Moln legacy.sv.0148 får s154 medan spindel legacy.sv.0449 behåller s18 även när de japanska svaren båda skrivs くも. Hjärta avser kroppens organ. Kaffekoppens två granskade betydelser delar s148.

## Verifiering

Faktisk TypeScript-kopplingsfunktion körd isolerat med Node och samtliga 13 462 katalogposter; katalogens relevanta fält jämförda med samtliga 15 aktuella GitHub-shards och identiska. 1 426 publicerade ordposter kopplas. Språkantal: {"sv":164,"en":163,"sr":160,"de":155,"es":155,"fr":164,"zh-Hans":155,"ja":155,"ko":155}. Kontroller av samtliga nya motiv på nio språk, bildreferenser, tidigare återbruk och undantag för media/geografi/övningstext/icke-ordövningar/provkategorier passerar. Regressioner för moln/spindel och adjektiv/substantiv ljus tillagda tillsammans med tidigare boll/ballong, ben/fot och avvisat finger.

Vitest-filen uppdaterad men Vitest, full Vite/PWA-byggning och webbläsarprov inte körda i denna miljö. UI-beteende är oförändrat. Endast GitHub main; ingen Lovable-publicering.

Kvar: 187 bildgranskningar (34 tydliga, 153 provbildsmotiv), sex återbruksgranskningar. 72 semantiska undantag, två övningstyper och ett bildprövat undantag kvarstår. Hela inventeringen omfattar fortsatt 420 kandidater.

## Bildgranskning och generering

18 transparenta svarta PNG-bilder granskade på ljus bakgrund stort och i 76 px bildruta. Häxans första version nådde nederkanten; en bildredigering gav fri marginal och godkändes vid ny visuell kontroll. Alfa min 0, max minst 250; synliga konturer (alfa >128) innanför samtliga kanter. Genererade original kopieras oförändrade till public/silhouettes.

### Genereringsprompter
- s136: Standalone educational vocabulary silhouette. Subject: one semicircular protractor with broad rim and straight baseline, open semicircle center, no digits or fine ticks. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s137: Standalone educational vocabulary silhouette. Subject: one tuft of grass with long pointed blades of varied heights. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s138: Standalone educational vocabulary silhouette. Subject: one winter scarf loosely looped with two dangling fringed ends. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s139: Standalone educational vocabulary silhouette. Subject: one open human hand palm view, five fingers including thumb spread naturally. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s140: Standalone educational vocabulary silhouette. Subject: one human brain side view with two lobed hemispheric masses, cerebellum and short brainstem, a few broad transparent sulci. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s141: Standalone educational vocabulary silhouette. Subject: one anatomically recognizable human heart with tapered lower ventricle and large vessels rising above it, no arrows or labels. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s142: Standalone educational vocabulary silhouette. Subject: one human head side profile, forehead nose lips chin ear contour and short neck, no internal details. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s143: Standalone educational vocabulary silhouette. Subject: one witch riding a broom side profile, tall pointed hat, hooked nose, flowing cape and broom bristles. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s144: Standalone educational vocabulary silhouette. Subject: one short hip-length jacket front view, long sleeves, collar and open central front visible as narrow transparent gap. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s145: Standalone educational vocabulary silhouette. Subject: one decorated Christmas fir tree with stepped triangular branches, star on top and short trunk. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s146: Standalone educational vocabulary silhouette. Subject: one round Christmas bauble with small top cap and hanging loop. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s147: Standalone educational vocabulary silhouette. Subject: one Santa Claus side profile standing, pointed floppy hat, big beard, round belly, sack over shoulder and boots. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s148: Standalone educational vocabulary silhouette. Subject: one coffee cup side profile with C-shaped handle, saucer and two curling wisps of steam. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s149: Standalone educational vocabulary silhouette. Subject: one twin-bell alarm clock, circular body, two bells on top, two feet and two bold hands cut out transparently, no numbers. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s151: Standalone educational vocabulary silhouette. Subject: one cargo truck side view, cab with transparent window, long box body and three wheels. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s152: Standalone educational vocabulary silhouette. Subject: one upright candle with wax drips and teardrop flame, no holder. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s153: Standalone educational vocabulary silhouette. Subject: one anatomically recognizable pair of human lungs front view joined to trachea, separated lobed forms and open central gap. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s154: Standalone educational vocabulary silhouette. Subject: one rounded cumulus cloud, lobed top and slightly flatter base. Flat black, full object centered, wide margins, transparent background, clear at 76 pixels. Use only a few broad transparent gaps essential to recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients. Anatomy subjects are neutral non-graphic textbook diagrams.
- s143 marginalkorrigering: Edit this black witch-on-broom silhouette for a vocabulary learning game. Preserve the recognizable witch, pointed hat, cape, two feet, and broom. Make the entire figure smaller and centered so there is AT LEAST 12 percent completely transparent empty margin on ALL FOUR sides. The boots and broom must be fully inside the canvas, no clipping. Solid black silhouette, no shadow, no gray haze, no text, no border, transparent background.

## Uppföljande lokal verifiering 2026-11-02

11/11 tester i src/test/silhouettes.test.tsx passerar. Den utökade regressionen kontrollerar alla 151 registrerade bilder på samtliga nio språk, alla registrerade nationella provkategorier samt undantag för geografi och övningstext. Befintliga tester täcker 1 426 kopplingar, mediaundantag, betydelseskillnader och hjälpflödet vid ett fel kvar.

Återställd lokal arbetskopia med aktuell silhouettes.ts och aktuell testfil från main samt tidigare bildfiler: innehållsbygge, ordlisteexport, Vite och PWA-bygge passerar med NODE_OPTIONS=--max-old-space-size=4096. Detta är lokal verifiering, inte en ny komplett checkout av main eller verifiering av publicerad webbplats. Ingen Lovable-publicering. Inga nya bilder eller ordkopplingar tillagda i denna kontroll.
