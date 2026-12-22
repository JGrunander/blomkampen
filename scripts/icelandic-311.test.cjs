'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-311.json');
const shoeBrushBank = require('../content/source/icelandic-309.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic311');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.baseMain, '28a12173dd36f008418a721335ae92c4f98ded35');
  assert.deepEqual(draft.dependsOn, []);
  assert.deepEqual(draft.qaCrossChecks, [shoeBrushBank.id]);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, 12);

  const row = draft.rows[0];
  const answer = 'SKÓHORN';
  assert.equal(row.entryId, 'is.ordinary.311.01');
  assert.equal(row.conceptId, 'ordinary.common.home-entry-shoehorn');
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert(!draft.excludedAnswers.includes(answer));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'neuter');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'medium');

  assert.equal(shoeBrushBank.rows[0].displayWord, 'SKÓBURSTI');
  assert.notEqual(shoeBrushBank.rows[0].conceptId, row.conceptId);
  assert(shoeBrushBank.excludedAnswers.includes(answer));
  assert.match(row.semanticBoundary.included, /placed behind the heel/u);
  assert(row.semanticBoundary.excluded.includes('shoe brush used for cleaning or polishing'));
  assert(row.semanticBoundary.excluded.includes('shoe polish, cream or wax'));
  assert(row.semanticBoundary.excluded.includes('shoe tree that preserves shape while the shoe is empty'));
  assert(row.semanticBoundary.excluded.includes('shoe or boot scraper'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedLemma, 'skóhorn');
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), answer);
  assert.equal(evidence.attestedGender, 'neuter');
  assert.equal(evidence.attestedSense, 'shoehorn used behind the heel when putting on footwear');
  assert.equal(evidence.sources.length, 4);
  assert.equal(new Set(evidence.sources.map(item => new URL(item.url).hostname)).size, 4);
  assert.deepEqual(evidence.sources.map(item => item.role), [
    'Icelandic-English-lemma-gender-inflection-and-sense',
    'Icelandic-use-description-and-heel-protection',
    'Icelandic-product-category',
    'Icelandic-retail-category-and-products',
  ]);
  assert.equal(evidence.independentNativeAcceptance, false);

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  const allClues = new Set();
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    for (const clue of [hint, vagueHint]) {
      assert.match(clue, /\p{L}/u, locale);
      assert.equal(clue, clue.trim().normalize('NFC'), locale);
      assert(!clue.toLocaleUpperCase('is-IS').includes(answer), locale);
      allClues.add(clue);
    }
  }
  assert.equal(allClues.size, locales.length * 2);
}

test('one separate shoehorn answer has 13 unique clue pairs', () => verifyBank(bank));

const mutations = {
  'shoe brush accepted': row => { row.acceptedAnswers.push('SKÓBURSTI'); },
  'shoe polish accepted': row => { row.acceptedAnswers.push('SKÓÁBURÐUR'); },
  'wrong concept': row => { row.conceptId = 'ordinary.common.home-entry-shoe-brush'; },
  'wrong gender': row => { row.grammaticalGender = 'masculine'; },
  'wrong level': row => { row.level = 'easy'; },
  'answer leak': row => { row.hint += ' skóhorn'; },
  'duplicate clues': row => { row.hintTranslations.fi.vagueHint = row.hintTranslations.fi.hint; },
  'single evidence source': row => { row.usageEvidence.sources = row.usageEvidence.sources.slice(0, 1); },
  'wrong cross-check': (_, draft) => { draft.qaCrossChecks = ['icelandic310']; },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
