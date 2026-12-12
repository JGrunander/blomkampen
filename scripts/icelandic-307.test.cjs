'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-307.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic307');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.baseMain, '8f047d05e456142cfde1b2248c0c030504a880aa');
  assert.deepEqual(draft.dependsOn, []);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, 12);

  const row = draft.rows[0];
  assert.equal(row.entryId, 'is.ordinary.307.01');
  assert.equal(row.conceptId, 'ordinary.common.home-entry-open-hat-shelf');
  assert.equal(row.displayWord, 'HATTAHILLA');
  assert.deepEqual(row.acceptedAnswers, ['HATTAHILLA']);
  assert(!draft.excludedAnswers.includes(row.displayWord));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'feminine');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'hard');

  assert.match(row.semanticBoundary.included, /wall-mounted open shelf/u);
  assert(row.semanticBoundary.excluded.includes('freestanding hat rack'));
  assert(row.semanticBoundary.excluded.includes('hook board without a shelf'));
  assert(row.semanticBoundary.excluded.includes('shoe shelf'));
  assert(row.semanticBoundary.excluded.includes('umbrella stand'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedLemma, 'hattahilla');
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert.equal(evidence.attestedSense, 'open entrance shelf for hats and caps');
  assert.equal(evidence.independentProductSources.length, 3);
  assert.equal(new Set(evidence.independentProductSources.map(url => new URL(url).hostname)).size, 3);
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
  assert.equal(allClues.size, locales.length * 2);
}

test('one separate open hat-shelf answer has 13 unique clue pairs', () => verifyBank(bank));

const mutations = {
  'freestanding rack accepted': row => { row.acceptedAnswers.push('HATTAREKKI'); },
  'coat rack accepted': row => { row.acceptedAnswers.push('FATAHENGI'); },
  'wrong concept': row => { row.conceptId = 'ordinary.common.home-entry-shoe-shelf'; },
  'wrong gender': row => { row.grammaticalGender = 'neuter'; },
  'answer leak': row => { row.hint += ' hattahilla'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'single evidence source': row => { row.usageEvidence.independentProductSources = row.usageEvidence.independentProductSources.slice(0, 1); },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
