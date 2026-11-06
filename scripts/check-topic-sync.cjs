const assert=require('node:assert/strict');
const {readReviewedBank,assertValid,loadTS}=require('./content-tools.cjs');
const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
const bank=readReviewedBank();assertValid(bank);
const langs=Object.keys(bank.languageVariants);
for(const [prefix,count] of [['subject.home.',29],['subject.job.',25],['subject.clothing.',26]]){
 const rows=bank.entries.filter(e=>e.reviewStatus==='published'&&e.conceptId.startsWith(prefix));
 assert.equal(rows.length,count*langs.length);
 assert.equal(new Set(rows.map(e=>e.conceptId)).size,count);
 for(const e of rows){
  assert.equal(e.partOfSpeech,'noun');assert.equal(e.partOfSpeechReviewed,true);
  assert.ok(e.hint.trim());assert.ok(e.vagueHint.trim());
  for(const l of langs){
   const target=equivalentEntry(bank,e,l);assert.ok(target,`${e.entryId}: ${l}`);
   assert.deepEqual(target.categoryIds,e.categoryIds);
   assert.equal(exerciseHint(bank,e,l).hint,target.hint);
   assert.equal(exerciseHint(bank,e,l).vagueHint,target.vagueHint);
  }
  if(['zh-Hans','ja','ko'].includes(e.language)){
   assert.equal(e.answerUnits.join(''),e.acceptedAnswers[0]);
   for(const hint of [e.hint,e.vagueHint])assert.ok(!hint.includes(e.acceptedAnswers[0]),e.entryId+' leaks answer');
  }
 }
}
const find=(concept,lang)=>bank.entries.find(e=>e.reviewStatus==='published'&&e.conceptId===concept&&e.language===lang);
for(const l of langs){
 assert.notEqual(find('subject.home.garage',l).acceptedAnswers[0],find('subject.home.garage-door',l).acceptedAnswers[0]);
 assert.notEqual(find('subject.home.entrance',l).acceptedAnswers[0],find('subject.home.hallway',l).acceptedAnswers[0]);
 assert.equal(new Set(['deck','patio','yard'].map(k=>find('subject.home.'+k,l).acceptedAnswers[0])).size,3);
}
assert.notEqual(find('subject.clothing.cuffs','en').acceptedAnswers[0],find('subject.clothing.suspenders','en').acceptedAnswers[0]);
assert.equal(find('subject.job.bus-driver','en').acceptedAnswers[0],'BUS DRIVER');
assert.equal(find('subject.job.bus-driver','sr').acceptedAnswers[0],'ВОЗАЧ АУТОБУСА');
assert.equal(bank.entries.find(e=>e.entryId==='legacy.sr.0614').reviewStatus,'draft');
console.log(`80 shared meanings; ${80*langs.length*langs.length} direct/indirect hint lookups; semantic separation and CJK checks passed.`);

