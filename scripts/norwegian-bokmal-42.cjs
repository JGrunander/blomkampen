const assert=require('node:assert/strict'),fs=require('node:fs');
const s=require('../content/source/norwegian-bokmal-42.json');
function applyKoreanSeasoningReview(bank){
 assert.deepEqual(Object.keys(s.clues).sort(),Object.keys(bank.languageVariants).sort());
 assert.ok(!bank.clueSets[s.newSupportClueKey]);let count=0;
 const entries=bank.entries.map(e=>{
  if(e.entryId!==s.entryId)return e;count++;
  assert.equal(e.acceptedAnswers[0],s.expectedAnswer);assert.equal(e.supportClueKey,s.expectedSupportClueKey);assert.equal(e.exercisePrompt,s.expectedPrompt);
  const append=t=>s.expectedPrompt==='___'?t+' ___':t+'\n'+s.expectedPrompt;
  return {...e,supportClueKey:s.newSupportClueKey,hint:append(s.clues.ko.hint),vagueHint:append(s.clues.ko.vagueHint)};
 });assert.equal(count,1);return require('./norwegian-bokmal-43.cjs').applyDeterminerClueSets({...bank,entries,clueSets:{...bank.clueSets,[s.newSupportClueKey]:s.clues}});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const b=JSON.parse(fs.readFileSync('src/content/published.json')),e=b.entries.find(e=>e.entryId===s.entryId);
 assert.equal(e.supportClueKey,s.newSupportClueKey);assert.equal(e.acceptedAnswers[0],s.expectedAnswer);
 const append=t=>s.expectedPrompt==='___'?t+' ___':t+'\n'+s.expectedPrompt;
 for(const [l,p] of Object.entries(s.clues)){const actual=exerciseHint(b,e,l);assert.equal(actual.hint,append(p.hint));assert.equal(actual.vagueHint,append(p.vagueHint));}
 console.log({koreanSeasoningClueLookups:11,oneExistingAnswerPreserved:true});
}
module.exports={applyKoreanSeasoningReview};
