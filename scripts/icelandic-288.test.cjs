'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-288.json');
const vocabulary = require('../content/source/icelandic-287.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const pluralCue = {
  sv: /plural/u, en: /plural/u, sr: /множин/u, de: /(?:Plural|Mehrzahl)/u,
  es: /plural/u, 'zh-Hans': /复数/u, ja: /複数/u, ko: /복수/u,
  fr: /pluriel/u, fi: /monik/u, nb: /flertall/u, da: /flertal/u, is: /fleirtöl/u,
};
const expected = [
  ['GÖNGUGRINDUR', 'GÖNGUGRIND', 'noun', 'feminine', 'indefinite', 'hard', 'Tvær ___ eru í geymslunni.', '12 06'],
  ['HÆKJUR', 'HÆKJA', 'noun', 'feminine', 'indefinite', 'medium', 'Tvær ___ standa við vegginn.', '12 03'],
  ['HANDKNÚNIR', 'HANDKNÚINN', 'adjective', 'masculine', 'strong', 'hard', '___ hjólastólar þurfa engan rafmótor.', '12 22 09'],
  ['RAFKNÚNIR', 'RAFKNÚINN', 'adjective', 'masculine', 'strong', 'hard', '___ hjólastólar ganga fyrir rafhlöðu.', '12 23'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic288');
  assert.equal(draft.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, [vocabulary.id]);
  assert.equal(draft.dependencyDraft, 244);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, expected.length);
  assert.equal(draft.stagedEntries, expected.length);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, expected.length * locales.length);
  assert.equal(draft.newNativePairs, expected.length);
  assert.equal(draft.newAuthoredSupportPairs, expected.length * (locales.length - 1));

  const sourceRows = new Map(vocabulary.rows.map(row => [row.entryId, row]));
  const lemmaAnswers = new Set(vocabulary.rows.map(row => row.displayWord));
  for (const field of ['entryId', 'sourceEntryId', 'conceptId', 'displayWord', 'sentence']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, expected.length);
  }
  for (let index = 0; index < expected.length; index++) {
    const row = draft.rows[index];
    const [answer, lemma, type, gender, inflection, level, sentence, section] = expected[index];
    const sourceId = 'is.ordinary.287.0' + (index + 1);
    const source = sourceRows.get(sourceId);
    const inflectionField = type === 'noun' ? 'definiteness' : 'adjectiveDeclension';
    const lowerLemma = lemma.toLocaleLowerCase('is-IS');
    assert.equal(row.entryId, 'is.ordinary.288.0' + (index + 1));
    assert.equal(row.sourceEntryId, sourceId);
    assert.equal(source.displayWord, lemma);
    assert.equal(source.partOfSpeech, type);
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert(!lemmaAnswers.has(answer));
    assert([...answer].every(letter => vocabulary.alphabet.includes(letter)));
    assert.equal(row.exerciseType, 'grammar-completion');
    assert.deepEqual(row.categoryIds, ['grammar']);
    assert.equal(row.language, 'is');
    assert.equal(row.partOfSpeech, type);
    assert.equal(row.grammaticalGender, gender);
    assert.equal(row.grammaticalCase, 'nominative');
    assert.equal(row.grammaticalNumber, 'plural');
    assert.equal(row[inflectionField], inflection);
    assert.equal(row.level, level);
    assert.equal(row.sentence, sentence);

    const evidence = row.formEvidence;
    assert.equal(evidence.lemma, lowerLemma);
    assert.equal(evidence.observedForm, answer.toLocaleLowerCase('is-IS'));
    assert(evidence.attestedPhrase.toLocaleUpperCase('is-IS').includes(answer));
    assert.equal(evidence.section, section);
    assert.equal(evidence.independentNativeAcceptance, false);
    for (const field of ['grammaticalCase', 'grammaticalNumber', 'grammaticalGender', inflectionField]) {
      assert.equal(evidence[field], row[field]);
    }

    const pairs = { ...row.hintTranslations, is: row };
    assert.deepEqual(Object.keys(pairs), locales);
    for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
      assert.notEqual(hint, vagueHint, locale);
      assert(hint.includes(lowerLemma), locale);
      assert(!vagueHint.includes(lowerLemma), locale);
      for (const clue of [hint, vagueHint]) {
        assert.match(clue, pluralCue[locale], locale);
        assert(clue.endsWith(' ' + sentence), locale);
        assert.equal(clue.match(/___/gu)?.length, 1, locale);
        assert.equal(clue, clue.trim().normalize('NFC'), locale);
        for (const [forbiddenAnswer] of expected) {
          assert(!clue.toLocaleUpperCase('is-IS').includes(forbiddenAnswer), locale + ': ' + forbiddenAnswer);
        }
      }
    }
  }
}

test('four attested nominative plurals stay hidden and have 52 complete clue pairs', () => verifyBank(bank));

const mutations = {
  'wrong noun form': row => { row.acceptedAnswers = ['GÖNGUGRIND']; },
  'wrong case': row => { row.grammaticalCase = 'accusative'; },
  'wrong source link': row => { row.sourceEntryId = 'is.ordinary.287.02'; },
  'wrong adjective agreement': (row, draft) => { draft.rows[2].adjectiveDeclension = 'weak'; },
  'answer leak': row => { row.hint = 'GÖNGUGRINDUR. ' + row.hint; },
  'missing plural cue': row => { row.hintTranslations.en.vagueHint = 'Use the Icelandic noun as subject. ' + row.sentence; },
  'duplicated clue levels': row => { row.hintTranslations.ko.vagueHint = row.hintTranslations.ko.hint; },
  'missing support language': row => { delete row.hintTranslations.ja; },
  'duplicate ID': (row, draft) => { draft.rows[1].entryId = row.entryId; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
