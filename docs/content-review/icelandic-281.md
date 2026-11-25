# Icelandic 281 — accessible-service application process

Status: **utkast klart – väntar på synk**.

- Exact base: `a9904eb2516c3faa32cf4e08387fc0f7a09588d2`.
- Scope: four source-only vocabulary candidates (`SVEITARFÉLAG`, `SAMKOMULAG`, `UMSÆKJANDI`, `LÖGHEIMILI`).
- Review: 52 direct/vague pairs across 13 clue locales; 4 Icelandic-native pairs and 48 support-language pairs were individually checked for sense, punctuation, NFC and answer leakage.
- Sources: the selected administrative meanings occur in Strætó's accessible-service information; headword and nominative form evidence is recorded from BÍN for every row.
- Runtime: disabled. This file does not add catalog entries, a language option, or playable content.
- Still open: independent Icelandic acceptance, full dictionary-sense acceptance, TTS, browser and physical-device checks.

Focused validation: `node --test scripts/icelandic-281.test.cjs`.
