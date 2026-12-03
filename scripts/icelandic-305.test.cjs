'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-305.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic305');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.baseMain, '17ae5602f1e5a63250f11280bbdd1e159a34a2c2');
  assert.deepEqual(draft.dependsOn, []);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.deepEqual(draft.excludedAnswers, [
    'REGNHLÍFARSTANDUR',
    'REGNHLÍF',
    'FATAHENGI',
    'HATTAHILLA',
  ]);

  const row = draft.rows[0];
  assert.equal(row.entryId, 'is.ordinary.305.01');
  assert.equal(row.conceptId, 'ordinary.common.home-entry-umbrella-stand');
  assert.equal(row.displayWord, 'REGNHLÍFASTANDUR');
  assert.deepEqual(row.acceptedAnswers, ['REGNHLÍFASTANDUR']);
  assert(!draft.excludedAnswers.includes(row.displayWord));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'masculine');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'hard');

  assert.match(row.semanticBoundary.included, /freestanding floor holder/u);
  assert(row.semanticBoundary.excluded.includes('umbrella'));
  assert(row.semanticBoundary.excluded.includes('coat rack'));
  assert(row.semanticBoundary.excluded.includes('drip tray alone'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert.equal(evidence.attestedLemma, 'regnhlífastandur');
  assert.equal(evidence.attestedSense, 'umbrella stand');
  assert.equal(evidence.independentProductSources.length, 3);
  assert.equal(new Set(evidence.independentProductSources.map(url => new URL(url).hostname)).size, 3);
  assert.equal(evidence.variantNotAccepted, 'regnhlífarstandur');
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

test('umbrella-stand candidate has one separate answer and 13 unique clue pairs', () => verifyBank(bank));
const mutations = {
  'rejected linking-form variant accepted': (row) => { row.acceptedAnswers.push('REGNHLÍFARSTANDUR'); },
  'umbrella itself accepted': (row) => { row.acceptedAnswers.push('REGNHLÍF'); },
  'wrong semantic concept': (row) => { row.conceptId = 'ordinary.common.clothing-umbrella'; },
  'wrong grammatical gender': (row) => { row.grammaticalGender = 'neuter'; },
  'answer leak': (row) => { row.hint += ' regnhlífastandur'; },
  'duplicate clues': (row) => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'single evidence source': (row) => { row.usageEvidence.independentProductSources = row.usageEvidence.independentProductSources.slice(0, 1); },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
