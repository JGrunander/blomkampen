const assert=require('node:assert/strict'),source=require('../content/source/norwegian-bokmal-71.json');
function applyRemainingTitleClues(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));let count=0;
 for(const r of source.entries){const e=byId.get(r.entryId);assert.equal(e.language,'nb');assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);assert.equal(Object.keys(r.pairs).length,10);
  for(const [language,pair] of Object.entries(r.pairs)){assert.notEqual(language,'nb');assert.notEqual(pair.hint,pair.vagueHint);for(const text of Object.values(pair))assert.ok(!text.toUpperCase().includes(r.expectedAnswer),r.entryId+' leaked its answer');count++;}
  e.hintTranslations={...e.hintTranslations,...r.pairs};
 }assert.equal(count,320);
 return require('./norwegian-bokmal-72.cjs').applySourceTitleSupport(bank);
}
module.exports={applyRemainingTitleClues};
