'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-290.json');
const vocabulary = require('../content/source/icelandic-289.json');

const cues = {
  sv: /dativ singular/u, en: /dative singular/u, sr: /датив\p{L}* једнине/u,
  de: /Dativ Singular/u, es: /dativo singular/u, 'zh-Hans': /与格单数/u,
  ja: /与格単数/u, ko: /여격 단수/u, fr: /datif singulier/u, fi: /yksikön datiiv/u,
  nb: /dativ entall/u, da: /dativ ental/u, is: /þágufall eintölu/u,
};
const cases = [
  ['ÞRÖSKULDUR', 'ÞRÖSKULDI', 'masculine', 'á', 'static-location', 'Mottan liggur á ___.'],
  ['LYFTUPALLUR', 'LYFTUPALLI', 'masculine', 'á', 'static-location', 'Hjólastóllinn stendur á ___ við rútuna.'],
  ['HURÐAPUMPA', 'HURÐAPUMPU', 'feminine', 'með', 'instrument', 'Hurðin lokast hægt með ___.'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic290');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, [vocabulary.id]);
  assert.equal(draft.dependencyDraft, 248);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, cases.length);
  assert.equal(draft.stagedEntries, cases.length);
  assert.deepEqual(draft.clueLocales, Object.keys(cues));
  assert.equal(draft.sourcePairs, cases.length * draft.clueLocales.length);
  assert.equal(draft.newNativePairs, cases.length);
  assert.equal(draft.newAuthoredSupportPairs, cases.length * (draft.clueLocales.length - 1));
  for (const field of ['entryId', 'sourceEntryId', 'conceptId', 'displayWord', 'sentence']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, cases.length);
  }

  for (const [i, [lemma, answer, gender, preposition, semanticRole, sentence]] of cases.entries()) {
    const row = draft.rows[i];
    const source = vocabulary.rows.find(({ entryId }) => entryId === row.sourceEntryId);
    const lowerLemma = lemma.toLocaleLowerCase('is-IS');
    assert(source);
    assert.equal(source.displayWord, lemma);
    assert.equal(source.grammaticalGender, gender);
    assert.equal(row.entryId, 'is.ordinary.290.0' + (i + 1));
    assert.equal(row.conceptId, source.conceptId.replace('ordinary.common.', 'ordinary.grammar.dative.singular.indefinite.'));
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert([...answer].every(letter => vocabulary.alphabet.includes(letter)));
    assert.equal(row.language, 'is');
    assert.equal(row.partOfSpeech, 'noun');
    assert.equal(row.grammaticalGender, gender);
    assert.equal(row.exerciseType, 'grammar-completion');
    assert.deepEqual(row.categoryIds, ['grammar']);
    assert.equal(row.level, 'hard');
    assert.equal(row.sentence, sentence);
    assert(sentence.includes(' ' + preposition + ' ___'));
    assert.deepEqual(row.caseGovernor, { preposition, semanticRole });
    assert.equal(row.grammaticalCase, 'dative');
    assert.equal(row.grammaticalNumber, 'singular');
    assert.equal(row.definiteness, 'indefinite');

    const evidence = row.formEvidence;
    assert.equal(evidence.lemma, lowerLemma);
    assert.equal(evidence.observedForm, answer.toLocaleLowerCase('is-IS'));
    assert(evidence.attestedPhrase.toLocaleUpperCase('is-IS').endsWith(' ' + answer));
    assert.equal(new URL(evidence.source).protocol, 'https:');
    for (const field of ['grammaticalCase', 'grammaticalNumber', 'definiteness']) {
      assert.equal(evidence[field], row[field]);
    }
    assert.equal(evidence.independentNativeAcceptance, false);

    const pairs = { ...row.hintTranslations, is: row };
    assert.deepEqual(Object.keys(pairs), draft.clueLocales);
    for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
      assert.notEqual(hint, vagueHint, locale);
      assert(hint.includes(lowerLemma), locale);
      assert(!vagueHint.toLocaleLowerCase('is-IS').includes(lowerLemma), locale);
      assert(vagueHint.slice(0, -sentence.length).includes(preposition), locale);
      for (const clue of [hint, vagueHint]) {
        assert.match(clue, cues[locale], locale);
        assert(clue.endsWith(' ' + sentence), locale);
        assert.equal(clue.match(/___/gu)?.length, 1, locale);
        assert.equal(clue, clue.trim().normalize('NFC'), locale);
        for (const [, forbiddenAnswer] of cases) {
          assert(!clue.toLocaleUpperCase('is-IS').includes(forbiddenAnswer), locale + ': ' + forbiddenAnswer);
        }
      }
    }
  }
}

test('three hidden dative exercises link to their source senses and have 39 complete pairs', () => verifyBank(bank));

const mutations = {
  'nominative answer': row => { row.acceptedAnswers = ['ÞRÖSKULDUR']; },
  'wrong source': row => { row.sourceEntryId = 'is.ordinary.289.02'; },
  'wrong inferred case': row => { row.grammaticalCase = 'accusative'; },
  'missing grammatical context': row => { row.caseGovernor.semanticRole = 'movement'; },
  'duplicate IDs': (row, draft) => { draft.rows[1].entryId = row.entryId; },
  'answer leak': row => { row.hint = 'ÞRÖSKULDI. ' + row.hint; },
  'lemma leak in vague clue': row => { row.vagueHint = 'þröskuldur. ' + row.vagueHint; },
  'missing support language': row => { delete row.hintTranslations.ko; },
  'identical clues': row => { row.hint = row.vagueHint; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
