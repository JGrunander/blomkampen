const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const selection = read('docs/content-review/icelandic-startbank-selection-20261126.json');
const batch01 = read('docs/content-review/icelandic-startbank-review-decisions-01-20261127.json');
const batch02 = read('docs/content-review/icelandic-startbank-review-decisions-02-20261127.json');
const sourceRows = selection.selection.sourceBlocks.flatMap((block) =>
  read(`content/source/icelandic-${block}.json`).rows,
);
const byId = new Map(sourceRows.map((row) => [row.entryId, row]));
const easy = sourceRows.filter((row) => row.exerciseType === 'vocabulary' && row.level === 'easy');

assert.equal(easy.length, 80);
assert.deepEqual(batch01.reviewedItemIds, easy.slice(0, 50).map((row) => row.entryId));
assert.deepEqual(batch02.reviewedItemIds, easy.slice(50).map((row) => row.entryId));
assert.equal(new Set([...batch01.reviewedItemIds, ...batch02.reviewedItemIds]).size, 80);
assert.equal(batch02.scope.nextEntryId, sourceRows.find((row) =>
  row.exerciseType === 'vocabulary' && row.level === 'medium',
)?.entryId);

const evidenceIds = batch02.reviewedItemIds.filter((id) =>
  byId.get(id)?.dictionary?.primaryLemmaGenderEvidenceRead === true,
);
assert.deepEqual(evidenceIds, batch02.primaryEvidenceBackedIds);
assert.equal(evidenceIds.length, 6);
assert.equal(batch02.fieldDecisions.lemmaGenderNumberStillNeedsIndependentEvidence, 24);
assert.equal(batch02.fieldDecisions.nativeIcelandicAcceptance, 0);
assert.equal(batch02.fieldDecisions.voiceAndPronunciationAcceptance, 0);
assert.equal(batch02.fieldDecisions.finalPublicationAccepted, 0);

for (const repair of batch02.preparedSwedishClueRepairs) {
  const row = byId.get(repair.entryId);
  assert(row, `Missing row for prepared repair ${repair.entryId}`);
  const field = repair.field.endsWith('.vagueHint') ? 'vagueHint' : 'hint';
  assert.equal(row.hintTranslations.sv[field], repair.current, `Applied source repair missing: ${repair.entryId}`);
  assert.notEqual(repair.previous, repair.current);
  assert.match(repair.status, /^applied-in-source/);
}
assert.equal(batch02.preparedSwedishClueRepairs.length, 5);
assert.equal(batch02.counting.appliedSwedishClueTextRepairs, 5);
for (const held of batch01.heldSwedishVagueClues) {
  const repair = batch02.preparedSwedishClueRepairs.find((item) => item.entryId === held.entryId);
  assert(repair, `Batch-01 held clue lacks prepared repair: ${held.entryId}`);
  assert.equal(repair.current, held.proposedReplacement);
}

assert.deepEqual(batch02.combinedEasyReviewStatus, {
  editoriallyScreened: 80,
  recordedPrimaryLemmaGenderNumberEvidence: 19,
  stillNeedsIndependentLemmaGenderNumberEvidence: 61,
  swedishDirectCluesEditoriallyResolved: 80,
  swedishVagueCluesEditoriallyResolved: 80,
  nativeIcelandicAcceptance: 0,
  voiceAndPronunciationAcceptance: 0,
  finalPublicationAccepted: 0,
});
assert.equal(batch02.counting.newlyAuthoredVocabulary, 0);
assert.equal(batch02.counting.newMainVocabulary, 0);
assert.equal(batch02.counting.newVerifiedPlayableProductionVocabulary, 0);
assert.equal(batch02.guardrails.doesNotChangeEntryIds, true);
assert.equal(batch02.guardrails.doesNotChangeWords, true);
assert.equal(batch02.guardrails.doesNotChangeLevels, true);
assert.equal(batch02.guardrails.doesNotModifySourceBank, true);
assert.equal(batch02.guardrails.doesNotChangeBornholmslek, true);

const projection = batch02.reviewedItemIds.map((id) => {
  const row = byId.get(id);
  return {
    entryId: row.entryId,
    conceptId: row.conceptId,
    displayWord: row.displayWord,
    level: row.level,
    partOfSpeech: row.partOfSpeech,
    grammaticalGender: row.grammaticalGender,
    grammaticalNumber: row.grammaticalNumber,
    acceptedAnswers: row.acceptedAnswers,
    hint: row.hint,
    vagueHint: row.vagueHint,
    swedishHint: row.hintTranslations.sv.hint,
    swedishVagueHint: row.hintTranslations.sv.vagueHint,
  };
});
const digest = crypto.createHash('sha256').update(JSON.stringify(projection)).digest('hex');
console.log(JSON.stringify({
  level: 'easy',
  batch02Reviewed: batch02.reviewedItemIds.length,
  easyQueueEditoriallyScreened: 80,
  recordedPrimaryEvidence: 19,
  independentEvidenceOpen: 61,
  preparedSwedishClueRepairs: batch02.preparedSwedishClueRepairs.length,
  heldSenseDecisions: batch02.heldForIndependentSenseEvidence.length,
  nativeAccepted: 0,
  mainEntries: 0,
  verifiedPlayableProductionEntries: 0,
  next: { level: batch02.scope.nextLevel, entryId: batch02.scope.nextEntryId },
  projectionDigest: digest,
}, null, 2));
