# Originalspelet och delningssidan

- Gör spel- och gränssnittsändringar i de gemensamma komponenter som huvudspelet och `/dela` använder. Delningssidan begränsar ingångar och synliga spelval och återanvänder funktionerna för de lägen som visas.
- Kontrollera berörda flöden från både huvudspelet och delningssidan när gemensam spelkod ändras.

# Framtida utvecklingssynk för /oversikt – beslut 2026-11-20

- Rapportera utvecklingsframsteg på två **separata** sätt: (1) Git-commits som kodändringar med spårbar SHA, och (2) verifierade arbetsrapporter med mått för publicerade ord, granskade ledtrådar, Bornholmslek-grunduppgifter, ljudfiler och tester. Att kod har sparats är inte bevis för att den testats eller publicerats.
- Varje xx:16-/xx:46-arbetsblock ska vid avslut dokumentera om resultatet finns i GitHub, vad som faktiskt ändrades, vilka mätbara antal som är verifierade, nästa steg samt tydlig separat test-/enhetsacceptans. Skriv en sann, schemagiltig rad till `docs/content-review/overview-runs.json` när blocket faktiskt har en sparad och verifierad arbetskontrollpunkt. Bevara ursprunglig arbetsström (`sound-play` för Bornholmslek, `ui` för UI) och skapa aldrig påhittade antal, dubbletter, datum eller retroaktiva accepteranden.
- När nytt språk, nya övningslägen eller ny funktion införs: se till att de täcks av framtida rapportering; använd byggd språkbank som källa för spelbara språk och arbetslistan för planerade språk. Planerat eller lokalt utkast är inte elevpublicerat.
- Historiken och dess grindar får inte kringgås för att undvika stopp: före ändring av arbets-/historikfiler kör `node scripts/check-progress-history.cjs` och `node --test scripts/check-progress-history.test.cjs`. Den nya kodhistorikinsamlingen kan kontrolleras med `node --test scripts/commit-activity.test.cjs`.
- /oversikt läser numera byggd Git-versionshistorik som separat, *eventuellt begränsad*, kodlogg. En historik som saknas i grunddatat får inte fyllas ut med gissningar. Vid ofullständig Git-historik eller ej verifierad Cloudflare-version ska UI uttryckligen visa detta.
- Den aktiva befintliga dagliga 23:30-automationens obligatoriska inventering omfattar **utfört men inte infört i main** för båda arbetsströmmarna: öppna/draft-PR, isolerade grenar, uttryckligen dokumenterade lokala utkast/återhämtningspaket, main-commits utan matchad arbetsrapport och main som saknar verifierad Cloudflare-publicering. Varje datum ska nya, kvarstående och lösta fynd redovisas med käll-PR/commit, ansvar :16/:46 och exakt nästa säkra åtgärd. Inga PR:er får blindmergas; ofullständig åtkomst ska redovisas och PR-snapshot i `src/content/pendingIntegration.json` är daterad, inte realtid.
- Befintliga xx:16- och xx:46-arbetsströmmar och scheman är oförändrade. Skriv aldrig över parallell main; avbryt vid oväntad konkurrerande ändring. Publicering av en push måste verifieras separat.

# Byggstopp och statushistorik – 2026-11-17

- Före varje sparning som ändrar `docs/content-review/overview-runs.json`, `current-workstream.json` eller deras validering: kör `node scripts/check-progress-history.cjs` och `node --test scripts/check-progress-history.test.cjs` på hela den aktuella historiken. Saknade räknare får inte sparas som en klar kontrollpunkt.
- Varje `workstream: sound-play`-rad måste ange `newEntries: 0`, `reviewedPairs: 0`, `baseTasks` och `variants`. Okända spelbara totaler anges som `null` med en tydlig `counterScope`; granskade källuppgifter eller utkast är inte uppmätta runtime-totaler. Bevara äldre fakta och öppna acceptansgrindar.
- Förkontrollen körs också före innehållsbygge och i GitHub QA vid statusändringar. Ett misslyckat CI-/Cloudflare-bygge är inte en publicering. Behåll strikt validering; ersätt inte felaktig historik med påhittade nollor eller stäng av kontroller.

# Aktuella beslut och företräde – 2026-11-13

