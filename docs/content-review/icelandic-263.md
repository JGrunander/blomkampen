# Icelandic 263 – everyday wayfinding follow-up

Status: **utkast klart – väntar på synk**. This source is inactive and adds no runtime, main or published content.

## Scope

- Four individually reviewed Icelandic vocabulary candidates: `GATNAMÓT`, `HRINGTORG`, `ÁFANGASTAÐUR`, `VEGALENGD`.
- 52 direct/vague pairs across `sv`, `en`, `sr`, `de`, `es`, `zh-Hans`, `ja`, `ko`, `fr`, `fi`, `nb`, `da`, `is`.
- Stable IDs `is.ordinary.263.01`–`.04` and distinct concepts.
- `VEGAMÓT` was omitted because it is too close to `GATNAMÓT` in this compact learner block. `LEIÐARVÍSIR` was omitted because block 261 already contains `VEGVÍSIR`.

## Evidence and limits

Definitions and form evidence were read from Árnastofnun services (Íslensk nútímamálsorðabók, Íðorðabankinn and BÍN-linked form pages). The clues are original model-authored text, not copied dictionary definitions. Independent Icelandic or other native-language acceptance, TTS, full application tests and device checks remain open.

## Verification

Run `node --test scripts/icelandic-263.test.cjs`. The audit checks IDs, uniqueness, grammar metadata, 13-language coverage, punctuation, NFC, answer-token leakage, evidence metadata and inactive status. Eight deliberate negative mutations must be rejected.

## Recovery and integration

Use the exact PR head, compare all four stable IDs and meanings against fresh main and other drafts, then integrate selectively through the separate sync flow. Do not count these candidates as playable before runtime activation, full tests and language acceptance.

