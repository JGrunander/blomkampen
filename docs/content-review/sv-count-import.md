# Swedish count bank import (dry-run first)

Existing sentence and syllable modes use literal tuple banks, not a second registry. The adapter parses the two actual source arrays strictly, verifies existing explicit segment data, and maps only IDs in a separate reviewed snapshot. Review manifest is a JSON array with id, spokenText, correctCount and spokenUnits exactly matching the source. It is not created by this tool. No author-review flag is automatically interpreted as production acceptance.

Example: `node scripts/plan-sv-count-import.cjs --source src/content/soundPlay/sv-oral-20261119-111-draft.json --approved /path/to/reviewed.json`. Read before/after, already-present, proposed, rejected and additions. For explicit local apply use --apply --expected-sha256 with the dry-run target hash; rejected rows must first be resolved or excluded by a new reviewed manifest. The source bank and previously present rows stay unchanged. Commit reviewed bank changes only after project runtime, facit and both-surface tests and required checks. Keep approval IDs and rejection reports in #118. Do not count dry-run as production. The old five in #427 are a regression/idempotency case, not a new block. Actual voice and device acceptance remain separate.

Run `node --test scripts/plan-sv-count-import.test.cjs`. Current mode rules: `docs/content-review/sound-play-rule-register.json`.

### Stabilt käll-ID (2 december)
Importerade `// Reviewed source ...`-markörer läses tillbaka till en ID→mål-karta. De fem redan införda #427-ID:n har explicit fryst proveniens även med sin äldre gruppkommentar. Ett redan aktivt ID får inte återanvändas för en annan fråga, och osäkra ID-tecken avvisas innan en kommentar genereras. Identiska mål med annat ID redovisas som överlapp, inte som nytt innehåll. Regressionsprov kontrollerar ändrad källtext efter tidigare import och byte av ett pilot-ID. Verktyget godkänner inte innehållet pedagogiskt.

### Reell Node-kontroll 2 december
Exakta verktygsblobbar från `882dc60df8a84949dc6684ebabe08b480b35f8ea` passerade 7/7 Node-test på ursprunglig 137/138-bank och 7/7 på `36f03216886512f9eb40103ec08a58d7c593319e` (147/138). CLI-dry-run av de femton granskade käll-ID:n gav 15 already-present, inga förändringar i bankfilerna. Actions 46935157352 / jobb 143654702210. Detta är verktygs-QA, inte godkännande av nya uppgifter.

### Nästa befintliga block: .016–040
På main `4a088ca4c8a591f370c41c76b8b2c47da950bd0b` granskades de 25 redan författade meningarnas ordgränser och facit individuellt. Treordsmeningarna .016–030, fyrordsmeningarna .031–034 och .036–040 samt femordsmeningen .035. Ingen ny tillgång. Importverktygets faktiska rena planfunktion kördes i JavaScript på exakt källblob, 147→172 meningar, 138 stavelser oförändrat, 15 redan aktiva, 25 föreslagna, 0 avvisade. Återimport med samma manifest gav 40 redan aktiva och ingen ändring. Detta är inte ett fullständigt projekt- eller produktionsprov. Riktade runtime-/facit- och tvåyteprov på kandidat återstår. Bevara käll-ID .016–040; inga nya författade rader.
