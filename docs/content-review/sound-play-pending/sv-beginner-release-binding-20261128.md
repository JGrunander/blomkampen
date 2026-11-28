# Svenska Nybörjare — extern releasebindning (pending), 2026-11-28 18:46

Source candidate cae60903a8d02a6a66d1353f6dcfe6c1a0a3a588; main 173dce405abe1fb08af519b2f4a4b58e3e2ef608; #64. No activation or runtime changes. The release guard is still false. The six current source blobs:
- `src/content/beginnerSwedishThreeLevelDraft.ts`: `bcc16576cbb111dbb9224cd0f58e17e27046ff47`
- `src/content/beginnerWords.ts`: `6b98a93d93a9ccebfee533a540b2eefaf725d0bf`
- `src/content/beginnerThreeLevelPolicy.ts`: `775fa271eccdc461b36b0947e5f20b5ac39375f8`
- `src/content/beginnerSession.ts`: `1249122f50c7f44d11efe42d4e11908d605a6135`
- `src/content/beginnerDraftReleaseGate.ts`: `1f1c44bd440f5d2508a858c6a2518313a1a2e73c`
- `src/pages/BeginnerSoundPlay.tsx`: `321cc445f9b0bd7f2af5113cb57ae80d1e4ed614`

Parsed the actual 50 medium and 50 hard source rows from their string literals, with three distinct Swedish letters, two distinct wrong keys and the hard near-sound key present. All 100 exact original clue/key pairs match the existing pending editorial manifest 6d1950fb5d4fe66863539fcda7b5748cd24e949a; 31 proposal rows differ in clue or key pair, not new targets or approved rows. The source bank and editorial proposals remain unchanged.

New standalone preflight: `node scripts/check-sv-beginner-release-binding.cjs --self-test <exact checkout SHA>`. For final reviewed checkout, `node scripts/check-sv-beginner-release-binding.cjs --receipt <exact checkout SHA> /external/receipt.json`. Receipt must be outside the candidate's own commit (a commit cannot contain its own final SHA). Shape: candidateSha, locale sv-SE, approvedForActivation=true, languageReviewPassed=true, sourceBlobs mapping the six paths, actions and workersPreview each with sha/conclusion/runId (decimal string), and 100 rows with level, word, clue, incorrectKeys, nearSoundKey (null for medium), playable, nativeSpeechApproved and languageApproved, each exactly true. The caller must independently verify real reviewer authority, all required Actions jobs and Workers preview on the same final SHA; this script checks consistency, not authenticity or completeness of CI. Never use synthetic receipts for release. No integration into runtime or CI yet; maintain original gate and all mandatory checks.

Executed 129 assertions of the identical pure JS functions in isolated V8, on the fetched candidate bank and blob identifiers, including one synthetic positive, wrong SHA/blob/locale/evidence, changed or duplicated rows and individually missing speech approval for each of the 100 words. No actual approval receipt. Node CLI/full checkout, six project Vitest files, TSC, actual speech/device QA and production remain open (local checkout network DNS unavailable). Recheck the final candidate and independently verified approvals; review record cannot authorize a different SHA or modified word/key/clue. Net 0 new IDs and 0 new playable. No Actions manual start or routing change.
