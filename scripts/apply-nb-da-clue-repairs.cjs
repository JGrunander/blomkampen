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
  // Apply the reviewed #82 wording after the historical Danish source snapshots.
  const danishRepairs = [
    ['danish.vocabulary.0096', 'de', 'hint',
      'Süße Leckereien wie Bonbons oder Fruchtgummi.',
      'Kleine Leckereien aus Zucker, oft einzeln verpackt.'],
    ['danish.vocabulary.0106', 'en', 'vagueHint',
      'Dry one of these and it can become a raisin.',
      'It can be enjoyed fresh from a bunch or dried into a sweet snack.'],
    ['danish.vocabulary.0273', 'fr', 'hint',
      'Pause pendant laquelle les élèves peuvent jouer.',
      'Court moment entre deux cours où les élèves peuvent se détendre ou jouer.'],
  ];
  for (const [id, language, field, previous, replacement] of danishRepairs) {
    const entry = entries.get(id);
    const pair = entry?.hintTranslations?.[language];
    assert.ok(entry?.language === 'da' && pair && [previous, replacement].includes(pair[field]), id);
    pair[field] = replacement;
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
