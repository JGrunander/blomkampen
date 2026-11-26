'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-286.json');
const vocabulary = require('../content/source/icelandic-283.json');
const relatedBanks = [
  require('../content/source/icelandic-284.json'),
  require('../content/source/icelandic-285.json'),
];
const cues = {
  sv: 'singular med bestämd artikel', en: 'singular with the definite article',
  sr: 'једнину у одређеном облику', de: 'Einzahl mit bestimmtem Artikel',
  es: 'singular con artículo definido', 'zh-Hans': '带定冠词的单数',
  ja: '定冠詞の付いた単数形', ko: '정관사를 붙인 단수형',
  fr: 'singulier avec l’article défini', fi: 'määräistä yksikkömuotoa',
  nb: 'entall med bestemt artikkel', da: 'ental med bestemt artikel',
  is: 'eintölu með greini',
};
const lemma = 'farþegarými';
const answer = 'FARÞEGARÝMISINS';

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic286');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, [vocabulary.id]);
  assert.equal(draft.dependencyDraft, 233);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.equal(draft.sourcePairs, Object.keys(cues).length);
  assert.equal(draft.newNativePairs, 1);
  assert.equal(draft.newAuthoredSupportPairs, Object.keys(cues).length - 1);
  assert.deepEqual(draft.clueLocales, Object.keys(cues));

  const [row] = draft.rows;
  assert.equal(row.entryId, 'is.ordinary.286.01');
  assert.equal(row.sourceEntryId, 'is.ordinary.283.01');
  assert.equal(row.conceptId, 'ordinary.grammar.genitive.singular.definite.travel-passenger-compartment');
  const parent = vocabulary.rows.find(({ entryId }) => entryId === row.sourceEntryId);
  assert(parent);
  assert.equal(parent.displayWord, lemma.toLocaleUpperCase('is-IS'));
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert([...answer].every(letter => vocabulary.alphabet.includes(letter)));
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.deepEqual(row.categoryIds, ['grammar']);
  assert.equal(row.language, 'is');
  assert.equal(row.grammaticalGender, 'neuter');
  assert.equal(row.grammaticalCase, 'genitive');
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.definiteness, 'definite');
  assert.equal(row.level, 'hard');
  assert.equal(row.formEvidence.lemma, lemma);
  assert.equal(row.formEvidence.observedForm, answer.toLocaleLowerCase('is-IS'));
  assert(row.formEvidence.attestedPhrase.includes(row.formEvidence.observedForm));
  assert.match(row.formEvidence.source, /^https:\/\/hugtakasafn\.utn\.stjr\.is\//u);
  for (const field of ['grammaticalCase', 'grammaticalNumber', 'definiteness']) {
    assert.equal(row[field], row.formEvidence[field]);
  }
  assert.equal(row.formEvidence.independentNativeAcceptance, false);
  assert.equal(row.sentence, 'Ljósin lýsa upp gólf ___.');

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), Object.keys(cues));
  for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
    assert.notEqual(hint, vagueHint, locale);
    assert(hint.includes(lemma));
    assert(!vagueHint.includes(lemma));
    assert(vagueHint.includes(cues[locale]), 'Missing singular definite cue in ' + locale);
    for (const clue of [hint, vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert(clue.endsWith(' ' + row.sentence));
      assert.equal(clue.match(/___/gu)?.length, 1);
      assert(!clue.toLocaleUpperCase('is-IS').includes(answer), 'Answer leaked in ' + locale);
    }
  }
}

test('one hidden, evidenced definite-genitive exercise has 13 complete pairs', () => verifyBank(bank));
test('all six related exercises use distinct source IDs, answer forms and concepts', () => {
  const rows = [...relatedBanks, bank].flatMap(draft => draft.rows);
  assert.equal(rows.length, 6);
  for (const field of ['entryId', 'sourceEntryId', 'conceptId', 'displayWord']) {
    assert.equal(new Set(rows.map(row => row[field])).size, rows.length);
  }
});

const mutations = {
  'indefinite answer': row => { row.acceptedAnswers = ['FARÞEGARÝMIS']; },
  'wrong case': row => { row.grammaticalCase = 'dative'; },
  'wrong source ID': row => { row.sourceEntryId = 'is.ordinary.283.02'; },
  'answer leaked': row => { row.hint += ' FARÞEGARÝMISINS'; },
  'missing definiteness cue': row => { row.hintTranslations.en.vagueHint = 'Use the form. ' + row.sentence; },
  'duplicate hint levels': row => { row.vagueHint = row.hint; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0]);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
