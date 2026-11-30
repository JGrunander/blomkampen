const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const readiness = require(path.join(root, 'docs/content-review/icelandic-activation-readiness-20261126.json'));
const selection = require(path.join(root, 'docs/content-review/icelandic-startbank-selection-20261126.json'));
const sourceBlobs = new Map(readiness.exactSourceBlobs.map(source => [source.path, source.sha]));
const blobSha = data => crypto.createHash('sha1').update(`blob ${Buffer.byteLength(data)}\0`).update(data).digest('hex');

const rows = [];
let excludedGrammar = 0;

for (const block of selection.selection.sourceBlocks) {
  const sourcePath = `content/source/icelandic-${block}.json`;
  const raw = fs.readFileSync(path.join(root, sourcePath));
  assert.equal(blobSha(raw), sourceBlobs.get(sourcePath), `Changed source blob: ${sourcePath}`);

  for (const row of JSON.parse(raw).rows) {
    if (row.exerciseType === selection.selection.selector.exerciseType) rows.push(row);
    else excludedGrammar += 1;
  }
}

const ids = new Set();
const answers = new Set();
const levels = { easy: 0, medium: 0, hard: 0 };

for (const row of rows) {
  assert.ok(!ids.has(row.entryId), `Duplicate entry ID: ${row.entryId}`);
  ids.add(row.entryId);
  const answer = row.displayWord.normalize('NFC').trim().toLocaleUpperCase('is-IS');
  assert.ok(!answers.has(answer), `Duplicate primary answer: ${answer}`);
  answers.add(answer);
  assert.equal(row.acceptedAnswers.length, 1);
  assert.equal(row.acceptedAnswers[0], answer);
  assert.ok(row.conceptId);
  assert.ok(row.partOfSpeech);
  assert.ok(['easy', 'medium', 'hard'].includes(row.level));
  levels[row.level] += 1;
}

const canonical = rows
  .slice()
  .sort((a, b) => a.entryId.localeCompare(b.entryId))
  .map(row => [
    row.entryId,
    row.conceptId,
    row.level,
    row.displayWord,
    row.partOfSpeech,
    row.grammaticalGender ?? null,
    row.grammaticalNumber ?? null,
  ])
  .map(value => JSON.stringify(value))
  .join('\n');
const digest = crypto.createHash('sha256').update(canonical).digest('hex');

assert.deepEqual({ ...levels, total: rows.length }, selection.selection.counts);
assert.equal(excludedGrammar, selection.selection.grammarExcluded);
assert.equal(digest, selection.selection.sha256);
assert.equal(selection.reviewEvidence.independentlyAcceptedVocabulary, 0);
assert.equal(selection.publicationGate.open, false);

console.log(JSON.stringify({
  language: selection.language,
  sourceFiles: selection.selection.sourceBlocks.length,
  frozenVocabulary: { ...levels, total: rows.length },
  excludedGrammar,
  selectionDigest: digest,
  independentNativeAcceptance: selection.reviewEvidence.independentlyAcceptedVocabulary,
  publicationGateOpen: selection.publicationGate.open,
  mainEntries: selection.net.newMainEntries,
  verifiedPlayableProductionEntries: selection.net.newVerifiedPlayableProductionEntries,
}));
