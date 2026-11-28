# Icelandic 268 – plural follow-up for block 267

Status: **utkast klart – väntar på synk**. This inactive source depends on `icelandic267`.

## Scope

- Three plural tasks: `GÖNGUGÖTUR`, `UMFERÐAREYJAR`, `HJÓLASTANDAR`.
- 39 direct/vague pairs across 13 clue languages.
- `HJÓLASTÍGUR` is not repeated because current reference material records more than one nominative plural variant; no single-answer exercise is asserted.
- Stable IDs `is.ordinary.268.01`–`.03` link to their block 267 source IDs.

Each task shows only the singular lemma, never the plural answer. Morphological clues distinguish umlaut plus `-ur`, final-`a` replacement with `-ar`, and `-ur` replacement with `-ar`.

Run `node --test scripts/icelandic-268.test.cjs`. The audit checks the 267 dependency, forms, 13-language coverage, answer-token leakage, inactive status and eight deliberate negative mutations.

Independent native review, TTS, full app/Vitest/TS/content-/Vite-build, browser and device checks are not claimed.

