# Existing-content review — 2026-10-26

Status: IN PROGRESS. New vocabulary and categories are paused until the review is completed.

Scope: all nine languages; correctness and usefulness of direct/indirect clues; answer leakage; easy/hard word classification. No new game modes or UI features.

The complete published snapshot contained 6,446 entries. Structural checks across all nine languages found no missing indirect clues in vocabulary and no exactly identical direct/indirect clue pairs. This is not a semantic quality certificate.

The first editorial batch corrects 26 existing entries: thumb clues in all nine languages; Swedish grammar and answer leakage; English cherry/orange; Serbian lights, witch, skating and rowing; German and Spanish school and Mexico clues. Stored translations for the same reviewed concept are updated with their peers.

The catalog is too large for the current connector read. The published blob was successfully read instead. The migration matches exact IDs, concept IDs and display words, preserves drafts/answers/levels/categories and updates the canonical catalog before the existing content build. Generated published data and word lists are rebuilt by the normal build/export commands.

Validation performed: all correction targets match the full published snapshot; idempotency; unchanged entry count, answers and levels; propagation of stored translations; isolation from independent exercise variants. Full npm build and live deployment are NOT verified here.

## Remaining work

- Human semantic review of every direct/indirect clue in all nine languages, including translated clue selection.
- Review of easy/hard classifications by word familiarity, spelling and actual input units in each language. Short spelling alone is not grounds for automatic reassignment, especially for Chinese/Japanese/Korean.
- Improve generic clues such as bear “Strong and climbs” and eagle “Sharp eyes”, checking the actual intended answer and translations.
- Validate grammar exercises separately: they should not be reported as missing vocabulary clues just because they use a single instruction.
- Validate regenerated output and run repository checks before claiming that all content is corrected.

No claim is made that the full language-quality review is complete.
