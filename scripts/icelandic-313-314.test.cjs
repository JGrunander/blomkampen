'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const vocabulary = require('../content/source/icelandic-313.json');
const grammar = require('../content/source/icelandic-314.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const prompt = 'Tvær ___ voru í pakkanum.';
const fold = (value) => value.normalize('NFC').toLocaleUpperCase('is-IS');

function validateBanks(vocabularyBank, grammarBank) {
  assert.equal(vocabularyBank.id, 'icelandic313');
  assert.equal(grammarBank.id, 'icelandic314');
  assert.deepEqual(vocabularyBank.dependsOn, []);
  assert.deepEqual(grammarBank.dependsOn, [vocabularyBank.id]);
  assert.match(vocabularyBank.baseMain, /^[0-9a-f]{40}$/u);
  assert.equal(vocabularyBank.baseMain, grammarBank.baseMain);

  const ids = new Set();
  const concepts = new Set();
  const answers = new Set();
  const clues = new Set();
  for (const bank of [vocabularyBank, grammarBank]) {
    assert.equal(bank.stage, 'ordinary-source-candidate-not-runtime');
    assert.equal(bank.visibleInLanguageOptions, false);
    assert.equal(bank.publishedEntries, 0);
    assert.deepEqual(bank.clueLocales, locales);
    assert.equal(bank.stagedEntries, bank.rows.length);
    assert.equal(bank.sourcePairs, bank.rows.length * locales.length);
    assert.equal(bank.newNativePairs, bank.rows.length);
    assert.equal(bank.newAuthoredSupportPairs, bank.rows.length * (locales.length - 1));
    assert.equal(bank.semanticPairReview.independentNativeAcceptance, false);
    for (const row of bank.rows) {
      assert.equal(row.language, 'is');
      assert.equal(row.partOfSpeech, 'noun');
      assert.equal(row.grammaticalCase, 'nominative');
      assert.equal(row.definiteness, 'indefinite');
      assert.deepEqual(row.acceptedAnswers, [fold(row.displayWord)]);
      assert(!bank.excludedAnswers.includes(row.displayWord));
      assert(!ids.has(row.entryId));
      assert(!concepts.has(row.conceptId));
      assert(!answers.has(fold(row.displayWord)));
      ids.add(row.entryId);
      concepts.add(row.conceptId);
      answers.add(fold(row.displayWord));

      const evidence = row.usageEvidence;
      assert.equal(fold(evidence.attestedForm), row.displayWord);
      assert.equal(evidence.independentNativeAcceptance, false);
      assert.equal(new Set(evidence.sources.map(({ url }) => new URL(url).hostname)).size, 3);
      const pairs = { ...row.hintTranslations, is: row };
      assert.deepEqual(Object.keys(pairs), locales);
      for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
        assert.notEqual(hint, vagueHint, locale);
        for (const clue of [hint, vagueHint]) {
          assert.match(clue, /\p{L}/u, locale);
          assert.equal(clue, clue.trim().normalize('NFC'), locale);
          assert(!fold(clue).includes(row.displayWord), locale);
          assert(!clues.has(clue), locale);
          clues.add(clue);
        }
        if (row.exerciseType === 'grammar-completion') {
          for (const clue of [hint, vagueHint]) {
            assert(clue.endsWith(prompt), locale);
            assert.equal(clue.split('___').length, 2, locale);
          }
          assert(fold(hint).includes('SKÓREIM'), locale);
          assert(!fold(vagueHint).includes('SKÓREIM'), locale);
        }
      }
    }
  }

  assert.equal(vocabularyBank.rows.length, 2);
  assert.equal(grammarBank.rows.length, 1);
  assert.equal(clues.size, 78);
  const [shoeTree, lace] = vocabularyBank.rows;
  const [plural] = grammarBank.rows;
  assert.deepEqual(
    [shoeTree, lace, plural].map((row) => [
      row.entryId, row.conceptId, row.displayWord, row.grammaticalGender,
      row.grammaticalNumber, row.exerciseType, row.level,
    ]),
    [
      ['is.ordinary.313.01', 'ordinary.common.home-entry-shoe-tree', 'SKÓTRÉ', 'neuter', 'singular', 'vocabulary', 'medium'],
      ['is.ordinary.313.02', 'ordinary.common.home-entry-shoelace', 'SKÓREIM', 'feminine', 'singular', 'vocabulary', 'medium'],
      ['is.ordinary.314.01', 'ordinary.grammar.nominative.plural.indefinite.home-entry-shoelace', 'SKÓREIMAR', 'feminine', 'plural', 'grammar-completion', 'hard'],
    ],
  );
  for (const row of [shoeTree, lace]) assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.deepEqual(plural.categoryIds, ['grammar']);
  assert.match(shoeTree.semanticBoundary.included, /empty shoe/u);
  assert(shoeTree.semanticBoundary.excluded.includes('shoehorn for putting on a shoe'));
  assert.equal(shoeTree.usageEvidence.attestedGender, undefined);
  assert.match(shoeTree.usageEvidence.genderAssessment, /inferred from the head noun/u);
  assert.equal(plural.sourceEntryId, lace.entryId);
  assert.equal(plural.usageEvidence.attestedLemma, lace.usageEvidence.attestedLemma);
  assert.equal(plural.usageEvidence.attestedGender, lace.usageEvidence.attestedGender);
  assert.equal(plural.sentence, prompt);
  assert(plural.semanticBoundary.excluded.includes('genitive singular reading of the same spelling'));
  assert(plural.semanticBoundary.excluded.includes('accusative plural reading of the same spelling'));
}

test('two vocabulary entries and their separate plural exercise have 39 distinct clue pairs', () => {
  validateBanks(vocabulary, grammar);
});

const mutations = [
  ['vocabulary becomes visible', (v) => { v.visibleInLanguageOptions = true; }],
  ['skohorn accepted for a shoe tree', (v) => { v.rows[0].acceptedAnswers.push('SKÓHORN'); }],
  ['unverified compound gender treated as attested', (v) => { v.rows[0].usageEvidence.attestedGender = 'neuter'; }],
  ['missing clue locale', (v) => { delete v.rows[1].hintTranslations.ja; }],
  ['duplicate clues', (v) => { v.rows[1].hintTranslations.sv.vagueHint = v.rows[1].hintTranslations.sv.hint; }],
  ['plural answer leak', (_, g) => { g.rows[0].hintTranslations.en.hint = 'SKÓREIMAR. ' + prompt; }],
  ['plural ambiguity from missing sentence context', (_, g) => { g.rows[0].vagueHint = 'Notaðu fleirtölu án greinis.'; }],
  ['plural treated as a genitive', (_, g) => { g.rows[0].grammaticalCase = 'genitive'; }],
  ['plural linked to the wrong source lexeme', (_, g) => { g.rows[0].sourceEntryId = 'is.ordinary.313.01'; }],
  ['definite plural accepted', (_, g) => { g.rows[0].acceptedAnswers.push('SKÓREIMARNAR'); }],
];

for (const [label, mutate] of mutations) {
  test('rejects ' + label, () => {
    const v = structuredClone(vocabulary);
    const g = structuredClone(grammar);
    mutate(v, g);
    assert.throws(() => validateBanks(v, g), assert.AssertionError);
  });
}
