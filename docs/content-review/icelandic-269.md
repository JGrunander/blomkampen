# Icelandic 269 – everyday public-transport journey infrastructure

Status: **utkast klart – väntar på synk**. This source is inactive and adds no runtime, main or published content.

## Scope

- Four individually reviewed vocabulary candidates: `STRÆTÓSKÝLI`, `STRÆTÓMIÐI`, `TÍMATAFLA`, `SKIPTISTÖÐ`.
- 52 direct/vague pairs across 13 clue languages.
- Stable IDs `is.ordinary.269.01`–`.04`; bus shelter, bus ticket, timetable and transfer station remain distinct from blocks 255–268.
- `BIÐSTÖÐ` was rejected as already present in earlier Icelandic source material. `STRÆTÓSTÖÐ` was not used because its child-facing sense overlaps that stop concept. `LEIÐARKORT` remains a reserve only after a later map/wayfinding overlap audit.

Meaning and usage evidence came from the Árni Magnússon Institute dictionary and current official Strætó pages. Form links point to BÍN. Clues are original model-authored text. Independent native acceptance, TTS, application and device testing remain open.

Run `node --test scripts/icelandic-269.test.cjs`. The audit checks IDs, uniqueness, grammar metadata, all 13 locales, NFC, punctuation, answer-token leakage, evidence metadata and inactive status, plus eight deliberate negative mutations.

