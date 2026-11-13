const assert = require('node:assert/strict');
const source = require('../content/source/norwegian-legacy-nursery-clues-02.json');
function apply(bank) {
 const byId = new Map(bank.entries.map(e => [e.entryId,e]));
 const seen = new Set();
 for (const group of source.groups) for (const checked of group.entries) {
  assert.ok(!seen.has(checked.entryId), 'Duplicate reviewed ID: '+checked.entryId);seen.add(checked.entryId);
  const entry = byId.get(checked.entryId);
  assert.ok(entry, checked.entryId);
  assert.equal(entry.conceptId, group.conceptId, checked.entryId);
  assert.equal(entry.language, checked.language, checked.entryId);
  assert.deepEqual(entry.acceptedAnswers, checked.acceptedAnswers, checked.entryId);
  const existing=entry.hintTranslations?.nb;
  assert.ok(!existing || JSON.stringify(existing)===JSON.stringify(group.pair), 'Unreviewed Bokmål conflict: '+checked.entryId);
  entry.hintTranslations={...entry.hintTranslations,nb:{...group.pair}};
 }
 assert.equal(seen.size,12);
 return bank;
}
module.exports={apply};
