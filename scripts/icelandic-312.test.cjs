'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-312.json');
const shoeBrushBank = require('../content/source/icelandic-309.json');
const shoehornBank = require('../content/source/icelandic-311.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic312');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.baseMain, '28a12173dd36f008418a721335ae92c4f98ded35');
  assert.deepEqual(draft.dependsOn, []);
  assert.deepEqual(draft.qaCrossChecks, [shoeBrushBank.id, shoehornBank.id]);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, 12);

  const row = draft.rows[0];
  const answer = 'SKÓÁBURÐUR';
  assert.equal(row.entryId, 'is.ordinary.312.01');
  assert.equal(row.conceptId, 'ordinary.common.home-entry-shoe-polish');
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert(!draft.excludedAnswers.includes(answer));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'masculine');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'indefinite');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'hard');

  assert.equal(shoeBrushBank.rows[0].displayWord, 'SKÓBURSTI');
  assert.equal(shoehornBank.rows[0].displayWord, 'SKÓHORN');
  assert.notEqual(shoeBrushBank.rows[0].conceptId, row.conceptId);
  assert.notEqual(shoehornBank.rows[0].conceptId, row.conceptId);
  assert(shoeBrushBank.excludedAnswers.includes(answer));
  assert(shoehornBank.excludedAnswers.includes(answer));
  assert.match(row.semanticBoundary.included, /cream, wax, paste/u);
  assert(row.semanticBoundary.excluded.includes('shoe brush used as a tool for cleaning or buffing'));
  assert(row.semanticBoundary.excluded.includes('shoehorn placed behind the heel while putting on footwear'));
  assert(row.semanticBoundary.excluded.includes('shoe tree that preserves shape while the shoe is empty'));
  assert(row.semanticBoundary.excluded.includes('shoe or boot scraper'));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedLemma, 'skóáburður');
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), answer);
  assert.equal(evidence.attestedGender, 'masculine');
  assert.equal(evidence.attestedSense, 'shoe polish or cream applied to footwear for protection, colour care and shine');
  assert.equal(evidence.sources.length, 4);
  assert.equal(new Set(evidence.sources.map(item => new URL(item.url).hostname)).size, 4);
  assert.deepEqual(evidence.sources.map(item => item.role), [
    'Icelandic-English-lemma-gender-inflection-and-sense',
    'official-Icelandic-term-and-shoe-polish-equivalence',
    'Icelandic-use-description-protection-colour-and-shine',
    'Icelandic-product-description-materials-and-care',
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

test('one separate shoe-polish answer has 13 unique clue pairs', () => verifyBank(bank));

const mutations = {
  'shoe brush accepted': row => { row.acceptedAnswers.push('SKÓBURSTI'); },
  'shoehorn accepted': row => { row.acceptedAnswers.push('SKÓHORN'); },
  'wrong concept': row => { row.conceptId = 'ordinary.common.home-entry-shoe-brush'; },
  'wrong gender': row => { row.grammaticalGender = 'neuter'; },
  'wrong level': row => { row.level = 'easy'; },
  'answer leak': row => { row.hint += ' skóáburður'; },
  'duplicate clues': row => { row.hintTranslations.fi.vagueHint = row.hintTranslations.fi.hint; },
  'single evidence source': row => { row.usageEvidence.sources = row.usageEvidence.sources.slice(0, 1); },
  'wrong cross-check': (_, draft) => { draft.qaCrossChecks = ['icelandic311']; },
  'visible draft': (_, draft) => { draft.visibleInLanguageOptions = true; },
  'tool boundary removed': row => { row.semanticBoundary.excluded[0] = 'shoe cream'; },
  'missing locale': (_, draft) => { draft.clueLocales = draft.clueLocales.slice(0, -1); },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
