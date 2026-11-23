'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = require('../content/source/icelandic-253.json');

const locales = ['sv', 'en', 'sr', 'de', 'es', 'zh-Hans', 'ja', 'ko', 'fr', 'fi', 'nb', 'da', 'is'];
const expected = [
  ['SNJÓBOLTI', 'hand-packed-snow-ball', 'masculine', 'medium', 'legacy-53616b6572'],
  ['SIPPUBAND', 'jumping-rope', 'neuter', 'medium', 'legacy-53616b6572'],
  ['BOLTAVÖLLUR', 'marked-ball-games-court', 'masculine', 'hard', 'legacy-53706f7274'],
  ['SANDMÓT', 'sand-shaping-mould-toy', 'neuter', 'medium', 'legacy-53616b6572'],
  ['VETTLINGUR', 'warm-mitten-clothing', 'masculine', 'medium', 'legacy-4b6cc3a4646572'],
];
const classes = {
  masculine: 'karlkynsnafnorð',
  feminine: 'kvenkynsnafnorð',
  neuter: 'hvorugkynsnafnorð',
};

function checkRow(row, index) {
  const [answer, concept, gender, difficulty, category] = expected[index];
  assert.equal(row.entryId, 'is.ordinary.253.' + String(index + 1).padStart(2, '0'));
  assert.equal(row.conceptId, 'ordinary.common.' + concept);
  assert.deepEqual(row.acceptedAnswers, [answer]);
  assert.equal(row.displayWord, answer);
  assert([...answer].every(letter => source.alphabet.includes(letter)));
  assert.equal(row.language, 'is');
  assert.equal(row.exerciseType, 'vocabulary');
  assert.equal(row.partOfSpeech, 'noun');
  assert.equal(row.grammaticalGender, gender);
  assert.equal(row.grammaticalNumber, 'singular');
  assert.equal(row.level, difficulty);
  assert(row.levelReason.trim());
  assert.deepEqual(row.categoryIds, [category]);

  const fact = row.dictionary;
  assert.equal(fact.primaryLemmaGenderEvidenceRead, true);
  assert.equal(fact.primaryNominativeCellRead, true);
  assert.equal(fact.observedClass, classes[gender]);
  assert.equal(fact.observedHeadword, answer.toLocaleLowerCase('is-IS'));
  assert.equal(fact.observedIndefiniteNominativeSingular, fact.observedHeadword);
  assert.equal(fact.fullDictionarySenseRead, false);
  assert.equal(fact.independentNativeAcceptance, false);
  assert.match(fact.retrievedHtmlSHA256, /^[a-f0-9]{64}$/u);
  const url = new URL(fact.primaryLemmaGenderEvidenceSource);
  assert.equal(url.origin, 'https://bin.arnastofnun.is');
  assert.equal(url.pathname, '/php_bin/ajaxleit2.php');
  assert.deepEqual([...url.searchParams], [['q', fact.observedHeadword]]);

  assert.deepEqual(row.originalPairEvidence.reviewedLocales, locales);
  assert.equal(row.originalPairEvidence.origin, 'original-model-authored');
  assert.equal(row.originalPairEvidence.independentNativeAcceptance, false);
  const pairs = { ...row.hintTranslations, is: row };
  assert.deepEqual(Object.keys(pairs), locales);
  for (const [locale, pair] of Object.entries(pairs)) {
    assert.notEqual(pair.hint, pair.vagueHint, locale);
    for (const clue of [pair.hint, pair.vagueHint]) {
      assert.equal(clue, clue.trim().normalize('NFC'));
      assert.match(clue, /[.!?。！？]$/u);
      const tokens = clue.toLocaleUpperCase('is-IS').match(/[\p{L}\p{M}]+/gu) ?? [];
      assert(!tokens.includes(answer), 'Answer appears in ' + locale + ' clue');
    }
  }
}

function checkSource(candidate) {
  assert.equal(candidate.id, 'icelandic253');
  assert.equal(candidate.stage, 'ordinary-source-candidate-not-runtime');
  assert.equal(candidate.publishedEntries, 0);
  assert.equal(candidate.visibleInLanguageOptions, false);
  assert.equal(candidate.semanticPairReview.independentNativeAcceptance, false);
  assert.equal(candidate.semanticPairReview.fullDictionarySenseAcceptance, false);
  assert.deepEqual(candidate.clueLocales, locales);
  assert.equal(candidate.stagedEntries, expected.length);
  assert.equal(candidate.rows.length, expected.length);
  assert.equal(candidate.sourcePairs, expected.length * locales.length);
  assert.equal(candidate.newNativePairs, expected.length);
  assert.equal(candidate.newAuthoredSupportPairs, expected.length * (locales.length - 1));
  assert.equal(candidate.semanticPairReview.modelAuthoredPairs, candidate.sourcePairs);
  for (const field of ['entryId', 'conceptId', 'displayWord']) {
    assert.equal(new Set(candidate.rows.map(row => row[field])).size, expected.length);
  }
  candidate.rows.forEach(checkRow);
}

test('draft source has 5 entries and 65 pairs with runtime disabled', () => checkSource(source));
for (const [index, row] of source.rows.entries()) {
  test(row.displayWord + ' has its intended sense, level, BÍN metadata and 13 clue pairs', () => checkRow(row, index));
}
for (const [name, mutate] of Object.entries({
  'missing Japanese pair': draft => { delete draft.rows[0].hintTranslations.ja; },
  'answer appears in Swedish direct clue': draft => { draft.rows[0].hintTranslations.sv.hint = 'SNJÓBOLTI.'; },
  'answer appears in Korean vague clue': draft => { draft.rows[2].hintTranslations.ko.vagueHint = '예: BOLTAVÖLLUR.'; },
  'same text at both hint levels': draft => { draft.rows[1].vagueHint = draft.rows[1].hint; },
  'different nominative spelling': draft => { draft.rows[1].dictionary.observedIndefiniteNominativeSingular = 'ranga-falli'; },
  'wrong word category': draft => { draft.rows[2].categoryIds = ['food']; },
  'duplicated notion': draft => { draft.rows[3].conceptId = draft.rows[2].conceptId; },
  'activation from draft': draft => { draft.visibleInLanguageOptions = true; },
})) {
  test('rejects ' + name, () => {
    const draft = structuredClone(source);
    mutate(draft);
    assert.throws(() => checkSource(draft));
  });
}
