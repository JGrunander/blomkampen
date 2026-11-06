const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');

const sourcePath='content/source/finnish-characters-01.json';
const reviewPath='src/content/reviews/finnish-continuation-02-2026-11-06.json';
const levelPath='src/content/word-levels-finnish-continuation.json';
const reportPath='docs/content-review/finnish-characters-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const rows=Object.entries(source.entries).map(([conceptId,value])=>({conceptId,...value}));
const languages=['sv','en','sr','fr','de','es','zh-Hans','ja','ko'];
const reviewNote='Finnish localized character name, clues and level reviewed individually; linked by stable character concept. AI editorial review, not independent native-speaker certification.';

assert.equal(rows.length,27);
assert.equal(rows.filter(row=>row.conceptId.startsWith('pop.char.')).length,9);
assert.equal(rows.filter(row=>row.conceptId.startsWith('pop.image.')).length,18);
assert.equal(new Set(rows.map(row=>row.conceptId)).size,27);
assert.deepEqual(new Set(rows.filter(row=>row.conceptId.startsWith('pop.char.')).map(row=>row.answer)),new Set(['SIMBA','MUFASA','WOODY','BUZZ','VAINU','KAJA','TIMON','JESSIE','SAMPPA']));
for(const row of rows){
  assert.ok(row.answer&&row.hint&&row.vagueHint,row.conceptId);assert.notEqual(row.hint,row.vagueHint,row.conceptId);
  assert.ok(['easy','medium','hard'].includes(row.level),row.conceptId);
}

const addCategoryLabels=review=>{review.categoryLabels={...review.categoryLabels,
  'pop-disney-lionking':{...review.categoryLabels?.['pop-disney-lionking'],fi:'Disney – Leijonakuningas'},
  'pop-pixar-toystory':{...review.categoryLabels?.['pop-pixar-toystory'],fi:'Pixar – Toy Story'},
  'pop-paw-patrol':{...review.categoryLabels?.['pop-paw-patrol'],fi:'Ryhmä Hau'}
}};

