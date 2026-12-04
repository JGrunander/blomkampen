const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');
const sourcePath='content/source/finnish-swedish-sign-clues-01.json';
const reviewPath='src/content/reviews/finnish-continuation-02-2026-11-06.json';
const reportPath='docs/content-review/finnish-swedish-sign-clues-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
assert.equal(Object.keys(source.wordSigns).length,6);
assert.equal(source.letters.length,29);
assert.equal(new Set(source.letters).size,29);
const pairFor=entry=>{
  if(entry.exerciseType==='swedish-sign'){const pair=source.wordSigns[entry.conceptId];assert.ok(pair,entry.conceptId);assert.equal(entry.acceptedAnswers[0],pair.answer);return {hint:pair.hint,vagueHint:pair.vagueHint};}
  assert.equal(entry.exerciseType,'swedish-fingerspelling');assert.ok(source.letters.includes(entry.acceptedAnswers[0]));assert.equal(entry.conceptId,'sign.shared.sv-handalphabet.'+entry.acceptedAnswers[0]);return source.fingerspelling;
};
if(process.argv[2]==='apply'){
  const bank=readReviewedBank();const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const entries=bank.entries.filter(entry=>entry.exerciseType==='swedish-sign'||entry.exerciseType==='swedish-fingerspelling');
  assert.equal(entries.length,315);assert.equal(new Set(entries.map(entry=>entry.conceptId)).size,35);
  for(const entry of entries){
    assert.ok(!entry.hintTranslations?.fi,entry.entryId);
    const pair=pairFor(entry);assert.ok(pair.hint&&pair.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);
    const previous=review.patches[entry.entryId];if(previous)assert.equal(previous.expectedAnswer,entry.acceptedAnswers[0]);
    review.patches[entry.entryId]={expectedAnswer:entry.acceptedAnswers[0],changes:{...previous?.changes,hintTranslations:{...entry.hintTranslations,...previous?.changes?.hintTranslations,fi:pair}}};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
  console.log('Added Finnish direct and indirect clues to 315 Swedish sign/fingerspelling entries');
}else{
  const bank=readReviewedBank();const {exerciseHint}=loadTS('src/content/exercises.ts');
  const entries=bank.entries.filter(entry=>entry.exerciseType==='swedish-sign'||entry.exerciseType==='swedish-fingerspelling');
  let lookups=0;for(const entry of entries){const pair=exerciseHint(bank,entry,'fi');assert.deepEqual(pair,pairFor(entry));assert.notEqual(pair.hint,pair.vagueHint);lookups++;}
  const result={reviewedSignConcepts:35,wordSignConcepts:6,fingerspellingLetters:29,patchedEntries:315,actualFinnishLookups:lookups,completeForSwedishSignSupport:true,complete:false,review:'AI editorial review; no external native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
