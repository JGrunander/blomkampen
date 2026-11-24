'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-263.json');

const locales = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr','fi','nb','da','is'];
const expected = [
  ['GATNAMÓT', 'street-intersection', 'neuter', 'plural-only'],
  ['HRINGTORG', 'roundabout', 'neuter', 'singular'],
  ['ÁFANGASTAÐUR', 'travel-destination-or-stop', 'masculine', 'singular'],
  ['VEGALENGD', 'distance-between-places', 'feminine', 'singular'],
];

function checkRow(row, index) {
  const [answer, concept, gender, number] = expected[index];
  assert.equal(row.entryId, 'is.ordinary.263.' + String(index + 1).padStart(2, '0'));
  assert.equal(row.conceptId, 'ordinary.common.' + concept);
  assert.equal(row.displayWord, answer);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert([...answer].every(letter => source.alphabet.includes(letter)));
  assert.equal(row.language, 'is');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, gender);
  assert.equal(row.grammaticalNumber, number);
  assert.equal(row.exerciseType, 'vocabulary');
  assert.deepEqual(row.categoryIds, ['legacy-53616b6572']);
  assert.equal(row.level, 'hard');
  assert(row.levelReason.trim());
  assert.equal(row.dictionary.externalEntryRead, true);
  assert.equal(row.dictionary.definitionRead, true);
  assert.equal(row.dictionary.formEvidenceRead, true);
  assert.equal(row.dictionary.observedHeadword, answer.toLocaleLowerCase('is-IS'));
  assert.match(row.dictionary.definitionSource, /^https:\/\//u);
  assert.match(row.dictionary.formEvidenceSource, /^https:\/\//u);
  assert.match(row.dictionary.evidenceDigestSHA256, /^[a-f0-9]{64}$/u);
  assert.equal(row.dictionary.independentNativeAcceptance, false);
  assert.deepEqual(row.originalPairEvidence.reviewedLocales, locales);
  assert.equal(row.originalPairEvidence.independentNativeAcceptance, false);

  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  for (const [locale, pair] of Object.entries(pairs)) {
    assert.notEqual(pair.hint, pair.vagueHint, locale);
    for (const clue of [pair.hint, pair.vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert.match(clue, /[.!?。！？]$/u);
      const tokens = clue.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
      assert(!tokens.includes(answer), 'Answer appears in ' + locale + ' clue for ' + answer);
    }
  }
}

function checkSource(candidate) {
  assert.equal(candidate.id, 'icelandic263');
  assert.equal(candidate.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(candidate.baseMain, '680038a38095b8ec3ec9e719a72831d280d42e8d');
  assert.equal(candidate.publishedEntries, 0);
  assert.equal(candidate.visibleInLanguageOptions, false);
  assert.deepEqual(candidate.clueLocales, locales);
  assert.equal(candidate.stagedEntries, expected.length);
  assert.equal(candidate.rows.length, expected.length);
  assert.equal(candidate.sourcePairs, expected.length * locales.length);
  assert.equal(candidate.newNativePairs, expected.length);
  assert.equal(candidate.newAuthoredSupportPairs, expected.length * (locales.length - 1));
  assert.equal(candidate.semanticPairReview.modelAuthoredPairs, candidate.sourcePairs);
  assert.equal(candidate.semanticPairReview.independentNativeAcceptance, false);
  assert.equal(candidate.overlapDecision.omitted.VEGAMÓT.includes('GATNAMÓT'), true);
  assert.equal(candidate.overlapDecision.omitted.LEIÐARVÍSIR.includes('VEGVÍSIR'), true);
  for (const field of ['entryId','conceptId','displayWord']) {
    assert.equal(new Set(candidate.rows.map(row => row[field])).size, expected.length);
  }
  candidate.rows.forEach(checkRow);
}

test('draft source has 4 independent entries and 52 pairs with runtime disabled', () => checkSource(source));
source.rows.forEach((row, index) => test(row.displayWord + ' has its intended sense and 13 reviewed clue pairs', () => checkRow(row, index)));
for (const [name, mutate] of Object.entries({
  'missing Japanese pair': draft => { delete draft.rows[0].hintTranslations.ja; },
  'answer appears in Swedish clue': draft => { draft.rows[1].hintTranslations.sv.hint = 'HRINGTORG.'; },
  'same direct and vague text': draft => { draft.rows[2].vagueHint = draft.rows[2].hint; },
  'wrong grammatical number': draft => { draft.rows[0].grammaticalNumber = 'singular'; },
  'duplicated concept': draft => { draft.rows[3].conceptId = draft.rows[2].conceptId; },
  'invalid evidence digest': draft => { draft.rows[3].dictionary.evidenceDigestSHA256 = 'x'; },
  'overlap decision removed': draft => { delete draft.overlapDecision.omitted.VEGAMÓT; },
  'runtime activated': draft => { draft.visibleInLanguageOptions = true; },
})) {
  test('rejects ' + name, () => {
    const draft = structuredClone(source);
    mutate(draft);
    assert.throws(() => checkSource(draft));
  });
}