if(process.argv[2]==='repair'){
  const bank=readReviewedBank();const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  for(const row of rows.filter(row=>row.conceptId.startsWith('pop.image.'))){
    for(const peer of bank.entries.filter(entry=>entry.conceptId===row.conceptId&&entry.language!=='fi')){
      const patch=review.patches[peer.entryId];if(!patch?.changes?.translationEntryIds)continue;
      delete patch.changes.translationEntryIds;if(!Object.keys(patch.changes).length)delete review.patches[peer.entryId];
    }
    const target=review.entries.find(entry=>entry.entryId===row.conceptId+'.fi');assert.ok(target);delete target.translationEntryIds;
  }
  addCategoryLabels(review);fs.writeFileSync(reviewPath,JSON.stringify(review)+'\n');console.log('Removed vocabulary-only links from 18 image concepts and added three Finnish category labels');
}else if(process.argv[2]==='apply'){
  const bank=readReviewedBank();const {exerciseHint}=loadTS('src/content/exercises.ts');
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));const levels=JSON.parse(fs.readFileSync(levelPath,'utf8'));levels.fi??={};
  addCategoryLabels(review);
  for(const row of rows){
    const peers=bank.entries.filter(entry=>entry.conceptId===row.conceptId&&entry.reviewStatus==='published');
    assert.equal(peers.filter(entry=>entry.language==='fi').length,0,row.conceptId);
    for(const language of languages)assert.equal(peers.filter(entry=>entry.language===language).length,1,row.conceptId+' '+language);
    const canonical=peers.find(entry=>entry.language==='sv');const entryId=`${row.conceptId}.fi`;
    assert.ok(!review.entries.some(entry=>entry.entryId===entryId),entryId);
    const hintTranslations={};const translationEntryIds={};
    for(const language of languages){
      const peer=peers.find(entry=>entry.language===language);const pair=exerciseHint(bank,peer,language);
      assert.ok(pair?.hint&&pair?.vagueHint,peer.entryId);assert.notEqual(pair.hint,pair.vagueHint,peer.entryId);
      hintTranslations[language]=pair;translationEntryIds[language]=peer.entryId;
      if(canonical.exerciseType==='vocabulary'){
        const previous=review.patches[peer.entryId];if(previous)assert.equal(previous.expectedAnswer,peer.acceptedAnswers[0]);
        review.patches[peer.entryId]={expectedAnswer:peer.acceptedAnswers[0],changes:{...previous?.changes,translationEntryIds:{...peer.translationEntryIds,...previous?.changes?.translationEntryIds,fi:entryId}}};
      }
    }
    const extra=canonical.exerciseType==='character-image'?{requiredMediaId:canonical.requiredMediaId}:{};
    const links=canonical.exerciseType==='vocabulary'?{translationEntryIds}:{};
    assert.equal(canonical.exerciseType,row.conceptId.startsWith('pop.image.')?'character-image':'vocabulary');
    review.entries.push({entryId,conceptId:row.conceptId,language:'fi',categoryIds:[...canonical.categoryIds],displayWord:row.answer,acceptedAnswers:[row.answer],hint:row.hint,vagueHint:row.vagueHint,difficulty:row.level==='easy'?'easy':'hard',exerciseType:canonical.exerciseType,reviewStatus:'published',inputAlphabetId:'fi',partOfSpeech:'proper-noun',partOfSpeechReviewed:true,learningGoals:[],hintTranslations,...links,...extra,reviewNote});
    levels.fi[entryId]={word:row.answer,level:row.level};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review)+'\n');fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
  console.log('Added 27 Finnish character entries and linked 243 existing language peers');
}else{
  const bank=readReviewedBank();const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
  const baseLevels=JSON.parse(fs.readFileSync('src/content/word-levels.json','utf8'));const supplementalLevels=JSON.parse(fs.readFileSync(levelPath,'utf8'));const levels={...baseLevels.fi,...supplementalLevels.fi};
  const counts={easy:0,medium:0,hard:0};let lookups=0,peerLinks=0,mediaEntries=0;
  for(const row of rows){
    const target=bank.entries.find(entry=>entry.entryId===`${row.conceptId}.fi`);assert.ok(target,row.conceptId);assert.equal(target.acceptedAnswers[0],row.answer);assert.equal(target.hint,row.hint);assert.equal(target.vagueHint,row.vagueHint);assert.equal(levels[target.entryId].level,row.level);counts[row.level]++;
    if(target.exerciseType==='character-image'){assert.ok(target.requiredMediaId,target.entryId);mediaEntries++;}
    for(const language of [...languages,'fi']){const pair=exerciseHint(bank,target,language);assert.ok(pair?.hint&&pair?.vagueHint,target.entryId+' '+language);assert.notEqual(pair.hint,pair.vagueHint);lookups++;}
    for(const language of languages){const peer=bank.entries.find(entry=>entry.conceptId===row.conceptId&&entry.language===language&&entry.reviewStatus==='published');assert.equal(equivalentEntry(bank,peer,'fi')?.entryId,target.entryId,peer.entryId);peerLinks++;}
  }
  const remaining=bank.entries.filter(entry=>entry.language==='fr'&&entry.reviewStatus==='published'&&['vocabulary','character-image'].includes(entry.exerciseType)&&entry.conceptId.startsWith('pop.')&&!exerciseHint(bank,entry,'fi'));
  assert.equal(remaining.length,0,remaining.map(entry=>entry.entryId).join(','));
  const result={reviewedCharacterConcepts:27,newFinnishEntries:27,ordinaryCharacterEntries:9,characterImageEntries:mediaEntries,linkedExistingPeers:peerLinks,actualClueLookups:lookups,levels:counts,remainingFrenchCharacterClueGaps:0,completeForCharacterScope:true,complete:false,review:'AI editorial review; no independent native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
