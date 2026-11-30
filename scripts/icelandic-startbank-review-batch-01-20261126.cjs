const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const readiness = require(path.join(root, 'docs/content-review/icelandic-activation-readiness-20261126.json'));
const selection = require(path.join(root, 'docs/content-review/icelandic-startbank-selection-20261126.json'));
const outputPath = path.join(root, 'docs/content-review/icelandic-startbank-review-batch-01-20261126.json');
const sourceBlobs = new Map(readiness.exactSourceBlobs.map(source => [source.path, source.sha]));
const blobSha = data => crypto.createHash('sha1').update(`blob ${Buffer.byteLength(data)}\0`).update(data).digest('hex');
const rowSha = row => crypto.createHash('sha256').update(JSON.stringify(row)).digest('hex');

const candidates = [];
for (const block of selection.selection.sourceBlocks) {
  const sourcePath = `content/source/icelandic-${block}.json`;
  const raw = fs.readFileSync(path.join(root, sourcePath));
  const sourceBlob = blobSha(raw);
  assert.equal(sourceBlob, sourceBlobs.get(sourcePath), `Changed source blob: ${sourcePath}`);
  const source = JSON.parse(raw);

  for (const row of source.rows) {
    if (row.exerciseType === 'vocabulary' && row.level === 'easy') {
      candidates.push({ row, sourcePath, sourceBlob });
    }
  }
}

candidates.sort((a, b) => a.row.entryId.localeCompare(b.row.entryId));
assert.equal(candidates.length, 80);
const selected = candidates.slice(0, 50);
const remaining = candidates.slice(50);

const items = selected.map(({ row, sourcePath, sourceBlob }, index) => {
  assert.equal(row.acceptedAnswers.length, 1);
  assert.equal(row.acceptedAnswers[0], row.displayWord);
  assert.ok(row.hint.trim());
  assert.ok(row.vagueHint.trim());
  assert.ok(row.hintTranslations?.sv?.hint.trim());
  assert.ok(row.hintTranslations?.sv?.vagueHint.trim());

  return {
    sequence: index + 1,
    entryId: row.entryId,
    sourcePath,
    sourceBlob,
    sourceRowSha256: rowSha(row),
    conceptId: row.conceptId,
    displayWord: row.displayWord,
    acceptedAnswer: row.acceptedAnswers[0],
    partOfSpeech: row.partOfSpeech,
    grammaticalGender: row.grammaticalGender ?? null,
    grammaticalNumber: row.grammaticalNumber ?? null,
    level: row.level,
    levelReason: row.levelReason,
    cluePairsForActivation: {
      icelandicWordWithSwedishClues: {
        direct: row.hintTranslations.sv.hint,
        vague: row.hintTranslations.sv.vagueHint,
      },
      swedishWordWithIcelandicClues: {
        direct: row.hint,
        vague: row.vagueHint,
      },
    },
    existingEvidence: {
      externalEntryRead: row.dictionary?.externalEntryRead === true,
      primaryLemmaGenderEvidenceRead: row.dictionary?.primaryLemmaGenderEvidenceRead === true,
      sourceMeaningReview: row.meaningReview ?? null,
    },
    acceptance: {
      wordAndMeaning: 'open',
      lemmaGenderNumber: 'open',
      directClues: 'open',
      vagueClues: 'open',
      acceptedAnswer: 'open',
      voiceAndPronunciation: 'open',
      finalDecision: 'pending-independent-review',
    },
  };
});

const canonical = items.map(item => [
  item.entryId,
  item.sourceBlob,
  item.sourceRowSha256,
  item.displayWord,
]).map(value => JSON.stringify(value)).join('\n');

const report = {
  id: 'icelandic-startbank-review-batch-01-20261126',
  owner: ':16',
  dependsOnDraft: {
    pullRequest: 378,
    startBankCandidate: selection.selection.sha256,
  },
  baseMainAtPassStart: '5b9095978b5225d987ddaa0276b5d30ebd79db35',
  stage: 'pending-independent-language-review-not-runtime',
  language: 'is',
  batch: {
    level: 'easy',
    selected: items.length,
    totalEasyInFrozenStartBank: candidates.length,
    remainingEasyAfterBatch: remaining.length,
    firstEntryId: items[0].entryId,
    lastEntryId: items.at(-1).entryId,
    nextEntryId: remaining[0].row.entryId,
    sha256: crypto.createHash('sha256').update(canonical).digest('hex'),
  },
  acceptanceSummary: {
    accepted: 0,
    pending: items.length,
    rejected: 0,
  },
  net: {
    reusedVocabulary: items.length,
    newlyAuthoredVocabulary: 0,
    newGrammarExercises: 0,
    newMainEntries: 0,
    newVerifiedPlayableProductionEntries: 0,
  },
  items,
};

if (process.argv.includes('--write')) {
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
} else {
  assert.deepEqual(JSON.parse(fs.readFileSync(outputPath, 'utf8')), report);
}

assert.equal(new Set(items.map(item => item.entryId)).size, 50);
assert.equal(new Set(items.map(item => item.acceptedAnswer)).size, 50);
assert.ok(items.every(item => item.level === 'easy'));
assert.ok(items.every(item => item.acceptance.finalDecision === 'pending-independent-review'));
assert.equal(report.acceptanceSummary.accepted, 0);

console.log(JSON.stringify({
  batch: report.id,
  frozenStartBankDigest: report.dependsOnDraft.startBankCandidate,
  level: report.batch.level,
  selected: report.batch.selected,
  firstEntryId: report.batch.firstEntryId,
  lastEntryId: report.batch.lastEntryId,
  nextEntryId: report.batch.nextEntryId,
  batchDigest: report.batch.sha256,
  independentAcceptance: report.acceptanceSummary.accepted,
  mainEntries: report.net.newMainEntries,
  verifiedPlayableProductionEntries: report.net.newVerifiedPlayableProductionEntries,
}));
