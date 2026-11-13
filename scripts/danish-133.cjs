const assert=require('node:assert/strict'),source=require('../content/source/danish-133.json');
function apply(bank){
 const entries=new Map(bank.entries.map(e=>[e.entryId,e]));
 for(const change of source.changes){
  const entry=entries.get(change.entryId);assert(entry,change.entryId);
  assert.equal(entry.language,change.language);assert.equal(entry.conceptId,change.conceptId);
  assert.deepEqual(entry.acceptedAnswers,change.acceptedAnswers);
  assert.deepEqual(entry.hintTranslations?.da,change.before,'Unreviewed Danish clue change '+change.entryId);
  entry.hintTranslations={...entry.hintTranslations,da:{...change.after}};
 }
 return bank;
}
module.exports={apply};
