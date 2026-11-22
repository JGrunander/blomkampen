# Bornholmslek en-AU – last sound, isolated :46 draft (2026-11-23 00:00 Europe/Stockholm)

## Deliverable
50 independent **source candidates**, not playable/runtime exercises. Each has unique cue and unique correct picture word, 3 choices, explicit Australian English final phoneme / IPA, distractor reasons and precise *image concept* descriptions (NOT existing verified image assets). 10 final phonemes × 5 = 50; correct positions 17/17/16. Built from main `d5652f566b2a6f861509e0f0b6055c247cbda8fb` as an isolated draft PR. These source candidates belong exclusively to :46, not the :16 vocabulary stream.

Cues and answers emphasise ending sounds, not English word endings. For en-AU, note non-rhotic examples such as *farm, scarf, fork, bird, beard, horse, worm*. Spelling traps *comb/lamb* (silent b) and *knife* (silent initial k) are intentionally noted. Australian word *chip* means a potato chip and should be checked for regional suitability.

## Tests actually executed
Before saving: 604 successful V8 assertions on the authored data, plus 6/6 deliberate corruption checks caught by the validator. The reproducible Node audit is `node scripts/audit-en-au-ending-50-20261123.cjs`; it is included but **has not been run as Node or in the complete project**. Re-read and compare all three committed files before integration.

## Outstanding release gates
1. Validate actual Australian pronunciation and each phoneme with a native reviewer; inspect weak items and non-rhotic /r/.
2. Listen to the **real** en-AU TTS for each cue and answer; verify recording pronunciation, no unintended silent letters or ambiguous final sounds.
3. Replace each `imageConcept` placeholder with one existing approved asset ID, or provide a genuinely new licensed picture; verify all 150 answer/decoy picture slots.
4. Run saved Node audit in the full repo, then relevant Vitest, TypeScript, content:build and production build, Playwright and real portrait mobile/iPad.
5. Compare with all pending en-AU drafts and main IDs/semantics to avoid duplication.
6. Only the separate integration workflow may activate after verified shared lock, fresh main/expected-SHA and quality gates. No blind merges, no changed runtime or published entries in this draft.

## Blockers for the 23 November review
- **B / integration QA:** full project test, cross-draft reconciliation and shared locking pending. Next: integration owner reads this PR, verifies expected SHA, runs full QA in an isolated complete environment. Required access: no new specific denial verified.
- **C / end acceptance:** en-AU voice, native phonology, image asset approval, phone/iPad testing. Next: test 50 individual tasks with real playback and picture targets. Link: this PR.
- The known GitHub Actions startup issue #78 is owned by the separate integration queue, not a new stop for content work.

**Net new playable exercises: 0. New recorded clips: 0. New approved pictures: 0.**
