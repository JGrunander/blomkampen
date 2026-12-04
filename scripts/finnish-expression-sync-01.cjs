const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');
const {auditBank}=require('./audit-existing-content.cjs');

const sourcePath='content/source/finnish-expression-sync-01.json';
const reviewPath='src/content/reviews/finnish-continuation-04-2026-11-06.json';
const levelPath='src/content/word-levels-finnish-continuation.json';
const reportPath='docs/content-review/finnish-expression-sync-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const newRows=Object.entries(source.newEntries).map(([conceptId,value])=>({conceptId,...value}));
const translationRows=Object.entries(source.translations).map(([entryId,value])=>({entryId,...value}));
const languages=['sv','en','sr','fr','de','es','zh-Hans','ja','ko'];
const playableAlphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖŠŽĂȘÉÍ';
const reviewNote='Finnish expression answer, grammar class, two independent clues and exact word level reviewed individually; linked by stable semantic concept. AI editorial review, not independent native-speaker certification.';

assert.equal(newRows.length,16);
assert.equal(translationRows.length,24);
assert.equal(new Set(newRows.map(row=>row.conceptId)).size,16);
assert.equal(new Set(translationRows.map(row=>row.entryId)).size,24);
for(const row of newRows){
  assert.ok(row.answer&&row.hint&&row.vagueHint,row.conceptId);
  assert.notEqual(row.hint,row.vagueHint,row.conceptId);
  assert.ok(['easy','medium','hard'].includes(row.level),row.conceptId);
  assert.ok(['noun','adjective','adverb','preposition'].includes(row.partOfSpeech),row.conceptId);
  for(const character of row.answer)assert.ok(character===' '||character==='-'||playableAlphabet.includes(character),`${row.conceptId} unsupported Finnish input: ${character}`);
}
for(const row of translationRows){assert.ok(row.hint&&row.vagueHint,row.entryId);assert.notEqual(row.hint,row.vagueHint,row.entryId);}

