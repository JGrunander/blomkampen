# Icelandic 275 — public-transport accessibility draft

Status: **utkast klart – väntar på synk**. This source-only block is deliberately not loaded by the runtime.

## Scope and counts

- Tested main base: `a9904eb2516c3faa32cf4e08387fc0f7a09588d2`.
- Four new Icelandic vocabulary candidates: `VAGNSTJÓRI`, `ÖRYGGISBELTI`, `AÐGENGI`, `HJÓLASTÓLL`.
- 52 direct/vague clue pairs: 4 Icelandic pairs and 48 authored support-language pairs across 13 locales.
- `publishedEntries: 0` and `visibleInLanguageOptions: false`; this is not playable content.

## Review record

Each answer has a stable ID, a single intended sense, documented gender and a separately recorded inflection source. Strætó's official accessibility page was read for the real public-transport context. BÍN is recorded as the morphological source. The source page explicitly discusses drivers, safety belts, accessibility and wheelchairs.

Every direct/vague pair was individually checked for sense alignment, distinction between clue levels, NFC normalization, terminal punctuation and exact-answer leakage. Independent native-speaker acceptance, full dictionary-sense acceptance, TTS, browser and device checks remain open.

## Duplicate guard

Fresh-main search found `RAMPUR/RAMPAR` already present in `icelandic257`–`258`, together with `GANGBRAUT`, `HANDRIÐ`, `LYFTA`, `AKBRAUT` and `ÚTGANGUR`. They were excluded. Fresh repository searches returned no occurrence of the four new answers before this draft.

## Recovery

Run `node --test scripts/icelandic-275.test.cjs`. Keep the block source-only until a later night pass rebases it on fresh main, repeats collision checks and completes the project-required integration tests.
