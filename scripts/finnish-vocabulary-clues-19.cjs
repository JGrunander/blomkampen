const fs=require('node:fs');
const assert=require('node:assert/strict');
const {readBank,loadTS}=require('./content-tools.cjs');
const {exerciseHint}=loadTS('src/content/exercises.ts');
const reviewPath='src/content/reviews/finnish-continuation-2026-11-06.json';
const rows=fs.readFileSync('content/source/finnish-vocabulary-clues-19.tsv','utf8').trim().split('\n').map(line=>{
  const cells=line.split('|');assert.equal(cells.length,4);
  const [id,answer,hint,vagueHint]=cells;
  assert.ok(cells.every(Boolean));assert.notEqual(hint,vagueHint);
  return {id,answer,hint,vagueHint};
});
assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
const bank=JSON.parse(fs.readFileSync('src/content/published.json','utf8'));
const entries=new Map(bank.entries.map(entry=>[entry.entryId,entry]));
if(process.argv[2]==='apply'){
  const review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
  const raw=new Map(readBank().entries.map(entry=>[entry.entryId,entry]));
  for(const row of rows){
    const entry=entries.get(row.id);assert.ok(entry);assert.equal(entry.acceptedAnswers[0],row.answer);
    assert.ok(!exerciseHint(bank,entry,'fi'),'Already has Finnish clue: '+row.id);
    const previous=review.patches[row.id];
    if(previous)assert.equal(previous.expectedAnswer,row.answer);
    const translations={...raw.get(row.id).hintTranslations,...previous?.changes?.hintTranslations};
    review.patches[row.id]={expectedAnswer:row.answer,changes:{...previous?.changes,hintTranslations:{...translations,fi:{hint:row.hint,vagueHint:row.vagueHint}}}};
  }
  fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
  console.log('Applied '+rows.length+' individually guarded Finnish pairs');
}else{
  let lookups=0;
  for(const row of rows){
    const entry=entries.get(row.id);assert.equal(entry.acceptedAnswers[0],row.answer);
    const resolved=exerciseHint(bank,entry,'fi');assert.ok(resolved);assert.equal(resolved.hint,row.hint);assert.equal(resolved.vagueHint,row.vagueHint);lookups++;
  }
  const before=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
  assert.equal(bank.entries.length,before.entries.length);
  const targets=new Set(rows.map(row=>row.id));
  for(const old of before.entries){
    const current=structuredClone(entries.get(old.entryId));
    if(targets.has(old.entryId)){delete current.hintTranslations.fi;if(!Object.keys(current.hintTranslations).length)delete current.hintTranslations;}
    assert.deepEqual(current,old,'Unexpected entry change: '+old.entryId);
  }
  assert.deepEqual(bank.clueSets,before.clueSets);
  const {auditBank}=require('./audit-existing-content.cjs');
  const decisions=require('../content/source/existing-review-decisions.json');
  const oldAudit=auditBank(before,[],decisions).summary;
  const audit=auditBank(bank,[],decisions).summary;
  assert.equal(oldAudit.missingClueLookups-audit.missingClueLookups,rows.length);
  const result={addedFinnishPairs:rows.length,actualLookups:lookups,previousEntriesPreserved:before.entries.length,missingClueLookups:audit.missingClueLookups,finnishMissing:audit.flags['missing-clue-language:fi'],complete:false,review:'AI editorial review; no external native-speaker certification'};
  fs.writeFileSync('docs/content-review/finnish-vocabulary-clues-19-2026-11-05.json',JSON.stringify(result,null,2)+'\n');
  console.log(result);
}
