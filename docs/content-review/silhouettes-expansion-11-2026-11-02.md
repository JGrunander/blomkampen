# Siluetter – block 11, 2026-11-02

Bas: 214d90723e1d2eb30b8d9afd6dbd4b6c569863fd. 18 nya bildfiler ger 173 nya ordkopplingar. Totalt 116 bilder, 117 täckta kandidatmotiv inklusive skolväskans återbruk och 1 086 publicerade ordkopplingar.

| Fil | Motiv | Betydelse-ID |
|---|---|---|
| s99.png | TROLLSLÄNDA | completed.animal.dragonfly |
| s100.png | ÅSNA | subject.animal.donkey |
| s101.png | ÖRN | subject.animal.eagle |
| s102.png | NALLE | legacy.sv.0197 |
| s103.png | BRÖD | core.bread |
| s104.png | DRUVA | legacy.sv.0106 |
| s105.png | GLASS | legacy.sv.0089, legacy.variant.extension.fr.en.0616, legacy.variant.legacy.en.0616 |
| s106.png | GODIS | legacy.sv.0096 |
| s107.png | HAMBURGARE | legacy.variant.extension.fr.sv.0613, legacy.variant.legacy.sv.0613, shared.extra.hamburger |
| s108.png | JORDGUBBE | legacy.variant.extension.fr.sv.0587, legacy.variant.legacy.en.0589, legacy.variant.legacy.sr.0588, legacy.variant.legacy.sv.0587, shared-game.strawberry |
| s109.png | KORV | legacy.sv.0091 |
| s110.png | OST | core.cheese |
| s111.png | PAPRIKA | legacy.sv.0132 |
| s112.png | PIZZA | legacy.sv.0090 |
| s113.png | TÅRTA | legacy.sv.0320 |
| s114.png | VATTENMELON | legacy.sv.0129, legacy.variant.legacy.en.0593, legacy.variant.legacy.sr.0591 |
| s115.png | ÄGG | core.egg |
| s116.png | VARMKORV MED BRÖD | legacy.variant.legacy.en.0617, shared.expression.hot-dog |

Samtliga nya motiv täcker nio språk. Språkantal totalt: {"sv":124,"en":125,"sr":123,"de":118,"es":118,"zh-Hans":118,"ja":118,"ko":118,"fr":124}. Bilderna är representativa exempel: bröd som limpa/skiva, ost som ostkil, glass som strut och druva som druvklase. Ordens befintliga direkt/indirekta ledtrådar ger fortsatt kontext. Korv och varmkorv med bröd har separata bilder. Inga ord, ledtrådar eller spelregler ändras.

## Bildgranskning

Genererade med det inbyggda bildverktyget, en fristående transparent original-PNG per motiv. Originalen kopierade oförändrade till public/silhouettes/s99.png–s116.png. Granskade stort och med maximal bildruta 76 × 76 px på ljus bakgrund; alfa och fria marginaler kontrollerade maskinellt för samtliga 18. Örnens första anrop gav ingen färdig bild och kördes om. Den slutliga örnen är granskad separat. Ingen ny webbläsargranskning av komponenten; layout oförändrad.

Promptmall: flat pure black silhouette with clean recognizable contour, centered, full subject visible with generous empty margins, transparent background; clearly readable at 76 pixels; only bold negative-space gaps essential to identification; no text, numerals, watermark, gradients, shadow, scenery or frame.
Motivspecifikationer:
- s99: dragonfly top view, long segmented slim abdomen, four elongated wings spread in two distinct pairs, six small legs.
- s100: donkey side view standing, exceptionally long upright ears, short mane, four hooves and tufted tail.
- s101: eagle side profile perched without perch, hooked beak, powerful folded wing and two talons.
- s102: classic stuffed teddy bear sitting front view, two round ears, broad round head, two arms and two large feet.
- s103: loaf of bread with one thick slice standing beside it, loaf domed and slice with characteristic squared bottom and double rounded top, no grains.
- s104: compact bunch of grapes made of overlapping round berries with short stem, outline identifiable as grapes.
- s105: ice cream cone with two rounded scoops above pointed cone, no texture.
- s106: one wrapped candy with oval center and twisted flared wrapper ends.
- s107: hamburger in side view with domed top bun, projecting wavy lettuce edge, patty and flat lower bun; use two bold negative space slits to distinguish layers.
- s108: whole strawberry, pointed rounded triangular berry body with broad toothed leafy calyx and short stem, no seeds.
- s109: one gently curved sausage with knotted casing ends, no bun.
- s110: wedge of Swiss cheese in three quarter view, triangular top and thick vertical side, a few large circular transparent holes.
- s111: one bell pepper side view, lobed bulbous body, indented base, curved stalk.
- s112: one triangular pizza slice with thick curved crust at broad end, a few round transparent topping holes.
- s113: one birthday layer cake with scalloped icing outline and three upright lit candles, no numbers.
- s114: one watermelon wedge with thick curved rind outline and triangular flesh, three teardrop transparent seed cutouts.
- s115: one plain whole egg upright, narrower rounded top and broader rounded base, no cracks.
- s116: one hot dog in a split bun, side three-quarter view, sausage protruding beyond both ends and generous transparent gap along bun edge.

## Verifiering och kvarstående arbete

Isolerad Node-körning av faktisk uppdaterad silhouetteForEntry samt projektets provregister mot alla 13 462 lagrade katalogposter passerar. Verifierat: 1 086 publicerade kopplingar, språkantal, nio språk för vart och ett av de 18 nya motiven, bildreferenser samt spärrar för befintliga media, geografiska bilder, övningsprompter, grammatik och samtliga provkategorier. Regressioner för lika stavning men olika betydelse passerar. Den tidigare skolväskekopplingen bevaras.

Vitest-filens antal och motivtäckning uppdaterade. Full Vitest, Vite/PWA-bygge och webbläsartester är inte körda i denna miljö; historiskt godkänt bygge gäller tidigare block. Bildernas byte-storlek och Git-blobhash kontrolleras före commit.

Kvar: 223 motiv för bildgranskning (70 tydliga, 153 provbildskandidater), sex återbruk för granskning. 72 semantiska undantag och två övningsundantag bevaras. Endast GitHub main, ingen Lovable-publicering.
