# AI-granskning: 52 isländska grammatikuppgifter

Granskad 5 december 2026 enligt användarens beslut om AI-språkacceptans. Blocket återanvänder endast redan författade grammar-completion-rader vars grundord ingår bland de 399 produktionsverifierade isländska vokabulär-ID:n. De elva redan spelbara raderna från `icelandic-10.json` räknas inte om.

För varje rad har facit, normaliserad stavning, böjningsmål, kongruens med meningen, ordklass, svårighetsnivå, direkt ledtråd, vag ledtråd och koppling till det spelbara grundordet kontrollerats. Källradernas dokumenterade formbelägg (BÍN, Árni Magnússon-institutets material eller angiven isländsk grammatikreferens) har behållits. Maskinkontrollen verifierar dessutom ett tomrum per mening, isländskt alfabet, exakt nivå, 13 kompletta ledtrådsspråk, att facit inte läcker i vaga ledtrådar och att betydelseankaret fortfarande matchar grundordet.

## Godkända stabila ID

| Källa | Antal | ID |
|---|---:|---|
| `icelandic-05.json` | 10 | `is.grammar.05.01`, `.02`, `.03`, `.04`, `.05`, `.06`, `.07`, `.08`, `.09`, `.11` |
| `icelandic-12.json` | 12 | `is.grammar.12.01`–`is.grammar.12.12` |
| `icelandic-16.json` | 8 | `is.grammar.16.01`, `.02`, `.03`, `.04`, `.06`, `.07`, `.08`, `.11` |
| `icelandic-21.json` | 11 | `is.grammar.21.01`–`.11` |
| `icelandic-food-plurals-grammar-20261203.json` | 11 | `is.grammar.137.07`, `is.grammar.189.09`, `is.grammar.189.11`, `is.grammar.190.02`, `is.grammar.205.02`, `is.grammar.205.04`, `is.grammar.205.05`, `is.grammar.32.24`, `is.grammar.33.06`, `is.grammar.33.16`, `is.grammar.33.17` |

## Granskningsutfall

- 25 pluraluppgifter: valt svar är obestämd nominativ plural och kongruerar med räkneord, adjektiv eller verb i den isländska meningen.
- 20 preteritumuppgifter: valt svar är indikativ, tredje person singular och meningen anger avslutad handling med `Í gær`.
- 7 adjektivuppgifter: valt svar är stark positiv nominativ singular i det genus som meningen kräver.
- 28 Medel och 24 Svår. Ingen nivå har flyttats för att fylla ett kvantitetsmål.
- Alla 52 har separata direkta och vaga ledtrådar på isländska och svenska; de övriga elva sparade ledtrådsspråken bevaras och valideras men räknas inte som nya grunduppgifter.

## Avgränsning

Åtta övriga författade rader i samma fem källblock aktiveras inte eftersom deras grundord ännu inte är spelbart: `is.grammar.05.10`, `is.grammar.05.12`, `is.grammar.16.05`, `is.grammar.16.09`, `is.grammar.16.10`, `is.grammar.16.12`, `is.grammar.21.12` och `is.grammar.188.02`. De ligger kvar i källan och får återupptas först när respektive grundord har fått en säker, verifierad runtimekoppling.

Förväntat produktionsnetto är 52 nya unika grammatik-ID. De får räknas först efter att samma SHA har byggts, publicerats och provats via huvud- och delningssidan med öppna, svara, facit och Nästa.
