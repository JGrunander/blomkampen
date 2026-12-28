'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { apply } = require('./added-words.cjs');
const peer = { entryId: 'a.sv', conceptId: 'a', language: 'sv', categoryIds: ['home'], displayWord: 'SKÅL', acceptedAnswers: ['SKÅL'], exerciseType: 'vocabulary', reviewStatus: 'published', partOfSpeech: 'noun' };
const row = { entryId: 'a.en', peer: 'a.sv', language: 'en', word: 'BOWL', hint: 'A deep dish for soup.', vagueHint: 'Breakfast cereal fits in it.', level: 'easy' };
const bank = () => ({ entries: [structuredClone(peer)] });

test('an added word shares meaning, categories and word class with its peer', () => {
  const added = apply(bank(), [row]).entries[1];
  assert.deepEqual([added.conceptId, added.categoryIds, added.partOfSpeech, added.acceptedAnswers, added.inputAlphabetId], ['a', ['home'], 'noun', ['BOWL'], 'en']);
});
test('unsafe rows are refused', () => {
  for (const change of [{ peer: 'missing' }, { language: 'sv' }, { hint: 'A bowl for soup.' }, { hint: '' }, { level: 'x' }, { vagueHint: row.hint }, { extra: 1 },
    { alsoAccepted: ['DISH'] }]) assert.throws(() => apply(bank(), [{ ...row, ...change }]), undefined, JSON.stringify(change));
  assert.throws(() => apply(bank(), [row, { ...row, entryId: 'b.en' }]), /already has a word/);
});
test('every added word has the same level in the game', () => {
  const levels = require('../src/content/word-levels.json');
  const british = new Map(require('../content/source/british-answer-words.json').words.map(row => [row.entryId + row.american, row.british]));
  for (const item of require('../content/source/added-words.json')) assert.deepEqual(levels[item.language][item.entryId], { word: british.get(item.entryId + item.word) ?? item.word, level: item.level });
});