Denna sektion samlar användarens senaste beslut och ersätter motstridiga äldre instruktioner nedan och i daterade arbetsloggar. Historiska beskrivningar är inte nya uppdrag.

- Förstoringsglaset i rubrikblomman öppnar och stänger endast storleksmenyn. Det får inte starta blinkning, textmarkering eller ändra ABCD/Tangentbord. Tangentbordsläget ändras endast genom dess egen kontroll.
- Behåll användarens senast godkända lodräta storleksmeny till vänster på större skärmar. Äldre krav på en gemensam stapel under rubriken eller horisontell sidmeny är ersatta. Mobilens befintliga responsiva beteende bevaras.
- För denna uttryckligen begärda GUI-/publiceringsfelsökning gäller GitHub main → befintlig Cloudflare-produktion på https://blomkampen.joakimgrunander.workers.dev/. Äldre instruktioner om att vänta till nattkörningen eller inte kontrollera Cloudflare hindrar inte denna uppgift. Språkkörningarnas separata avgränsning och scheman ändras inte.
- Skilj alltid på sparad GitHub-kod, godkänt bygge och verifierad publicering. Ett misslyckat Cloudflare-bygge lämnar den tidigare versionen aktiv. Påstå inte att ändringen syns innan den publicerade versionen kontrollerats.
- Läs färsk main före skrivning och behåll exklusivt eget lås samt expected-SHA-skydd. Vid konkurrerande ändring: stoppa, bevara utkast och rapportera.
- Byggfelsavstämning 2026-11-13: användarens fellogg visade att bun install --frozen-lockfile inte kunde läsa den gamla bun.lockb och därefter avvisade låsändringen. Löst i 6a93999301bcf7294895b0ac627d16bbd9a84f37 genom borttagen bun.lockb; package-lock.json matchar package.json. GitHubs Workers Builds-kontroll success avslutades 2026-11-13T10:52:54Z. Användarens överlämning anger ny publik fingerprint df105caa8943 och inga blinkToggle:-referenser i dess JS. Detta är daterat bevis, inte garanti om framtida byggen eller visuell/iPad-acceptans. Publik commit:null kvarstår öppet.

# Project rules

- Swedish fingerspelling uses HandAlphabetLetter and the shared 29-cell atlas from the user's 51597.jpg reference. Keep movement arrows and tight printed-letter masks intact; a mask must not cut a finger or an arrow. Never restore the old alfa_*.png illustrations. UI language changes do not change the sign language. The six existing ordinary word-sign images are restored at the user’s request; keep their explicit word mappings.

- Use the shared nine-language registry and LanguageFlagSelector for word and hint choices. Flags are local SVGs, with KR for Korean. Keep answer and clue language independent; selecting a language starts a new playable round automatically; reset unavailable filters to All and fall back to the available difficulty. Do not redirect language selection to the translation practice screen. Shared starter hints are reviewed per concept, never matched by list position.

- The visible Swedish alphabet keyboard has 29 letters, A–Z plus Å/Ä/Ö. Do not append É. In Swedish letter guessing only, E reveals E and É while preserving the word's spelling. Exact whole-word exercises retain their accent distinctions.

- Render viewport-corner game navigation through a body portal with safe-area insets; game scaling must not clip navigation.
- Keep the size-reminder dismissal as a device-local display preference, separate from access to size settings; dismissing copy must never disable controls.
- Use the size-settings pointer dismissal hook with panel and trigger refs so mouse, touch and pen dismiss outside without blocking controls; reserve flower dimensions in the header flow to prevent overlap.
- The former title/size/menu equal-gap stack rule is superseded by the 2026-11-13 decision: retain the approved vertical side menu on larger screens and preserve responsive mobile behavior. Do not restore intermediate layout attempts; hidden panels reserve no space.
- Keep one-time audio onboarding in a device-local preference hook, separate from mute state, so returning visits preserve sound controls.
- Use the shared eligible-word selector for built-in lists and normalize localized special-category labels before filtering; empty selections must not fall back to unfiltered lists.
- Responsive layout overrides for the game (game-content, flower-row, game-flower-scale, game-area) live in index.css media queries with doubled class selectors (e.g. `.flower-row.flower-row`); Tailwind responsive utility blocks are emitted after custom rules, so single-class overrides lose to md:/lg: utilities.
- The editor dev panel (src/pages/dev) is editor-only; content/design changes are device-local drafts with explicit JSON export (never claim they update the shared game directly). The `/` routing goes through `resolveIndexView`, and every preview iframe URL comes from `previewUrl` (always lang + preview=1) to avoid geo lookups and recursive panels; the panel is gated by an editor-host allowlist (no URL flag), and lock/back/fullscreen state lives in DevPanel, driven only by same-origin messages from its own iframes.



