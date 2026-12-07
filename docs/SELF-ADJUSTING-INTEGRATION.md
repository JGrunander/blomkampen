# Självjusterande integration

Detta kontrakt kompletterar leveranskön i GitHub #118. Det ersätter inte grenskydd, obligatoriska Actions, bygge, produktionsprov eller full regression.

## Inmatning

`scripts/integration-adjustment.cjs` läser ett versionsstyrt JSON-underlag med:

- ägare (`16` huvudspel eller `46` Språklekar) och stabilt block-ID,
- kandidatens base/head-SHA,
- main-SHA som observerades före test och färsk main-SHA före integration,
- kandidatfiler, uttryckliga beroendefiler och filer som ändrats i main sedan basen,
- ett oberoende godkänt ID-manifest med explicit förväntat netto,
- observerade kandidat-ID samt obligatoriska testresultat med exakt SHA.

Körning:

```bash
node scripts/integration-adjustment.cjs path/to/manifest.json
```

## Beslut

- `integrate`: main och beroenden är oförändrade, manifestet stämmer och alla obligatoriska testbevis gäller exakt head.
- `rebase-and-retest`: main eller ett beroende har ändrats, eller testbeviset gäller annan SHA. Blocket parkeras inte; det ombaseras säkert och testas på den nya exakta kandidaten.
- `await-checks` betyder att obligatoriska kontroller för aktuell kandidat väntar på resultat. Återuppta de väntande jobben via deras sparade jobb-ID och läs av status igen före integration.
- `park-block`: samma fil har ändrats i kandidaten och main. Endast blocket parkeras med ägare och återupptagningsvillkor; oberoende filer redovisas separat.
- `block-regression`: ett godkänt ID saknas, ett icke godkänt ID har tillkommit eller ett obligatoriskt test saknas/misslyckas. Testförväntningar sänks aldrig till faktiskt utfall.

Testresultat får bara återanvändas när main inte har flyttats, berörda beroenden är oförändrade och resultatet gäller exakt head.

## Ansvar

:16 äger kontraktet och gemensam kod. :46 lämnar sin fil-/beroendediff och testar Språklekars väg mot samma kontrakt. Driftvakten följer blockerade block; kvällskontrollen kör full regression och samtidighetskontroller. WIP-gränsen är tre block per arbetslista.

Utdata ska sparas eller sammanfattas på blockets befintliga rad i #118 med base/head/main-SHA, förväntat netto, konfliktfiler, ägare, nästa steg och evidenslänkar.
