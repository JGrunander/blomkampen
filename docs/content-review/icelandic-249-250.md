# Isländska växt- och väderord – block 249 och 250

Köpunkt `is.easy.coverage.nature.plants-weather`, 23 november 2026. [Startmarkering #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7112913013)

| Block | Lätt | Medel | Direkta och vaga ledtrådspar |
|---|---|---|---:|
| 249, väder | FROST, HRÍM, GOLA, ÞÍÐA, FOK | SÓLGEISLI | 78 |
| 250, växter | STRÁ, LYNG | STILKUR, BLÓMBLAÐ, FRJÓKORN, SÓLBLÓM | 78 |

Tolv egna begrepp och 156 nya par på 13 språk. BÍN-belägg för obestämd nominativ singular, ordklass och genus finns i varje rad. Väderorden skiljer luft som är kall nog att frysa vatten (FROST), iskristaller på kalla ytor (HRÍM) och redan sparade flytande droppar (DÖGG). GOLA är lätt vind med mild rörelse i löven, medan det tidigare ordet GUSTUR använder små vindstötar. Den lättare väderkontexten för FOK visar hur vinden lyfter torr jord eller sand.

Växtorden skiljer en del av gräset (STRÁ) från GRAS, blommans smala stöd (STILKUR) från gren och rot, och kronblad (BLÓMBLAÐ) från det ofta gröna bladet (BLAÐ). En enkel vildros används som exempel för kronblad. LYNG syftar på lågt ris och har blåbärsris som exempel. LAUF, BLÓMKNAPPUR och ÞÍÐVIÐRI lades åt sidan efter jämförelse med befintliga ord eller 249–250, eftersom den planerade betydelsen överlappade. [Málið.is om HRÍM](https://malid.is/leit/hr%C3%ADm) · [Náttúrufræðistofnun om frjókorn](https://www.natt.is/is/grodur/frjokorn)

## Verifiering och synk

- Inga exakta facit-, ID- eller begreppskrockar mot de 1 853 tidigare raderna i den återställda källkedjan genom 248, 80 färskt lästa isländska main-rader eller 16 ordgrunder i #86. De 1 853 inkluderar både ord- och grammatikrader. Den fulla spelkatalogen ska jämföras vid synk. [Main 8cd1a6b](https://github.com/JGrunander/blomkampen/commit/8cd1a6bdc0f2c4bb701572e99b2458e792f45670) · [#126](https://github.com/JGrunander/blomkampen/pull/126) · [#127](https://github.com/JGrunander/blomkampen/pull/127)
- `node --test --test-reporter spec scripts/icelandic-{249,250}.test.cjs`. 30 fristående fall passerade, inklusive 16 avsiktliga felmutationer. 14 kompilator- och adapterfall på isolerad testbank passerade efter lokal provregistrering av de två id-prefixen i `scripts/icelandic-source-01.cjs`. Alla 156 ledtrådspar lästes genom adaptern.
- Blocken kan granskas självständigt. Jämför hela aktuella katalogen, kör de sparade källtesterna och ordinarie katalog- och spelbyggen före integration. Appbygge, Vitest, typkontroll, oberoende språkgranskning, TTS, webbläsare och fysisk iPad återstår inför aktivering. Noll i main, noll spelbara och noll publicerade i det här utkastet.
