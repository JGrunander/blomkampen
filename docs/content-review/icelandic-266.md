# Icelandic 266 – plural follow-up for block 265

Status: **utkast klart – väntar på synk**. This inactive source depends on `icelandic265`.

## Scope

- Three plural tasks: `GÖTUHORN` (unchanged), `GÖNGUBRÝR`, `VEGKANTAR`.
- 39 direct/vague pairs across 13 clue languages.
- `UNDIRGÖNG` is not repeated because the vocabulary entry is already a plural-only noun.
- Stable IDs `is.ordinary.266.01`–`.03` link to their block 265 source IDs.

The unchanged form uses conceptual clues without printing the answer. The other two tasks show only the singular lemma, never the plural answer.

Run `node --test scripts/icelandic-266.test.cjs`. The audit checks the 265 dependency, forms, 13-language coverage, answer-token leakage, inactive status and eight deliberate negative mutations.

Independent native review, TTS, full app/Vitest/TS/content-/Vite-build, browser and device checks are not claimed.

