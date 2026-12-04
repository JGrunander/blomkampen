const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');
const sourcePath='content/source/finnish-french-semantic-links-01.json';
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const levelPath='src/content/word-levels-finnish-continuation.json';
const reportPath='docs/content-review/finnish-french-semantic-links-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const rows=Object.entries(source.links).map(([sourceEntryId,value])=>({sourceEntryId,...value}));
assert.equal(rows.length,77);
assert.equal(new Set(rows.map(row=>row.sourceEntryId)).size,77);
const languages=['sv','en','sr','de','es','zh-Hans','ja','ko','fr','fi'];
const reviewNote='Finnish semantic equivalent reviewed individually; explicit link by meaning, never by list position. Two independent clue choices retained. AI editorial review, not independent native-speaker certification.';
const findMissing=(bank,equivalentEntry,exerciseHint)=>bank.entries.filter(entry=>entry.language==='fr'&&entry.reviewStatus==='published'&&entry.exerciseType==='vocabulary'&&!entry.entryId.startsWith('extension.')&&exerciseHint(bank,entry,'fi')?.hint&&!equivalentEntry(bank,entry,'fi'));
if(process.argv[2]==='apply'){
  const bank=readReviewedBank();const byId=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
  const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
  const missing=findMissing(bank,equivalentEntry,exerciseHint);assert.equal(missing.length,77);assert.deepEqual(new Set(missing.map(entry=>entry.entryId)),new Set(rows.map(row=>row.sourceEntryId)));
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));const levels=JSON.parse(fs.readFileSync(levelPath,'utf8'));levels.fi??={};
  for(const row of rows){
    const origin=byId.get(row.sourceEntryId);assert.ok(origin);assert.equal(origin.language,'fr');assert.equal(origin.acceptedAnswers[0],row.sourceAnswer);
    let target;
    if(row.newEntry){
      assert.ok(!byId.has(row.newEntry.entryId));assert.ok(!review.entries.some(entry=>entry.entryId===row.newEntry.entryId));
      const finnish=exerciseHint(bank,origin,'fi');assert.ok(finnish?.hint&&finnish?.vagueHint);assert.notEqual(finnish.hint,finnish.vagueHint);
      const hintTranslations={};for(const language of languages.filter(language=>language!=='fi')){const pair=exerciseHint(bank,origin,language);assert.ok(pair?.hint&&pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);hintTranslations[language]=pair;}
      target={entryId:row.newEntry.entryId,conceptId:origin.conceptId,language:'fi',categoryIds:[...origin.categoryIds],displayWord:row.finnishAnswer,acceptedAnswers:[row.finnishAnswer],hint:finnish.hint,vagueHint:finnish.vagueHint,difficulty:row.newEntry.catalogDifficulty,exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:'fi',partOfSpeech:row.newEntry.partOfSpeech,partOfSpeechReviewed:true,learningGoals:[],hintTranslations,translationEntryIds:{fr:origin.entryId},reviewNote};
      review.entries.push(target);levels.fi[target.entryId]={word:row.finnishAnswer,level:row.newEntry.level};
    }else{
      const candidates=bank.entries.filter(entry=>entry.language==='fi'&&entry.reviewStatus==='published'&&entry.acceptedAnswers.includes(row.finnishAnswer));
      assert.equal(candidates.length,1,row.sourceEntryId+' '+row.finnishAnswer);target=candidates[0];
      const currentFrench=exerciseHint(bank,target,'fr');
      if(currentFrench?.hint!==origin.hint||currentFrench?.vagueHint!==origin.vagueHint){
        const previous=review.patches[target.entryId];if(previous)assert.equal(previous.expectedAnswer,target.acceptedAnswers[0]);
        review.patches[target.entryId]={expectedAnswer:target.acceptedAnswers[0],changes:{...previous?.changes,hintTranslations:{...target.hintTranslations,...previous?.changes?.hintTranslations,fr:{hint:origin.hint,vagueHint:origin.vagueHint}}}};
      }
    }
    const previous=review.patches[origin.entryId];if(previous)assert.equal(previous.expectedAnswer,row.sourceAnswer);
    review.patches[origin.entryId]={expectedAnswer:row.sourceAnswer,changes:{...previous?.changes,translationEntryIds:{...origin.translationEntryIds,...previous?.changes?.translationEntryIds,fi:target.entryId}}};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
  console.log('Linked 77 French meanings to Finnish: 71 reviewed existing equivalents and 6 category-specific new entries');
}else{
  const bank=readReviewedBank();const byId=new Map(bank.entries.map(entry=>[entry.entryId,entry]));const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
  const baseLevels=JSON.parse(fs.readFileSync('src/content/word-levels.json','utf8'));
  const supplementalLevels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  const levels={...baseLevels,fi:{...baseLevels.fi,...supplementalLevels.fi}};
  assert.equal(findMissing(bank,equivalentEntry,exerciseHint).length,0);
  let lookups=0;const resolved=[];
  for(const row of rows){
    const origin=byId.get(row.sourceEntryId);const target=equivalentEntry(bank,origin,'fi');assert.ok(target,row.sourceEntryId);assert.equal(target.acceptedAnswers[0],row.finnishAnswer);assert.equal(exerciseHint(bank,target,'fr').hint,origin.hint);assert.equal(exerciseHint(bank,target,'fr').vagueHint,origin.vagueHint);
    if(row.newEntry){assert.equal(target.entryId,row.newEntry.entryId);assert.equal(levels.fi[target.entryId].word,row.finnishAnswer);assert.equal(levels.fi[target.entryId].level,row.newEntry.level);for(const language of languages){const pair=exerciseHint(bank,target,language);assert.ok(pair?.hint);assert.ok(pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);lookups++;}}
    resolved.push({sourceEntryId:row.sourceEntryId,sourceAnswer:row.sourceAnswer,finnishEntryId:target.entryId,finnishAnswer:row.finnishAnswer,newEntry:Boolean(row.newEntry)});
  }
  const result={reviewedSemanticLinks:77,linkedExistingFinnishEntries:71,newFinnishEntries:6,newEntryAllLanguageLookups:lookups,remainingFrenchToFinnishPeerGaps:0,complete:false,review:'AI editorial review; no external native-speaker certification',resolved};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log({reviewedSemanticLinks:77,linkedExistingFinnishEntries:71,newFinnishEntries:6,newEntryAllLanguageLookups:lookups,remainingFrenchToFinnishPeerGaps:0,complete:false});
}