- French uses accented capitals and ligatures (including Œ), with an AZERTY option. Letter guessing must not conflate E/É. Spaces, hyphens and apostrophes are visible separators; whole-word answers keep apostrophes while accepting straight/typographic shapes. Preserve separate word and clue languages.
- The editable word catalog is stored as shards in src/content/catalog/ (meta.json + entries-NN.json) via scripts/catalog-shards.cjs, because a single file exceeds the 10 MB repository limit. src/content/catalog.json is a git-ignored working copy: legacy Python sync scripts need `node scripts/catalog-shards.cjs assemble` before and `split` after.

## Current single-workstream instructions (user decision 2026-10-30)

- Start all Blomkampen work from docs/BLOMKAMPEN-ARBETSGANG.md and docs/content-review/current-workstream.json. Older dated status documents are historical snapshots.
- Work only in the user's designated single chat. Before writing, read main again. If another workstream changes main during the task, stop and report the competing change; do not auto-merge, overwrite, force-push, or start parallel chat work.
- Save authorized, reviewed blocks to GitHub main. Do not publish/deploy in Lovable or send work to its AI. The user's latest instruction supersedes older per-block merge/publication approval wording.
- Every new ordinary word/exercise must have an individually assessed exact-answer mapping in src/content/word-levels.json: easy, medium or hard (Lätt, Medel, Svår). Assess each language's spelling, meaning and writing system separately; never rely on the runtime fallback as a completed assessment. Separately selected exams, Babblarna and sign-language entries retain their exceptions.
- Keep the two clue choices independent of all THREE word levels: Lätt ledtråd (direct) and Vag ledtråd (meaningful indirect). Each Easy, Medium and Hard word requires both. The existing internal clue enum easy/hard means direct/vague; do not add a medium clue level or confuse it with word difficulty. Keep word language independent of clue language. Run the content build, newWordLevelPolicy tests and the block's real clue-language lookup checks for new content.
- Do not treat draft counts, missing identical concept IDs in language-specific grammar, or passing validators as proof that content is reviewed or missing. Preserve explicit semantic links and apply existing editorial corrections before verifying baseline review signatures.

## Active scope and sequence (user decision 2026-10-31)

- Later explicit user instruction in the birthday-song conversation activates the birthday-song word-building feature before further vocabulary expansion. Each round solves ONE word with letters and clues; solved words accumulate in lyric order. This is a specific exception to the paused-new-modes rule below, not activation of Memory or other modes. Include locally established birthday songs and multiple variants where supported; respect separate text/translation/recording rights. Continue saving to GitHub main without Lovable AI or deployment.

- Active work is the agreed word/content expansion and language/clue review within the existing word-game flow. Content themes may expand under that existing logic; do not introduce new game modes or functional categories.
- Memory and other new game modes/functional parts are paused until the user explicitly activates them. Keep them in the backlog. A generic continuation request does not activate them, and completion of the words does not automatically activate them.
- Teacher mode is the explicit exception: it may begin once the active word work is complete. Then inventory the existing implementation and all previously agreed teacher requirements and make the entire agreed feature set work, including teacher login, custom word lists and QR sharing without student tracking. Do not silently reduce the teacher scope to this abbreviated list or start it after only one completed word batch.

## Geography display integrity

- Resolve geography identity from stable content concept IDs with geographyEntityForEntry in the runtime adapter; never match translated capital spellings by list position. Preserve explicit identities, especially England versus the United Kingdom.
- Country questions highlight the country yellow without a city marker. Capital/city questions keep land neutral and show only the city point in blue with a white edge; never print the answer name on the map. Keep Pretoria, Cape Town and Bloemfontein as distinct locations and functions.
- New geography words need flag codes, real existing boundary geometry and verified point coordinates in all nine word languages; run geographyWordLinks/map regression checks alongside content checks. Keep full map geometry lazy-loaded and preserve the Norwegian, French and compound-map-unit rules.


