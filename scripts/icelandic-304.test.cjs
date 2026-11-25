'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const dependency = require('../content/source/icelandic-302.json');
const bank = require('../content/source/icelandic-304.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];

function verifyBank(draft, base) {
  assert.equal(base.id, 'icelandic302');
  assert.equal(base.rows.length, 1);
  assert.equal(base.rows[0].entryId, 'is.ordinary.302.01');
  assert.equal(base.rows[0].displayWord, 'FATAHENGI');

  assert.equal(draft.id, 'icelandic304');
  assert.equal(draft.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(draft.baseMain, '0d37acba9284d220e4361c17e11dc5e9e732b0f0');
  assert.deepEqual(draft.dependsOn, [{
    pullRequest: 276,
    sourcePath: 'content/source/icelandic-302.json',
    sourceBlob: '6635675954462f157ec3c53b234c04b2d3bdd189',
    entryId: 'is.ordinary.302.01',
  }]);
  assert.equal(draft.visibleInLanguageOptions, false);
  assert.equal(draft.publishedEntries, 0);
  assert.equal(draft.rows.length, 1);
  assert.equal(draft.stagedEntries, 1);
  assert.deepEqual(draft.clueLocales, locales);
  assert.equal(draft.sourcePairs, locales.length);
  assert.deepEqual(draft.excludedForms, [
    'fatahengi-indefinite-singular',
    'fatahengi-indefinite-nominative-plural-homograph',
    'fatahengið-definite-nominative-singular',
  ]);

  const row = draft.rows[0];
  assert.equal(row.entryId, 'is.ordinary.304.01');
  assert.equal(row.conceptId, base.rows[0].conceptId);
  assert.equal(row.sourceEntryId, base.rows[0].entryId);
  assert.equal(row.displayWord, 'FATAHENGIN');
  assert.deepEqual(row.acceptedAnswers, ['FATAHENGIN']);
  assert(!base.rows[0].acceptedAnswers.includes(row.displayWord));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, 'neuter');
  assert.equal(row.grammaticalNumber, 'plural');
  assert.equal(row.grammaticalCase, 'nominative');
  assert.equal(row.definiteness, 'definite');
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.deepEqual(row.categoryIds, ['legacy-48656d6d61']);
  assert.equal(row.level, 'hard');
  assert.match(row.prompt, /^______ /u);
  assert.match(row.prompt, / standa /u);
  assert.match(row.prompt, / taka /u);
  assert(!row.prompt.toLocaleUpperCase('is-IS').includes(row.displayWord));

  const evidence = row.usageEvidence;
  assert.equal(evidence.attestedForm.toLocaleUpperCase('is-IS'), row.displayWord);
  assert.equal(evidence.paradigmSlot, 'plural-definite-nominative');
  assert.equal(new URL(evidence.source).hostname, 'bin.arnastofnun.is');
  assert.equal(new URL(evidence.dependencyMeaningSource).hostname, 'kata.arnastofnun.is');
  assert.equal(evidence.grammaticalGender, row.grammaticalGender);
  assert.equal(evidence.dictionaryParadigmVerified, true);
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
  assert.equal(allClues.size, 2 * locales.length);
}

test('definite plural candidate is separate from the base answer and has 13 clue pairs', () => verifyBank(bank, dependency));
const mutations = {
  'wrong dependency blob': (_, draft) => { draft.dependsOn[0].sourceBlob = 'bad'; },
  'homographic indefinite plural accepted': row => { row.acceptedAnswers.push('FATAHENGI'); },
  'wrong grammatical number': row => { row.grammaticalNumber = 'singular'; },
  'wrong definiteness': row => { row.definiteness = 'indefinite'; },
  'singular verbs in prompt': row => { row.prompt = '______ stendur við innganginn og tekur við yfirhöfnum.'; },
  'answer leak': row => { row.hint += ' fatahengin'; },
  'duplicate clues': row => { row.hintTranslations.nb.vagueHint = row.hintTranslations.nb.hint; },
  'visible grammar entry': (_, draft) => { draft.visibleInLanguageOptions = true; },
};
for (const [name, mutate] of Object.entries(mutations)) {
  test('rejects ' + name, () => {
    const draft = structuredClone(bank);
    mutate(draft.rows[0], draft);
    assert.throws(() => verifyBank(draft, dependency), assert.AssertionError);
  });
}
