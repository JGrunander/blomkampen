const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadTS}=require('./content-tools.cjs');
const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
const source=JSON.parse(fs.readFileSync('content/source/pronouns-08-2026-11-04.json'));
const manifest=JSON.parse(fs.readFileSync('src/content/word-levels.json'));
const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
const ids=new Set(source.entries.map(e=>e.entryId));assert.equal(ids.size,24);
let lookups=0;
for(const e of source.entries){
 const actual=bank.entries.find(x=>x.entryId===e.entryId);assert(actual,e.entryId);
 assert.deepEqual(actual.acceptedAnswers,e.acceptedAnswers);
 assert.equal((e.exercisePrompt.match(/___/g)||[]).length,1);
 assert.deepEqual(manifest[e.language][e.entryId],source.wordLevels[e.language][e.entryId]);
 assert(['medium','hard'].includes(manifest[e.language][e.entryId].level));
 assert.deepEqual(e.answerUnits,Array.from(e.acceptedAnswers[0]));
 if(e.language==='zh-Hans'){const readings=JSON.parse(fs.readFileSync('src/components/hanziReadings.json'));for(const c of e.answerUnits)assert(readings[c]?.length,c);}
 for(const l of Object.keys(bank.languageVariants)){
  const pair=exerciseHint(bank,actual,l);assert(pair?.hint&&pair?.vagueHint);
  assert.notEqual(pair.hint,pair.vagueHint);
  for(const text of Object.values(pair)){
   assert(text.endsWith('\n'+e.exercisePrompt));
   if(l===e.language)for(const answer of e.acceptedAnswers){assert(!text.includes(answer),e.entryId+' leaks '+answer);}
  }
  if(l!==e.language)assert.equal(equivalentEntry(bank,actual,l),null);
  lookups++;
 }
}
for(const l of ['zh-Hans','ja','ko'])assert.equal(source.entries.filter(e=>e.language===l).length,8);
for(const e of source.entries)assert(!bank.entries.some(x=>!ids.has(x.entryId)&&x.language===e.language&&x.exercisePrompt===e.exercisePrompt),'Duplicate context');
assert.equal(new Set(bank.entries.map(e=>e.entryId)).size,bank.entries.length);
if(process.argv[2]){
 const baseline=JSON.parse(fs.readFileSync(process.argv[2]));
 assert.deepEqual(bank.entries.filter(e=>!ids.has(e.entryId)),baseline.entries,'Existing runtime entries changed');
 for(const [key,clues]of Object.entries(baseline.clueSets))assert.deepEqual(bank.clueSets[key],clues);
}
console.log(JSON.stringify({added:ids.size,cluePairs:lookups,clueTexts:lookups*2,published:bank.entries.length,baselineCompared:!!process.argv[2]}));
