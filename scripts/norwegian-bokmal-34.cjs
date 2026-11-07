const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-34.json');
const pairFor=e=>{
 if(e.exerciseType==='swedish-sign'){
  const pair=source.wordSigns[e.conceptId];assert.ok(pair,e.entryId);
  assert.equal(pair.answer,e.acceptedAnswers[0]);
  return {hint:pair.hint,vagueHint:pair.vagueHint};
 }
 assert.equal(e.exerciseType,'swedish-fingerspelling');
 assert.ok(source.letters.includes(e.acceptedAnswers[0]));
 assert.equal(e.conceptId,'sign.shared.sv-handalphabet.'+e.acceptedAnswers[0]);
 return source.fingerspelling;
};
function applySwedishSignClues(bank){
 let count=0;
 const entries=bank.entries.map(e=>{
  if(!['swedish-sign','swedish-fingerspelling'].includes(e.exerciseType))return e;
  assert.ok(!e.hintTranslations?.nb,e.entryId);
  count++;
  return {...e,hintTranslations:{...e.hintTranslations,nb:pairFor(e)}};
 });
 assert.equal(count,315);
 return require('./norwegian-bokmal-35.cjs').applyMeaningAndLyricReview({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs');
 const {exerciseHint}=loadTS('src/content/exercises.ts');
 const b=JSON.parse(fs.readFileSync('src/content/published.json'));
 const entries=b.entries.filter(e=>['swedish-sign','swedish-fingerspelling'].includes(e.exerciseType));
 assert.equal(entries.length,315);
 assert.equal(new Set(entries.map(e=>e.conceptId)).size,35);
 for(const e of entries){
  const actual=exerciseHint(b,e,'nb'),expected=pairFor(e);
  assert.equal(actual.hint,expected.hint);
  assert.equal(actual.vagueHint,expected.vagueHint);
  assert.notEqual(actual.hint,actual.vagueHint);
 }
 console.log({swedishSignConcepts:35,wordSigns:6,alphabetLetters:29,actualBokmalClueLookups:315,swedishAnswersUnchanged:true});
}
module.exports={applySwedishSignClues};
