const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');

const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
const source = JSON.parse(fs.readFileSync('content/source/finnish-levels-04.json'));
const levels = JSON.parse(fs.readFileSync('src/content/word-levels.json')).fi;
const {exerciseHint} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const decisions = Object.entries(source.decisions);

assert.equal(source.language, 'fi');
assert.equal(decisions.length, 175);

const expectedScopes = {geography: 93, buildings: 55, popCulture: 27};
const actualScopes = {geography: 0, buildings: 0, popCulture: 0};
const distribution = {easy: 0, medium: 0, hard: 0};
let clueLookups = 0;

for (const [entryId, decision] of decisions) {
  const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
  assert.ok(entry, entryId);
  assert.equal(entry.reviewStatus, 'published', entryId);
  assert.equal(entry.language, 'fi', entryId);
  assert.deepEqual(entry.acceptedAnswers, [decision.word], entryId);
  assert.deepEqual(levels[entryId], decision, entryId);
  assert.equal(entry.inputAlphabetId, 'fi', entryId);
  assert.ok(['easy', 'medium', 'hard'].includes(decision.level), entryId);
  distribution[decision.level]++;

  if (entryId.startsWith('geo.')) {
    actualScopes.geography++;
    assert.equal(entry.exerciseType, 'vocabulary', entryId);
  } else if (entryId.startsWith('building.')) {
    actualScopes.buildings++;
    assert.equal(entry.exerciseType, 'building-image', entryId);
  } else {
    actualScopes.popCulture++;
    assert.ok(entryId.startsWith('pop.'), entryId);
    assert.ok(['vocabulary', 'character-image'].includes(entry.exerciseType), entryId);
  }

  for (const language of languages) {
    const pair = exerciseHint(bank, entry, language);
    assert.ok(pair?.hint?.trim(), `${entryId} ${language} direct clue`);
    assert.ok(pair?.vagueHint?.trim(), `${entryId} ${language} vague clue`);
    assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), `${entryId} ${language}`);
    clueLookups++;
  }
}

assert.deepEqual(actualScopes, expectedScopes);
assert.deepEqual(distribution, {easy: 56, medium: 69, hard: 50});
assert.equal(clueLookups, 1750);

const remaining = bank.entries.filter((entry) =>
  entry.reviewStatus === 'published' && entry.language === 'fi' && !levels[entry.entryId]);

console.log({
  reviewedFinnishLevelDecisions: decisions.length,
  ...actualScopes,
  distribution,
  clueLanguages: languages.length,
  clueLookups,
  remainingPublishedFinnishEntriesWithoutExactLevelNow: remaining.length,
});
