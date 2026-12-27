'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { apply, select } = require('./word-intake.cjs');
const peer = (id, word) => ({ entryId: id + '.sv', conceptId: id, language: 'sv', categoryIds: ['home'], displayWord: word, acceptedAnswers: [word], exerciseType: 'vocabulary', reviewStatus: 'published', partOfSpeech: 'noun' });
const bank = { entries: [peer('a', 'SKÅL'), peer('b', 'SOL')] };
const entry = (svEntryId, displayWord, extra) => ({ svEntryId, language: 'en', displayWord, acceptedAnswers: [displayWord], hint: 'A deep round dish.', vagueHint: 'Breakfast cereal fits in it.', difficulty: 'easy', ...extra });
const draft = entries => ({ ref: 'drafts/vocabulary/en/x-20261227', language: 'en', blob: 'f'.repeat(40), text: JSON.stringify({ entries }) });
const ledger = { version: 1, packages: [], blocked: {} };

test('offers new words and stops the unsafe ones', () => {
  const { words, stopped } = select({ drafts: [draft([entry('a.sv', 'BOWL'), entry('a.sv', 'DISH'), entry('b.sv', 'SUN', { hint: 'The sun shines.' }), entry('c.sv', 'CUP'), entry('b.sv', 'BOWL')])], bank, ledger });
  assert.deepEqual(words.map(item => [item.row.entryId, item.row.word, item.row.level]), [['a.en', 'BOWL', 'easy']]);
  assert.equal(stopped.length, 4);
  assert.equal(select({ drafts: [draft([entry('a.sv', 'BOWL')])], bank, ledger: { packages: [{ blob: 'f'.repeat(40) }] } }).words.length, 0);
});
test('adds the word, its level and the review together', () => {
  const plan = select({ drafts: [draft([entry('a.sv', 'BOWL'), entry('b.sv', 'SUN', { hint: 'It shines in the day.' })])], bank, ledger });
  const done = apply({ ...plan, refused: { 2: 'för allmän' }, reviewer: 'claude', date: '2026-12-27', added: [], levels: { en: {}, sv: {} }, ledger });
  assert.deepEqual([done.count, done.levels.en, done.ledger.packages[0].accepted, done.ledger.packages[0].rejected], [1, { 'a.en': { word: 'BOWL', level: 'easy' } }, ['a.en'], { SUN: 'för allmän' }]);
  assert.throws(() => apply({ ...plan, refused: { 9: 'x' }, reviewer: 'claude', date: '2026-12-27', added: [], levels: { en: {}, sv: {} }, ledger }), /Unknown/);
});
