const assert = require('node:assert/strict');
const source = require('../content/source/danish-172.json');
function apply(bank) {
  for (const row of source.rows) {
    const entry = bank.entries.find(entry => entry.entryId === row.entryId);
    assert(entry && entry.language === 'da' && entry.displayWord === row.answer
      && entry.partOfSpeech === row.partOfSpeech && entry.exerciseType === 'vocabulary');
    assert.deepEqual(entry.hintTranslations[row.locale], row.before);
    entry.hintTranslations[row.locale] = {...row.after};
  }
  return bank;
}
module.exports = {apply};
