# Icelandic 279 — accessible-service administration draft

Status: **utkast klart – väntar på synk**. This source-only block is deliberately not loaded by the runtime.

- Tested main base: `a9904eb2516c3faa32cf4e08387fc0f7a09588d2`.
- Four candidates: `HEIMILD`, `UMSÓKN`, `GJALDSKRÁ`, `ÞJÓNUSTUMIÐSTÖÐ`.
- 52 direct/vague clue pairs across 13 locales: 4 Icelandic and 48 support-language pairs.
- Fresh-main code search returned no occurrence of the four answers or `is.ordinary.279`.
- Strætó's official accessibility page places all four concepts in the same adapted-transport application flow; BÍN URLs record morphology.

Every pair was individually checked for intended sense, distinction between clue levels, NFC, terminal punctuation and exact-answer leakage. Independent native acceptance, full dictionary-sense acceptance, TTS, browser and devices remain open. Run `node --test scripts/icelandic-279.test.cjs` for recovery.
