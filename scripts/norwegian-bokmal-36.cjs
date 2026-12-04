const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-36.json');
function applySwedishTenseClues(bank){
 const rows=new Map(source.rows.map(r=>[r.entryId,r]));let count=0;
 const entries=bank.entries.map(e=>{
  const row=rows.get(e.entryId);if(!row)return e;
  assert.equal(e.language,'sv');assert.equal(e.acceptedAnswers[0],row.expectedAnswer);
  assert.ok(e.vagueHint.endsWith(row.sourcePrompt));assert.ok(e.hint.includes('— '+row.form+'.'));
  assert.ok(!e.hintTranslations?.nb);count++;
  return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:row.hint,vagueHint:row.vagueHint}}};
 });assert.equal(count,20);return require('./norwegian-bokmal-37.cjs').applyMeaningClueSets({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const row of source.rows){const e=bank.entries.find(e=>e.entryId===row.entryId),p=exerciseHint(bank,e,'nb');assert.equal(e.acceptedAnswers[0],row.expectedAnswer);assert.ok(e.vagueHint.endsWith(row.sourcePrompt));assert.equal(p.hint,row.hint);assert.equal(p.vagueHint,row.vagueHint);}
 console.log({reviewedSwedishTenseClues:20,actualBokmalClueLookups:20,swedishAnswersAndPromptsPreserved:true});
}
module.exports={applySwedishTenseClues};
