const assert = require('node:assert/strict');
const fs = require('node:fs');

const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
const categories = new Set(bank.categories.map((category) => category.id));
const rules = fs.readFileSync('src/utils/gameLanguageRules.ts', 'utf8');
const alphabet = rules.match(/\n\s*fi:\s*"([^"]+)"/)?.[1];
assert.ok(alphabet, 'Finnish alphabet');

const entries = bank.entries.filter((entry) =>
  entry.reviewStatus === 'published' && entry.language === 'fi');
const unsupported = [];
for (const entry of entries) {
  assert.ok(entry.categoryIds.length > 0, entry.entryId);
  assert.ok(entry.categoryIds.every((id) => categories.has(id)), entry.entryId);
  assert.equal(entry.inputAlphabetId, 'fi', entry.entryId);
  for (const character of Array.from(entry.acceptedAnswers[0].normalize('NFC').toUpperCase())) {
    if (/\p{L}/u.test(character) && !alphabet.includes(character)) {
      unsupported.push({entryId: entry.entryId, character});
    }
  }
}
assert.deepEqual(unsupported, []);

const longAnswers = entries
  .filter((entry) => Array.from(entry.acceptedAnswers[0].normalize('NFC')).length > 24)
  .map((entry) => ({
    entryId: entry.entryId,
    answer: entry.acceptedAnswers[0],
    characters: Array.from(entry.acceptedAnswers[0].normalize('NFC')).length,
    exerciseType: entry.exerciseType,
    categoryIds: entry.categoryIds,
  }));
assert.deepEqual(longAnswers.map((entry) => entry.entryId).sort(), [
  'building.capitol.fi',
  'legacy.sv.0293.fi',
  'pop.image.aang.fi',
  'pop.image.asterixfight.fi',
  'pop.image.insideout.fi',
]);

const byExerciseType = {};
for (const entry of entries) {
  byExerciseType[entry.exerciseType] = (byExerciseType[entry.exerciseType] || 0) + 1;
}

console.log(JSON.stringify({
  publishedFinnishEntries: entries.length,
  validCategoryReferences: entries.length,
  playableFinnishAlphabetEntries: entries.length,
  unsupportedLetters: unsupported.length,
  longAnswers,
  byExerciseType,
}, null, 2));
