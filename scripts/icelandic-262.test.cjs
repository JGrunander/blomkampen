'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-262.json');

const locales = ["sv","en","sr","de","es","zh-Hans","ja","ko","fr","fi","nb","da","is"];
const expected = [
  ['is.grammar.262.01', 'is.ordinary.261.01', 'VEGVÍSIR', 'VEGVÍSAR', 'karlkynsnafnorð'],
  ['is.grammar.262.02', 'is.ordinary.261.02', 'GÖNGULEIÐ', 'GÖNGULEIÐIR', 'kvenkynsnafnorð'],
  ['is.grammar.262.03', 'is.ordinary.261.04', 'KENNILEITI', 'KENNILEITI', 'hvorugkynsnafnorð'],
];

function checkRow(row, index) {
  const [id, baseId, lemma, answer, wordClass] = expected[index];
  assert.equal(row.entryId, id);
  assert.equal(row.baseEntryId, baseId);
  assert.equal(row.parentLemma, lemma);
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.equal(row.kind, 'noun-plural');
  assert.deepEqual(row.target, { grammaticalCase: 'nominative', grammaticalNumber: 'plural', definiteness: 'indefinite' });
  assert(row.context.includes('___'));
  assert(!row.context.toLocaleUpperCase('is-IS').includes(answer));
  assert(row.levelReason.trim());

  const fact = row.primaryFormEvidence;
  assert.equal(fact.entryId, baseId);
  assert.equal(fact.read, true);
  assert.equal(fact.observedHeadword, lemma.toLocaleLowerCase('is-IS'));
  assert.equal(fact.observedClass, wordClass);
  assert.equal(fact.observedNominativePlural, answer.toLocaleLowerCase('is-IS'));
  assert.deepEqual(fact.observedNominativePluralAlternatives, [answer.toLocaleLowerCase('is-IS')]);
  assert.match(fact.url, /^https:\/\//u);
  assert.match(fact.retrievedHtmlSHA256, /^[a-f0-9]{64}$/u);
  assert.equal(fact.independentContextAcceptance, false);
  assert.equal(row.independentNativeAcceptance, false);

  assert.deepEqual(Object.keys(row.pairs), locales);
  for (const [locale, pair] of Object.entries(row.pairs)) {
    assert.notEqual(pair.hint, pair.vagueHint, locale);
    for (const clue of [pair.hint, pair.vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert.match(clue, /[.!?。！？»]$/u);
      const tokens = clue.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
      assert(!tokens.includes(answer), 'Answer appears in ' + locale + ' clue for ' + id);
    }
  }
  if (lemma === answer) {
    for (const pair of Object.values(row.pairs)) assert(!pair.hint.includes(lemma));
  }
}

function checkSource(candidate) {
  assert.equal(candidate.id, 'icelandic262');
  assert.equal(candidate.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(candidate.publishedEntries, 0);
  assert.equal(candidate.visibleInLanguageOptions, false);
  assert.equal(candidate.independentNativeAcceptance, false);
  assert.deepEqual(candidate.clueLocales, locales);
  assert.equal(candidate.stagedEntries, expected.length);
  assert.equal(candidate.rows.length, expected.length);
  assert.equal(candidate.sourcePairs, expected.length * locales.length);
  assert.equal(candidate.newNativePairs, expected.length);
  assert.equal(candidate.newSupportPairs, expected.length * (locales.length - 1));
  assert.equal(new Set(candidate.rows.map(row => row.entryId)).size, expected.length);
  candidate.rows.forEach(checkRow);
}

test('draft plural source has 3 tasks and 39 pairs with runtime disabled', () => checkSource(source));
for (const [index, row] of source.rows.entries()) {
  test(row.entryId + ' has a verified plural target and 13 facit-safe pairs', () => checkRow(row, index));
}
for (const [name, mutate] of Object.entries({
  'missing Chinese pair': draft => { delete draft.rows[0].pairs['zh-Hans']; },
  'answer appears in direct clue': draft => { draft.rows[0].pairs.sv.hint = 'VEGVÍSAR.'; },
  'unchanged plural leaks through base form': draft => { draft.rows[2].pairs.en.hint = 'Base form: KENNILEITI.'; },
  'same direct and vague clue': draft => { draft.rows[1].pairs.is.vagueHint = draft.rows[1].pairs.is.hint; },
  'wrong base dependency': draft => { draft.rows[0].baseEntryId = 'is.ordinary.999.99'; },
  'wrong plural cell': draft => { draft.rows[1].primaryFormEvidence.observedNominativePlural = 'rangt'; },
  'activation from draft': draft => { draft.visibleInLanguageOptions = true; },
})) {
  test('rejects ' + name, () => {
    const draft = structuredClone(source);
    mutate(draft);
    assert.throws(() => checkSource(draft));
  });
}

