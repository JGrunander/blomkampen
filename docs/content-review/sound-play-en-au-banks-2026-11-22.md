# Bornholmslek :46 – en-AU isolated oral content 2026-11-22

Base main checked: `d5652f566b2a6f861509e0f0b6055c247cbda8fb`. Own branch: `draft/bornholmslek-en-au-auditory-banks-20261122-2102`. This branch is isolated; it makes **no runtime or status/history changes** and must not be merged without review.

## New authored content

- `en-AU-sentence-count-20261122-draft.json`: **100 individually written spoken sentences**, 20 each at counts 3, 4, 5, 6, 7. Count is an explicit candidate per row. The stored \`spokenWords\` field is mechanically split from the carefully chosen written sentence, **not** independently confirmed spoken units. A real en-AU voice check and teacher review must verify every boundary before activation; repeated reordering does not count as an exercise. Progression 3/4 easy, 5 medium, 6/7 hard. No images or new audio.
- `en-AU-rhyme-20261122-draft.json`: **30 picturable rhyme prompts**, each with one named correct answer and two distinct candidate distractors. Contrasts screened for common Australian English; selected examples require actual recording and image-alternative QA.

Both files are **source drafts only**. New verified playable tasks: **0**. New unique pictures: **0**. New audio clips: **0**. No main or Cloudflare deployment is claimed. These data must be checked against existing en source at integration; do not double count duplicates. `soundPlayContinuation` and `overview-runs.json` remain unchanged because there is no verified runtime content checkpoint.

## This run's tests

**891 isolated V8 assertions passed after reading back the saved GitHub JSON files**: 100 unique sentences, 20 per count length 3–7; strict segmentation/expectedCount/ID/locale and inactive flags per sentence; 30 distinct rhyme prompts, explicit answer mappings, two different distractors, and inactive flags per rhyme. No failures. Equivalent checks are now saved in \`scripts/check-en-au-auditory-drafts-20261122.test.cjs\`, but **Node's test runner was not executed** in this environment. The V8 checks are **not** Vitest/TypeScript/production builds, and written boundaries cannot prove actual speech. The candidate rhyme pairs were reviewed by model phonological judgement only, not an en-AU speaker or recorded sound.

## Recovery / next safe step

1. Fetch *current* main, this draft branch, and existing English/Australian activity banks. Deduplicate by actual spoken question identity, retaining only genuinely novel base tasks.
2. Test each pronunciation and spoken word count with the actual en-AU TTS voice and native/teacher review. In particular verify noun compounds (e.g. `footy`, `kookaburra`) and every rhyme, and ensure each alternative has a distinct child-recognisable picture.
3. Integrate into the existing sentence/rhyme sources only after verified shared ownership/flock, fresh SHA comparison/CAS and existing project's checks (targeted Vitest, TypeScript, content build, production build, browser mobile/iPad when available). No blind PR merge.
4. At safe integration record a true sound-play overview checkpoint and separate source-draft counts from gameplay totals. Leave current :16 and :46 schedules, separate evening integration, and the existing flower-answer UI untouched.

## Brief blocker review for 2026-11-23

- Existing shared flock host not confirmed for main writes. **Impact:** activation/main integration. **Next:** establish verified common lock host, hold own lifetime-bound flock and refresh main with expected SHA. **Permission:** environment owner if necessary. **Draft:** this branch/PR.
- Actual en-AU TTS/physical devices unavailable in this run. **Impact:** audio and UX acceptance. **Next:** targeted native-voice playback and phone/iPad checks before activation. **Permission:** access to actual voice/device.
- Previously reported Cloudflare/main deployment status remains unverified. **Impact:** cannot claim published content. **Next:** evening integration checks exact successful production SHA, no independent deployment. **Permission:** Cloudflare dashboard if required.

This block does not touch PR #69 or the integrated flower facit commit. Ukrainian remains last and full final review remains last.
