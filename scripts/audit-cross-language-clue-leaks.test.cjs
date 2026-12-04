'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { exactAnswerInText, auditExplicitCrossLanguageClues } = require('./audit-cross-language-clue-leaks.cjs');

const entry = (id, language, answer, hintTranslations, reviewStatus = 'published') => ({
  entryId: id, language, acceptedAnswers: [answer], hintTranslations, reviewStatus
});

test('finds an exact answer in another language, for both clue types', () => {
  const result = auditExplicitCrossLanguageClues({entries: [
    entry('olive', 'en', 'OLIVE', {de: {hint: 'Ein Grünton wie eine unreife Olive.', vagueHint: 'Eine gelbgrüne Farbe.'}}),
    entry('grape', 'fr', 'RAISIN', {en: {hint: 'A fruit growing in bunches.', vagueHint: 'It can become a raisin.'}}),
    entry('iceland', 'sv', 'ISLAND', {en: {hint: 'A North Atlantic country.', vagueHint: 'On this island, ice meets volcanoes.'}})
  ]});
  assert.deepEqual(result.hits.map(h => [h.entryId, h.clueLanguage, h.kind]), [
    ['olive', 'de', 'hint'], ['grape', 'en', 'vagueHint'], ['iceland', 'en', 'vagueHint']
  ]);
  assert.equal(result.checkedTranslatedPairs, 3);
  assert.equal(result.checkedTexts, 6);
});

test('recognizes accents, whole words and punctuation without substrings', () => {
  assert.equal(exactAnswerInText('La réponse est ÉCRIT.', 'écrit'), true);
  assert.equal(exactAnswerInText('Le texte est déjà réécrit.', 'écrit'), false);
  assert.equal(exactAnswerInText('olive oil', 'OLIVE'), true);
  assert.equal(exactAnswerInText('olivengrøn', 'OLIVE'), false);
  assert.equal(exactAnswerInText('du mot BONBONS!', 'bonbons'), true);
  assert.equal(exactAnswerInText('gummibonbons', 'bonbons'), false);
});

test('does not infer unpublished, native, or implicit fallback clues', () => {
  const report = auditExplicitCrossLanguageClues({entries: [
    entry('draft', 'fr', 'BONBONS', {de: {hint: 'Bonbons', vagueHint: 'Bonbons!'}}, 'draft'),
    entry('native', 'en', 'OLIVE', {en: {hint: 'Olive', vagueHint: 'Olive'} }),
    entry('short', 'en', 'PAW', {de: {hint: 'paw', vagueHint: 'A limb.'}}),
    entry('fallback', 'sv', 'ISLAND', {})
  ]});
  assert.equal(report.hits.length, 0);
  assert.equal(report.checkedTranslatedPairs, 1);
  assert.equal(report.publishedEntries, 3);
});

test('supports alternative answers and ignores case; never edits the input', () => {
  const e = entry('alternate', 'en', 'COLOR', {fr: {hint: 'Une couleur ou une teinte.', vagueHint: 'Pense à COLOR.'}});
  e.acceptedAnswers.push('COLOUR');
  const before = JSON.stringify(e);
  const report = auditExplicitCrossLanguageClues({entries: [e]});
  assert.deepEqual(report.hits.map(h => h.answer), ['COLOR']);
  assert.equal(JSON.stringify(e), before);
});

test('rejects malformed bank input', () => {
  assert.throws(() => auditExplicitCrossLanguageClues({}), TypeError);
});


test('French punctuation variants are equivalent in accepted answers and translated clues', () => {
  for (const apostrophe of ["'", '’', '‘', 'ʼ', '＇']) {
    assert.equal(exactAnswerInText('The sign says l' + apostrophe + 'avion.', "L'AVION"), true);
    assert.equal(exactAnswerInText("L'AVION", 'l' + apostrophe + 'avion'), true);
  }
});

test('apostrophe normalization preserves word boundaries and existing accent checks', () => {
  assert.equal(exactAnswerInText("Sur-l’avionneur", "L'AVION"), false);
  assert.equal(exactAnswerInText("C'est l'avionnette", "L'AVION"), false);
  assert.equal(exactAnswerInText("La réponse est ÉCRIT.", 'E\u0301CRIT'), true);
  assert.equal(exactAnswerInText('Le texte est déjà réécrit.', 'écrit'), false);
});

test('finds alternative accepted answers with curly quotes without mutating the bank', () => {
  const e = entry('french-apostrophe', 'fr', "L'AVION", {
    en: { hint: 'An aircraft.', vagueHint: 'The sign says l’avion.' }
  });
  e.acceptedAnswers.push('AÉRONEF');
  const before = JSON.stringify(e);
  const report = auditExplicitCrossLanguageClues({ entries: [e] });
  assert.deepEqual(report.hits.map(h => [h.entryId, h.answer, h.kind]),
    [['french-apostrophe', "L'AVION", 'vagueHint']]);
  assert.equal(JSON.stringify(e), before);
});
