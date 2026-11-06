const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readReviewedBank,loadTS}=require('./content-tools.cjs');

const sourcePath='content/source/finnish-buildings-01.json';
const reviewPath='src/content/reviews/finnish-continuation-03-2026-11-06.json';
const levelPath='src/content/word-levels-finnish-continuation.json';
const reportPath='docs/content-review/finnish-buildings-01-2026-11-06.json';
const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
const rows=Object.entries(source.entries).map(([conceptId,value])=>({conceptId,...value}));
const languages=['sv','en','sr','fr','de','es','zh-Hans','ja','ko'];
const reviewNote='Finnish building name, two independent clues and exact word level reviewed individually; linked by stable image concept. AI editorial review, not independent native-speaker certification.';
const normalize=value=>value.normalize('NFC').toLocaleUpperCase('fi').replace(/[^A-ZÅÄÖŠŽĂȘÉÍ]/gu,'');
const playableAlphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖŠŽĂȘÉÍ';

assert.equal(rows.length,55);
assert.equal(new Set(rows.map(row=>row.conceptId)).size,55);
for(const row of rows){
  assert.ok(row.answer&&row.hint&&row.vagueHint,row.conceptId);
  assert.notEqual(row.hint,row.vagueHint,row.conceptId);
  assert.ok(['easy','medium','hard'].includes(row.level),row.conceptId);
  for(const character of row.answer)assert.ok(character===' '||character==='-'||playableAlphabet.includes(character),`${row.conceptId} unsupported Finnish input: ${character}`);
  assert.ok(!normalize(row.hint).includes(normalize(row.answer)),`${row.conceptId} direct clue leaks answer`);
  assert.ok(!normalize(row.vagueHint).includes(normalize(row.answer)),`${row.conceptId} vague clue leaks answer`);
}

if(process.argv[2]==='apply'){
  const bank=readReviewedBank();
  const {exerciseHint}=loadTS('src/content/exercises.ts');
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const levels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  levels.fi??={};
  review.categoryLabels={...review.categoryLabels,'famous-buildings':{...review.categoryLabels?.['famous-buildings'],fi:'Kuuluisat rakennukset'}};
  for(const row of rows){
    const peers=bank.entries.filter(entry=>entry.conceptId===row.conceptId&&entry.reviewStatus==='published');
    assert.equal(peers.filter(entry=>entry.language==='fi').length,0,row.conceptId);
    for(const language of languages)assert.equal(peers.filter(entry=>entry.language===language).length,1,row.conceptId+' '+language);
    const canonical=peers.find(entry=>entry.language==='sv');
    assert.equal(canonical.exerciseType,'building-image',canonical.entryId);
    assert.equal(canonical.requiredMediaId,row.conceptId,canonical.entryId);
    const entryId=`${row.conceptId}.fi`;
    assert.ok(!review.entries.some(entry=>entry.entryId===entryId),entryId);
    const hintTranslations={};
    for(const language of languages){
      const peer=peers.find(entry=>entry.language===language);
      const pair=exerciseHint(bank,peer,language);
      assert.ok(pair?.hint&&pair?.vagueHint,peer.entryId);
      assert.notEqual(pair.hint,pair.vagueHint,peer.entryId);
      hintTranslations[language]=pair;
    }
    review.entries.push({entryId,conceptId:row.conceptId,language:'fi',categoryIds:[...canonical.categoryIds],displayWord:row.answer,acceptedAnswers:[row.answer],hint:row.hint,vagueHint:row.vagueHint,difficulty:row.level==='easy'?'easy':'hard',exerciseType:'building-image',reviewStatus:'published',inputAlphabetId:'fi',partOfSpeech:'proper-noun',partOfSpeechReviewed:true,learningGoals:[],hintTranslations,requiredMediaId:canonical.requiredMediaId,reviewNote});
    levels.fi[entryId]={word:row.answer,level:row.level};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review)+'\n');
  fs.writeFileSync(levelPath,JSON.stringify(levels,null,2)+'\n');
  console.log('Added 55 Finnish building-image entries with 495 preserved peer clue pairs');
}else{
  const bank=readReviewedBank();
  const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
  const baseLevels=JSON.parse(fs.readFileSync('src/content/word-levels.json','utf8'));
  const supplementalLevels=JSON.parse(fs.readFileSync(levelPath,'utf8'));
  const levels={...baseLevels.fi,...supplementalLevels.fi};
  const counts={easy:0,medium:0,hard:0};
  let lookups=0,peerLinks=0;
  for(const row of rows){
    const target=bank.entries.find(entry=>entry.entryId===`${row.conceptId}.fi`);
    assert.ok(target,row.conceptId);
    assert.equal(target.acceptedAnswers[0],row.answer);
    assert.equal(target.hint,row.hint);
    assert.equal(target.vagueHint,row.vagueHint);
    assert.equal(target.exerciseType,'building-image');
    assert.equal(target.requiredMediaId,row.conceptId);
    assert.equal(levels[target.entryId].level,row.level);
    counts[row.level]++;
    for(const language of [...languages,'fi']){
      const pair=exerciseHint(bank,target,language);
      assert.ok(pair?.hint&&pair?.vagueHint,target.entryId+' '+language);
      assert.notEqual(pair.hint,pair.vagueHint,target.entryId+' '+language);
      lookups++;
    }
    for(const language of languages){
      const peer=bank.entries.find(entry=>entry.conceptId===row.conceptId&&entry.language===language&&entry.reviewStatus==='published');
      assert.equal(equivalentEntry(bank,peer,'fi')?.entryId,target.entryId,peer.entryId);
      peerLinks++;
    }
  }
  const remaining=bank.entries.filter(entry=>entry.language==='fr'&&entry.reviewStatus==='published'&&entry.exerciseType==='building-image'&&!exerciseHint(bank,entry,'fi'));
  assert.equal(remaining.length,0,remaining.map(entry=>entry.entryId).join(','));
  const result={reviewedBuildingConcepts:55,newFinnishEntries:55,linkedExistingPeers:peerLinks,actualClueLookups:lookups,levels:counts,remainingFrenchBuildingClueGaps:0,categoryLabel:'Kuuluisat rakennukset',completeForBuildingImageScope:true,complete:false,review:'AI editorial review; no independent native-speaker certification'};
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2)+'\n');
  console.log(result);
}
