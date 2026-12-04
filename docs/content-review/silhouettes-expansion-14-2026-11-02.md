# Siluetter – block 14, 2026-11-02

Bas: ef29cbbe99d73e08c4fb3fbd3e07e0363c22efee. 17 nya bilder och 162 nya ordkopplingar. Totalt 168 bilder, 169 täckta kandidatmotiv inklusive återbruk, 1 588 ordkopplingar på nio språk.

| Fil | Motiv | Betydelse-ID |
|---|---|---|
| s155.png | MORGONROCK | subject.clothing.bathrobe |
| s156.png | MÅNE | core.moon, legacy.sv.0458 |
| s157.png | NÄSA | subject.body.nose |
| s158.png | PASSARE | legacy.sv.0294 |
| s159.png | PENNA | legacy.sv.0202 |
| s160.png | PENNSKRIN | legacy.sv.0268 |
| s161.png | PIANO | legacy.sv.0224 |
| s162.png | PONCHO | subject.clothing.poncho |
| s163.png | PRESENT | legacy.sv.0317 |
| s164.png | REVBEN | subject.body.rib |
| s165.png | RYGGRAD | subject.body.spine |
| s166.png | SANDALER | subject.clothing.sandals |
| s167.png | SKELETT | subject.body.skeleton |
| s168.png | SKOG | core.forest |
| s169.png | SKOLBÄNK | subject.school.school-desk |
| s170.png | SKOR | subject.clothing.shoes |
| s172.png | SNÖGUBBE | legacy.sv.0443 |

## Granskning

Samtliga nya bilder skapade med det inbyggda bildgenereringsverktyget, granskade mot ljus bakgrund stort och i en 76 px ruta. Originalen kopieras oförändrade till public/silhouettes/. Pennans första reservoarpennespets ersattes av kulspetspenna för att passa spanska bolígrafo. Skor och snögubbe fick nya versioner med bättre marginaler; skelettet genererades om för att undvika kantnära huvud och fötter. Anatomibilderna är förenklade ordledtrådar, inte anatomiska måttdiagram.

Månen delar bild mellan två befintliga betydelsegrupper. Näsa はな och blomma はな hålls isär genom befintliga betydelse-ID:n. Inga svar eller ledtrådar ändras. Undantagen för befintliga bilder, geografi, grammatik och samtliga nationella prov bevaras.

Skorsten s171 är fortsatt pending-image-review: originalets marginaler var för små, en redigerad variant blev en svart rektangel och ett nytt genereringsförsök avvisades av bildverktyget. Ingen av dessa varianter kopplas in.

## Verifiering

Alla 15 katalogshards är byteidentiska med GitHub-basens blob-SHA:er. 11/11 siluettester passerar med aktuell mappning och katalog: antal, nio språk för varje registrerad bild, alla nationella provundantag och befintligt hjälpflöde. Språkantal: {"sv": 182, "en": 181, "sr": 178, "de": 173, "es": 173, "fr": 182, "zh-Hans": 173, "ja": 173, "ko": 173}.

Lokalt innehålls-, ordliste-, Vite- och PWA-bygge passerar med NODE_OPTIONS=--max-old-space-size=4096. Verifieringen sker i återställd lokal arbetskopia, inte en komplett ny checkout av main. Ingen ny webbläsar-QA och ingen Lovable-publicering.

Kvar: 170 bildgranskningar (17 tydliga och 153 provbildsmotiv), 6 återbruksgranskningar. Alla 420 kandidater finns kvar i inventeringen, inklusive tidigare 75 undantag.

## Slutliga bildprompter

