# Siluetter – 98 motiv, 2026-11-02

Bas: ba702d1251e150570b076141f0cfeba4c7e32afd. 18 nya djurmotiv och 13 tidigare omappade betydelse-ID för befintliga motiv. Totalt 98 motiv/903 publicerade ordposter på nio språk, +183 ordkopplingar.

| Bild | Motiv | Betydelse-ID |
|---|---|---|
| s81.png | APA | subject.animal.monkey |
| s82.png | BI | subject.animal.bee |
| s83.png | FLODHÄST | subject.animal.hippo |
| s84.png | FÅR | core.sheep |
| s85.png | GET | core.goat |
| s86.png | GRIS | core.pig |
| s87.png | GRÄSHOPPA | completed.animal.grasshopper |
| s88.png | GÅS | subject.animal.goose |
| s89.png | HUND | core.dog |
| s90.png | HÖNA | subject.animal.hen |
| s91.png | KALKON | subject.animal.turkey |
| s92.png | KATT | core.cat |
| s93.png | KO | core.cow |
| s94.png | KOALA | subject.animal.koala |
| s95.png | KYCKLING | subject.animal.chick |
| s96.png | LEJON | core.lion |
| s97.png | RÄV | subject.animal.fox |
| s98.png | STORK | subject.animal.stork |

Dubblettbetydelser för ekorre, flygplan, glasögon, ryggsäck och skateboard delar sina redan granskade bilder. Inga katalogposter eller ledtrådar ändras. Språktäckning: {"sv": 102, "en": 102, "sr": 102, "de": 99, "es": 99, "fr": 102, "zh-Hans": 99, "ja": 99, "ko": 99}.

## Bildarbete

Inbyggd bildgenerering, ett separat motiv per bild. Originalen kopieras oförändrade till public/silhouettes/s81.png–s98.png. Gemensam prompt: svart platt siluett med transparent bakgrund, tydlig kontur vid 76 px, fria marginaler, ingen text, skugga eller miljö. Motivspecifikationer:

- s81: monkey sitting in profile with round ears, four limbs and long curling tail.
- s82: honeybee side view, three body sections, two antennae, six legs, two visible wings, no stripes.
- s83: hippopotamus side view, huge barrel body, broad blunt muzzle, small ears, four short legs.
- s84: woolly sheep side view, scalloped fleece outline, four slim legs, short ears, no horns.
- s85: goat side view, slender body, backward horns, chin beard, short raised tail and four hooved legs.
- s86: pig side view, round body, disk snout, pointed ears, four legs and curly tail.
- s87: grasshopper side view, long slender body, antennae, six legs including conspicuous folded enlarged jumping hind legs.
- s88: goose side profile, long upright neck, stout body, broad short beak, two webbed feet.
- s89: dog side profile standing, floppy ears, muzzle, four paws and curved raised tail.
- s90: adult hen side profile, small comb, plump body, short tail feathers and two legs, no rooster sickle tail.
- s91: male turkey side profile with enormous spread fan tail, small head and dangling wattle, two legs.
- s92: cat side profile sitting, pointed ears, slender curved long tail, distinct front paws.
- s93: cow side profile, broad torso, short horns, four hooves, visible udder and long tufted tail.
- s94: koala sitting upright, large round fluffy ears, broad oval nose visible in profile, short limbs, no branch.
- s95: baby chick side profile, round fluffy small body, tiny beak, two feet, no adult comb.
- s96: male lion side profile standing, large shaggy mane, four legs and long tufted tail.
- s97: fox side profile standing, pointed muzzle, big triangular ears, four slender legs and long bushy tail.
- s98: stork side profile, long straight spear beak, straight long neck and two long thin legs.

Alla 18 bilder granskade på ljus bakgrund, stort och vid 76 px. Artkännetecken som getens horn/skägg, kalkonens solfjäderstjärt, lejonets man, rävens svans och storkens näbb/ben förblir urskiljbara. Hönans korta stjärt skiljer den från tidigare tupp. Inga omgenereringar behövdes. Genereringsavbrottet återhämtades med kontroll av befintliga bildfiler; färdiga bilder återanvändes. Ingen ny webbläsarkörning, oförändrad komponent/layout.

## Verifiering

Sex siluettester passerar, inklusive 903 publicerade kopplingar och språkantal. Fullt innehålls-/ordliste-/Vite-/PWA-bygge passerar med NODE_OPTIONS=--max-old-space-size=4096. Endast GitHub main; ingen Lovable-publicering.

## Fortsättning

Hela 420-kandidatlistan finns i silhouettes-completion-2026-11-02.json. 98 implementerade, 72 bortvalda efter semantisk konturgranskning, två undantagna sångövningar, 241 kvar för bildgranskning och sju möjliga bildåterbruk. Semantisk granskning är inte bildprov. Användaren har uttryckligen bett att fortsätta tills hela listan är genomarbetad.
