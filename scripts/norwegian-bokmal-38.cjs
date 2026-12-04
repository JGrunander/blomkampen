const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-38.json');
function applyRemainingClues(bank){
 const rows=new Map(source.clues.map(r=>[r.entryId,r]));const correction=source.serbianCorrection;
 const entries=bank.entries.map(e=>{
  const row=rows.get(e.entryId);
  if(row){assert.equal(e.acceptedAnswers[0],row.expectedAnswer);assert.ok(!e.hintTranslations?.nb);return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:row.hint,vagueHint:row.vagueHint}}};}
  if(e.entryId===correction.entryId){assert.equal(e.acceptedAnswers[0],correction.expectedAnswer);assert.equal(e.hint,correction.expectedHint);assert.equal(e.vagueHint,correction.expectedVagueHint);return {...e,hint:correction.hint,vagueHint:correction.vagueHint};}
  return e;
 });return require('./norwegian-bokmal-39.cjs').applyAdditionalMeaningClueSets({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const row of source.clues){const e=bank.entries.find(e=>e.entryId===row.entryId),p=exerciseHint(bank,e,'nb');assert.equal(e.acceptedAnswers[0],row.expectedAnswer);assert.equal(p.hint,row.hint);assert.equal(p.vagueHint,row.vagueHint);}
 const e=bank.entries.find(e=>e.entryId===source.serbianCorrection.entryId);assert.equal(e.hint,source.serbianCorrection.hint);assert.equal(e.vagueHint,source.serbianCorrection.vagueHint);
 console.log({realBokmalClueLookups:10,nativeSerbianCorrection:true,newExercises:0});
}
module.exports={applyRemainingClues};
