# Icelandic 277 — accessible-travel support draft

Status: **utkast klart – väntar på synk**. This source-only block is not loaded by the runtime.

- Tested main base: `a9904eb2516c3faa32cf4e08387fc0f7a09588d2`.
- Four candidates: `LEIÐSÖGUHUNDUR`, `FÉLAGSSKÍRTEINI`, `LEYFISKORT`, `AKSTURSÞJÓNUSTA`.
- 52 direct/vague pairs across 13 locales; 4 Icelandic and 48 support-language pairs.
- Fresh-main code search returned no occurrence of any of the four answers.
- Strætó's official accessibility page explicitly provides the real travel context; BÍN sources record morphology.

All pairs were individually reviewed for intended sense, level distinction, NFC, punctuation and exact-answer leakage. Independent native acceptance, full dictionary-sense acceptance, TTS, browser and devices remain open. Run `node --test scripts/icelandic-277.test.cjs` for recovery.
