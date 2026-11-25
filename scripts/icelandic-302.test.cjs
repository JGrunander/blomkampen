'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-302.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic302');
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
  assert.deepEqual(draft.excludedSenses, ['single-clothes-hanger-herðatré', 'closed-wardrobe', 'staffed-cloakroom-service']);

  const row = draft.rows[0];
  assert.equal(row.entryId, 'is.ordinary.302.01');
  assert.equal(row.conceptId, 'ordinary.common.home-storage-open-coat-rack');
  assert.equal(row.displayWord, 'FATAHENGI');
  assert.deepEqual(row.acceptedAnswers, ['FATAHENGI']);
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'neuter');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'hard');
  assert(row.levelReason.includes('inte galge, skåp eller bemannad garderob'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert.match(evidence.attestedPhrase, /föt eru hengd upp/u);
  assert.equal(new URL(evidence.source).hostname, 'kata.arnastofnun.is');
  assert.equal(new URL(evidence.dictionaryParadigmSource).hostname, 'bin.arnastofnun.is');
  assert.equal(new URL(evidence.productSource).hostname, 'www.ikea.is');
  assert.equal(evidence.grammaticalGender, row.grammaticalGender);
  assert.equal(evidence.dictionaryParadigmVerified, true);
  assert.equal(evidence.independentNativeAcceptance, false);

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

test('one hidden open coat-rack candidate has 13 distinct clue pairs and primary evidence', () => verifyBank(bank));
const mutations = {
  'single hanger concept': row => { row.conceptId = 'ordinary.common.home-storage-single-clothes-hanger'; },
  'missing locale': row => { delete row.hintTranslations['zh-Hans']; },
  'answer leak': row => { row.hint += ' fatahengi'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'wrong gender': row => { row.grammaticalGender = 'masculine'; },
  'missing excluded cloakroom': (_, draft) => { draft.excludedSenses.pop(); },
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
