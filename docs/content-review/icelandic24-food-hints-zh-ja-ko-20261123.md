# Stora arbetslistan – xx:16 | Isländsk matplural

23 november 2026. Tillför 18 direkta och 18 vaga ledtrådstexter per språk för förenklad kinesiska, japanska och koreanska, alltså 54 par och 108 texter. Tillsammans med källorna i #100, #104 och #106 är materialet författat för samtliga 13 ledtrådsspråk, 234 par på 18 befintliga uppgifts-ID:n. Ingen ny isländsk ordpost eller grammatikuppgift ingår. Noll införda eller aktiverade poster.

Ledtrådarna granskades redaktionellt rad för rad. Plommon och persika särskiljs med skalets yta, apelsin och citron med smak och färg, vitlök och lök med klyftor respektive lager. Svampledtråden anger att vissa arter är ätliga. För den fullständiga språkacceptansen återstår oberoende modersmålsgranskning, faktisk presentation och uppläsning.

## Reproducera kontrollen

Skriptet `scripts/audit-icelandic24-food-hints-zh-ja-ko-20261123.test.cjs` läser de tre källfilerna som anges i tilläggets metadata. I den isolerade grenen kan körningen använda `BLOMKAMPEN_FOOD_BASELINES` med de tre källblobbarna sparade som `100.json`, `104.json` och `106.json`. Kör `node --test scripts/audit-icelandic24-food-hints-zh-ja-ko-20261123.test.cjs`. 29 av 29 fokuserade Node-tester passerade, inklusive sju avsiktliga felmutationer. Testet kontrollerade alla 18 kopplingar och 108 texter. Fullt bygge, TTS och enhetsprov kördes inte. Böjningskontrollen i BÍN rapporteras separat nedan.

## Två facitläckor i grunduppgifternas frågetext

Reproduktion: läs `prompt` i #100 för `is.ordinary.24.01` och `is.ordinary.24.09`. Frågan skriver ut grundformen, som i båda fallen är identisk med facit, `EPLI` respektive `VÍNBER`. Om frågan används i spelet får eleven därmed facit direkt i frågetexten. Det beror på att samma generella frågemall används även när böjningen har oförändrad stavning. Fyndet finns i källutkastet. Ingen runtime-reproduktion påstås.

Nästa åtgärd i integrationen är att använda en kontext eller betydelsebeskrivning med en lucka och tydligt pluraltecken för dessa två uppgifter. De sex föreslagna ersättningstexterna finns i `icelandic24-food-invariant-plural-prompt-corrections-20261123.json`. Omtestet kontrollerade att bara de två frågefälten ändras och att avvikande källtext avvisas. De isländska kontexterna är `Tvö ___ lágu í nestisboxinu.` och `Tvö ___ losnuðu úr klasanum.` De behöver språkligt omtest tillsammans med grundformen, facit och varje faktiskt använt textfält i spelet. Tillägget lämnar #100 och dess svar orörda. [Grundutkast #100](https://github.com/JGrunander/blomkampen/pull/100)

Införandet börjar från färsk main och den faktiska spelkatalogen. Kontrollera särskilt befintliga semantiska motsvarigheter, BÍN och de två oförändrade formerna före aktivering. [Synkkö #118](https://github.com/JGrunander/blomkampen/issues/118)

## Böjningsbelägg och överlapp inför integration

I BÍN matchade 16 aktuella nominativavläsningar grundkällans svar exakt. Det tidigare verifierade BÍN-belägget för vitlök matchade också. Den nya hämtningen för vitlök svarade HTTP 503. För svamp visar BÍN både `sveppir` och `sveppar`, medan #100 bara accepterar `sveppir`. Källan och bevisets hash finns på uppgiftsnivå i `icelandic24-food-plural-bin-20261123.json`. Bedöm bruk och acceptera rätt former i avsedd betydelse innan eventuell aktivering. Inga facitsvar har ändrats i utkastet. [BÍN](https://bin.arnastofnun.is/)

14 av 18 stabila ID:n i #100 delar ett normerat exakt pluralsvar med äldre grammatikposter i den isolerade källkedjan. `icelandic24-food-plural-overlap-20261123.json` anger ID, fil och kontext för matcherna. Jämför betydelse, uppgiftstyp och den byggda katalogen för varje träff före nettoavräkning. Samma facitsvar kan förekomma i olika övningskontexter.
