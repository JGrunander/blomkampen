# Icelandic 282 — plurals for accessible-service process

Status: **utkast klart – väntar på synk**.

- Exact base: `a9904eb2516c3faa32cf4e08387fc0f7a09588d2`.
- Dependency: `icelandic281`.
- Scope: four source-only grammar candidates (`SVEITARFÉLÖG`, `SAMKOMULÖG`, `UMSÆKJENDUR`, `LÖGHEIMILI`).
- Review: 52 direct/vague pairs across 13 clue locales; 4 Icelandic-native pairs and 48 support-language pairs were individually checked for form, punctuation, NFC and answer leakage.
- Form notes: two a→ö neuter plurals, weak masculine -andi→-endur, and one unchanged neuter nominative plural. BÍN evidence is recorded for every row.
- Runtime: disabled. This file does not add catalog entries, a language option, or playable content.
- Still open: independent Icelandic acceptance, full dictionary-sense acceptance, TTS, browser and physical-device checks.

Focused validation: `node --test scripts/icelandic-282.test.cjs`.
