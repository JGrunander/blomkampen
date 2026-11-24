# Icelandic 276 — accessibility plural follow-up draft

Status: **utkast klart – väntar på synk**. This source-only grammar block depends on `icelandic275` and is deliberately not loaded by the runtime.

## Scope and counts

- Three plural exercises: `VAGNSTJÓRAR`, `ÖRYGGISBELTI`, `HJÓLASTÓLAR`.
- 39 direct/vague clue pairs: 3 Icelandic pairs and 36 authored support-language pairs across 13 locales.
- `AÐGENGI` is an abstract mass concept in this block and receives no manufactured plural exercise.
- `publishedEntries: 0` and `visibleInLanguageOptions: false`; this is not playable content.

## Review record

The forms are tied to their singular source IDs and documented BÍN sources. The unchanged neuter plural `ÖRYGGISBELTI` uses description-based prompts so the answer is not leaked even though singular and plural are identical. All pairs were checked for meaning, distinct clue levels, NFC normalization, punctuation and exact-answer leakage.

Independent native-speaker acceptance, full dictionary-sense acceptance, TTS, browser and device checks remain open.

## Recovery

Run `node --test scripts/icelandic-275.test.cjs scripts/icelandic-276.test.cjs`. Keep both blocks together when reviewing the dependency, but do not let a later problem in this grammar block hold an independently approved vocabulary block hostage.
