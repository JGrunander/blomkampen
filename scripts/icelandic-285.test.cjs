'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-285.json');
const vocabulary = require('../content/source/icelandic-283.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['UPPSETNINGU', 'installation-placement', 'is.ordinary.283.04', 'noun', 'feminine', 'singular', 'um ___'],
  ['SJÓNSKERTA', 'low-vision-adjective', 'is.ordinary.283.05', 'adjective', 'masculine', 'plural', 'fyrir ___ farþega'],
];
const pluralCues = {
  sv: 'flera', en: 'several', sr: 'више', de: 'mehrere', es: 'varios',
  'zh-Hans': '多位', ja: '複数', ko: '여러', fr: 'plusieurs', fi: 'useille',
  nb: 'flere', da: 'flere', is: 'fleiri en einum',
};

function verifyRow(row, index, parent) {
  const [answer, concept, sourceId, part, gender, number, frame] = expected[index];
  const source = parent.rows.find(({ entryId }) => entryId === sourceId);
  assert(source);
  assert.equal(source.conceptId, 'ordinary.common.' + concept);
  assert.equal(row.entryId, 'is.ordinary.285.0' + (index + 1));
  assert.equal(row.sourceEntryId, sourceId);
  assert.equal(row.conceptId, 'ordinary.grammar.accusative.' + number + '.' + concept);
  assert.equal(row.language, 'is');
  assert.equal(row.level, 'hard');
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.deepEqual(row.categoryIds, ['grammar']);
  assert.equal(row.grammaticalCase, 'accusative');
  assert.equal(row.grammaticalGender, gender);
  assert.equal(row.grammaticalNumber, number);
  assert.equal(row.partOfSpeech, part);
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert.notEqual(row.displayWord, source.displayWord);
  assert([...answer].every(letter => parent.alphabet.includes(letter)));
  assert.equal(row.formEvidence.lemma.toLocaleUpperCase('is-IS'), source.displayWord);
  assert.equal(row.formEvidence.observedForm, answer.toLocaleLowerCase('is-IS'));
  assert(row.formEvidence.attestedPhrase.includes(row.formEvidence.observedForm));
  assert.match(row.formEvidence.source, /^https:\/\/(uua\.is|www\.blind\.is)\//u);
  assert.equal(row.formEvidence.grammaticalCase, 'accusative');
  assert.equal(row.formEvidence.grammaticalNumber, number);
  assert.equal(row.formEvidence.scope, 'attested-in-context');
  assert.equal(row.formEvidence.independentNativeAcceptance, false);
  assert(row.sentence.includes(frame));
  if (part === 'adjective') {
    assert.equal(row.declension, 'strong');
    assert.equal(row.degree, 'positive');
  }
  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    assert(hint.includes(row.formEvidence.lemma));
    assert(!vagueHint.includes(row.formEvidence.lemma));
    if (number === 'plural') assert(vagueHint.includes(pluralCues[locale]), locale + ' lacks plural cue');
    for (const clue of [hint, vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert(clue.endsWith(' ' + row.sentence));
      assert.equal(clue.match(/___/gu)?.length, 1);
      assert(!clue.toLocaleUpperCase('is-IS').includes(answer), 'Answer leaked in ' + locale);
    }
  }
}

function verifyBank(draft, parent) {
  assert.equal(draft.id, 'icelandic285');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, [parent.id]);
  assert.equal(draft.dependencyDraft, 233);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, expected.length);
  assert.equal(draft.stagedEntries, expected.length);
  assert.equal(draft.sourcePairs, expected.length * locales.length);
  assert.equal(draft.newNativePairs, expected.length);
  assert.equal(draft.newAuthoredSupportPairs, expected.length * (locales.length - 1));
  for (const field of ['entryId', 'conceptId', 'displayWord', 'sourceEntryId']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, expected.length);
  }
  draft.rows.forEach((row, index) => verifyRow(row, index, parent));
}

test('the two hidden exercises carry 26 pairs and the correct vocabulary dependency', () => verifyBank(bank, vocabulary));
bank.rows.forEach((row, index) => {
  test(row.displayWord + ' has the expected form, frame and all clue pairs', () => verifyRow(row, index, vocabulary));
});

const mutations = {
  'wrong noun case': draft => { draft.rows[0].grammaticalCase = 'dative'; },
  'weak rather than strong adjective': draft => { draft.rows[1].declension = 'weak'; },
  'missing plural cue in adjective task': draft => {
    const pair = draft.rows[1].hintTranslations.en;
    pair.vagueHint = pair.vagueHint.replace('several', 'the');
  },
  'wrong source entry': draft => { draft.rows[1].sourceEntryId = 'is.ordinary.283.02'; },
  'facit in translated clue': draft => { draft.rows[0].hintTranslations.ko.hint += ' UPPSETNINGU.'; },
  'missing Danish pair': draft => { delete draft.rows[1].hintTranslations.da; },
  'language activated': draft => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft);
    assert.throws(() => verifyBank(draft, vocabulary), assert.AssertionError);
  });
}
