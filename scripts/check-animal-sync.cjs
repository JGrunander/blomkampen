const assert=require('node:assert/strict');
const {readReviewedBank,assertValid,loadTS}=require('./content-tools.cjs');
const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
const bank=readReviewedBank();assertValid(bank);
const languages=Object.keys(bank.languageVariants);
const animalCategory=bank.entries.filter(e=>e.reviewStatus==='published'&&e.categoryIds.includes('animals'));
const sharedConcepts=new Set([...new Set(animalCategory.map(e=>e.conceptId))].filter(conceptId=>languages.every(language=>animalCategory.some(e=>e.conceptId===conceptId&&e.language===language))));
const animals=animalCategory.filter(e=>sharedConcepts.has(e.conceptId));
assert.equal(sharedConcepts.size,63);
for(const language of languages)assert.equal(animals.filter(e=>e.language===language).length,sharedConcepts.size,language);
const sv=animals.filter(e=>e.language==='sv');
assert.equal(new Set(sv.map(e=>e.conceptId)).size,63);
let checks=0;
const reversed={...bank,entries:[...bank.entries].reverse()};
for(const animal of sv)for(const sourceLang of languages){
 const source=equivalentEntry(reversed,animal,sourceLang);
 assert.ok(source,animal.conceptId+' '+sourceLang);
 assert.equal(source.partOfSpeech,'noun');
 for(const targetLang of languages){
  const target=equivalentEntry(reversed,source,targetLang);
  assert.ok(target);
  const hint=exerciseHint(reversed,source,targetLang);
  assert.equal(hint.hint,target.hint);
  assert.equal(hint.vagueHint,target.vagueHint);
  assert.ok(hint.hint&&hint.vagueHint);
  checks++;
 }
 if(source.conceptId.startsWith('completed.')||source.conceptId==='shared-game.butterfly'){
  if(['zh-Hans','ja','ko'].includes(source.language))for(const h of [source.hint,source.vagueHint])assert.ok(!h.includes(source.acceptedAnswers[0]),source.entryId);
 }
}
assert.equal(animals.find(e=>e.entryId==='legacy.sv.0013').acceptedAnswers[0],'DAGGMASK');
assert.equal(animals.find(e=>e.entryId==='legacy.en.0013').acceptedAnswers[0],'EARTHWORM');
console.log(`63 shared animal concepts; ${checks} directed hint checks passed.`);

