const fs=require('node:fs'),assert=require('node:assert/strict');
const {root,loadTS}=require('./content-tools.cjs');
const path=require('node:path');
const bank=JSON.parse(fs.readFileSync(path.join(root,'src/content/published.json')));
const source=JSON.parse(fs.readFileSync(path.join(root,'content/source/pronouns-03-2026-11-03.json')));
const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
const ids=new Set(source.entries.map(e=>e.entryId));
assert.equal(ids.size,18);
let lookups=0;
for(const e of source.entries){
 const actual=bank.entries.find(x=>x.entryId===e.entryId);
 assert(actual,e.entryId);
 assert.deepEqual(actual.acceptedAnswers,e.acceptedAnswers);
 assert.equal((e.exercisePrompt.match(/___/g)||[]).length,1);
 const tokens=e.exercisePrompt.replace('___','').normalize('NFC').toLocaleLowerCase().split(/[^\p{L}]+/u);
 for(const answer of e.acceptedAnswers)if(!/[ '\u2019]/.test(answer))assert(!tokens.includes(answer.toLocaleLowerCase()),e.entryId+' leaks answer');
 for(const l of Object.keys(bank.languageVariants)){
  const p=exerciseHint(bank,actual,l);
  assert(p?.hint&&p?.vagueHint,e.entryId+' '+l);
  assert.notEqual(p.hint,p.vagueHint);
  assert(p.hint.endsWith('\n'+e.exercisePrompt));
  assert(p.vagueHint.endsWith('\n'+e.exercisePrompt));
  if(l!==e.language)assert.equal(equivalentEntry(bank,actual,l),null);
  lookups++;
 }
}
for(const l of ['en','de','fr'])assert.equal(source.entries.filter(e=>e.language===l).length,6);
assert.equal(new Set(bank.entries.map(e=>e.entryId)).size,bank.entries.length);
const baselinePath=process.argv[2];
if(baselinePath){
 const baseline=JSON.parse(fs.readFileSync(baselinePath));
 assert.deepEqual(bank.entries.filter(e=>!ids.has(e.entryId)),baseline.entries,'Existing runtime entries changed');
}
console.log(JSON.stringify({added:ids.size,cluePairs:lookups,published:bank.entries.length,baselineCompared:!!baselinePath}));