## Nursery lyrics, latest explicit rule 2026-10-31

Only individual missing WORDS are masked inside otherwise fully displayed lyric lines. Reveal guessed letters directly in those words; never hide complete lines or build whole nursery songs one token at a time (birthday songs deliberately retain their separate existing mode). Maintain independent word difficulty and direct/indirect hint difficulty, six mistakes, reveal-a-letter restriction, native alphabet/kana/hanzi/hangul keyboards. See docs/BARNVISOR-ORDLUCKOR-2026-10-31.md. Other new modes remain paused, and do not deploy to Lovable unless requested.

## Latest nursery requirement 2026-10-31

Override earlier standalone nursery instructions: Music shows ONE Barnvisor word category in the ordinary HangmanGame, never a separate nursery page. Each word has an actual song line with its selected answer masked, native direct/vague clues and normal keyboard/game difficulty. The old /barnvisor route redirects to /. The new source is content/source/nursery-main-game-2026-10-31.json. Do not restore src/pages/NurseryRhymes.tsx, the separate menu link, or the old uncontextualized Barnvisor exercises. Keep birthday songs separate and preserve all catalog history. Do not deploy to Lovable without a separate request.

- src/content/published.json is a git-ignored generated runtime bank. Run npm run content:build before standalone type, content or lookup checks. npm run dev, npm test and npm run build already regenerate it. Preserve the complete reviewed sources and build pipeline; do not hand-edit or upload the generated bank.

## Run reporting in the status overview (user decision 2026-11-09)

- Every vocabulary/content run must update `docs/content-review/overview-runs.json` and the current workstream in the same reviewed GitHub checkpoint as the content. Append a unique ID matching `languageContinuation.latestCheckpoint`, actual ISO timestamp, language, Swedish outcome/summary/remaining work, new published exercise-entry count (`newEntries`), actually reviewed clue-pair count (`reviewedPairs`) and total built published entries for that language (`publishedEntries`). Never count review of old content as new words. Use null for genuinely unmeasured counters, never invented zeroes. This array is a run history; preserve existing rows.
- Keep new-entry versus unique-answer counts distinct. Derive counts from actual before/after built banks and reviewed source IDs, not quotas, draft counts or translated clue directions. One reviewed direct/vague pair is not two words. For combined runs describe exactly which checkpoint/subblocks each count covers.
- Record failures/no-content runs honestly with zero new published entries only when no content was saved, explain the blocker and next step. On competing main changes, do not write around the single-workstream guard: report the aborted run and carry its historical note into the next safe checkpoint. Never claim an unsaved draft entered the shared game.
- `content:build` checks that the latest workstream checkpoint has a run row and its published language total matches the actual built bank. The overview is generated from those sources. Keep `scripts/build-progress.cjs` aligned with any new language-completion structures. Verify the new runtime IDs, per-language counts, level and clue checks before saving.
- After saving, verify the intended Cloudflare commit/build-info when access permits. If deployment is blocked or unverified, report it explicitly; GitHub saving is not publication. Preserve the hourly schedule and language order.


- Shared reporting contract (2026-11-13): every `workstream: sound-play` history row must explicitly contain both `newEntries: 0` and `reviewedPairs: 0`. These are ordinary catalogue counters, not sound-task or phonology-review counts; keep sound counts in their separate fields. The measured ordinary-language `publishedEntries` may be null when unmeasured, as supported by the validator. Do not infer any audio, linguistic or device acceptance from a reporting repair.

## Latest GitHub-first continuation decision 2026-11-10

Verified GitHub checkpoints are the content-work deliverable. Cloudflare is a separate deferred nightly task:do not probe it or wait for deployment in content runs. Finnish grammar extension precedes Norwegian supplementation and remaining Danish work; original Finnish completion does not complete the new scope. Preserve current UI changes. Use lifetime-bound OS flock on a verified shared host,never infer a dead owner from timestamps alone;fresh main and expected-SHA writes remain required. Preserve drafts on conflict,release own lock at exit. Do not repeat unchanged blocked device/browser/voice checks;carry them explicitly open to the final review.


