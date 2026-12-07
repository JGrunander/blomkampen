const assert = require('node:assert/strict');
const test = require('node:test');
const { candidateAnswerMatches, candidatePair, compileIcelandicFoodPluralsDraft } = require('./icelandic-source-01.cjs');
const { planIcelandicOrdinaryImport } = require('./plan-icelandic-ordinary-import.cjs');
const bank = require('../src/content/published.json');
const saved = require('../content/source/icelandic-food-plurals-grammar-20261203.json');
const parent = require('../content/source/icelandic-food-plurals-parent-20261203.json');
const { vocabulary, grammar } = compileIcelandicFoodPluralsDraft(bank);

test('compiles the saved food-plural exercises with original IDs and thirteen clue languages', () => {
  assert.deepEqual(grammar.entries.map(entry => entry.entryId), [
    'is.grammar.137.07', 'is.grammar.188.02', 'is.grammar.189.09', 'is.grammar.189.11',
    'is.grammar.190.02', 'is.grammar.205.02', 'is.grammar.205.04', 'is.grammar.205.05',
    'is.grammar.32.24', 'is.grammar.33.06', 'is.grammar.33.16', 'is.grammar.33.17',
    'is.ordinary.24.12',
  ]);
  assert(candidateAnswerMatches(grammar, 'is.ordinary.24.12', 'GÚRKUR'));
  assert(!candidateAnswerMatches(grammar, 'is.ordinary.24.12', 'GÚRKA'));
  assert.equal(grammar.clueLocales.length, 13);
  for (const row of saved.rows) {
    const entry = grammar.entries.find(candidate => candidate.entryId === row.entryId);
    assert.deepEqual(entry.acceptedAnswers, row.acceptedAnswers);
    assert.equal(entry.exercisePrompt, row.context);
    assert.equal(entry.difficulty, row.level);
    assert.equal(entry.reviewStatus, 'draft');
    assert(candidateAnswerMatches(grammar, row.entryId, row.displayWord.toLocaleLowerCase('is-IS').normalize('NFD')));
    assert.equal(candidateAnswerMatches(grammar, row.entryId, row.parentLemma), row.parentLemma === row.displayWord);
    for (const locale of grammar.clueLocales) {
      const pair = candidatePair(grammar, row.entryId, locale);
      assert.deepEqual(pair, row.pairs[locale]);
      for (const text of Object.values(pair)) {
        const words = text.normalize('NFC').toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
        assert(!words.includes(row.displayWord), `${row.entryId} ${locale} reveals the answer`);
      }
    }
  }
  assert.equal(grammar.publishedEntries, 0);
  assert(!Object.hasOwn(bank.languageVariants, 'is'));
  assert(!bank.entries.some(entry => entry.language === 'is'));
});

test('preserves VÍNBER’s gap and connects LAUKAR to the recovered noun', () => {
  const grapes = saved.rows.find(row => row.entryId === 'is.grammar.205.02');
  assert.equal(grapes.context, 'Tvö ___ eru eftir í klasanum.');
  assert(!candidateAnswerMatches(grammar, grapes.entryId, 'vinber'));
  const onions = saved.rows.find(row => row.entryId === 'is.grammar.188.02');
  assert.equal(onions.baseEntryId, 'is.ordinary.58.03');
  assert.equal(vocabulary.entries.find(entry => entry.entryId === onions.baseEntryId).displayWord, 'LAUKUR');
  const plan = planIcelandicOrdinaryImport(bank, [{ sourcePath: 'content/source/icelandic-food-plurals-parent-20261203.json', rows: parent.rows }], [onions.baseEntryId]);
  assert.deepEqual(plan.rejected, []);
  assert.equal(plan.additions[0].after.translationEntryIds.sv, 'vocabulary.easy.20261104.10.sv.04');
});
