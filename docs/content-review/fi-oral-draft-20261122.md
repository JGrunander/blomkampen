# Finnish oral content draft — 22 November 2026

Base: `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Independent :46 content work. This branch does not modify runtime, main, workstream checkpoints or the ordinary vocabulary bank.

- 51 new Finnish sentence-count candidate tasks: 14 two-word, 18 three-word, 19 four-word sentences, each with an explicit `spokenUnits` array and matching oral answer.
- 50 new Finnish clapping/syllable candidate tasks with explicitly authored `spokenSegments`, including diphthongs, vowel length, geminates and compound boundaries.
- Exact phrase/word collision scan against eight current main Finnish source files found 0 duplicates for these 101 records at the pinned base. 101 record structure checks, unique ID/text checks, segmented join/count checks, unapproved-status checks and a negative duplicate/count check were performed in an independent JavaScript V8 audit before saving; the Node QA file is saved for reproducibility but not executed in the full repository.
- **0 playable tasks, 0 activated media and 0 main commits from this draft.** `playable:false`, `nativeSpeechApproved:false` and no runtime imports by design. A passing structural audit does not establish child comprehension, Finnish native-language acceptance, fi-FI TTS sound, browser behavior or iPad support.
- Next: Finnish-speaking editorial and audio review, compare possible semantic near-duplicates, run `node scripts/qa-fi-oral-draft-20261122.cjs`, run real project Vitest/TS/content-build after safe integration, then move a reviewed subset through existing shared locking/expected-SHA procedure; evening integration is separate.
