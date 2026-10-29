const assert=require('node:assert/strict');
const {readBank,assertValid}=require('./content-tools.cjs');
const bank=readBank();assertValid(bank);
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
 assert.equal(peers.length,9,concept+' does not contain exactly nine entries');
 assert.equal(new Set(peers.map(e=>e.language)).size,9,concept);
 for(const e of peers){
  assert.equal(e.partOfSpeech,'noun');
  assert.equal(Object.keys(e.hintTranslations??{}).length,8,e.entryId);
  for(const p of peers.filter(p=>p!==e))assert.deepEqual(e.hintTranslations[p.language],{hint:p.hint,vagueHint:p.vagueHint});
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
console.log('School sync: 44 concepts across nine languages, peer hints and semantic regressions passed.');
