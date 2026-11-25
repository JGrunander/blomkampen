'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-300.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic300');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, []);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, locales.length - 1);

  const row = draft.rows[0];
  assert.equal(row.entryId, 'is.ordinary.300.01');
  assert.equal(row.conceptId, 'ordinary.common.home-storage-shoe-rack');
  assert.equal(row.displayWord, 'SKÓHILLA');
  assert.deepEqual(row.acceptedAnswers, ['SKÓHILLA']);
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'feminine');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'medium');
  assert(row.levelReason.includes('inte ett stängt skåp'));
  assert([...row.displayWord].every(letter => 'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ'.includes(letter)));

  assert.equal(row.usageEvidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert(row.usageEvidence.attestedPhrase.toLocaleUpperCase('is-IS').includes(row.displayWord));
  assert.equal(new URL(row.usageEvidence.source).hostname, 'www.ikea.is');
  assert.equal(row.usageEvidence.dictionaryParadigmVerified, false);
  assert.equal(row.usageEvidence.independentNativeAcceptance, false);

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  const allClues = new Set();
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    for (const clue of [hint, vagueHint]) {
      assert.match(clue, /\p{L}/u, locale);
      assert.equal(clue, clue.trim().normalize('NFC'), locale);
      assert(!clue.toLocaleUpperCase('is-IS').includes(row.displayWord), locale);
      allClues.add(clue);
    }
  }
  assert.equal(allClues.size, 2 * locales.length);
}

test('one hidden shoe-rack candidate has 13 distinct direct and vague clue pairs', () => verifyBank(bank));
const mutations = {
  'shoe cabinet concept': row => { row.conceptId = 'ordinary.common.home-storage-shoe-cabinet'; },
  'missing locale': row => { delete row.hintTranslations['zh-Hans']; },
  'answer leak': row => { row.hint += ' skóhilla'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'wrong gender': row => { row.grammaticalGender = 'neuter'; },
  'unverified external acceptance': row => { row.usageEvidence.independentNativeAcceptance = true; },
  'visible vocabulary': (_, draft) => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
