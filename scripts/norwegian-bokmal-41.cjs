const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-41.json');
function applyAdjectiveMeaningClueSets(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 const clueSets={...bank.clueSets};
 for(const [key,row] of Object.entries(source.clueSets)){
  const existing=clueSets[key];assert.ok(existing,key);assert.ok(!existing.nb,key);
  assert.deepEqual(existing.en,row.expectedEnglish,key);
  assert.ok(row.hint&&row.vagueHint&&row.hint!==row.vagueHint,key);
  clueSets[key]={...existing,nb:{hint:row.hint,vagueHint:row.vagueHint}};
 }
 for(const row of source.entries){
  const e=byId.get(row.entryId);assert.ok(e,row.entryId);
  assert.equal(e.supportClueKey,row.supportClueKey);assert.equal(e.acceptedAnswers[0],row.expectedAnswer);
  assert.equal(e.exercisePrompt,row.expectedPrompt);
 }
 assert.equal(Object.keys(source.clueSets).length,131);
 return require('./norwegian-bokmal-42.cjs').applyKoreanSeasoningReview({...bank,clueSets});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const row of source.entries){
  const e=bank.entries.find(e=>e.entryId===row.entryId),expected=row.entryId===require('../content/source/norwegian-bokmal-42.json').entryId ? require('../content/source/norwegian-bokmal-42.json').clues.nb : source.clueSets[row.supportClueKey],pair=exerciseHint(bank,e,'nb');
  assert.equal(e.acceptedAnswers[0],row.expectedAnswer);assert.equal(e.exercisePrompt,row.expectedPrompt);
  const append=s=>row.expectedPrompt==='___'?(s.includes('___')?s:s+' ___'):s+'\n'+row.expectedPrompt;
  assert.equal(pair.hint,append(expected.hint));assert.equal(pair.vagueHint,append(expected.vagueHint));
  assert.notEqual(pair.hint,pair.vagueHint);
 }
 console.log({reviewedClueSets:Object.keys(source.clueSets).length,realBokmalClueLookups:source.entries.length,newExercises:0});
}
module.exports={applyAdjectiveMeaningClueSets};
