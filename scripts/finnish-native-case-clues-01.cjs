const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');
const sourcePath='content/source/finnish-native-case-clues-01.json';
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const reportPath='docs/content-review/finnish-native-case-clues-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const languages=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
assert.deepEqual(Object.keys(source.directLead),languages);
assert.equal(source.entries.length,9);
assert.equal(new Set(source.entries.map(row=>row.entryId)).size,9);
const tail=text=>{const index=text.indexOf('\n');assert.ok(index>0);const value=text.slice(index+1);assert.ok(value.includes('___'));return value;};
const pairFor=(entry,row,language)=>({
  hint:source.directLead[language].replace('{noun}',row.noun)+'\n'+tail(entry.hint),
  vagueHint:row.vagueLead[language]+'\n'+tail(entry.vagueHint)
});
if(process.argv[2]==='apply'){
  const bank=readReviewedBank();const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  for(const row of source.entries){
    const entry=entries.get(row.entryId);assert.ok(entry);assert.equal(entry.language,'fi');assert.equal(entry.acceptedAnswers[0],row.answer);
    assert.deepEqual(Object.keys(row.vagueLead),languages);
    const previous=review.patches[row.entryId];if(previous)assert.equal(previous.expectedAnswer,row.answer);
    const translations={...entry.hintTranslations,...previous?.changes?.hintTranslations};
    for(const language of languages){assert.ok(!translations[language]);translations[language]=pairFor(entry,row,language);}
    review.patches[row.entryId]={expectedAnswer:row.answer,changes:{...previous?.changes,hintTranslations:translations}};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
  console.log('Added 81 reviewed clue pairs to nine Finnish case exercises');
}else{
  const bank=readReviewedBank();const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));const {exerciseHint}=loadTS('src/content/exercises.ts');
  for(const row of source.entries){const entry=entries.get(row.entryId);for(const language of languages)assert.deepEqual(exerciseHint(bank,entry,language),pairFor(entry,row,language));}
  const next=entries.get('practice.fi.ongoing-reading');assert.equal(exerciseHint(bank,next,'sv'),null);
  const result={reviewedFinnishCaseExercises:9,addedCluePairs:81,addedIndependentClues:162,remainingFinnishNativeExercises:15,nextGap:'practice.fi.ongoing-reading sv',complete:false,review:'AI editorial review; no external native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
