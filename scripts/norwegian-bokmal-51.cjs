const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-51.json');
function applyNounMeaningLinks(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 const rows=new Map(source.entries.map(r=>[r.entryId,r]));assert.equal(rows.size,224);
 const entries=bank.entries.map(e=>{
  const r=rows.get(e.entryId);if(!r)return e;
  assert.equal(e.exerciseType,'vocabulary');assert.ok(!e.exerciseKey);assert.notEqual(e.language,'nb');
  assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.conceptId,r.expectedConceptId);
  assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,r.expectedVagueHint);
  const t=byId.get(r.targetEntryId);assert.ok(t,r.targetEntryId);assert.equal(t.language,'nb');
  assert.equal(t.exerciseType,'vocabulary');assert.ok(!t.exerciseKey);assert.equal(t.acceptedAnswers[0],r.expectedTargetAnswer);
  assert.equal(t.hint,r.expectedTargetHint);assert.equal(t.vagueHint,r.expectedTargetVagueHint);
  assert.ok(!e.translationEntryIds?.nb,r.entryId+' already linked');
  return {...e,translationEntryIds:{...e.translationEntryIds,nb:t.entryId}};
 });return require('./norwegian-bokmal-52.cjs').applyNativeAgreement({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs'),{exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 for(const r of source.entries){
  const e=bank.entries.find(e=>e.entryId===r.entryId),pair=exerciseHint(bank,e,'nb');
  assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.hint,r.expectedHint);assert.equal(e.vagueHint,require('../content/source/norwegian-bokmal-52.json').entries.find(p=>p.entryId===e.entryId)?.vagueHint??r.expectedVagueHint);
  assert.equal(equivalentEntry(bank,e,'nb')?.entryId,r.targetEntryId);
  assert.equal(pair.hint,r.expectedTargetHint);assert.equal(pair.vagueHint,r.expectedTargetVagueHint);
 }
 console.log({reviewedMeaningLinks:224,realBokmalClueLookups:224,newWords:0});
}
module.exports={applyNounMeaningLinks};
