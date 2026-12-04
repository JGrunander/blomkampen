const assert=require('node:assert/strict');
const {readReviewedBank,assertValid,loadTS}=require('./content-tools.cjs');
const bank=readReviewedBank();assertValid(bank);
const {exerciseHint}=loadTS('src/content/exercises.ts');
const languages=Object.keys(bank.languageVariants);
const entries=bank.entries.filter(e=>e.reviewStatus==='published');
const groups=new Map();
for(const e of entries.filter(e=>e.categoryIds.includes('legacy-536b6f6c61'))){
 if(!groups.has(e.conceptId))groups.set(e.conceptId,[]);
 groups.get(e.conceptId).push(e);
 for(const [l,id] of Object.entries(e.translationEntryIds??{})){
  const target=entries.find(x=>x.entryId===id);
  assert.equal(target?.conceptId,e.conceptId,e.entryId+' invalid translation '+l);
 }
}
for(const [concept,peers] of groups){
 assert.equal(peers.length,languages.length,concept+' does not contain every language');
 assert.equal(new Set(peers.map(e=>e.language)).size,languages.length,concept);
 for(const e of peers){
  assert.equal(e.partOfSpeech,'noun');
  for(const p of peers.filter(p=>p!==e)){const clue=exerciseHint(bank,e,p.language);assert.equal(clue?.hint,p.hint);assert.equal(clue?.vagueHint,p.vagueHint);}
 }
}
// Forty original meanings plus the four explicitly reviewed school follow-ups.
assert.equal(groups.size,44);
const get=id=>entries.find(e=>e.entryId===id);
assert.notEqual(get('legacy.en.0291').conceptId,get('legacy.sv.0291').conceptId);
assert.notEqual(get('legacy.en.0270').conceptId,get('legacy.sv.0270').conceptId);
assert.notEqual(get('legacy.en.0277').conceptId,get('legacy.sv.0277').conceptId);
assert.notEqual(get('legacy.en.0271').conceptId,get('legacy.sv.0271').conceptId);
assert.equal(get('legacy.en.0294').conceptId,get('legacy.sv.0295').conceptId);
assert(!get('legacy.en.0295'));
console.log(`School sync: 44 concepts across ${languages.length} languages, peer hints and semantic regressions passed.`);

