const assert=require('node:assert/strict'),fs=require('node:fs');
const source=require('../content/source/norwegian-bokmal-35.json');
function applyMeaningAndLyricReview(bank){
 const aliases=new Map(source.aliases.map(a=>[a.sourceEntryId,a]));
 const lyrics=new Map(source.lyricClues.map(a=>[a.entryId,a]));
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));
 const entries=bank.entries.map(e=>{
  const a=aliases.get(e.entryId),p=lyrics.get(e.entryId);
  if(!a&&!p)return e;
  assert.equal(e.acceptedAnswers[0],(a??p).expectedSourceAnswer??p.expectedAnswer);
  assert.ok(!e.hintTranslations?.nb,e.entryId);
  if(p){assert.equal(e.exerciseType,'nursery-lyric');return {...e,hintTranslations:{...e.hintTranslations,nb:{hint:p.hint,vagueHint:p.vagueHint}}};}
  const target=byId.get(a.targetEntryId);
  assert.equal(target?.language,'nb');assert.equal(target.exerciseType,'vocabulary');
  assert.equal(target.acceptedAnswers[0],a.expectedTargetAnswer);
  assert.equal(e.exerciseType,'vocabulary');assert.ok(!e.exerciseKey&&!target.exerciseKey);
  return {...e,translationEntryIds:{...e.translationEntryIds,nb:target.entryId},hintTranslations:{...e.hintTranslations,nb:{hint:target.hint,vagueHint:target.vagueHint}}};
 });
 return require('./norwegian-bokmal-36.cjs').applySwedishTenseClues({...bank,entries});
}
if(require.main===module){
 const {loadTS}=require('./content-tools.cjs');
 const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
 const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
 let checks=0;
 for(const a of source.aliases){const e=bank.entries.find(e=>e.entryId===a.sourceEntryId),t=bank.entries.find(e=>e.entryId===a.targetEntryId);assert.equal(equivalentEntry(bank,e,'nb')?.entryId,t.entryId);const p=exerciseHint(bank,e,'nb');assert.equal(p.hint,t.hint);assert.equal(p.vagueHint,t.vagueHint);checks++;}
 for(const row of source.lyricClues){const e=bank.entries.find(e=>e.entryId===row.entryId);assert.equal(e.acceptedAnswers[0],row.expectedAnswer);const p=exerciseHint(bank,e,'nb');assert.equal(p.hint,row.hint);assert.equal(p.vagueHint,row.vagueHint);assert.notEqual(p.hint,p.vagueHint);checks++;}
 console.log({reviewedMeaningLinks:source.aliases.length,nativeLyricClues:source.lyricClues.length,realBokmalClueLookups:checks,newDuplicateEntries:0});
}
module.exports={applyMeaningAndLyricReview};
