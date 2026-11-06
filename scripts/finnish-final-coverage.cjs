const assert = require('node:assert/strict');
const fs = require('node:fs');
const { loadTS } = require('./content-tools.cjs');

const sourcePath = 'content/source/finnish-final-coverage-01.json';

function applyCoverageReview(bank) {
  const source = JSON.parse(fs.readFileSync(sourcePath));
  const patches = {};
  for (const [entryId, pair] of Object.entries(source.finnishClues)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    assert.ok(entry, entryId);
    patches[entryId] = {
      expectedAnswer: entry.acceptedAnswers[0],
      changes: {
        hintTranslations: {
          ...entry.hintTranslations,
          fi: pair,
        },
      },
    };
  }
  for (const [entryId, pairs] of Object.entries(source.additionalClues)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    assert.ok(entry, entryId);
    const previous = patches[entryId]?.changes?.hintTranslations ?? entry.hintTranslations;
    patches[entryId] = {
      expectedAnswer: entry.acceptedAnswers[0],
      changes: {
        ...patches[entryId]?.changes,
        hintTranslations: {...previous, ...pairs},
      },
    };
  }
  for (const [entryId, difficulty] of Object.entries(source.difficultyCorrections)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    assert.ok(entry, entryId);
    patches[entryId] = {
      expectedAnswer: entry.acceptedAnswers[0],
      changes: {...patches[entryId]?.changes, difficulty},
    };
  }
  for (const [entryId, pair] of Object.entries(source.nativeClueCorrections)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    assert.ok(entry, entryId);
    patches[entryId] = {
      expectedAnswer: entry.acceptedAnswers[0],
      changes: {...patches[entryId]?.changes, ...pair},
    };
  }
  const clueSets = {};
  for (const [key, corrections] of Object.entries(source.clueSetCorrections)) {
    assert.ok(bank.clueSets[key], key);
    clueSets[key] = {...bank.clueSets[key], ...corrections};
  }
  const { applyGrammarReview } = loadTS('src/content/grammarReview.ts');
  return applyGrammarReview(bank, {patches, entries: [], clueSets});
}

if (require.main === module) {
  const source = JSON.parse(fs.readFileSync(sourcePath));
  const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
  const { exerciseHint, equivalentEntry } = loadTS('src/content/exercises.ts');
  const { auditBank } = require('./audit-existing-content.cjs');
  const examProfiles = JSON.parse(fs.readFileSync('src/content/examProfiles.json'));
  const languages = Object.keys(bank.languageVariants);
  let actualFinnishLookups = 0;
  for (const entry of bank.entries) {
    if (entry.reviewStatus !== 'published') continue;
    if (entry.categoryIds.some((id) => Object.hasOwn(examProfiles, id))) continue;
    const pair = exerciseHint(bank, entry, 'fi');
    assert.ok(pair?.hint?.trim() && pair.vagueHint?.trim(), entry.entryId);
    assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), entry.entryId);
    actualFinnishLookups++;
  }
  for (const entryId of Object.keys(source.finnishClues)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    const pair = exerciseHint(bank, entry, 'fi');
    assert.deepEqual(pair, source.finnishClues[entryId], entryId);
  }
  let reviewedAdditionalPairs = 0;
  for (const [entryId, pairs] of Object.entries(source.additionalClues)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    for (const [language, expected] of Object.entries(pairs)) {
      assert.deepEqual(exerciseHint(bank, entry, language), expected, entryId + ' ' + language);
      reviewedAdditionalPairs++;
    }
  }
  const chinese = bank.entries.find((entry) => entry.entryId === 'wordclass.20261101.zh-Hans.adverb.003.0');
  const chinesePair = exerciseHint(bank, chinese, 'zh-Hans');
  assert.ok(chinesePair?.hint && chinesePair.vagueHint);
  assert.ok(chinese.acceptedAnswers.every((answer) => !chinesePair.hint.includes(answer)));
  assert.ok(chinese.acceptedAnswers.every((answer) => !chinesePair.vagueHint.includes(answer)));
  assert.equal(chinese.answerUnits.join(''), chinese.acceptedAnswers[0]);
  const uncle = bank.entries.find((entry) => entry.entryId === 'shared.extra.uncle.sv');
  assert.equal(equivalentEntry(bank, uncle, 'fi')?.entryId, 'shared.extra.uncle.fi');
  for (const language of languages) {
    const pair = exerciseHint(bank, uncle, language);
    assert.ok(pair?.hint && pair.vagueHint && pair.hint !== pair.vagueHint, language);
  }
  const decisions = JSON.parse(fs.readFileSync('content/source/existing-review-decisions.json'));
  const audit = auditBank(bank, undefined, decisions).summary;
  assert.equal(audit.missingClueLookups, 0);
  assert.equal(audit.unresolvedLevelConflicts, 0);
  const wordLevels = JSON.parse(fs.readFileSync('src/content/word-levels.json'));
  for (const [entryId, difficulty] of Object.entries(source.difficultyCorrections)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    assert.equal(entry.difficulty, difficulty, entryId);
    assert.equal(
      wordLevels[entry.language][entryId]?.level,
      source.wordLevelExpectations[entryId],
      entryId,
    );
  }
  for (const [entryId, expected] of Object.entries(source.nativeClueCorrections)) {
    const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
    const actual = exerciseHint(bank, entry, entry.language);
    assert.equal(actual?.hint, expected.hint, entryId);
    assert.equal(actual?.vagueHint, expected.vagueHint, entryId);
  }
  console.log({
    reviewedFinnishCluePairs: Object.keys(source.finnishClues).length,
    reviewedAdditionalCluePairs: reviewedAdditionalPairs,
    actualFinnishLookups,
    ordinaryClueLookups: audit.clueLookups,
    resolvedLevelConflicts: Object.keys(source.difficultyCorrections).length,
    chineseAnswerLeakRemoved: true,
    uncleClueLanguages: languages.length,
  });
}

module.exports = { applyCoverageReview };
