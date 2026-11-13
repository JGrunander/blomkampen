const assert=require('node:assert/strict'),source=require('../content/source/danish-131.json');
function apply(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 for(const row of source.rows){
  const entry=byId.get(row.entryId);assert.deepEqual(entry,row.originalEntry,'Unreviewed entry change '+row.entryId);
  assert.deepEqual(bank.clueSets[row.originalSupportClueKey],row.originalClueSet,'Unreviewed shared clues '+row.entryId);
  assert(!bank.clueSets[row.newSupportClueKey],'Duplicate clue key '+row.newSupportClueKey);
  bank.clueSets[row.newSupportClueKey]={...structuredClone(row.originalClueSet),da:{...row.danishPair}};
  entry.supportClueKey=row.newSupportClueKey;
  entry.vagueHint=row.danishPair.vagueHint+'\n'+entry.exercisePrompt;
 }
 return bank;
}
module.exports={apply};
