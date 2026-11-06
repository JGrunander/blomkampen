const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');
const sourcePath='content/source/finnish-native-grammar-clues-02.json';
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const reportPath='docs/content-review/finnish-native-grammar-clues-02-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const languages=['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
assert.equal(source.entries.length,15);
assert.equal(new Set(source.entries.map(row=>row.entryId)).size,15);
for(const template of Object.values(source.directTemplates))assert.deepEqual(Object.keys(template),languages);
const tail=text=>{const index=text.indexOf('\n');assert.ok(index>0);const value=text.slice(index+1);assert.ok(value.includes('___'));return value;};
const pairFor=(entry,row,language)=>({
  hint:source.directTemplates[row.template][language].replace('{noun}',row.noun)+'\n'+tail(entry.hint),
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
  console.log('Added 135 reviewed clue pairs to the remaining 15 Finnish-native grammar exercises');
}else{
  const bank=readReviewedBank();const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));const {exerciseHint}=loadTS('src/content/exercises.ts');
  for(const row of source.entries){const entry=entries.get(row.entryId);for(const language of languages)assert.deepEqual(exerciseHint(bank,entry,language),pairFor(entry,row,language));}
  for(const entry of bank.entries.filter(entry=>entry.entryId.startsWith('practice.fi.')))for(const language of Object.keys(bank.languageVariants)){const pair=exerciseHint(bank,entry,language);assert.ok(pair?.hint,entry.entryId+' '+language+' direct');assert.ok(pair?.vagueHint,entry.entryId+' '+language+' indirect');assert.notEqual(pair.hint,pair.vagueHint);}
  const result={reviewedFinnishNativeGrammarExercises:15,addedCluePairs:135,addedIndependentClues:270,totalFinnishNativeGrammarExercisesWithAllLanguageClues:24,remainingFinnishNativeGrammarExercises:0,allLanguageLookups:240,completeForNativeGrammarClues:true,review:'AI editorial review; no external native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
