'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-287.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['GÖNGUGRIND', 'mobility-walking-frame', 'noun', 'feminine', 'hard', 'Göngugrindur', 822],
  ['HÆKJA', 'mobility-crutch', 'noun', 'feminine', 'medium', 'hækjur', 812],
  ['HANDKNÚINN', 'mobility-hand-powered', 'adjective', 'masculine', 'hard', 'Handknúnir hjólastólar', 916],
  ['RAFKNÚINN', 'mobility-electric-powered', 'adjective', 'masculine', 'hard', 'Rafknúinn hjólastóll', 961],
];

function checkRow(row, index, alphabet) {
  const [word, concept, partOfSpeech, gender, level, attested, line] = expected[index];
  assert.equal(row.entryId, 'is.ordinary.287.0' + (index + 1));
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
  assert.equal(row.level, level);
  assert(row.levelReason.trim());
  assert.equal(row.usageEvidence.source, 'https://files.reglugerd.is/pdf/0760-2021/current');
  assert.equal(row.usageEvidence.attestedForm, attested);
  assert.equal(row.usageEvidence.line, line);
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
  assert.equal(bank.id, 'icelandic287');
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

test('four hidden vocabulary candidates carry 52 direct/vague pairs', () => checkBank(source));
source.rows.forEach((row, index) => {
  test(row.displayWord + ' has the expected form and all thirteen clue pairs', () => {
    checkRow(row, index, source.alphabet);
  });
});

const mutations = {
  'missing Chinese pair': bank => { delete bank.rows[0].hintTranslations['zh-Hans']; },
  'answer embedded in longer token': bank => { bank.rows[1].hint = 'HÆKJAN.'; },
  'same direct and vague clue': bank => { bank.rows[2].vagueHint = bank.rows[2].hint; },
  'wrong adjective case': bank => { bank.rows[3].grammaticalCase = 'accusative'; },
  'duplicate concept': bank => { bank.rows[3].conceptId = bank.rows[2].conceptId; },
  'runtime enabled': bank => { bank.visibleInLanguageOptions = true; },
  'unverified paradigm claimed as verified': bank => { bank.rows[2].usageEvidence.dictionaryParadigmVerified = true; },
  'wrong pair count': bank => { bank.sourcePairs--; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const bank = structuredClone(source);
    mutate(bank);
    assert.throws(() => checkBank(bank), assert.AssertionError);
  });
}
