const assert=require('node:assert/strict'),source=require('../content/source/norwegian-bokmal-72.json');
function applySourceTitleSupport(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));assert.equal(source.entries.length,311);
 for(const r of source.entries){const e=byId.get(r.entryId);assert.notEqual(e.language,'nb');assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);assert.equal(e.hintTranslations?.nb,undefined);assert.notEqual(r.hint,r.vagueHint);
  for(const text of [r.hint,r.vagueHint])assert.ok(!text.toUpperCase().includes(r.expectedAnswer),r.entryId+' leaked its answer');
  e.hintTranslations={...e.hintTranslations,nb:{hint:r.hint,vagueHint:r.vagueHint}};
 }return require('./norwegian-bokmal-73.cjs').applyBookFilmSourceSupport(bank);
}
module.exports={applySourceTitleSupport};
