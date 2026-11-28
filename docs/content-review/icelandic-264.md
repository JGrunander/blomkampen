# Icelandic 264 – plural follow-up for block 263

Status: **utkast klart – väntar på synk**. This source is inactive and depends on `icelandic263`.

## Scope

- Three plural tasks: `HRINGTORG` (unchanged), `ÁFANGASTAÐIR`, `VEGALENGDIR`.
- 39 direct/vague pairs across 13 clue languages.
- `GATNAMÓT` is not repeated as a plural task because the vocabulary entry is already a plural-only noun.
- Stable IDs `is.ordinary.264.01`–`.03` link to their block 263 source IDs.

The unchanged form uses conceptual clues that do not print the answer. The other tasks may show the singular lemma but never the plural answer, preserving the exercise.

## Verification

Run `node --test scripts/icelandic-264.test.cjs`. The audit checks the block 263 dependency, plural forms, 13-language coverage, answer-token leakage, inactive status and eight deliberate negative mutations.

## Open acceptance

Independent Icelandic and other native-language review, TTS, Vitest, TypeScript, content build, browser and device tests are not claimed. Integrate only after fresh-main deduplication and the separate synchronization flow.

