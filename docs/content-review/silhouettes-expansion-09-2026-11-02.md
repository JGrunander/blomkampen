# Siluetter – 80 motiv, 2026-11-02

Bas: 010353199228c45dbede87392ae8a2881c8f2586. 18 nya motiv, 162 nya kopplingar, totalt 80 motiv/720 ordposter på nio språk.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s63.png | Ballong | legacy.sv.0318 |
| s64.png | Blixt | legacy.sv.0167 |
| s65.png | Broccoli | legacy.sv.0121 |
| s66.png | Champinjon | legacy.sv.0133 |
| s67.png | Citron | legacy.sv.0141 |
| s68.png | Ficklampa | legacy.sv.0216 |
| s69.png | Fiol | legacy.sv.0223 |
| s70.png | Fisk | core.fish |
| s71.png | Glasögon | shared.extra.eyeglasses |
| s72.png | Kamera | legacy.sv.0211 |
| s73.png | Kikare | legacy.sv.0214 |
| s74.png | Lampa | legacy.sv.0188 |
| s75.png | Mikroskop | legacy.sv.0226 |
| s76.png | Ryggsäck | legacy.sv.0213 |
| s77.png | Skateboard | legacy.sv.0219 |
| s78.png | Sparkcykel | legacy.sv.0201 |
| s79.png | Trumpet | legacy.sv.0220 |
| s80.png | Trumma | legacy.sv.0221 |

## Bildgranskning

Inbyggd bildgenerering, separat transparent svart siluett per motiv. Originalen kopierade oförändrade till public/silhouettes/s63.png–s80.png. Gemensam prompt: centrerat helt motiv med fria marginaler, tydligt vid 76 px, inga texter, skuggor eller miljöer. Motivspecifikationer:

- s63 (Ballong): one inflated oval party balloon with small tied knot and one gently curved string.
- s64 (Blixt): one natural stylized lightning bolt with two sharp angular bends, tapering to a point, no clouds.
- s65 (Broccoli): one broccoli floret in side view, short thick cut stalk branching into a broad dense bumpy crown, vegetable proportions not a tree.
- s66 (Champinjon): one button mushroom side view, broad rounded dome cap with slight undercut edges and short thick central stem.
- s67 (Citron): one whole lemon horizontal, elongated oval body with characteristic nipple tips on both ends, no leaves.
- s68 (Ficklampa): one handheld flashlight in side view diagonally, long cylindrical grip narrowing behind a broad flared lamp head, no beam.
- s69 (Fiol): one violin straight-on upright, classic violin body with deep C-bout notches and small projecting corners, narrow neck, scroll and tuning pegs, no bow.
- s70 (Fisk): one generic bony fish side profile, oval body, forked tail, dorsal and ventral fins, not a shark, no eye.
- s71 (Glasögon): one pair eyeglasses front three-quarter view, two round open transparent lens holes in thick black frames, bridge and visible temples.
- s72 (Kamera): one camera three-quarter view with clearly protruding cylindrical lens, rectangular body, top viewfinder hump and shutter button; open transparent circular lens center allowed.
- s73 (Kikare): one pair binoculars seen from slightly above, two connected flared optical barrels with narrow eyepieces, wide objective ends and distinct open gap between barrels.
- s74 (Lampa): one table lamp front view, wide tapered trapezoid lampshade, slender vertical stem and broad oval base.
- s75 (Mikroskop): one optical classroom microscope in side profile, angled eyepiece tube, objective pointing toward specimen stage, curved support arm and broad stable foot, ample negative spaces.
- s76 (Ryggsäck): one backpack rear three-quarter view, rounded rectangular bag body, top carry loop and two conspicuous shoulder straps with open transparent gaps; no person.
- s77 (Skateboard): one skateboard side three-quarter view, long deck with upturned ends, visible wheels under both ends, no rider.
- s78 (Sparkcykel): one nonmotorized kick scooter side three-quarter view, low narrow deck and two wheels, tall steering stem with unmistakable T handlebars, no seat or rider.
- s79 (Trumpet): one trumpet side profile horizontal, flared bell, looping tubes with open transparent gaps, three upright valve buttons and mouthpiece; no musician.
- s80 (Trumma): one cylindrical drum three-quarter view, elliptical top rim, lower rim, two drumsticks angled upward above drum, bold simple form.

Alla 18 bilder granskade stort och vid 76 px mot ljus bakgrund. Alfakanal 0–255 och synliga konturer inom bildytan. Fiolens inskurna kropp skiljer den från gitarr, broccoli har kort avskuren stam, glasögon och kikare har tydliga öppningar, ryggsäckens remmar och sparkcykelns styre förblir synliga. Inga omgenereringar behövdes. Oförändrad komponent/layout; ingen ny webbläsarkörning.

## Verifiering

Sex siluettester passerar, inklusive 720 ordkopplingar på nio språk. Första fullbygget nådde Nodes lokala standardheap under PWA-steget; omkörning med NODE_OPTIONS=--max-old-space-size=4096. Resultat: fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar. Inga produktinställningar ändrade. Endast GitHub main; ingen Lovable-publicering.

## Hela inventeringen

Originalinventeringen har 188 tydliga motiv och 232 provbildskandidater. Samtliga 80 implementerade motiv tillhör tydlig-gruppen: 108 tydliga motiv och 232 provbildskandidater återstår efter detta block. Detta är planeringskandidater, inte en garanti att alla fungerar som siluett. Snapshot med betydelselänkar: silhouettes-inventory-2026-11-02.json.

Användaren bad därefter uttryckligen att färdigställa alla kandidater och valde Alla kandidater i omfattningsfrågan. Fortsätt hela inventeringen utan att invänta nytt fortsätt-besked mellan block. Godkända bilder kopplas in; otydliga/förväxlingsbara motiv dokumenteras som bortvalda med orsak.
