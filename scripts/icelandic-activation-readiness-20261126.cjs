const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const report = JSON.parse(fs.readFileSync(path.join(root, 'docs/content-review/icelandic-activation-readiness-20261126.json'), 'utf8'));
const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const sourceByPath = new Map(report.exactSourceBlobs.map(source => [source.path, source.sha]));
const normalize = value => value.normalize('NFC').trim().toLocaleUpperCase('is-IS');
const blobSha = data => crypto.createHash('sha1').update(`blob ${Buffer.byteLength(data)}\0`).update(data).digest('hex');

const ids = new Set();
const vocabularyAnswers = new Map();
const vocabularyIds = new Set();
const grammarRows = [];
const vocabularyRows = [];
const invariantGrammarAnswersVisibleInDirectHint = new Set();

for (const { path: sourcePath, sha } of report.exactExtensionBlobs) {
  const raw = fs.readFileSync(path.join(root, sourcePath));
  assert.equal(blobSha(raw), sha, `Changed extension source blob: ${sourcePath}`);
}

for (const block of report.sourcePolicy.startBankBlocks) {
  const sourcePath = `content/source/icelandic-${block}.json`;
  const raw = fs.readFileSync(path.join(root, sourcePath));
  assert.equal(blobSha(raw), sourceByPath.get(sourcePath), `Changed source blob: ${sourcePath}`);
  const source = JSON.parse(raw);

  assert.match(source.stage, /^ordinary-(?:grammar-)?source-candidate-not-runtime$/);
  assert.equal(source.visibleInLanguageOptions, false);
  assert.equal(source.publishedEntries, 0);
  assert.deepEqual(source.clueLocales, locales);
  assert.equal(source.rows.length, source.stagedEntries);

  for (const row of source.rows) {
    assert.equal(row.acceptedAnswers.length, 1);
    assert.equal(row.displayWord, normalize(row.displayWord));
    assert.equal(row.acceptedAnswers[0], row.displayWord);
    assert.ok(['easy', 'medium', 'hard'].includes(row.level));
    assert.ok(row.levelReason.trim());
    assert.ok(!ids.has(row.entryId), `Duplicate ID: ${row.entryId}`);
    ids.add(row.entryId);

    const pairs = row.exerciseType === 'vocabulary'
      ? { is: { hint: row.hint, vagueHint: row.vagueHint }, ...row.hintTranslations }
      : row.pairs;
    assert.deepEqual(Object.keys(pairs).sort(), [...locales].sort(), `Missing clue locale: ${row.entryId}`);
    for (const [locale, pair] of Object.entries(pairs)) {
      assert.ok(pair.hint.trim(), `Missing direct clue: ${row.entryId}.${locale}`);
      assert.ok(pair.vagueHint.trim(), `Missing vague clue: ${row.entryId}.${locale}`);
      assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), `Identical clues: ${row.entryId}.${locale}`);
    }

    if (row.exerciseType === 'vocabulary') {
      vocabularyRows.push(row);
      vocabularyIds.add(row.entryId);
      const answer = normalize(row.acceptedAnswers[0]);
      assert.ok(!vocabularyAnswers.has(answer), `Duplicate vocabulary answer: ${answer}`);
      vocabularyAnswers.set(answer, row.entryId);
    } else {
      grammarRows.push(row);
      const answer = normalize(row.acceptedAnswers[0]);
      const direct = Object.values(pairs).some(pair =>
        normalize(pair.hint).split(/[^\p{L}\p{M}]+/u).includes(answer),
      );
      if (direct) invariantGrammarAnswersVisibleInDirectHint.add(row.entryId);
    }
  }
}

for (const row of grammarRows) {
  assert.ok(vocabularyIds.has(row.baseEntryId), `Missing grammar base: ${row.entryId} -> ${row.baseEntryId}`);
}

const levels = { easy: 0, medium: 0, hard: 0 };
for (const row of vocabularyRows) levels[row.level] += 1;

assert.deepEqual(
  { ...levels, total: vocabularyRows.length },
  report.verifiedSourceCoverage.startBank.uniqueVocabulary,
);
assert.equal(vocabularyRows.length, 424);
assert.equal(grammarRows.length, 60);
assert.equal(ids.size, 484);
assert.deepEqual(
  [...invariantGrammarAnswersVisibleInDirectHint].sort(),
  [],
  'Grammar answers must stay hidden in direct clues',
);

console.log(JSON.stringify({
  baseMain: report.baseMain,
  sourceFiles: report.sourcePolicy.startBankBlocks.length,
  sourceRows: ids.size,
  vocabulary: { ...levels, total: vocabularyRows.length },
  grammarExercises: grammarRows.length,
  duplicatePrimaryAnswers: 0,
  missingCluePairs: 0,
  invariantGrammarDirectHintReview: [...invariantGrammarAnswersVisibleInDirectHint].sort(),
  activeInMain: false,
  sourceVerificationCommit: report.sourceVerificationCommit,
  verifiedPlayableProductionEntries: 0,
}));

