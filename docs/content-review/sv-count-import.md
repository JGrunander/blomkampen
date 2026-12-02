# Swedish count bank import (dry-run first)

Existing sentence and syllable modes use literal tuple banks, not a second registry. The adapter parses the two actual source arrays strictly, verifies existing explicit segment data, and maps only IDs in a separate reviewed snapshot. Review manifest is a JSON array with id, spokenText, correctCount and spokenUnits exactly matching the source. It is not created by this tool. No author-review flag is automatically interpreted as production acceptance.

Example: `node scripts/plan-sv-count-import.cjs --source src/content/soundPlay/sv-oral-20261119-111-draft.json --approved /path/to/reviewed.json`. Read before/after, already-present, proposed, rejected and additions. For explicit local apply use --apply --expected-sha256 with the dry-run target hash; rejected rows must first be resolved or excluded by a new reviewed manifest. The source bank and previously present rows stay unchanged. Commit reviewed bank changes only after project runtime, facit and both-surface tests and required checks. Keep approval IDs and rejection reports in #118. Do not count dry-run as production. The old five in #427 are a regression/idempotency case, not a new block. Actual voice and device acceptance remain separate.

Run `node --test scripts/plan-sv-count-import.test.cjs`. Current mode rules: `docs/content-review/sound-play-rule-register.json`.

### Stabilt käll-ID (2 december)
Importerade `// Reviewed source ...`-markörer läses tillbaka till en ID→mål-karta. De fem redan införda #427-ID:n har explicit fryst proveniens även med sin äldre gruppkommentar. Ett redan aktivt ID får inte återanvändas för en annan fråga, och osäkra ID-tecken avvisas innan en kommentar genereras. Identiska mål med annat ID redovisas som överlapp, inte som nytt innehåll. Regressionsprov kontrollerar ändrad källtext efter tidigare import och byte av ett pilot-ID. Verktyget godkänner inte innehållet pedagogiskt.
