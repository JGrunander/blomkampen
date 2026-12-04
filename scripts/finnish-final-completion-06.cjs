const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');

const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
const allLevels = JSON.parse(fs.readFileSync('src/content/word-levels.json'));
const levels = allLevels.fi;
const source = JSON.parse(fs.readFileSync('content/source/finnish-levels-05.json'));
const {exerciseHint} = loadTS('src/content/exercises.ts');
const languages = Object.keys(bank.languageVariants);
const categories = new Set(bank.categories.map((category) => category.id));
const rules = fs.readFileSync('src/utils/gameLanguageRules.ts', 'utf8');
const alphabet = rules.match(/\n\s*fi:\s*"([^"]+)"/)?.[1];

assert.equal(Object.keys(source.decisions).length, 71);
assert.ok(alphabet, 'Finnish keyboard alphabet');

const distribution = {easy: 0, medium: 0, hard: 0};
let vocabulary = 0;
let nurseryLyrics = 0;
let clueLookups = 0;

for (const [entryId, decision] of Object.entries(source.decisions)) {
  const entry = bank.entries.find((candidate) => candidate.entryId === entryId);
  assert.ok(entry, entryId);
  assert.equal(entry.language, 'fi', entryId);
  assert.equal(entry.acceptedAnswers[0], decision.word, entryId);
  assert.deepEqual(levels[entryId], decision, entryId);
  distribution[decision.level]++;
  if (entry.exerciseType === 'vocabulary') vocabulary++;
  else if (entry.exerciseType === 'nursery-lyric') nurseryLyrics++;
  else assert.fail(`${entryId}: unexpected exercise type ${entry.exerciseType}`);
}

assert.deepEqual(distribution, {easy: 18, medium: 33, hard: 20});
assert.equal(vocabulary, 67);
assert.equal(nurseryLyrics, 4);

const entries = bank.entries.filter((entry) =>
  entry.reviewStatus === 'published' && entry.language === 'fi');
assert.equal(entries.length, 1177);
const categoryIndex = JSON.parse(fs.readFileSync('src/content/category-index.json'));
const examProfiles = JSON.parse(fs.readFileSync('src/content/examProfiles.json'));
const separateCategoryIds = new Set(categoryIndex
  .filter((category) => category.filterKey === 'Babblarna' || category.filterKey.startsWith('Teckenspråk'))
  .map((category) => category.id));
Object.keys(examProfiles).forEach((id) => separateCategoryIds.add(id));
const separateEntries = entries.filter((entry) =>
  entry.categoryIds.some((id) => separateCategoryIds.has(id)));
const exactLevelEntries = entries.filter((entry) =>
  !entry.categoryIds.some((id) => separateCategoryIds.has(id)));
assert.equal(separateEntries.length, 6);
assert.equal(Object.keys(levels).length, exactLevelEntries.length);
assert.deepEqual(
  Object.keys(levels).sort(),
  exactLevelEntries.map((entry) => entry.entryId).sort(),
  'Finnish level map must match every ordinary published Finnish entry exactly',
);

const unsupportedLetters = [];
for (const entry of entries) {
  assert.ok(entry.categoryIds.length > 0, entry.entryId);
  assert.ok(entry.categoryIds.every((id) => categories.has(id)), entry.entryId);
  assert.equal(entry.inputAlphabetId, 'fi', entry.entryId);
  const isSeparate = separateEntries.some((candidate) => candidate.entryId === entry.entryId);
  if (isSeparate) {
    assert.equal(levels[entry.entryId], undefined, entry.entryId);
  } else {
    assert.equal(levels[entry.entryId].word, entry.acceptedAnswers[0], entry.entryId);
    assert.ok(['easy', 'medium', 'hard'].includes(levels[entry.entryId].level), entry.entryId);
  }
  for (const character of Array.from(entry.acceptedAnswers[0].normalize('NFC').toUpperCase())) {
    if (/\p{L}/u.test(character) && !alphabet.includes(character)) {
      unsupportedLetters.push({entryId: entry.entryId, character});
    }
  }
  for (const language of languages) {
    const pair = exerciseHint(bank, entry, language);
    assert.ok(pair?.hint?.trim(), `${entry.entryId} ${language} direct clue`);
    assert.ok(pair?.vagueHint?.trim(), `${entry.entryId} ${language} vague clue`);
    assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), `${entry.entryId} ${language}`);
    clueLookups++;
  }
}
assert.deepEqual(unsupportedLetters, []);
assert.equal(clueLookups, 11770);

console.log({
  finalFinnishLevelDecisions: Object.keys(source.decisions).length,
  finalBlockDistribution: distribution,
  publishedFinnishEntries: entries.length,
  exactThreeLevelCoverage: exactLevelEntries.length,
  separateLevelEntries: separateEntries.length,
  validCategoryReferences: entries.length,
  playableFinnishKeyboardEntries: entries.length,
  clueLanguages: languages.length,
  realClueLookups: clueLookups,
  remainingPublishedFinnishEntriesWithoutExactLevel: 0,
});
