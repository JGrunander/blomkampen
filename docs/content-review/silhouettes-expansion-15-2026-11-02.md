# Siluettutökning 15 – 2026-11-02

Bas: `8b0419866adff03b1ef3fead61d45c1a9deeef36`, GitHub main.

17 nya individuellt genererade och granskade bilder, plus återbruk för solsken, ger 186 nya ordkopplingar. Totalt 185 bilder och 1 774 publicerade ordposter på nio språk. Kopplingarna använder semantiska conceptId; ord och ledtrådar ändras inte.

## Bildgranskning

Samtliga bilder granskade stort och vid 76 px mot ljus bakgrund. Svart siluett med transparent bakgrund och fria marginaler. Original-PNG kopierad oförändrad. Skorstenen har nu en tydlig skorsten på taklinje. Vantar återges som femfingerhandskar för att passa samtliga språk. Solen återbrukas för de fyra solskenbegreppen (20 ytterligare ordposter). Vattenpistolen är tydligt en leksak med vattentank.

| Bild | Motiv | conceptId |
|---|---|---|
| s171 | SKORSTEN | `subject.home.chimney` |
| s173 | SOFFA | `subject.home.sofa` |
| s174 | SOL | `core.sun` |
| s175 | SOLROS | `shared.extra.sunflower` |
| s176 | STJÄRNA | `core.star`, `legacy.sv.0448` |
| s177 | T-SHIRT | `legacy.variant.legacy.en.0627`, `shared.expression.tshirt` |
| s178 | TAND | `subject.body.tooth` |
| s179 | TANDBORSTE | `legacy.variant.extension.fr.sv.0597`, `legacy.variant.legacy.sv.0597`, `shared.extra.toothbrush` |
| s180 | TELEFON | `legacy.sv.0209` |
| s181 | TRAPPA | `subject.home.stairs` |
| s182 | TUMME | `subject.body.thumb` |
| s183 | TÅG | `legacy.sv.0195` |
| s184 | VANTAR | `subject.clothing.gloves` |
| s185 | VATTENPISTOL | `legacy.variant.legacy.sv.0612`, `shared.expression.water-pistol` |
| s186 | VULKAN | `legacy.sv.0170` |
| s187 | VÄSKA | `legacy.sv.0204` |
| s188 | ÖRA | `subject.body.ear` |

Återbruk s174: `legacy.sv.0452`, `legacy.variant.extension.fr.sv.0589`, `legacy.variant.legacy.sv.0589`, `shared.extra.sunshine`.

## Verifiering

- Vitest: 11/11 siluettester passerar, inklusive alla bilders täckning på nio språk, undantag för samtliga provkategorier och frivillig sista hjälp vid ett misstag kvar.
- Innehållsbygge, ordlisteexport, Vite och PWA passerar lokalt med `NODE_OPTIONS=--max-old-space-size=4096`.
- Körning i återställd lokal arbetskopia; katalogens 15 delar tidigare verifierade mot main. Ingen ny webbläsargranskning eller Lovable-publicering.
- Bygget visar befintliga varningar om stora paket och gammal Browserslist-data.

## Återstående inventering

Alla 420 kandidater bevarade: 187 genomförda, 153 väntar på provbild/granskning, 5 på återbruksgranskning, 72 semantiskt bortvalda, 2 bortvalda övningstyper och 1 bortvald efter bildgranskning. Inga motiv i den tydliga kön återstår. Befintliga medier, geografi, grammatik och provkategorier får ingen siluett via dessa kopplingar.

## Bildprompter

### s171 – SKORSTEN

Standalone vocabulary silhouette for a children's word game. Subject: a short brick chimney with one open chimney pot, sitting on a short upside-down V roofline, a few broad transparent mortar gaps; no smoke. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s173 – SOFFA

Standalone vocabulary silhouette for a children's word game. Subject: one sofa front three-quarter view, tall back, two rounded armrests, wide seat and four short feet. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s174 – SOL

Standalone vocabulary silhouette for a children's word game. Subject: one sun disk surrounded by eight simple tapered rays, no face. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s175 – SOLROS

Standalone vocabulary silhouette for a children's word game. Subject: one sunflower front view with broad round center, many pointed petals, stem and two broad leaves; open center ring allowed. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s176 – STJÄRNA

Standalone vocabulary silhouette for a children's word game. Subject: one five-pointed star, balanced and solid. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s177 – T-SHIRT

Standalone vocabulary silhouette for a children's word game. Subject: one plain T-shirt front view, short sleeves and round neck opening. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s178 – TAND

Standalone vocabulary silhouette for a children's word game. Subject: one human molar tooth, broad crown and two tapering roots with clear split. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s179 – TANDBORSTE

Standalone vocabulary silhouette for a children's word game. Subject: one toothbrush side view, long handle and small rectangular head with bold visible bristle fringe. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s180 – TELEFON

Standalone vocabulary silhouette for a children's word game. Subject: one classic desk telephone with curved handset resting on base, transparent dial ring, no numbers. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s181 – TRAPPA

Standalone vocabulary silhouette for a children's word game. Subject: one staircase side three-quarter view with six clearly stepped treads and one railing. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s182 – TUMME

Standalone vocabulary silhouette for a children's word game. Subject: one hand making thumbs up, prominent raised thumb and folded four fingers. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s183 – TÅG

Standalone vocabulary silhouette for a children's word game. Subject: one train locomotive side view with small cab, long engine body, wheels and short coupler, no smoke or scenery. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s184 – VANTAR

Standalone vocabulary silhouette for a children's word game. Subject: a pair of winter gloves, each with five clearly separated fingers including one thumb and wrist cuff, no hands inside. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s185 – VATTENPISTOL

One plastic toy water blaster for outdoor summer play, isolated side view. Large rounded water tank above body, short blunt nozzle, molded handle and trigger guard. Flat black silhouette on transparent background, broad clear gaps, no realistic firearm details. Entire toy fits within central 65 percent of canvas with generous empty margins. No people, no text, no scenery, no shadows. Vocabulary picture for the word water pistol.

### s186 – VULKAN

Standalone vocabulary silhouette for a children's word game. Subject: one erupting volcano, conical mountain with crater and stylized rising eruption plume, no surroundings. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s187 – VÄSKA

Standalone vocabulary silhouette for a children's word game. Subject: one handbag front three-quarter view with two large arched handles and trapezoid bag body. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.

### s188 – ÖRA

Standalone vocabulary silhouette for a children's word game. Subject: one isolated human ear side view, lobule helix and two simple broad transparent internal folds. Flat solid black silhouette with essential broad transparent gaps. The entire subject must fit within the central 70 percent of the image width and height, leaving wide completely transparent margins on ALL sides. Clear and recognizable at 76 pixels. Transparent background. No text, numbers, labels, arrows, shadows, gray haze, gradients or decorative scenery.
