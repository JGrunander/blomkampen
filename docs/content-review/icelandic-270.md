# Icelandic 270 – plural follow-up for block 269

Status: **utkast klart – väntar på synk**. This inactive source depends on `icelandic269`.

## Scope

- Four plural tasks: `STRÆTÓSKÝLI` (unchanged), `STRÆTÓMIÐAR`, `TÍMATÖFLUR`, `SKIPTISTÖÐVAR`.
- 52 direct/vague pairs across 13 clue languages.
- Stable IDs `is.ordinary.270.01`–`.04` link to their block 269 source IDs.

The unchanged plural uses a conceptual clue without printing the singular/answer. The other tasks show only their singular lemma, never the plural answer. Morphological clues distinguish unchanged form, final-`i` replacement, umlaut plus `-ur`, and addition of `-var`.

Run `node --test scripts/icelandic-270.test.cjs`. The audit checks the 269 dependency, forms, 13-language coverage, answer-token leakage, inactive status and eight deliberate negative mutations.

Independent native review, TTS, full app/Vitest/TS/content-/Vite-build, browser and device checks are not claimed.