if(process.argv[2]==='apply'){
  const bank=readReviewedBank();
  const {exerciseHint}=loadTS('src/content/exercises.ts');
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const levels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  levels.fi??={};
  for(const row of translationRows){
    const entry=bank.entries.find(candidate=>candidate.entryId===row.entryId);
    assert.ok(entry,row.entryId);
    assert.equal(entry.language,'fr',row.entryId);
    assert.equal(exerciseHint(bank,entry,'fi'),null,row.entryId);
    const previous=review.patches[row.entryId];
    if(previous)assert.equal(previous.expectedAnswer,entry.acceptedAnswers[0]);
    review.patches[row.entryId]={expectedAnswer:entry.acceptedAnswers[0],changes:{...previous?.changes,hintTranslations:{...entry.hintTranslations,...previous?.changes?.hintTranslations,fi:{hint:row.hint,vagueHint:row.vagueHint}}}};
  }
  for(const row of newRows){
    const peers=bank.entries.filter(entry=>entry.conceptId===row.conceptId&&entry.reviewStatus==='published');
    assert.equal(peers.filter(entry=>entry.language==='fi').length,0,row.conceptId);
    for(const language of languages)assert.equal(peers.filter(entry=>entry.language===language).length,1,row.conceptId+' '+language);
    const canonical=peers.find(entry=>entry.language==='sv');
    assert.equal(canonical.exerciseType,'vocabulary',canonical.entryId);
    const entryId=`${row.conceptId}.fi`;
    assert.ok(!review.entries.some(entry=>entry.entryId===entryId),entryId);
    const hintTranslations={};const translationEntryIds={};
    for(const language of languages){
      const peer=peers.find(entry=>entry.language===language);
      const pair=exerciseHint(bank,peer,language);
      assert.ok(pair?.hint&&pair?.vagueHint,peer.entryId);
      assert.notEqual(pair.hint,pair.vagueHint,peer.entryId);
      hintTranslations[language]=pair;
      if(peer.exerciseType==='vocabulary'){
        translationEntryIds[language]=peer.entryId;
        const previous=review.patches[peer.entryId];
        if(previous)assert.equal(previous.expectedAnswer,peer.acceptedAnswers[0]);
        review.patches[peer.entryId]={expectedAnswer:peer.acceptedAnswers[0],changes:{...previous?.changes,translationEntryIds:{...peer.translationEntryIds,...previous?.changes?.translationEntryIds,fi:entryId}}};
      }
    }
    review.entries.push({entryId,conceptId:row.conceptId,language:'fi',categoryIds:[...canonical.categoryIds],displayWord:row.answer,acceptedAnswers:[row.answer],hint:row.hint,vagueHint:row.vagueHint,difficulty:row.level==='easy'?'easy':'hard',exerciseType:'vocabulary',reviewStatus:'published',inputAlphabetId:'fi',partOfSpeech:row.partOfSpeech,partOfSpeechReviewed:true,learningGoals:[],hintTranslations,translationEntryIds,reviewNote});
    levels.fi[entryId]={word:row.answer,level:row.level};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review)+'\n');
  fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
  console.log('Added 16 Finnish expression entries and 24 Finnish clue pairs; linked 144 existing peers');
}else{
  const bank=readReviewedBank();
  const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
  const baseLevels=JSON.parse(fs.readFileSync('src/content/word-levels.json','utf8'));
  const supplementalLevels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  const levels={...baseLevels.fi,...supplementalLevels.fi};
  const counts={easy:0,medium:0,hard:0};let allLanguageLookups=0,peerLinks=0,translationLookups=0;
  for(const row of translationRows){
    const entry=bank.entries.find(candidate=>candidate.entryId===row.entryId);const pair=exerciseHint(bank,entry,'fi');
    assert.deepEqual(pair,{hint:row.hint,vagueHint:row.vagueHint},row.entryId);translationLookups++;
  }
  for(const row of newRows){
    const target=bank.entries.find(entry=>entry.entryId===`${row.conceptId}.fi`);assert.ok(target,row.conceptId);
    assert.equal(target.acceptedAnswers[0],row.answer);assert.equal(target.hint,row.hint);assert.equal(target.vagueHint,row.vagueHint);
    assert.equal(target.partOfSpeech,row.partOfSpeech);assert.equal(levels[target.entryId].level,row.level);counts[row.level]++;
    for(const language of [...languages,'fi']){const pair=exerciseHint(bank,target,language);assert.ok(pair?.hint&&pair?.vagueHint,target.entryId+' '+language);assert.notEqual(pair.hint,pair.vagueHint);allLanguageLookups++;}
    for(const language of languages){const peer=bank.entries.find(entry=>entry.conceptId===row.conceptId&&entry.language===language&&entry.reviewStatus==='published');assert.equal(equivalentEntry(bank,peer,'fi')?.entryId,target.entryId,peer.entryId);peerLinks++;}
  }
  const categoryEntries=bank.entries.filter(entry=>entry.reviewStatus==='published'&&entry.categoryIds.includes('french-expressions'));
  const remaining=categoryEntries.filter(entry=>!exerciseHint(bank,entry,'fi'));
  assert.equal(remaining.length,0,remaining.map(entry=>entry.entryId).join(','));
  const published=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
  const audit=auditBank(published).summary;
  assert.equal(audit.flags['missing-clue-language:fi'],897);
  assert.equal(audit.missingClueLookups,931);
  const result={reviewedExpressionConcepts:40,newFinnishEntries:16,addedFinnishCluePairsToFrenchEntries:translationLookups,linkedExistingPeers:peerLinks,newEntryAllLanguageLookups:allLanguageLookups,coveredPreviousFinnishLookups:translationLookups+peerLinks,levels:counts,remainingFinnishClueGapsInCategory:0,broadAudit:{entries:audit.entries,vocabularyEntries:audit.vocabularyEntries,missingClueLookups:audit.missingClueLookups,finnishMissing:audit.flags['missing-clue-language:fi']},completeForExpressionCategory:true,complete:false,review:'AI editorial review; no independent native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
