'use strict';
// New ordinary words with their own clues: add a row to content/source/added-words.json.
// The word joins the meaning (concept) of an already published word, its peer, and
// shares its categories. Its level is listed in src/content/word-levels.json.
const assert = require('node:assert/strict');
const path = require('node:path');

const KEYS = ['entryId', 'peer', 'language', 'word', 'hint', 'vagueHint', 'level', 'alsoAccepted'];
const words = text => text.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

function apply(bank, rows = require(path.join(__dirname, '../content/source/added-words.json'))) {
  const byId = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  for (const row of rows) {
    const peer = byId.get(row.peer), answers = [row.word, ...(row.alsoAccepted ?? [])];
    assert(Object.keys(row).every(key => KEYS.includes(key)), 'Unknown field for added word: ' + row.entryId);
    assert(peer?.exerciseType === 'vocabulary' && peer.reviewStatus === 'published', 'Added word without a published peer: ' + row.entryId);
    assert(peer.language !== row.language && !byId.has(row.entryId), 'Added word already exists: ' + row.entryId);
    assert(!bank.entries.some(entry => entry.language === row.language && entry.conceptId === peer.conceptId && entry.exerciseType === 'vocabulary' && entry.reviewStatus === 'published'),
      'The meaning already has a word in this language: ' + row.entryId);
    assert(['easy', 'medium', 'hard'].includes(row.level) && row.hint?.trim() && row.vagueHint?.trim() && row.hint !== row.vagueHint, 'Incomplete added word: ' + row.entryId);
    for (const answer of answers) for (const clue of [row.hint, row.vagueHint]) {
      assert(!` ${words(clue).join(' ')} `.includes(` ${words(answer).join(' ')} `), `The clue gives away ${answer}: ${row.entryId}`);
    }
    const entry = {
      entryId: row.entryId, conceptId: peer.conceptId, language: row.language, categoryIds: [...peer.categoryIds],
      displayWord: row.word, acceptedAnswers: answers, hint: row.hint, vagueHint: row.vagueHint,
      difficulty: row.level === 'hard' ? 'hard' : 'easy', exerciseType: 'vocabulary', reviewStatus: 'published',
      inputAlphabetId: row.language, partOfSpeech: peer.partOfSpeech,
    };
    // Reuse the peer's reviewed clues in the other languages, so the word can be
    // played with every clue language. The peer supplies its own language itself.
    const { [row.language]: _own, ...translations } = peer.hintTranslations ?? {};
    if (Object.keys(translations).length) entry.hintTranslations = structuredClone(translations);
    bank.entries.push(entry); byId.set(entry.entryId, entry);
  }
  return bank;
}
module.exports = { apply };
