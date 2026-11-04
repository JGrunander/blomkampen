const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadTS}=require('./content-tools.cjs');
const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
const source=JSON.parse(fs.readFileSync('content/source/easy-vocabulary-10-2026-11-04.json'));
const manifest=JSON.parse(fs.readFileSync('src/content/word-levels.json'));
const {exerciseHint}=loadTS('src/content/exercises.ts');
const ids=new Set(source.entries.map(e=>e.entryId));assert.equal(ids.size,12);
let lookups=0;
for(const e of source.entries){
 const actual=bank.entries.find(x=>x.entryId===e.entryId);assert(actual);
 assert.deepEqual(actual.acceptedAnswers,e.acceptedAnswers);
 assert.equal(e.exerciseType,'vocabulary');assert.equal(e.language,'sv');
 assert(e.acceptedAnswers[0].length>=3&&e.acceptedAnswers[0].length<=4);
 assert.deepEqual(manifest.sv[e.entryId],{word:e.acceptedAnswers[0],level:'easy'});
 assert(!bank.entries.some(x=>!ids.has(x.entryId)&&x.language==='sv'&&x.acceptedAnswers.includes(e.acceptedAnswers[0])));
 for(const lang of Object.keys(bank.languageVariants)){
  const pair=exerciseHint(bank,actual,lang);assert(pair?.hint&&pair?.vagueHint);assert.notEqual(pair.hint,pair.vagueHint);
  if(lang==='sv')for(const t of Object.values(pair))assert(!t.toUpperCase().includes(e.acceptedAnswers[0]));
  lookups++;
 }
}
if(process.argv[2]){const before=JSON.parse(fs.readFileSync(process.argv[2]));assert.deepEqual(bank.entries.filter(e=>!ids.has(e.entryId)),before.entries);assert.deepEqual(bank.clueSets,before.clueSets);}
console.log(JSON.stringify({added:ids.size,newSwedishAnswers:12,levels:{easy:12},cluePairs:lookups,clueTexts:lookups*2,published:bank.entries.length}));
