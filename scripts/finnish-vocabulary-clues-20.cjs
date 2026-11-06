const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readBank,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const inventory=require('../content/source/finnish-vocabulary-clues-20-review.json');
const concepts=new Map(fs.readFileSync('content/source/finnish-vocabulary-clues-20-concepts.tsv','utf8').trim().split('\n').map(line=>{
  const cells=line.split('|');assert.equal(cells.length,3);
  const [conceptId,hint,vagueHint]=cells;assert.ok(cells.every(Boolean));assert.notEqual(hint,vagueHint);
  return [conceptId,{hint,vagueHint}];
}));
assert.equal(concepts.size,25);
assert.equal(inventory.entries.length,62);
assert.equal(new Set(inventory.entries.map(row=>row.entryId)).size,inventory.entries.length);
assert.deepEqual(new Set(inventory.entries.map(row=>row.conceptId)),new Set(concepts.keys()));
const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
if(process.argv[2]==='apply'){
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const raw=new Map(readBank().entries.map(entry=>[entry.entryId,entry]));
  for(const row of inventory.entries){
    const entry=entries.get(row.entryId);assert.ok(entry);assert.equal(entry.language,row.language);
    assert.equal(entry.acceptedAnswers[0],row.answer);assert.equal(entry.conceptId,row.conceptId);
    assert.ok(!exerciseHint(bank,entry,'fi'),'Already has Finnish clue: '+row.entryId);
    const previous=review.patches[row.entryId];if(previous)assert.equal(previous.expectedAnswer,row.answer);
    const translations={...raw.get(row.entryId).hintTranslations,...previous?.changes?.hintTranslations};
    review.patches[row.entryId]={expectedAnswer:row.answer,changes:{...previous?.changes,hintTranslations:{...translations,fi:concepts.get(row.conceptId)}}};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
  console.log('Applied '+inventory.entries.length+' guarded entries from '+concepts.size+' reviewed Finnish concept pairs');
}else{
  for(const row of inventory.entries){
    const resolved=exerciseHint(bank,entries.get(row.entryId),'fi');const expected=concepts.get(row.conceptId);assert.equal(resolved?.hint,expected.hint,row.entryId);assert.equal(resolved?.vagueHint,expected.vagueHint,row.entryId);
  }
  const before=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
  assert.equal(bank.entries.length,before.entries.length);
  const targets=new Set(inventory.entries.map(row=>row.entryId));
  const nowEntries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
  for(const old of before.entries){
    const now=structuredClone(nowEntries.get(old.entryId));
    if(targets.has(old.entryId)){delete now.hintTranslations.fi;if(!Object.keys(now.hintTranslations).length)delete now.hintTranslations;}
    assert.deepEqual(now,old,'Unexpected entry change: '+old.entryId);
  }
  assert.deepEqual(bank.clueSets,before.clueSets);
  const {auditBank}=require('./audit-existing-content.cjs');
  const decisions=require('../content/source/existing-review-decisions.json');
  const oldAudit=auditBank(before,[],decisions).summary;
  const audit=auditBank(bank,[],decisions).summary;
  const auditedReduction=oldAudit.missingClueLookups-audit.missingClueLookups;
  assert.equal(auditedReduction,49); // Thirteen nursery-theme entries are deliberately outside the global missing-clue audit.
  const result={addedFinnishPairs:inventory.entries.length,reviewedConcepts:concepts.size,actualLookups:inventory.entries.length,auditedReduction,previousEntriesPreserved:before.entries.length,missingClueLookups:audit.missingClueLookups,finnishMissing:audit.flags['missing-clue-language:fi'],beginnerPoolMissing:0,complete:false,review:'AI editorial review; no external native-speaker certification'};
  fs.writeFileSync('docs/content-review/finnish-vocabulary-clues-20-2026-11-05.json',JSON.stringify(result,null,2)+'\n');
  console.log(result);
}
