'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-297.json');
const sourceBank = require('../content/source/icelandic-295.json');

const grammarCues = {
  sv: /bestämd singular/u, en: /definite singular/u,
  sr: /одређену једнину/u, de: /bestimmte isländische Einzahl/u,
  es: /singular definido islandés/u, 'zh-Hans': /带定冠词的冰岛语单数/u,
  ja: /定冠詞の付いたアイスランド語の単数/u, ko: /정관사가 붙은 단수형/u,
  fr: /singulier défini islandais/u, fi: /määräistä yksikkömuotoa/u,
  nb: /bestemt entall/u, da: /bestemt ental/u, is: /eintölu með greini/u,
};
const pluralCues = {
  sv: /obestämd plural/u, en: /indefinite plural/u, sr: /неодређену множину/u,
  de: /unbestimmte isländische Mehrzahl/u, es: /plural indefinido/u, 'zh-Hans': /不带定冠词的冰岛语复数/u,
  ja: /定冠詞の付かないアイスランド語の複数/u, ko: /정관사 없는 복수/u,
  fr: /pluriel indéfini/u, fi: /monikkomuotoa ilman määräistä artikkelia/u,
  nb: /ubestemt flertall/u, da: /ubestemt flertal/u, is: /fleirtölu án greinis/u,
};
const examples = [
  ['HURÐARBLAÐIÐ', 'singular', 'definite', 'Karmurinn er nýr en ___ er enn gamalt.'],
  ['HURÐARBLÖÐ', 'plural', 'indefinite', 'Tvö ___ liggja á búkkum á meðan málningin þornar.'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic297');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.deepEqual(draft.dependsOn, [sourceBank.id]);
  assert.equal(draft.dependencyDraft, 262);
  assert.deepEqual(draft.clueLocales, Object.keys(grammarCues));
  assert.equal(draft.rows.length, examples.length);
  assert.equal(draft.stagedEntries, examples.length);
  assert.equal(draft.sourcePairs, examples.length * draft.clueLocales.length);
  assert.equal(draft.newNativePairs, examples.length);
  assert.equal(draft.newAuthoredSupportPairs, draft.sourcePairs - draft.newNativePairs);

  for (const field of ['entryId', 'conceptId', 'displayWord', 'sentence']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, examples.length);
  }
  for (const [i, [answer, number, definiteness, sentence]] of examples.entries()) {
    const row = draft.rows[i];
    const source = sourceBank.rows.find(({ entryId }) => entryId === row.sourceEntryId);
    const lemma = 'hurðarblað';
    assert(source);
    assert.equal(source.displayWord, 'HURÐARBLAÐ');
    assert.equal(source.grammaticalGender, 'neuter');
    assert.equal(row.entryId, 'is.ordinary.297.0' + (i + 1));
    assert.equal(row.conceptId, source.conceptId.replace('ordinary.common.', `ordinary.grammar.nominative.${number}.${definiteness}.`));
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert([...answer].every(letter => sourceBank.alphabet.includes(letter)));
    assert.equal(row.language, 'is');
    assert.equal(row.partOfSpeech, 'noun');
    assert.equal(row.grammaticalGender, 'neuter');
    assert.equal(row.grammaticalCase, 'nominative');
    assert.equal(row.grammaticalNumber, number);
    assert.equal(row.definiteness, definiteness);
    assert.equal(row.exerciseType, 'grammar-completion');
    assert.deepEqual(row.categoryIds, ['grammar']);
    assert.equal(row.level, 'hard');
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
      assert.match(vagueHint, (number === 'plural' ? pluralCues : grammarCues)[locale], locale);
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

test('two hidden neuter nominative rows link to the correct senses and 26 clue pairs', () => verifyBank(bank));
const mutations = {
  'indefinite answer': row => { row.acceptedAnswers = ['HURÐARBLAÐ']; },
  'plural without vowel alternation': (_, draft) => { draft.rows[1].acceptedAnswers = ['HURÐARBLAÐ']; },
  'wrong case': row => { row.grammaticalCase = 'dative'; },
  'wrong source': row => { row.sourceEntryId = 'is.ordinary.295.01'; },
  'leaked answer': row => { row.hint = 'HURÐARBLAÐIÐ. ' + row.hint; },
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
