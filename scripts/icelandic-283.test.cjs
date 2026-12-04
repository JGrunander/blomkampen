'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-283.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['FARÞEGARÝMI', 'travel-passenger-compartment', 'noun', 'neuter', 'farþegarými'],
  ['AKSTURSÁTT', 'travel-direction-of-motion', 'noun', 'feminine', 'akstursátt'],
  ['FÉLAGSÞJÓNUSTA', 'municipal-social-services', 'noun', 'feminine', 'félagsþjónustu'],
  ['UPPSETNING', 'installation-placement', 'noun', 'feminine', 'uppsetning'],
  ['SJÓNSKERTUR', 'low-vision-adjective', 'adjective', 'masculine', 'sjónskertir'],
  ['STAÐFESTING', 'administrative-confirmation', 'noun', 'feminine', 'staðfestingar'],
];

function checkRow(row, index, alphabet) {
  const [word, concept, partOfSpeech, gender, attested] = expected[index];
  assert.equal(row.entryId, 'is.ordinary.283.0' + (index + 1));
  assert.equal(row.conceptId, 'ordinary.common.' + concept);
  assert.equal(row.language, 'is');
  assert.equal(row.displayWord, word);
  assert.deepEqual(row.acceptedAnswers, [word]);
  assert([...word].every(letter => alphabet.includes(letter)));
  assert.equal(row.exerciseType, 'vocabulary');
  assert.equal(row.partOfSpeech, partOfSpeech);
  assert.equal(row.grammaticalGender, gender);
  assert.equal(row.grammaticalNumber, 'singular');
  if (partOfSpeech === 'adjective') {
    assert.equal(row.grammaticalCase, 'nominative');
    assert.equal(row.degree, 'positive');
  }
  assert.deepEqual(row.categoryIds, ['legacy-53616b6572']);
  assert.equal(row.level, 'hard');
  assert(row.levelReason.trim());
  assert.equal(row.usageEvidence.source, 'https://www.straeto.is/notendaupplysingar/adgengi-fatlads-folks');
  assert.equal(row.usageEvidence.attestedForm, attested);
  assert.equal(row.usageEvidence.scope, 'context-only');
  assert.equal(row.usageEvidence.dictionaryParadigmVerified, false);
  assert.equal(row.usageEvidence.independentNativeAcceptance, false);
  assert.deepEqual(row.originalPairEvidence.reviewedLocales, locales);
  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  for (const [locale, pair] of Object.entries(pairs)) {
    assert.notEqual(pair.hint, pair.vagueHint, locale);
    for (const clue of [pair.hint, pair.vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert.match(clue, /[.!?。！？]$/u);
      assert(!clue.toLocaleUpperCase('is-IS').includes(word), word + ' leaked in ' + locale);
    }
  }
}

function checkBank(bank) {
  assert.equal(bank.id, 'icelandic283');
  assert.equal(bank.stage, 'ordinary-source-candidate-not-runtime');
  assert.match(bank.baseMain, /^[a-f0-9]{40}$/u);
  assert.deepEqual(bank.dependsOn, []);
  assert.equal(bank.publishedEntries, 0);
  assert.equal(bank.visibleInLanguageOptions, false);
  assert.deepEqual(bank.clueLocales, locales);
  assert.equal(bank.rows.length, expected.length);
  assert.equal(bank.stagedEntries, expected.length);
  assert.equal(bank.sourcePairs, expected.length * locales.length);
  assert.equal(bank.newNativePairs, expected.length);
  assert.equal(bank.newAuthoredSupportPairs, expected.length * (locales.length - 1));
  assert.equal(bank.semanticPairReview.modelAuthoredPairs, bank.sourcePairs);
  assert.equal(bank.semanticPairReview.independentNativeAcceptance, false);
  assert.equal(bank.semanticPairReview.fullDictionarySenseAcceptance, false);
  for (const field of ['entryId', 'conceptId', 'displayWord']) {
    assert.equal(new Set(bank.rows.map(row => row[field])).size, expected.length);
  }
  bank.rows.forEach((row, index) => checkRow(row, index, bank.alphabet));
}

test('six hidden vocabulary candidates carry 78 direct/vague pairs', () => checkBank(source));
source.rows.forEach((row, index) => {
  test(row.displayWord + ' has the expected form and all thirteen clue pairs', () => {
    checkRow(row, index, source.alphabet);
  });
});

const mutations = {
  'missing Chinese pair': bank => { delete bank.rows[0].hintTranslations['zh-Hans']; },
  'answer embedded in longer token': bank => { bank.rows[1].hint = 'AKSTURSÁTTIN.'; },
  'same direct and vague clue': bank => { bank.rows[2].vagueHint = bank.rows[2].hint; },
  'wrong adjective case': bank => { bank.rows[4].grammaticalCase = 'accusative'; },
  'duplicate concept': bank => { bank.rows[5].conceptId = bank.rows[4].conceptId; },
  'runtime enabled': bank => { bank.visibleInLanguageOptions = true; },
  'unverified paradigm claimed as verified': bank => { bank.rows[2].usageEvidence.dictionaryParadigmVerified = true; },
  'wrong pair count': bank => { bank.sourcePairs--; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const bank = structuredClone(source);
    mutate(bank);
    assert.throws(() => checkBank(bank));
  });
}
