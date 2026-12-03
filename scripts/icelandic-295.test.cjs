'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const bank = require('../content/source/icelandic-295.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['HURÐASTOPPARI', 'home-doorstop-floor-wedge', 'masculine', 'hard', 'www.tandur.is'],
  ['HURÐARBLAÐ', 'home-moving-door-leaf', 'neuter', 'hard', 'fundur.reykjavik.is'],
];

function verifyBank(draft) {
  assert.equal(draft.id, 'icelandic295');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.deepEqual(draft.dependsOn, []);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, expected.length);
  assert.equal(draft.stagedEntries, expected.length);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, expected.length * locales.length);
  assert.equal(draft.newNativePairs, expected.length);
  assert.equal(draft.newAuthoredSupportPairs, expected.length * (locales.length - 1));
  for (const field of ['entryId', 'conceptId', 'displayWord']) {
    assert.equal(new Set(draft.rows.map(row => row[field])).size, expected.length);
  }

  for (const [i, [answer, concept, gender, level, sourceHost]] of expected.entries()) {
    const row = draft.rows[i];
    assert.equal(row.entryId, 'is.ordinary.295.0' + (i + 1));
    assert.equal(row.conceptId, 'ordinary.common.' + concept);
    assert.equal(row.displayWord, answer);
    assert.deepEqual(row.acceptedAnswers, [answer]);
    assert([...answer].every(letter => draft.alphabet.includes(letter)));
    assert.equal(row.language, 'is');
    assert.equal(row.partOfSpeech, 'noun');
    assert.equal(row.grammaticalGender, gender);
    assert.equal(row.grammaticalNumber, 'singular');
    assert.equal(row.exerciseType, 'vocabulary');
    assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
    assert.equal(row.level, level);
    assert(row.levelReason.length > 20);
    assert.equal(row.usageEvidence.attestedForm.toLocaleUpperCase('is-IS'), answer);
    assert.equal(new URL(row.usageEvidence.source).hostname, sourceHost);
    assert.equal(row.usageEvidence.independentNativeAcceptance, false);
    assert.equal(row.usageEvidence.dictionaryParadigmVerified, false);

    const pairs = { ...row.hintTranslations, is: row };
    assert.deepEqual(Object.keys(pairs), locales);
    const distinctClues = new Set();
    for (const [locale, { hint, vagueHint }] of Object.entries(pairs)) {
      assert.notEqual(hint, vagueHint, locale);
      for (const clue of [hint, vagueHint]) {
        assert.match(clue, /\p{L}/u, locale);
        assert.equal(clue, clue.trim().normalize('NFC'), locale);
        for (const [forbiddenAnswer] of expected) {
          assert(!clue.toLocaleUpperCase('is-IS').includes(forbiddenAnswer), locale + ': ' + forbiddenAnswer);
        }
        distinctClues.add(clue);
      }
    }
    assert.equal(distinctClues.size, 2 * locales.length);
  }
}

test('two home vocabulary candidates have 26 distinct clue pairs', () => verifyBank(bank));
const mutations = {
  'overlapping door closer answer': row => { row.acceptedAnswers.push('HURÐAPUMPA'); },
  'door leaf mapped to whole door': (_, draft) => { draft.rows[1].conceptId = 'ordinary.common.home-door'; },
  'missing locale': row => { delete row.hintTranslations['zh-Hans']; },
  'answer leak': row => { row.hint += ' hurðastoppari'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'unverified external acceptance': row => { row.usageEvidence.independentNativeAcceptance = true; },
  'visible vocabulary': (_, draft) => { draft.visibleInLanguageOptions = true; },
};

for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft), assert.AssertionError);
  });
}
