const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-48.json');
function applyNativeGrammarClues(bank){
 const rows=new Map(source.entries.map(r=>[r.entryId,r]));assert.equal(rows.size,111);
 const tail=t=>t.slice(t.indexOf('\n')+1);let count=0;
 const entries=bank.entries.map(e=>{
  const r=rows.get(e.entryId);if(!r)return e;count++;
  assert.equal(e.exerciseType,'grammar-completion');assert.ok(!e.supportClueKey);
  assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);
  assert.ok(!e.hintTranslations?.nb,e.entryId+' already has Norwegian clues');
  assert.equal(tail(r.hint),tail(e.hint));assert.equal(tail(r.vagueHint),tail(e.vagueHint));
  assert.notEqual(r.hint,r.vagueHint);
  return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:r.hint,vagueHint:r.vagueHint}}};
 });assert.equal(count,111);
 return require('./norwegian-bokmal-49.cjs').applyOrdinaryVocabulary({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const r of source.entries){
  const e=bank.entries.find(e=>e.entryId===r.entryId),pair=exerciseHint(bank,e,'nb');
  assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);
  assert.equal(pair.hint,r.hint);assert.equal(pair.vagueHint,r.vagueHint);
 }
 console.log({reviewedNativeGrammar:111,realBokmalClueLookups:111,newExercises:0});
}
module.exports={applyNativeGrammarClues};
