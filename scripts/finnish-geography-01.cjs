const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');

const sourcePath='content/source/finnish-geography-01.json';
const reviewPath='src/content/reviews/finnish-continuation-02-2026-11-06.json';
const levelPath='src/content/word-levels-finnish-continuation.json';
const reportPath='docs/content-review/finnish-geography-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const rows=Object.entries(source.entries).map(([conceptId,value])=>({conceptId,...value}));
const languages=['sv','en','sr','fr','de','es','zh-Hans','ja','ko'];
const reviewNote='Finnish place name, clues and level reviewed individually; linked by stable geography concept. AI editorial review, not independent native-speaker certification.';

assert.equal(rows.length,60);
assert.equal(new Set(rows.map(row=>row.conceptId)).size,60);
for(const row of rows){
  assert.ok(row.conceptId.startsWith('geo.'),row.conceptId);
  assert.ok(row.answer&&row.hint&&row.vagueHint,row.conceptId);
  assert.notEqual(row.hint,row.vagueHint,row.conceptId);
  assert.ok(['easy','medium','hard'].includes(row.level),row.conceptId);
}

if(process.argv[2]==='apply'){
  const bank=readReviewedBank();
  const {exerciseHint}=loadTS('src/content/exercises.ts');
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const levels=JSON.parse(fs.readFileSync(levelPath,'utf8'));levels.fi??={};
  review.categoryLabels={...review.categoryLabels,
    'legacy-417369656e':{...review.categoryLabels?.['legacy-417369656e'],fi:'🌍 Aasia'},
    'legacy-416672696b61':{...review.categoryLabels?.['legacy-416672696b61'],fi:'🌍 Afrikka'},
    'legacy-4e6f7264616d6572696b61':{...review.categoryLabels?.['legacy-4e6f7264616d6572696b61'],fi:'🌍 Pohjois-Amerikka'},
    'legacy-537964616d6572696b61':{...review.categoryLabels?.['legacy-537964616d6572696b61'],fi:'🌍 Etelä-Amerikka'},
    'legacy-4f6365616e69656e':{...review.categoryLabels?.['legacy-4f6365616e69656e'],fi:'🌍 Oseania'}
  };
  const byConcept=new Map();
  for(const entry of bank.entries){
    if(!byConcept.has(entry.conceptId))byConcept.set(entry.conceptId,[]);
    byConcept.get(entry.conceptId).push(entry);
  }
  for(const row of rows){
    const peers=(byConcept.get(row.conceptId)||[]).filter(entry=>entry.reviewStatus==='published'&&entry.exerciseType==='vocabulary');
    assert.equal(peers.filter(entry=>entry.language==='fi').length,0,row.conceptId);
    for(const language of languages)assert.equal(peers.filter(entry=>entry.language===language).length,1,row.conceptId+' '+language);
    const canonical=peers.find(entry=>entry.language==='sv');
    const entryId=`${row.conceptId}.fi`;
    assert.ok(!bank.entries.some(entry=>entry.entryId===entryId),entryId);
    assert.ok(!review.entries.some(entry=>entry.entryId===entryId),entryId);
    const hintTranslations={};const translationEntryIds={};
    for(const language of languages){
      const peer=peers.find(entry=>entry.language===language);
      const pair=exerciseHint(bank,peer,language);
      assert.ok(pair?.hint&&pair?.vagueHint,peer.entryId);
      assert.notEqual(pair.hint,pair.vagueHint,peer.entryId);
      hintTranslations[language]=pair;translationEntryIds[language]=peer.entryId;
      const previous=review.patches[peer.entryId];if(previous)assert.equal(previous.expectedAnswer,peer.acceptedAnswers[0]);
      review.patches[peer.entryId]={expectedAnswer:peer.acceptedAnswers[0],changes:{...previous?.changes,translationEntryIds:{...peer.translationEntryIds,...previous?.changes?.translationEntryIds,fi:entryId}}};
    }
    review.entries.push({
      entryId,conceptId:row.conceptId,language:'fi',categoryIds:[...canonical.categoryIds],displayWord:row.answer,acceptedAnswers:[row.answer],
      hint:row.hint,vagueHint:row.vagueHint,difficulty:row.level==='easy'?'easy':'hard',exerciseType:'vocabulary',reviewStatus:'published',
      inputAlphabetId:'fi',partOfSpeech:'proper-noun',partOfSpeechReviewed:true,learningGoals:[],hintTranslations,translationEntryIds,reviewNote
    });
    levels.fi[entryId]={word:row.answer,level:row.level};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
  fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
  console.log('Added 60 individually reviewed Finnish geography entries and linked 540 existing peers');
}else{
  const bank=readReviewedBank();
  const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
  const baseLevels=JSON.parse(fs.readFileSync('src/content/word-levels.json','utf8'));
  const supplementalLevels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  const levels={...baseLevels.fi,...supplementalLevels.fi};
  let lookups=0,peerLinks=0;
  const counts={easy:0,medium:0,hard:0};
  for(const row of rows){
    const target=bank.entries.find(entry=>entry.entryId===`${row.conceptId}.fi`);
    assert.ok(target,row.conceptId);assert.equal(target.acceptedAnswers[0],row.answer);assert.equal(target.hint,row.hint);assert.equal(target.vagueHint,row.vagueHint);
    assert.equal(levels[target.entryId].level,row.level);counts[row.level]++;
    for(const language of [...languages,'fi']){
      const pair=exerciseHint(bank,target,language);assert.ok(pair?.hint&&pair?.vagueHint,target.entryId+' '+language);assert.notEqual(pair.hint,pair.vagueHint);lookups++;
    }
    for(const language of languages){
      const peer=bank.entries.find(entry=>entry.conceptId===row.conceptId&&entry.language===language&&entry.reviewStatus==='published');
      assert.equal(equivalentEntry(bank,peer,'fi')?.entryId,target.entryId,peer.entryId);peerLinks++;
    }
  }
  const remaining=bank.entries.filter(entry=>entry.language==='fr'&&entry.reviewStatus==='published'&&entry.exerciseType==='vocabulary'&&!entry.entryId.startsWith('extension.')&&entry.conceptId.startsWith('geo.')&&!exerciseHint(bank,entry,'fi'));
  assert.equal(remaining.length,0,remaining.map(entry=>entry.entryId).join(','));
  const result={reviewedGeographyConcepts:60,newFinnishEntries:60,linkedExistingPeers:peerLinks,actualClueLookups:lookups,levels:counts,remainingFrenchGeographyClueGaps:0,completeForGeographyScope:true,complete:false,review:'AI editorial review; no independent native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');console.log(result);
}
