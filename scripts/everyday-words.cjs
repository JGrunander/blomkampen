'use strict';
// Common words that were missing from Blomkampen (30 December 2026). Each row in
// content/source/everyday-words.json is one meaning with its own word and clues in Swedish and English.
// Two themes came with them; words that were already in the game join the themes too.
const assert = require('node:assert/strict');
const path = require('node:path');
const source = name => require(path.join(__dirname, '../content/source', name));
const words = text => text.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const LANGUAGES = ['sv', 'en'];
const entryId = (row, language) => `everyday.${row.id}.${language}`;

/** The languages where the meaning is new. A row that joins an existing word only adds the other language. */
const newLanguages = (row, byId) => LANGUAGES.filter(language => byId.get(row.joins)?.language !== language);

function apply(bank, rows = source('everyday-words.json'), themes = source('everyday-themes.json')) {
  for (const { id, labels } of themes) {
    assert(!bank.categories.some(category => category.id === id), 'The theme already exists: ' + id);
    bank.categories.push({ id, labels, filterKey: 'id:' + id });
  }
  const byId = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  const categories = new Set(bank.categories.map(category => category.id));
  for (const row of rows) {
    const peer = row.joins && byId.get(row.joins);
    assert(!row.joins || peer?.exerciseType === 'vocabulary', 'Nothing to join: ' + row.id);
    assert(categories.has(row.category), 'Unknown category: ' + row.id);
    for (const language of newLanguages(row, byId)) {
      const { word, hint, vagueHint, level } = row[language], id = entryId(row, language);
      assert(!byId.has(id) && word === word.toUpperCase(), 'Wrong word: ' + id);
      assert(['easy', 'medium', 'hard'].includes(level) && hint?.trim() && vagueHint?.trim() && hint !== vagueHint, 'Incomplete word: ' + id);
      for (const clue of [hint, vagueHint]) assert(!` ${words(clue).join(' ')} `.includes(` ${words(word).join(' ')} `), 'The clue gives the word away: ' + id);
      // The older difficulty field is shared by every meaning of a word. The level itself is in word-levels.json.
      const difficulty = bank.entries.find(entry => entry.language === language && entry.displayWord === word && entry.exerciseType === 'vocabulary')?.difficulty
        ?? (level === 'hard' ? 'hard' : 'easy');
      const entry = { entryId: id, conceptId: peer?.conceptId ?? 'everyday.' + row.id, language, categoryIds: [row.category],
        displayWord: word, acceptedAnswers: [word], hint, vagueHint, difficulty,
        exerciseType: 'vocabulary', reviewStatus: 'published', inputAlphabetId: language, partOfSpeech: row.partOfSpeech };
      bank.entries.push(entry); byId.set(id, entry);
    }
  }
  for (const { id, words: also } of themes) for (const language of LANGUAGES) for (const word of also[language]) {
    const found = bank.entries.filter(entry => entry.language === language && entry.displayWord === word && entry.exerciseType === 'vocabulary'
      && entry.reviewStatus === 'published' && ['nature', 'legacy-53616b6572', 'legacy-48656d6d61'].includes(entry.categoryIds[0]) && !entry.categoryIds.includes(id));
    assert(found.length, `No published ${language} word for the theme ${id}: ${word}`);
    for (const entry of found) entry.categoryIds = [...entry.categoryIds, id];
  }
  return bank;
}
module.exports = { apply, entryId, newLanguages };
