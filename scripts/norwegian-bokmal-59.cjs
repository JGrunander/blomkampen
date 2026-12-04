const assert=require('node:assert/strict'),fs=require('node:fs');
const s=require('../content/source/norwegian-bokmal-59.json');
const {loadTS}=require('./content-tools.cjs'),{exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
function reviewScope(bank){
 const byId=new Map(bank.entries.map(e=>[e.entryId,e]));const counts={archivedNursery:0,sourceLanguageForms:0,openLiveMeaningCases:0,resolvedContextCases:0};
 for(const r of s.entries){const e=byId.get(r.entryId);assert.ok(e);assert.equal(e.language,r.language);assert.equal(e.acceptedAnswers[0],r.expectedAnswer);assert.equal(e.exerciseType,r.expectedType);assert.deepEqual(e.categoryIds,r.expectedCategories);
  if(r.classification==='archived-nursery-word'){assert.ok(e.categoryIds.includes('legacy-4261726e7669736f72'));assert.notEqual(e.exerciseType,'nursery-lyric');counts.archivedNursery++;}
  else{assert.equal(r.classification,'source-language-inflected-exercise');assert.equal(e.hint,r.expectedNativeHint);assert.equal(e.vagueHint,r.expectedNativeVagueHint);const p=exerciseHint(bank,e,'nb');assert.equal(p.hint,r.expectedBokmalClue.hint);assert.equal(p.vagueHint,r.expectedBokmalClue.vagueHint);assert.notEqual(p.hint,p.vagueHint);assert.ok(!equivalentEntry(bank,e,'nb'));counts.sourceLanguageForms++;}
 }
 for(const r of s.remainingLiveMeaningReview){const e=byId.get(r.entryId);assert.ok(e);assert.equal(e.acceptedAnswers[0],r.expectedAnswer);const revised=require('../content/source/norwegian-bokmal-63.json').entries.find(x=>x.entryId===r.entryId)?.pairs[e.language];assert.equal(e.hint,revised?.hint??r.expectedNativeHint);assert.equal(e.vagueHint,revised?.vagueHint??r.expectedNativeVagueHint);assert.ok(byId.has(r.relatedBokmalEntryId));const link=require('../content/source/norwegian-bokmal-65.json').links.find(x=>x.entryId===e.entryId);assert.equal(equivalentEntry(bank,e,'nb')?.entryId,link.targetEntryId);assert.ok(exerciseHint(bank,e,'nb')?.vagueHint);counts.resolvedContextCases++;}
 assert.equal(counts.archivedNursery,143);assert.equal(counts.sourceLanguageForms,59);assert.equal(counts.openLiveMeaningCases,0);assert.equal(counts.resolvedContextCases,3);return counts;
}
if(require.main===module)console.log(reviewScope(JSON.parse(fs.readFileSync('src/content/published.json'))));
module.exports={reviewScope};
