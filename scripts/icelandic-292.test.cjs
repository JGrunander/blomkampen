'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-292.json');
const sourceBank = require('../content/source/icelandic-291.json');

const grammarCues = {
  sv: /singular med bestämd artikel/u, en: /singular with the definite article/u,
  sr: /једнине са одређеним чланом/u, de: /Singular mit bestimmtem Artikel/u,
  es: /singular islandés con artículo definido/u, 'zh-Hans': /带定冠词的冰岛语单数/u,
  ja: /定冠詞の付いたアイスランド語の単数/u, ko: /정관사가 붙은 단수형/u,
  fr: /singulier islandais avec l’article défini/u, fi: /määräistä yksikkömuotoa/u,
  nb: /bestemt entall/u, da: /bestemt ental/u, is: /eintölu með greini/u,
};
const examples = [
  ['DYRABJALLAN', 'DYRABJALLA', 'feminine', 'medium', '___ hringdi þegar gesturinn ýtti á hnappinn.'],
  ['HURÐARHÚNNINN', 'HURÐARHÚNN', 'masculine', 'hard', '___ á útidyrunum er kringlóttur.'],
  ['LJÓSAROFINN', 'LJÓSAROFI', 'masculine', 'medium', '___ við eldhúsdyrnar virkar ekki.'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic292');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.deepEqual(draft.dependsOn, [sourceBank.id]);
  assert.equal(draft.dependencyDraft, 253);
  assert.deepEqual(draft.clueLocales, Object.keys(grammarCues));
  assert.equal(draft.rows.length, examples.length);
  assert.equal(draft.stagedEntries, examples.length);
  assert.equal(draft.sourcePairs, examples.length * draft.clueLocales.length);
  assert.equal(draft.newNativePairs, examples.length);
  assert.equal(draft.newAuthoredSupportPairs, draft.sourcePairs - draft.newNativePairs);

  for (const field of ['entryId', 'sourceEntryId', 'conceptId', 'displayWord', 'sentence']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, examples.length);
  }
  for (const [i, [answer, baseWord, gender, level, sentence]] of examples.entries()) {
    const row = draft.rows[i];
    const source = sourceBank.rows.find(({ entryId }) => entryId === row.sourceEntryId);
    const lemma = baseWord.toLocaleLowerCase('is-IS');
    assert(source);
    assert.equal(source.displayWord, baseWord);
    assert.equal(source.grammaticalGender, gender);
    assert.equal(row.entryId, 'is.ordinary.292.0' + (i + 1));
    assert.equal(row.conceptId, source.conceptId.replace('ordinary.common.', 'ordinary.grammar.nominative.singular.definite.'));
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert([...answer].every(letter => sourceBank.alphabet.includes(letter)));
    assert.equal(row.language, 'is');
    assert.equal(row.partOfSpeech, 'noun');
    assert.equal(row.grammaticalGender, gender);
    assert.equal(row.grammaticalCase, 'nominative');
    assert.equal(row.grammaticalNumber, 'singular');
    assert.equal(row.definiteness, 'definite');
    assert.equal(row.exerciseType, 'grammar-completion');
    assert.deepEqual(row.categoryIds, ['grammar']);
    assert.equal(row.level, level);
    assert.equal(row.sentence, sentence);

    const evidence = row.formEvidence;
    assert.equal(evidence.lemma, lemma);
    assert.equal(evidence.observedForm, answer.toLocaleLowerCase('is-IS'));
    assert(evidence.attestedPhrase.toLocaleUpperCase('is-IS').includes(answer));
    assert.equal(new URL(evidence.source).protocol, 'https:');
    for (const field of ['grammaticalCase', 'grammaticalNumber', 'definiteness']) {
      assert.equal(evidence[field], row[field]);
    }
    assert.equal(evidence.independentNativeAcceptance, false);

    const pairs = { ...row.hintTranslations, is: row };
    assert.deepEqual(Object.keys(pairs), draft.clueLocales);
    for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
      assert.notEqual(hint, vagueHint, locale);
      assert(hint.includes(lemma), locale);
      assert(!vagueHint.toLocaleLowerCase('is-IS').includes(lemma), locale);
      assert.match(vagueHint, grammarCues[locale], locale);
      for (const clue of [hint, vagueHint]) {
        assert(clue.endsWith(' ' + sentence), locale);
        assert.equal(clue.match(/___/gu)?.length, 1, locale);
        assert.equal(clue, clue.trim().normalize('NFC'), locale);
        for (const [forbiddenAnswer] of examples) {
          assert(!clue.toLocaleUpperCase('is-IS').includes(forbiddenAnswer), locale);
        }
      }
    }
  }
}

test('three hidden definite nominative rows link to the correct senses and 39 clue pairs', () => verifyBank(bank));
const mutations = {
  'indefinite answer': row => { row.acceptedAnswers = ['DYRABJALLA']; },
  'wrong door knob spelling': (_, draft) => { draft.rows[1].acceptedAnswers = ['HURÐARHÚNINN']; },
  'wrong case': row => { row.grammaticalCase = 'dative'; },
  'wrong source': row => { row.sourceEntryId = 'is.ordinary.291.02'; },
  'leaked answer': row => { row.hint = 'DYRABJALLAN. ' + row.hint; },
  'missing article cue': row => { row.hintTranslations.en.vagueHint = 'Name the sound. ' + row.sentence; },
  'missing locale': row => { delete row.hintTranslations['zh-Hans']; },
  'duplicate hints': row => { row.vagueHint = row.hint; },
  'second blank': row => { row.hintTranslations.ko.hint = '___ ' + row.hintTranslations.ko.hint; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
