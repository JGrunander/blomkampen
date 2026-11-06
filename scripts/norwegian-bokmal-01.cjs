const assert = require('node:assert/strict');
const fs = require('node:fs');
const {loadTS} = require('./content-tools.cjs');

const firstBlock = require('../content/source/norwegian-bokmal-01.json');
const secondBlock = require('../content/source/norwegian-bokmal-02.json');
const thirdBlock = require('../content/source/norwegian-bokmal-03.json');
const fourthBlock = require('../content/source/norwegian-bokmal-04.json');
const fifthBlock = require('../content/source/norwegian-bokmal-05.json');
const source = {
  languageVariant: firstBlock.languageVariant,
  categoryLabels: {...firstBlock.categoryLabels, ...secondBlock.categoryLabels, ...thirdBlock.categoryLabels},
  items: [...firstBlock.items, ...secondBlock.items, ...thirdBlock.items, ...fourthBlock.items, ...fifthBlock.items],
};

function applyNorwegianBokmal(bank) {
  assert.ok(!bank.languageVariants.nb, 'Norwegian Bokmal already exists in the input bank');
  const ids = new Set(bank.entries.map((entry) => entry.entryId));
  const entries = [...bank.entries];
  for (const item of source.items) {
    const original = bank.entries.find((entry) => entry.entryId === item.sourceEntryId);
    assert.ok(original, item.sourceEntryId);
    assert.equal(original.language, 'sv', item.sourceEntryId);
    assert.equal(original.exerciseType, 'vocabulary', item.sourceEntryId);
    const entryId = `${item.sourceEntryId}.nb`;
    assert.ok(!ids.has(entryId), entryId);
    ids.add(entryId);
    entries.push({
      entryId,
      conceptId: original.conceptId,
      language: 'nb',
      categoryIds: [...original.categoryIds],
      displayWord: item.word,
      acceptedAnswers: [item.word],
      hint: item.hint,
      vagueHint: item.vagueHint,
      difficulty: item.level === 'easy' ? 'easy' : 'hard',
      exerciseType: 'vocabulary',
      reviewStatus: 'published',
      inputAlphabetId: 'nb',
      partOfSpeech: original.partOfSpeech,
      partOfSpeechReviewed: true,
      learningGoals: [...(original.learningGoals ?? [])],
      translationEntryIds: {sv: original.entryId},
      reviewNote: 'Norwegian Bokmal core vocabulary reviewed individually and linked by explicit meaning; AI editorial review, not independent native-speaker certification.',
    });
  }
  const categories = bank.categories.map((category) => source.categoryLabels[category.id]
    ? {...category, labels: {...category.labels, nb: source.categoryLabels[category.id]}}
    : category);
  return {
    ...bank,
    languageVariants: {...bank.languageVariants, nb: source.languageVariant},
    categories,
    entries,
  };
}

if (require.main === module) {
  const bank = JSON.parse(fs.readFileSync('src/content/published.json'));
  const levels = JSON.parse(fs.readFileSync('src/content/word-levels-norwegian-continuation.json')).nb;
  const {exerciseHint, equivalentEntry} = loadTS('src/content/exercises.ts');
  const languages = Object.keys(bank.languageVariants);
  assert.deepEqual(languages.slice(-2), ['fi', 'nb']);
  const entries = bank.entries.filter((entry) => entry.language === 'nb');
  assert.equal(entries.length, 328);
  assert.equal(new Set(entries.map((entry) => entry.acceptedAnswers[0])).size, entries.length);
  assert.equal(new Set(entries.map((entry) => entry.conceptId)).size, entries.length);
  const distribution = {easy: 0, medium: 0, hard: 0};
  let clueLookups = 0;
  let equivalentLookups = 0;
  for (const item of source.items) {
    const entry = entries.find((candidate) => candidate.entryId === `${item.sourceEntryId}.nb`);
    assert.ok(entry, item.sourceEntryId);
    assert.deepEqual(entry.acceptedAnswers, [item.word]);
    assert.deepEqual(levels[entry.entryId], {word: item.word, level: item.level});
    assert.equal(entry.inputAlphabetId, 'nb');
    assert.ok(entry.hint.trim() && entry.vagueHint.trim() && entry.hint !== entry.vagueHint);
    distribution[item.level]++;
    for (const language of languages) {
      const pair = exerciseHint(bank, entry, language);
      assert.ok(pair?.hint?.trim() && pair.vagueHint?.trim(), `${entry.entryId} ${language}`);
      assert.notEqual(pair.hint.trim(), pair.vagueHint.trim(), `${entry.entryId} ${language}`);
      clueLookups++;
    }
    for (const peer of bank.entries.filter((candidate) =>
      candidate.conceptId === entry.conceptId && candidate.language !== 'nb' && candidate.reviewStatus === 'published')) {
      assert.equal(equivalentEntry(bank, peer, 'nb')?.entryId, entry.entryId, peer.entryId);
      equivalentLookups++;
    }
  }
  assert.deepEqual(distribution, {easy: 231, medium: 82, hard: 15});
  assert.equal(clueLookups, 3608);
  assert.equal(equivalentLookups, 3280);
  for (const [categoryId, label] of Object.entries(source.categoryLabels)) {
    assert.equal(bank.categories.find((category) => category.id === categoryId)?.labels.nb, label, categoryId);
  }
  console.log({
    norwegianBokmalEntries: entries.length,
    categories: Object.keys(source.categoryLabels).length,
    distribution,
    clueLanguages: languages.length,
    clueLookups,
    explicitEquivalentLookups: equivalentLookups,
  });
}

module.exports = {applyNorwegianBokmal};
