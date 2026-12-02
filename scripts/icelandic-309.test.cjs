'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-309.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic309');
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
  assert.equal(row.entryId, 'is.ordinary.309.01');
  assert.equal(row.conceptId, 'ordinary.common.home-entry-shoe-brush');
  assert.equal(row.displayWord, 'SKÓBURSTI');
  assert.deepEqual(row.acceptedAnswers, ['SKÓBURSTI']);
  assert(!draft.excludedAnswers.includes(row.displayWord));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'masculine');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'medium');

  assert.match(row.semanticBoundary.included, /brush made primarily for cleaning or polishing shoes/u);
  assert(row.semanticBoundary.excluded.includes('shoe polish or wax'));
  assert(row.semanticBoundary.excluded.includes('shoehorn'));
  assert(row.semanticBoundary.excluded.includes('clothes brush'));
  assert(row.semanticBoundary.excluded.includes('hairbrush'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedLemma, 'skóbursti');
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert.equal(evidence.attestedGender, 'masculine');
  assert.equal(evidence.attestedSense, 'brush for cleaning or polishing shoes');
  assert.equal(evidence.sources.length, 4);
  assert.equal(new Set(evidence.sources.map(item => new URL(item.url).hostname)).size, 4);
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

test('one separate shoe-brush answer has 13 unique clue pairs', () => verifyBank(bank));

const mutations = {
  'shoe polish accepted': row => { row.acceptedAnswers.push('SKÓÁBURÐUR'); },
  'shoehorn accepted': row => { row.acceptedAnswers.push('SKÓHORN'); },
  'wrong concept': row => { row.conceptId = 'ordinary.common.home-entry-shoehorn'; },
  'wrong gender': row => { row.grammaticalGender = 'feminine'; },
  'wrong level': row => { row.level = 'easy'; },
  'answer leak': row => { row.hint += ' skóbursti'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'single evidence source': row => { row.usageEvidence.sources = row.usageEvidence.sources.slice(0, 1); },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
