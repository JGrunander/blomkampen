const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const ledger = read('docs/content-review/icelandic-level-coverage-ledger-20261127.json');
const readiness = read('docs/content-review/icelandic-activation-readiness-20261126.json');
const selection = read('docs/content-review/icelandic-startbank-selection-20261126.json');
const meta = read('src/content/catalog/meta.json');
const shardNames = fs.readdirSync(path.join(root, 'src/content/catalog'))
  .filter((name) => /^entries-\d+\.json$/.test(name))
  .sort();
const entries = shardNames.flatMap((name) => read(`src/content/catalog/${name}`));

const levels = ['easy', 'medium', 'hard'];
const sum = (counts) => levels.reduce((total, level) => total + counts[level], 0);
const gaps = (counts, targets) => Object.fromEntries(
  levels.map((level) => [level, Math.max(0, targets[level] - counts[level])]),
);

assert.equal(ledger.owner, ':16');
assert.equal(ledger.language, 'is');
assert.equal(ledger.sources.activationReadiness.commit, readiness.dependsOnDraft?.head || 'd5b58e50d81915261c68da6ac296bb202f59ccdd');
assert.equal(ledger.sources.startBankSelection.digest, selection.selection.sha256);
assert.deepEqual(
  ledger.coverage.savedSourceCandidates.components.frozenStartBank,
  selection.selection.counts,
);
assert.deepEqual(
  ledger.coverage.savedSourceCandidates.vocabulary,
  readiness.verifiedSourceCoverage.combined.uniqueVocabulary,
);
assert.equal(
  ledger.coverage.savedSourceCandidates.grammarExercises,
  readiness.verifiedSourceCoverage.combined.grammarExercises,
);
assert.equal(sum(ledger.coverage.savedSourceCandidates.vocabulary), 455);
assert.deepEqual(
  ledger.coverage.savedSourceCandidates.remainingToMinimum,
  gaps(ledger.coverage.savedSourceCandidates.vocabulary, ledger.lockedSwedishReference.minimum),
);
assert.deepEqual(
  ledger.coverage.savedSourceCandidates.remainingToWorkingTarget,
  gaps(ledger.coverage.savedSourceCandidates.vocabulary, ledger.lockedSwedishReference.workingTarget),
);

const normalize = (answer) => answer.normalize('NFC').trim().toLocaleUpperCase('is-IS');
const publishedIcelandic = entries.filter((entry) =>
  entry.reviewStatus === 'published' && entry.exerciseType === 'vocabulary' && entry.language === 'is',
);
const mainCounts = Object.fromEntries(levels.map((level) => [
  level,
  new Set(publishedIcelandic
    .filter((entry) => entry.difficulty === level)
    .map((entry) => normalize(entry.acceptedAnswers[0]))).size,
]));
assert.deepEqual(mainCounts, { easy: 0, medium: 0, hard: 0 });
assert.equal(meta.languageVariants.is, undefined);
assert.deepEqual(
  ledger.coverage.mainCatalog.vocabulary,
  { ...mainCounts, total: sum(mainCounts) },
);
assert.equal(ledger.coverage.mainCatalog.languageVariantPresent, false);
assert.deepEqual(
  ledger.coverage.independentlyAcceptedDraft.vocabulary,
  { easy: 0, medium: 0, hard: 0, total: 0 },
);
assert.deepEqual(
  ledger.coverage.verifiedPlayableProduction.vocabulary,
  { easy: 0, medium: 0, hard: 0, total: 0 },
);
assert.equal(ledger.activation.visible, false);
assert.equal(ledger.net.newVocabulary, 0);
assert.equal(ledger.net.newMainEntries, 0);
assert.equal(ledger.net.newVerifiedPlayableProductionEntries, 0);

console.log(JSON.stringify({
  language: ledger.language,
  sourceCandidates: ledger.coverage.savedSourceCandidates.vocabulary,
  independentAccepted: ledger.coverage.independentlyAcceptedDraft.vocabulary,
  mainCatalog: ledger.coverage.mainCatalog.vocabulary,
  verifiedPlayableProduction: ledger.coverage.verifiedPlayableProduction.vocabulary,
  remainingToMinimumFromSource: ledger.coverage.savedSourceCandidates.remainingToMinimum,
  remainingToTargetFromSource: ledger.coverage.savedSourceCandidates.remainingToWorkingTarget,
  grammarSourceCandidates: ledger.coverage.savedSourceCandidates.grammarExercises,
  activationVisible: ledger.activation.visible,
  shardsChecked: shardNames.length,
}, null, 2));
