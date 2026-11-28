const fs = require('node:fs');
const crypto = require('node:crypto');

const batchPath = 'docs/content-review/icelandic-startbank-review-batch-01-20261126.json';
const decisionsPath = 'docs/content-review/icelandic-startbank-review-decisions-01-20261127.json';
const batch = JSON.parse(fs.readFileSync(batchPath, 'utf8'));
const decisions = JSON.parse(fs.readFileSync(decisionsPath, 'utf8'));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const batchIds = batch.items.map(item => item.entryId);
const decisionIds = decisions.reviewedItemIds;
assert(batch.batch.sha256 === decisions.dependsOn.reviewBatchDigest, 'review batch digest mismatch');
assert(batchIds.length === 50 && new Set(batchIds).size === 50, 'batch must contain 50 unique IDs');
assert(decisionIds.length === 50 && new Set(decisionIds).size === 50, 'decisions must contain 50 unique IDs');
assert(JSON.stringify(batchIds) === JSON.stringify(decisionIds), 'decision IDs/order differ from exact batch');

for (const item of batch.items) {
  assert(item.level === 'easy', `${item.entryId}: unexpected level`);
  assert(item.displayWord === item.acceptedAnswer, `${item.entryId}: answer differs from display word`);
  assert(item.cluePairsForActivation.icelandicWordWithSwedishClues.direct, `${item.entryId}: missing Swedish direct clue`);
  assert(item.cluePairsForActivation.icelandicWordWithSwedishClues.vague, `${item.entryId}: missing Swedish vague clue`);
  assert(item.cluePairsForActivation.swedishWordWithIcelandicClues.direct, `${item.entryId}: missing Icelandic direct clue`);
  assert(item.cluePairsForActivation.swedishWordWithIcelandicClues.vague, `${item.entryId}: missing Icelandic vague clue`);
}

const evidenceIds = batch.items
  .filter(item => item.existingEvidence.primaryLemmaGenderEvidenceRead)
  .map(item => item.entryId);
assert(JSON.stringify(evidenceIds) === JSON.stringify(decisions.primaryEvidenceBackedIds), 'primary-evidence ID projection mismatch');
assert(evidenceIds.length === decisions.fieldDecisions.lemmaGenderNumberBackedByRecordedPrimaryEvidence, 'primary-evidence count mismatch');
assert(50 - evidenceIds.length === decisions.fieldDecisions.lemmaGenderNumberStillNeedsIndependentEvidence, 'open lemma count mismatch');

const held = decisions.heldSwedishVagueClues;
assert(held.length === 3, 'expected exactly three held Swedish vague clues');
assert(new Set(held.map(item => item.entryId)).size === held.length, 'duplicate held clue ID');
for (const hold of held) {
  const source = batch.items.find(item => item.entryId === hold.entryId);
  assert(source, `${hold.entryId}: held ID absent from batch`);
  assert(source.cluePairsForActivation.icelandicWordWithSwedishClues.vague === hold.proposedReplacement, `${hold.entryId}: applied clue mismatch`);
  assert(hold.proposedReplacement.trim() && hold.proposedReplacement !== hold.savedText, `${hold.entryId}: invalid replacement`);
  assert(hold.status === 'applied-in-source-and-review-batch', `${hold.entryId}: applied status missing`);
}

assert(decisions.fieldDecisions.vagueSwedishClueAcceptedAsSaved + held.length === 50, 'Swedish vague-clue accounting mismatch');
assert(decisions.fieldDecisions.vagueSwedishClueReplacementApplied === held.length, 'applied Swedish vague-clue count mismatch');
assert(decisions.fieldDecisions.nativeIcelandicAcceptance === 0, 'must not claim native acceptance');
assert(decisions.fieldDecisions.voiceAndPronunciationAcceptance === 0, 'must not claim voice acceptance');
assert(decisions.fieldDecisions.finalPublicationAccepted === 0, 'must not claim final acceptance');
assert(decisions.counting.independentlyAcceptedStartBankVocabulary === 0, 'start-bank acceptance must remain zero');
assert(decisions.counting.newMainVocabulary === 0, 'main net must remain zero');
assert(decisions.counting.newVerifiedPlayableProductionVocabulary === 0, 'production net must remain zero');

const projectionDigest = crypto.createHash('sha256').update(JSON.stringify({
  reviewedItemIds: decisions.reviewedItemIds,
  evidence: decisions.primaryEvidenceBackedIds,
  held: held.map(item => [item.entryId, item.savedText, item.proposedReplacement]),
})).digest('hex');

console.log(JSON.stringify({
  reviewed: decisionIds.length,
  easyLevelAccepted: decisions.fieldDecisions.easyLevelEditoriallyAccepted,
  primaryEvidenceBackedLemmaGenderNumber: evidenceIds.length,
  lemmaGenderNumberStillOpen: 50 - evidenceIds.length,
  SwedishVagueCluesAcceptedAsSaved: decisions.fieldDecisions.vagueSwedishClueAcceptedAsSaved,
  SwedishVagueClueReplacements: held.length,
  nativeAcceptance: 0,
  voiceAcceptance: 0,
  finalPublicationAccepted: 0,
  projectionDigest,
}));