- s155: Use case: scientific-educational. Standalone vocabulary silhouette for a children's word game. Subject: one bathrobe front view with long sleeves, folded lapel and belt tied at waist with two hanging ends. Solid black flat silhouette, clear recognizable outline at 76 pixels. Full object centered with at least 12 percent empty transparent margin on every side. Transparent background. Only a few broad transparent gaps essential for recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients.
- s156: Use case: scientific-educational. Standalone vocabulary silhouette for a children's word game. Subject: one crescent moon, clean curved outer rim and deep concave inner rim. Solid black flat silhouette, clear recognizable outline at 76 pixels. Full object centered with at least 12 percent empty transparent margin on every side. Transparent background. Only a few broad transparent gaps essential for recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients.
- s157: Use case: scientific-educational. Standalone vocabulary silhouette for a children's word game. Subject: one isolated human nose side profile, clear bridge tip nostril wing and short base, no whole face. Solid black flat silhouette, clear recognizable outline at 76 pixels. Full object centered with at least 12 percent empty transparent margin on every side. Transparent background. Only a few broad transparent gaps essential for recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients.
- s158: Educational vocabulary image: a drawing compass used in geometry, two hinged long legs spread apart, one sharp needle and one pencil tip, circular hinge at top. One isolated solid black flat silhouette with broad transparent gap between legs. Entire object centered with generous clear margins. Transparent background. No writing, numbers, shadows, scenery or gradients. Recognizable at 76 pixels.
- s159: Educational vocabulary image: one ordinary BALLPOINT PEN angled diagonally, cylindrical barrel with pocket clip and small conical writing tip. NOT a fountain pen: NO broad split metal nib. Solid black flat silhouette with a few simple transparent gaps. Entire pen centered with generous transparent margin on every side. Transparent background. Clear recognizable writing pen at 76 pixels. No text, letters, labels, shadows, gradients or background.
- s160: Use case: scientific-educational. Standalone vocabulary silhouette for a children's word game. Subject: one open pencil case with visible zipper outline and three pencils protruding above it. Solid black flat silhouette, clear recognizable outline at 76 pixels. Full object centered with at least 12 percent empty transparent margin on every side. Transparent background. Only a few broad transparent gaps essential for recognition. No text, digits, labels, arrows, watermark, scenery, shadows or gradients.
- s161: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one grand piano side three-quarter view with raised lid, visible keyboard cutouts, three legs and pedals. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s162: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one poncho front view, broad triangular drape with neck opening and short fringe, no arms or body. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s163: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one gift box with bold ribbon negative-space cross and large bow on top. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s164: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one anatomical rib cage front view, multiple curved paired ribs around central sternum, no skull or arms. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s165: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one human vertebral column side view, characteristic S curve and repeated broad vertebra contours with sacrum at base. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s166: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one pair of sandals three-quarter view, foot-shaped soles and open toe straps with large transparent gaps. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s167: A simplified complete human skeleton as a black educational silhouette on transparent background. Front view, skull, rib cage, spine, pelvis, two arms ending in hands, two legs ending in feet, recognizable ordinary human proportions. Use thick solid black bones and broad transparent spaces, suitable for a tiny vocabulary hint. Entire skeleton occupies ONLY the central 65 percent of the canvas height, fully visible with wide empty margins above skull and below feet. No words, no arrows, no scenery, no shadows.
- s168: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: three overlapping trees of different heights, two conifers and one broadleaf, clearly a small forest. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s169: Use case: scientific-educational. Standalone educational vocabulary silhouette. Subject: one school desk with attached small chair, side three-quarter view, sloping desktop and open storage shelf below. Flat solid black shape, full object centered with generous empty margins, genuinely transparent background. Recognizable at 76 pixels. A few broad transparent negative spaces essential to recognition, no fine detail. No text, digits, labels, arrows, watermark, shadows or gradients. For anatomy: neutral non-graphic textbook illustration, anatomically correct gross shape.
- s170: Edit this vocabulary silhouette. Preserve the subject and its recognizable details exactly. Make the ENTIRE subject smaller and centered with at least 12 percent fully transparent empty margins on ALL FOUR sides. No clipping at edges. Remove ALL gray haze, glow, drop shadow and background pixels: only solid black silhouette with essential clear transparent gaps on a completely transparent background. No text, no border.
- s172: Edit this vocabulary silhouette. Preserve the subject and its recognizable details exactly. Make the ENTIRE subject smaller and centered with at least 12 percent fully transparent empty margins on ALL FOUR sides. No clipping at edges. Remove ALL gray haze, glow, drop shadow and background pixels: only solid black silhouette with essential clear transparent gaps on a completely transparent background. No text, no border.
