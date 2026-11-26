'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-284.json');
const vocabulary = require('../content/source/icelandic-283.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['AKSTURSÁTTIR', 'accusative', 'plural', 'is.ordinary.283.02', 'travel-direction-of-motion', 'í báðar'],
  ['FÉLAGSÞJÓNUSTU', 'genitive', 'singular', 'is.ordinary.283.03', 'municipal-social-services', 'til'],
  ['STAÐFESTINGAR', 'genitive', 'singular', 'is.ordinary.283.06', 'administrative-confirmation', 'til'],
];

function verifyRow(row, index, parent) {
  const [answer, grammaticalCase, number, sourceId, concept, cue] = expected[index];
  assert.equal(row.entryId, 'is.ordinary.284.0' + (index + 1));
  assert.equal(row.sourceEntryId, sourceId);
  assert.equal(row.conceptId, `ordinary.grammar.${grammaticalCase}.${number}.${concept}`);
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.deepEqual(row.categoryIds, ['grammar']);
  assert.equal(row.level, 'hard');
  assert.equal(row.language, 'is');
  assert.equal(row.grammaticalCase, grammaticalCase);
  assert.equal(row.grammaticalNumber, number);
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'feminine');
  const source = parent.rows.find(candidate => candidate.entryId === sourceId);
  assert(source, 'Missing vocabulary row ' + sourceId);
  assert.equal(source.conceptId, 'ordinary.common.' + concept);
  assert.equal(source.displayWord, row.formEvidence.lemma.toLocaleUpperCase('is-IS'));
  assert.notEqual(source.displayWord, answer);
  assert([...answer].every(letter => parent.alphabet.includes(letter)));
  assert.equal(row.formEvidence.grammaticalCase, grammaticalCase);
  assert.equal(row.formEvidence.grammaticalNumber, number);
  assert.equal(row.formEvidence.observedForm, answer.toLocaleLowerCase('is-IS'));
  assert(row.formEvidence.attestedPhrase.startsWith(cue + ' ' + row.formEvidence.observedForm));
  assert.match(row.formEvidence.source, /^https:\/\/www\.(vegagerdin|straeto)\.is\//u);
  assert.equal(row.formEvidence.scope, 'attested-in-context');
  assert.equal(row.formEvidence.independentNativeAcceptance, false);
  assert.equal(row.sentence.match(/___/gu)?.length, 1);
  assert(row.sentence.includes(cue + ' ___'));

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    assert(hint.includes(row.formEvidence.lemma), 'Direct clue lacks lemma in ' + locale);
    assert(!vagueHint.includes(row.formEvidence.lemma), 'Vague clue exposes lemma in ' + locale);
    for (const clue of [hint, vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert(clue.endsWith(' ' + row.sentence), 'Missing complete sentence in ' + locale);
      assert.equal(clue.match(/___/gu)?.length, 1);
      assert(!clue.toLocaleUpperCase('is-IS').includes(answer), 'Answer leaked in ' + locale);
    }
  }
}

function verifyBank(draft, parent) {
  assert.equal(draft.id, 'icelandic284');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.match(draft.baseMain, /^[a-f\d]{40}$/u);
  assert.deepEqual(draft.dependsOn, [parent.id]);
  assert.equal(draft.dependencyDraft, 233);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.rows.length, expected.length);
  assert.equal(draft.stagedEntries, draft.rows.length);
  assert.equal(draft.sourcePairs, draft.rows.length * locales.length);
  assert.equal(draft.newNativePairs, draft.rows.length);
  assert.equal(draft.newAuthoredSupportPairs, draft.rows.length * (locales.length - 1));
  assert.equal(draft.semanticPairReview.modelAuthoredPairs, draft.sourcePairs);
  for (const field of ['entryId', 'conceptId', 'displayWord', 'sourceEntryId']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, draft.rows.length);
  }
  draft.rows.forEach((row, index) => verifyRow(row, index, parent));
}

test('three hidden case exercises link to the correct vocabulary', () => verifyBank(bank, vocabulary));
bank.rows.forEach((row, index) => {
  test(row.displayWord + ' preserves its case, source and all clue pairs', () => {
    verifyRow(row, index, vocabulary);
  });
});

const mutations = {
  'wrong case': draft => { draft.rows[0].grammaticalCase = 'nominative'; },
  'wrong number for ambiguous form': draft => { draft.rows[2].grammaticalNumber = 'plural'; },
  'mismatched source entry': draft => { draft.rows[0].sourceEntryId = 'is.ordinary.283.03'; },
  'same direct and vague clue': draft => { draft.rows[1].vagueHint = draft.rows[1].hint; },
  'facit in translated clue': draft => { draft.rows[0].hintTranslations.ja.hint = 'AKSTURSÁTTIR ' + draft.rows[0].hintTranslations.ja.hint; },
  'missing Korean pair': draft => { delete draft.rows[0].hintTranslations.ko; },
  'missing cloze': draft => { draft.rows[2].hintTranslations.en.vagueHint = 'Write a word.'; },
  'language activated': draft => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft);
    assert.throws(() => verifyBank(draft, vocabulary), assert.AssertionError);
  });
}