## Canonical level composition for continuation work

The runtime merges Finnish base decisions with word-levels-finnish-continuation.json. Norwegian new decisions belong in word-levels.json.nb and are merged with the unchanged word-levels-norwegian-continuation.json;do not infer missing decisions by reading the base alone or silently ignore new base Norwegian IDs. Verify actual gameplayWordLevel and exact accepted-primary-answer mappings. Report eligible exercise entries separately from unique answer spellings.

## Oral sound games priority (user decision 2026-11-11)

- Oral games precede further vocabulary/grammar work: sv reference, en, fi, nb, da, es, fr, de, sr, zh-Hans, ja, ko, then is, it, en-US, en-CA, en-AU and any additional approved queue. Preserve the Danish130 unsaved draft. Keep the existing hourly schedule.
- Plan each language's listening tasks, explicit spoken-count answers, pronunciations and distractor reasons before implementation in the same run. Verify language-specific phonology; never infer oral counts universally from spelling or whitespace. Reuse reviewed English base tasks with regional checks separately.
- Report sound runs in overview-runs.json with workstream sound-play and matching soundPlayContinuation.latestCheckpoint. Keep languageContinuation.latestCheckpoint as the preserved vocabulary checkpoint; never add audio tasks to vocabulary newEntries/reviewedPairs. Record base tasks, targets, sounds and variants separately, null when unmeasured. The overview renders the two streams separately.
- Separate code/data, linguistic assessment, actual synthesized audio listening, normal browser flows and physical iPad evidence. Defer unchanged environment failures without claiming they passed; continue independent work.
- After the remaining list, review the whole current game, all locales/variants and every direct/vague clue pair in every supported clue language. Maintain the review matrix, fix root causes, retest and deliver a Swedish final report with manual device checklist before disabling automation.


## Separate ordinary and oral-language workstreams (2026-11-12)

The ordinary backlog handles shared GUI, rules, accessibility and other authorized non-language tasks. Bornholmslek language-bank expansion and phonology belong to the separate language workstream. Do not start parallel sound-bank edits from ordinary work or restore older English-only restrictions onto the separate language task. Preserve both schedules and all drafts. Shared main still requires fresh reads, exclusive local ownership and expected-SHA writes; abort on competing main changes.

- Ordinary GUI checkpoints use ordinaryWorkstream20261112.latestGuiCheckpoint plus a matching latestGuiRun (id,date,scope,next;optional overview.summary/remaining in plain Swedish). Keep the legacy latestCheckpoint as the preserved catalogue/clue-repair alias;do not replace languageContinuation or soundPlayContinuation IDs with GUI IDs. The overview projects GUI status separately without catalogue/audio counters and rejects mismatched or incomplete GUI reports. Do not infer language,TTS ordevice acceptance from this GUI record.

## Ordinary backlog and Bornholmslek ownership (user decision 2026-11-13)

The ordinary workstream owns the full agreed main backlog, including remaining ordinary vocabulary, grammar, individually assessed levels and direct/vague clues in the current language order. Bornholmslek is not a waiting gate for this work. Its banks, phonology and own backlog belong exclusively to the separate sound workstream. This supersedes older GUI-only ordinary scope and oral-priority waiting instructions above. Preserve separate vocabulary/GUI/sound histories. Complete ordinary languages before Babblarna visual clues and the final full-game review; the sound/fullscreen implementation block was manually completed by the user. Urgent authorized bugs can be fixed meanwhile. No schedule changes. Cloudflare builds on GitHub push; nightly reconciliation is separate. Do not repeat Cloudflare probes in continuation runs.

## Latest ordinary ownership and controls decision – 2026-11-13

Label ordinary reports “Stora arbetslistan – xx:16”. Ordinary work continues independently during and after Bornholmslek completion; never re-add that completed module as an ordinary queue. Sound/fullscreen button implementation was manually completed by the user and is removed from remaining implementation. Do not reapply older percentage/design requests. Existing GitHub-triggered Cloudflare builds deliver checkpoints immediately; nightly work reconciles both lists and publication, without duplicate deployment. Shared catalogue metadata repairs must document their scope separately and must not claim sound-language acceptance.

