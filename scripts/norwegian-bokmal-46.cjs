const assert=require('node:assert/strict'),fs=require('node:fs');
const sources=[require('../content/source/norwegian-bokmal-46.json'),require('../content/source/norwegian-bokmal-47.json')];
function applyParticleAndPronounClueSets(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 const clueSets={...bank.clueSets};
 for(const [i,source] of sources.entries()){
  assert.equal(Object.keys(source.clueSets).length,[40,35][i]);assert.equal(source.entries.length,[200,360][i]);
  for(const [key,row] of Object.entries(source.clueSets)){
   const existing=clueSets[key];assert.ok(existing,key);assert.ok(!existing.nb,key);
   assert.deepEqual(existing.en,row.expectedEnglish,key);
   assert.ok(row.hint&&row.vagueHint&&row.hint!==row.vagueHint,key);
   const reviewed=source.entries.filter(e=>e.supportClueKey===key).map(e=>e.entryId).sort();
   const current=bank.entries.filter(e=>e.supportClueKey===key).map(e=>e.entryId).sort();
   assert.deepEqual(current,reviewed,key+' complete context coverage');
   clueSets[key]={...existing,nb:{hint:row.hint,vagueHint:row.vagueHint}};
  }
  for(const row of source.entries){
   const e=byId.get(row.entryId);assert.ok(e,row.entryId);
   assert.equal(e.supportClueKey,row.supportClueKey);assert.equal(e.acceptedAnswers[0],row.expectedAnswer);
   assert.equal(e.exercisePrompt,row.expectedPrompt);
  }
 }
 return require('./norwegian-bokmal-48.cjs').applyNativeGrammarClues({...bank,clueSets});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const source of sources)for(const row of source.entries){
  const e=bank.entries.find(e=>e.entryId===row.entryId),expected=source.clueSets[row.supportClueKey],pair=exerciseHint(bank,e,'nb');
  assert.equal(e.acceptedAnswers[0],row.expectedAnswer);assert.equal(e.exercisePrompt,row.expectedPrompt);
  assert.equal(pair.hint,expected.hint+'\n'+row.expectedPrompt);
  assert.equal(pair.vagueHint,expected.vagueHint+'\n'+row.expectedPrompt);
  assert.notEqual(pair.hint,pair.vagueHint);
 }
 console.log({reviewedClueSets:75,realBokmalClueLookups:560,newExercises:0});
}
module.exports={applyParticleAndPronounClueSets};
