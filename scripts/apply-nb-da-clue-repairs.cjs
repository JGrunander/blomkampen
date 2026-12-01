const assert = require('node:assert/strict');
const groups = require('../content/source/nb-da-clue-repairs.json');

function apply(bank) {
  const entries = new Map(bank.entries.map(entry => [entry.entryId, entry]));
  // These native Bokmål clues contained the answer as a whole word.
  const repairs = [
    ['sync.nb.49.001', 'hint', 'Som har liten størrelse.', 'Som tar lite plass sammenlignet med andre av samme slag.'],
    ['geo.country.IE.sv.nb', 'vagueHint', 'Landet dekker mesteparten av den grønne øya der Nord-Irland ligger i nordøst.', 'Landet dekker mesteparten av en grønn øy vest for Storbritannia.'],
  ];
  for (const [id, field, previous, replacement] of repairs) {
    const entry = entries.get(id);
    assert.ok(entry?.language === 'nb' && [previous, replacement].includes(entry[field]), id);
    entry[field] = replacement;
  }
  for (const {conceptId, language, hint, vagueHint, entryIds} of groups) {
    for (const id of entryIds) {
      const entry = entries.get(id);
      assert.equal(entry?.conceptId, conceptId, id);
      const pair = {hint, vagueHint};
      if (entry.hintTranslations?.[language]) {
        assert.deepEqual(entry.hintTranslations[language], pair, id);
      } else {
        entry.hintTranslations = {...entry.hintTranslations, [language]: pair};
      }
    }
  }
}
module.exports = {apply};
