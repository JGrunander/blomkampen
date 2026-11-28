'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const weather = require('../content/source/icelandic-249.json');
const plants = require('../content/source/icelandic-250.json');
const vocabulary = { clueLocales: plants.clueLocales, rows: [...weather.rows, ...plants.rows] };
const grammar = require('../content/source/icelandic-251.json');

const expected = [
  ['SÓLGEISLI', 'SÓLGEISLAR', 'Tveir', 'féllu', 'medium'],
  ['STRÁ', 'STRÁ', 'Tvö', 'stóðu', 'medium'],
  ['STILKUR', 'STILKAR', 'Tveir', 'beygðust', 'medium'],
  ['BLÓMBLAÐ', 'BLÓMBLÖÐ', 'Tvö', 'losnuðu', 'hard'],
  ['FRJÓKORN', 'FRJÓKORN', 'Tvö', 'sáust', 'hard'],
  ['SÓLBLÓM', 'SÓLBLÓM', 'Tvö', 'blómstruðu', 'hard'],
];
const tokens = text => text.normalize('NFC').toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];

function checkRow(row, index) {
  const [lemma, answer, numerative, verb, difficulty] = expected[index];
  const parent = vocabulary.rows.find(candidate => candidate.displayWord === lemma);
  assert(parent);
  assert.equal(row.entryId, 'is.grammar.251.' + String(index + 1).padStart(2, '0'));
  assert.equal(row.baseEntryId, parent.entryId);
  assert.equal(row.parentLemma, lemma);
  assert.equal(row.kind, 'noun-plural');
  assert.equal(row.exerciseType, 'grammar-completion');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert.equal(row.level, difficulty);
  assert(row.levelReason.trim());
  assert.deepEqual(row.target, {
    grammaticalCase: 'nominative',
    grammaticalNumber: 'plural',
    definiteness: 'indefinite',
  });
  assert(row.context.startsWith(numerative + ' ___ ' + verb + ' '));
  assert.equal(row.context.split('___').length, 2);
  assert(!tokens(row.context).includes(answer));
  const evidence = row.primaryFormEvidence;
  assert.equal(evidence.entryId, row.baseEntryId);
  assert.equal(evidence.read, true);
  assert.equal(evidence.observedHeadword, parent.dictionary.observedHeadword);
  assert.equal(evidence.observedClass, parent.dictionary.observedClass);
  assert.equal(evidence.location, 'Fleirtala > Nf. > án greinis.');
  assert.equal(evidence.independentContextAcceptance, false);
  assert.equal(evidence.url, parent.dictionary.primaryLemmaGenderEvidenceSource);
  assert.equal(evidence.retrievedHtmlSHA256, parent.dictionary.retrievedHtmlSHA256);
  assert.equal(evidence.observedNominativePlural, answer.toLocaleLowerCase('is-IS'));
  assert.deepEqual(evidence.observedNominativePluralAlternatives, [evidence.observedNominativePlural]);
  assert.deepEqual(Object.keys(row.pairs), vocabulary.clueLocales);
  for (const [locale, { hint, vagueHint }] of Object.entries(row.pairs)) {
    const anchor = locale === 'is' ? parent : parent.hintTranslations[locale];
    assert.equal(row.reusedSemanticFragments[locale], anchor.vagueHint);
    assert.notEqual(hint, vagueHint);
    for (const text of [hint, vagueHint]) {
      assert.equal(text, text.trim().normalize('NFC'));
      assert.equal(text.split(row.context).length, 2, locale);
      assert.equal(text.split('___').length, 2, locale);
      assert(!tokens(text).includes(answer), 'Answer appears in ' + locale + ' clue');
    }
    if (lemma === answer) {
      assert(hint.includes(anchor.hint), 'Invariant answers need a definition cue');
    } else {
      assert(tokens(hint).includes(lemma));
    }
    assert(vagueHint.includes(anchor.vagueHint));
  }
}

function checkGrammar(source) {
  assert.equal(source.id, 'icelandic251');
  assert.equal(source.stage, 'ordinary-grammar-source-candidate-not-runtime');
  assert.equal(source.visibleInLanguageOptions, false);
  assert.equal(source.publishedEntries, 0);
  assert.equal(source.primaryFormEvidenceProfile, 'bin-noun-plural-cell-v1');
  assert.deepEqual(source.clueLocales, vocabulary.clueLocales);
  assert.equal(source.rows.length, 6);
  assert.equal(source.stagedEntries, 6);
  assert.equal(source.sourcePairs, 78);
  for (const key of ['entryId', 'baseEntryId', 'context', 'displayWord']) {
    assert.equal(new Set(source.rows.map(row => row[key])).size, 6);
  }
  source.rows.forEach(checkRow);
}

test('six draft exercises have separate IDs, parents, contexts and 78 pairs', () => checkGrammar(grammar));
for (const [index, row] of grammar.rows.entries()) {
  test(row.entryId + ' uses the intended plural context and all clue languages', () => checkRow(row, index));
}
for (const [name, mutate] of Object.entries({
  'answer in an invariant direct clue': source => { source.rows[1].pairs.fr.hint += ' STRÁ.'; },
  'answer in an invariant vague clue': source => { source.rows[4].pairs.is.vagueHint += ' FRJÓKORN.'; },
  'wrong number word': source => { source.rows[3].context = source.rows[3].context.replace('Tvö', 'Tveir'); },
  'unattested plural alternative': source => { source.rows[3].acceptedAnswers.push('BLÓMBLAÐ'); },
  'incorrect parent': source => { source.rows[2].baseEntryId = source.rows[0].baseEntryId; },
  'wrong BÍN snapshot': source => { source.rows[2].primaryFormEvidence.retrievedHtmlSHA256 = 'f'.repeat(64); },
  'missing locale': source => { delete source.rows[4].pairs.da; },
  'prompt replacement by another exercise': source => { source.rows[5].pairs.ko.hint = source.rows[4].pairs.ko.hint; },
})) {
  test('rejects ' + name, () => {
    const draft = structuredClone(grammar);
    mutate(draft);
    assert.throws(() => checkGrammar(draft));
  });
}
