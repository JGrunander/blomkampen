# Bornholmslek :46 – en-AU oral count and clap content, 23 November 2026

**Status: isolated source draft, NOT playable, NOT in main, NOT published.** Owner stream: `sound-play`; the ordinary :16 stream is untouched.

## Deliverables and scope

- `src/content/soundPlay/en-au-count-clap-draft-20261123.json`: **50 distinct oral word-count sentences**, with individually selected spoken-word units and explicit answer counts. Distribution: 10 three-word, 20 four-word, 15 five-word, 5 six-word sentences.
- Same file: **50 different clap targets**, with explicitly proposed spoken syllables. Distribution: 40 two-syllable and 10 three-syllable words.
- `scripts/check-en-au-count-clap-draft.cjs`: standalone Node source-structure checks; **written, not executed as Node/Vitest within this run**.
- This file describes recovery and acceptance gates. There are **100 new source candidates, zero newly active or newly verified playable basic exercises, zero new images, zero new audio clips**. No new permutations are counted.

## Verification actually performed in the authoring run

A direct isolated JavaScript check performed **306 assertions without errors** before GitHub upload. These checked manually declared count versus recorded spoken units, reconstruction of the proposed clap segmentation, nonempty simple tokens, identity uniqueness, stage ranges, 50 + 50 bank sizes, both progressions, and no duplicate target texts. This is **not** a GitHub runner result, Node run of the committed script, full Vitest, TypeScript check, app build, semantic proof or observed speech.

The words and sentences were authored as individual age-oriented Australian English candidates. The proposed syllable divisions were editorially screened, but are **not accepted local phonology without voice/native assessment**, especially `emu`, `orange`, `koala` and `tomato`. Each source task deliberately retains `sourceOnly: true` and `playable: false`; global `activationAllowed: false`.

## Safe recovery and next action

1. Read fresh `main`, `AGENTS.md`, and `docs/content-review/current-workstream.json`; check any later en-AU sources and deduplicate by task meaning, not merely ID. **Do not overwrite later main or PR #69**.
2. Check out this **isolated draft branch** and execute `node scripts/check-en-au-count-clap-draft.cjs`, then run relevant repository Vitest/content/TypeScript/build checks in a complete environment. Record real results rather than inheriting the isolated authoring assertions.
3. Review **each of the 100 tasks with a native en-AU educator**. Listen to the actual selected Australian English TTS voice for each sentence or whole word. Approve spoken word boundaries and actual syllable claps; revise or reject pronunciation-dependent candidates.
4. Only after acceptance, connect independently to the relevant Bornholmslek modes without modifying :16-owned code or earlier accepted flower-reveal logic. Test count, undo, retry, facit, next, mute, replay and both phone/tablet/desktop responsive views. Verify source language and hint language are independent where applicable.
5. If integrating to main, establish the authorized common lock/ownership, read the fresh main and target-file SHAs and use compare-and-swap/expected-SHA. Update sound-play history according to AGENTS.md only for actually verified integrated content. Existing GitHub→Cloudflare autodeploy is the only publishing path; verify the active production version separately.

## Short integration blocker list for 23 November review

- **Not activation-ready:** no native en-AU oral judgement or actual audio playback. Affects all 100 drafts. Next: review sound units and real speech individually; language/runtimes access required.
- **Project QA not executed:** `node` draft script and Vitest/TS/app build not run on a full checkout. Next: execute script and scoped/full checks, address only reproducible errors; repository/runner access required.
- **Shared integration protection not established by this isolated authoring run:** no attempt to write main; no lock acquired or released. Next: verified common lifetime lock, current main and expected SHA for each file; only authorized integration owner to act.
- **Cloudflare production not verified:** none of this branch was published. Next: after verified main integration use existing deployment and compare production commit/checks separately; dashboard access only if publicly available build-info is inconclusive.

Keep 500 independent tasks per variant/language as the expansion goal; this batch is the **50** milestone in **two** categories, not completion. Ukrainian remains last. No schedule or other workstream changes.


## Integrationsavstämning 24 november 2026, :46 (02:46)
Kandidat från main `8cd1a6bdc0f2c4bb701572e99b2458e792f45670`; historiska författarsiffror ovan avser ursprungs-PR. #109/#111/#112/#116: 413 råa rader, 55 dubbletter mot main eller tidigare val i gruppen avlägsnade endast i kandidat. 252 meningar + 106 klappmål = 358 behållna källrader, 0 nya i main, 0 nya spelbara. #112: 46/12; #116: 56/53. ID och individuella segment på bevarade uppgifter oförändrade. Ursprungliga grenar bevaras. Inga antal-konflikter i de 55 exakta träffarna. Lokal 1750-ZIP jämförd mot dessa 358: 3 menings- och 32 klappmålsträffar; bevara GitHub-ID en gång när ZIP integreras, jämför segment vid faktisk språkacceptans. Övriga en-AU-PR kvar för global jämförelse. Särskilt lunch box(es), sun hat, gum tree och sammansatta bildord pencilcase/schoolbag/gumtree/sunhat/spiderweb/pinecone behöver faktisk regional ordgräns-/benämningsgranskning. Inga runtime-/historikändringar, aktivering eller nya medier. Varken full app-QA eller en-AU-röst/barn-/enhetsacceptans är slutförd.
