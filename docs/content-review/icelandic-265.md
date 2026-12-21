# Icelandic 265 – pedestrian wayfinding and road-edge safety

Status: **utkast klart – väntar på synk**. This source is inactive and adds no runtime, main or published content.

## Scope

- Four individually reviewed vocabulary candidates: `GÖTUHORN`, `UNDIRGÖNG`, `GÖNGUBRÚ`, `VEGKANTUR`.
- 52 direct/vague pairs across 13 clue languages.
- Stable IDs `is.ordinary.265.01`–`.04`; street corner, pedestrian underpass, pedestrian bridge and road edge remain distinct from blocks 255–264.

Form and meaning evidence came from Icelandic dictionary/terminology resources and BÍN-linked form evidence. Clues are original model-authored text. Independent native acceptance, TTS, application and device testing remain open.

Run `node --test scripts/icelandic-265.test.cjs`. The audit checks IDs, uniqueness, grammar metadata, all 13 locales, NFC, punctuation, answer-token leakage, evidence metadata and inactive status, plus eight deliberate negative mutations.

Use the exact PR head, deduplicate stable IDs and meanings against fresh main and other drafts, then integrate selectively through the separate night synchronization flow.

