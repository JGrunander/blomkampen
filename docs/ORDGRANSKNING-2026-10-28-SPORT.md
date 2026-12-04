# Sport: hela kategorin på nio språk

Bas: main `ca2fb40fe77ae9099c633c4e4654ada072740b45`, efter merge av PR #37. Användaren har bekräftat publicering i Lovable och bett om fortsatt arbete i stora sammanhängande omgångar.

Denna omgång omfattar **317 publicerade poster**: 35 begrepp på nio språk och två äldre fotbollsvarianter. Betydelse, kategori, ordform, stavning/läsning/inmatning, ordsvårighet per språk samt direkt och indirekt ledtråd har bedömts. Detta är redaktionell AI-granskning, inte oberoende modersmålsgranskning.

## Ändringar

- Generella sportledtrådar ersätts med konkreta kännetecken på samtliga nio språk. De två äldre fotbollsvarianternas uttryckliga stödrelationer bevaras.
- Engelska HOCKEY, SKATING, RIDING och PINGPONG blir ICE HOCKEY, ICE SKATING, HORSE RIDING och TABLE TENNIS. Serbiska ХОКЕЈ preciseras till ХОКЕЈ НА ЛЕДУ.
- Kinesiska paraplybenämningen 皮划艇 preciseras till 皮艇 för kajakbegreppet. Läsningen blir `pí tǐng` och inmatningsenheterna `皮`, `艇`.
- Rodd skiljs från paddling; fransk kajakledtråd beskriver aktiviteten. Simning, gymnastik och dans begränsas inte till tävling eller en enda typ av övning. Skidåkning omfattar både spår och backar. Bowlingklot rullas. Badmintonredskap kan ha fjädrar eller plast.
- Ordsvårigheten bedöms per språk. Klettern har samma nivå som den redan granskade verbposten. Dokumenterade undantag för RUNNING (grammatik/sport) och VELA (ljus/segling) bevaras med uppdaterade signaturer för sportposterna.

## Validering

- `node scripts/build-content.cjs` och `node scripts/check-editorial-review.cjs` passerar för **6 446 publicerade poster och 323 utkast/granskningsposter**.
- Bygget upprepas från den exakta råkatalogen på GitHub (blob `9a9aaff032de563b58f12a6182243687413873a1`). Den genererade publiceringsfilen jämförs byte för byte mot det första bygget.
- Samtliga **3 923 tidigare granskningssignaturer** och deras innehåll är oförändrade; alla 317 nya matchar aktuellt innehåll.
- **4 240 / 6 446** poster har nu aktuell granskningssignatur; **2 206 återstår**. Kategorier överlappar och ska inte summeras utan deduplicering.
- Inga saknade ledtrådsuppslag, hela svar i ledtrådarna, identiska direkt/indirekt-par eller olösta ordnivåkonflikter enligt inventeringen. Alla fem dokumenterade nivåundantag består.
- Flaggan för återanvänd indirekt ledtråd minskar från 1 212 till **1 027** poster. Längdflaggor (16) och utskrivna svarsalternativ (26) kvarstår i hela katalogen.
- Korrigeringsverktygets kinesiska stöd är begränsat till att ta bort befintliga tecken/läsningspar i oförändrad ordning. Nya tecken, omkastad ordning, fel läsning, fel enheter och tom granskningsnotering avvisas före mutation. Regressionstest verifierar detta samt idempotens. Japanska svarändringar förblir blockerade; det tidigare koreanska stödet bevaras.

Fullappbygge, bred app-testsvit och visuell kontroll ingår inte i denna innehållsomgång. Inga poster läggs till eller tas bort och inga utkast publiceras. Omgången sparas som ett nytt PR-utkast; den är inte mergad eller publicerad.

## Källor för betydelsekontrollen

- [World Rowing: Oars and blades](https://worldrowing.com/2022/08/23/defining-rowing-oars-and-blades/): åror i fästen på båten, skillnaden mot fritt hållna paddlar.
- [International Floorball Federation: This is floorball](https://inside.floorball.sport/our-sport/this-is-floorball/): inomhussport med lätt plastboll och klubbor.
- [Kinas idrottsförvaltning: 皮划艇](https://www.sport.gov.cn/n4/n14741/n14753/c735034/content.html): skiljer den sittande 皮艇 med dubbelbladig paddel från 划艇. Källan används för begreppsskillnaden, inte aktuella tävlingsregler.

## Fortsättning

Arbeta i hela kategorier på nio språk och bevara tidigare granskade poster. Nästa stora omgångar är Saker (555 poster) och Högtider (279 poster). Skola och Kroppen har också en kvarvarande begreppsgrupp vardera (high-school och x-ray, nio poster vardera) som kräver särskild betydelsekontroll. Användarens tidigare krav på separat godkännande före merge/publicering av nästa omgång gäller fortfarande.
