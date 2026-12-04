# Isländska naturord – block 246

Stora arbetslistan – xx:16. Pass 23 november 2026 kl. 20:16 svensk tid. Köpunkt `is.easy.coverage.nature`. Ordinarie kontrollpunkt i main är `icelandic22`. [Startmarkering i #118](https://github.com/JGrunander/blomkampen/issues/118#issuecomment-7111410020) · [Jämförd main](https://github.com/JGrunander/blomkampen/commit/8cd1a6bdc0f2c4bb701572e99b2458e792f45670)

| Nivå | Ord |
|---|---|
| Lätt | HAGL, BRUM, DÖGG, DRULLA |
| Medel | BURKNI, ÍSHELLA, REKAVIÐUR |
| Svår | GRÝLUKERTI, DRULLUPOLLUR, LÆKJARBAKKI |

Tio nya källord och 130 nyskrivna par med direkt och vag ledtråd (260 texter). Isländska är målspråk. Par finns på isländska, svenska, engelska, serbiska, tyska, spanska, förenklad kinesiska, japanska, koreanska, franska, finska, bokmål och danska. Varje rad anger valt begrepp, nivåmotivering och BÍN-belägg för ordklass, genus och obestämd nominativ singular. Oberoende språkacceptans återstår. [BÍN](https://bin.arnastofnun.is/)

Dubblettgranskningen omfattade 1 831 källposter genom 244–245, tre isländska källgrupper som lästes på pinnad main (80 rader) och de 16 grunderna i skolteknik #86. Inga exakta krockar på stabilt ID, begrepps-ID eller facit för de tio sparade orden. Tidigare isolerade naturord på Lätt var 50 källrader. Fyra nya kandidater för Lätt lämnar 54 i jämförelseunderlaget. SKAFL togs bort eftersom den befintliga FÖNN-posten redan använder betydelsen snödriva. BRUM beskriver knoppen på en växt och SPÍRA i block 244 beskriver grodden ur ett frö. DRULLA beskriver blöt jord och DRULLUPOLLUR beskriver det bruna vattnet som samlas i en pöl. [Basutkast 244–245](https://chatgpt.com/library?file_id=libfile_fde3_f-835d9d6db3408191a6f841807e3ff0b0_6807d0bfee188191930c6b759c9b3c39&account_id=personal) · [Ordbok för SKAFL](https://malid.is/leit/skafl) · [Ordbok för DRULLA](https://enska.arnastofnun.is/en/ord/8678/tungumal/EN)

## Faktiskt körda kontroller

- `node --test --test-reporter spec scripts/icelandic-246.test.cjs`, 19 av 19. Kontrollerar individuella sense-ID:n, ordform, tema, nivå, genre, ledtrådsspråk och facitläckor. Åtta avsiktliga felmutationer avvisades. Första körningen upptäckte ett för snävt test som krävde textsökningslänk även för fem exakt identifierade BÍN-poster. Skilda URL-format verifieras i omtestet.
- I en isolerad kopia av källkedjan 244–245 med 246-prefixet provlagt i `scripts/icelandic-source-01.cjs` passerade 11 riktade Node-fall med källkompilatorn och `exerciseHint` på en avgränsad testbank, däribland alla 130 paruppslag. Samma isolerade underlag passerade 778 Node-regressioner för 200–245 och tidigare läckagekontroller. Det lokala försöket med hela kedjekompilatorn stannade vid saknad genererad `src/content/published.json`.
- Hela appbygget, Vitest, typkontroll, oberoende språkgranskning, TTS, webbläsare och fysisk iPad återstår. 0 nya införda i main och 0 spelbara eller publicerade.

## Synk

Jämför de tio posterna på nytt mot hela katalogen på färsk main och senare utkast. Bevara stabila ID, nivå, språkpekare och status. Kontrollera att eventuell registrering av `icelandic246` följer den aktuella källkompilatorn. Kör fristående källtest, faktisk katalogkompilering och målflödets övriga kontroll före godkännande. Registrera den verifierade checkpointsrapporten i `/oversikt`-historiken först vid säker synk. Matplural #100/#104/#106/#122 och skolteknik #86/#89/#92/#95 har egna synkposter.
