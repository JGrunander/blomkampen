'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-289.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const entries = [
  ['ÞRÖSKULDUR', 'building-door-threshold', 'masculine', 'islenskordabok.arnastofnun.is'],
  ['LYFTUPALLUR', 'mobility-wheelchair-lift-platform', 'masculine', 'www.akranes.is'],
  ['HURÐAPUMPA', 'building-door-closer', 'feminine', 'hafnarfjordur.is'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic289');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.deepEqual(draft.dependsOn, []);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.rows.length, entries.length);
  assert.equal(draft.stagedEntries, entries.length);
  assert.equal(draft.sourcePairs, entries.length * locales.length);
  assert.equal(draft.newNativePairs, entries.length);
  assert.equal(draft.newAuthoredSupportPairs, entries.length * (locales.length - 1));

  for (const field of ['entryId', 'conceptId', 'displayWord']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, entries.length);
  }
  for (const [index, [answer, concept, gender, evidenceHost]] of entries.entries()) {
    const row = draft.rows[index];
    assert.equal(row.entryId, 'is.ordinary.289.0' + (index + 1));
    assert.equal(row.conceptId, 'ordinary.common.' + concept);
    assert.equal(row.language, 'is');
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert([...answer].every(letter => draft.alphabet.includes(letter)));
    assert.equal(row.partOfSpeech, 'noun');
    assert.equal(row.grammaticalGender, gender);
    assert.equal(row.grammaticalNumber, 'singular');
    assert.equal(row.exerciseType, 'vocabulary');
    assert.deepEqual(row.categoryIds, ['legacy-53616b6572']);
    assert.equal(row.level, 'hard');
    assert(row.levelReason.length > 20);
    const evidence = row.usageEvidence;
    assert.equal(new URL(evidence.source).hostname, evidenceHost);
    assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), answer);
    assert.equal(evidence.dictionaryParadigmVerified, false);
    assert.equal(evidence.independentNativeAcceptance, false);

    const pairs = { ...row.hintTranslations, is: row };
    assert.deepEqual(Object.keys(pairs), locales);
    for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
      assert.notEqual(hint, vagueHint, locale);
      for (const clue of [hint, vagueHint]) {
        assert(clue.length > 10, locale);
        assert.equal(clue, clue.trim().normalize('NFC'), locale);
        for (const [forbiddenAnswer] of entries) {
          assert(!clue.toLocaleUpperCase('is-IS').includes(forbiddenAnswer), locale + ': ' + forbiddenAnswer);
        }
      }
    }
  }
}

test('three independent access vocabulary rows have 39 complete clue pairs', () => verifyBank(bank));

const mutations = {
  'swapped answers': row => { row.acceptedAnswers = ['LYFTUPALLUR']; },
  'wrong sense': row => { row.conceptId = 'ordinary.common.building-doorway'; },
  'missing support locale': row => { delete row.hintTranslations['zh-Hans']; },
  'duplicated hint levels': row => { row.hintTranslations.fi.vagueHint = row.hintTranslations.fi.hint; },
  'answer leak': row => { row.hintTranslations.en.hint += ' þröskuldur'; },
  'false language acceptance': row => { row.usageEvidence.independentNativeAcceptance = true; },
  'runtime activation': (_, draft) => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
