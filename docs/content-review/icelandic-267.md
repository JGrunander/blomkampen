# Icelandic 267 – active-travel infrastructure

Status: **utkast klart – väntar på synk**. This source is inactive and adds no runtime, main or published content.

## Scope

- Four individually reviewed vocabulary candidates: `HJÓLASTÍGUR`, `GÖNGUGATA`, `UMFERÐAREYJA`, `HJÓLASTANDUR`.
- 52 direct/vague pairs across 13 clue languages.
- Stable IDs `is.ordinary.267.01`–`.04`; cycle path, pedestrian street, traffic island and bicycle rack remain distinct from blocks 255–266.
- `VEGÖXL` was deliberately rejected because its child-facing sense overlaps block 265 `VEGKANTUR`. `GANGBRAUT` was also rejected as already present in blocks 257–258.

Meaning evidence came from the Árni Magnússon terminology bank, Icelandic traffic law, Vegagerðin and an official bicycle-rack usage source; form links point to BÍN. Clues are original model-authored text. Independent native acceptance, TTS, application and device testing remain open.

Run `node --test scripts/icelandic-267.test.cjs`. The audit checks IDs, uniqueness, forms, all 13 locales, NFC, punctuation, answer-token leakage, evidence metadata and inactive status, plus eight deliberate negative mutations.

Use the exact PR head, deduplicate stable IDs and meanings against fresh main and other drafts, then integrate selectively through the separate night synchronization flow.

