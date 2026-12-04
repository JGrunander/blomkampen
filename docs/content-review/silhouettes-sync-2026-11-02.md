# Siluettsynkning – 2026-11-02

Bas: 2d7bdf89fda6b115ed13c198a324df606adf8692.

Skolväskans två betydelse-ID:n kopplas till befintliga s76 (ryggsäck): legacy.variant.legacy.sv.0599 och shared.expression.schoolbag. Tio publicerade ordposter, alla nio språk; svenska har två poster. Ryggsäcken är ett representativt exempel på skolväska, inte en unik form som skiljer alla väsktyper. Befintliga ledtrådar ger skolkontexten. Ingen ny bild eller ändring av ord/ledtrådar.

Resultat: 98 bildfiler, 99 täckta kandidatmotiv genom ett återbruk, 913 ordkopplingar. Språk: sv 104, en/sr/fr 103 vardera, de/es/zh-Hans/ja/ko 100 vardera.

## Kontroll

Alla 13 462 lagrade katalogposter lästes från samma GitHub-commit. Isolerad Node-körning av den faktiska uppdaterade silhouetteForEntry-funktionen, med projektets provregister, verifierade antal, tio nya kopplingar, befintliga bildsökvägar och spärrar för media, geografi, övningsprompt, grammatik och samtliga provkategorier. Regressioner skyddar japanska moln/spindel, koreanska mage/båt, spanska overall/apa, franska boll/ballong och serbiska hundra/bord från stavningsbaserad sammankoppling. Alla kontroller passerade.

Vitest-regressionen och dess antal är uppdaterade men hela Vitest-, appbyggnads- och visuella sviten kördes inte i denna miljö. Bilden återanvänds från tidigare granskning; ingen ny visuell granskning påstås. Historiska byggresultat gäller tidigare block.

Kvar: 241 motiv för bildgranskning och sex återbruk för granskning. De sex återbruken väntar på bilder som ännu inte finns i main. 72 semantiska undantag och två undantagna övningsmotiv bevaras. Ingen Lovable-publicering.
