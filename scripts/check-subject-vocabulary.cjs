const assert=require('node:assert/strict');
const {readReviewedBank,assertValid,loadTS}=require('./content-tools.cjs');
const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
const bank=readReviewedBank();assertValid(bank);
const langs=Object.keys(bank.languageVariants);
const linked=bank.entries.filter(e=>e.language==='sv'&&(e.conceptId.startsWith('subject.animal.')||e.conceptId.startsWith('subject.body.')));
assert.equal(linked.length,84);
const reversed={...bank,entries:[...bank.entries].reverse()};
let pairs=0;
for(const base of linked){
 for(const sourceLanguage of langs){
  const source=equivalentEntry(reversed,base,sourceLanguage);
  assert.ok(source,`${base.conceptId}: missing ${sourceLanguage}`);
  assert.equal(source.partOfSpeech,'noun');
  assert.deepEqual(source.categoryIds,base.categoryIds);
  for(const targetLanguage of langs){
   const target=equivalentEntry(reversed,source,targetLanguage);
   assert.ok(target);
   assert.equal(exerciseHint(reversed,source,targetLanguage).hint,target.hint);
   pairs++;
  }
  if(['zh-Hans','ja','ko'].includes(sourceLanguage)){
   assert.equal(source.answerUnits.join(''),source.acceptedAnswers[0]);
   for(const hint of [source.hint,source.vagueHint]){assert.ok(hint,source.entryId+' missing hint');assert.ok(!hint.includes(source.acceptedAnswers[0]),`${source.entryId}: answer exposed in hint`);}
  }
 }
}
const find=(concept,lang)=>bank.entries.find(e=>e.conceptId==='subject.'+concept&&e.language===lang);
assert.equal(find('body.arm','sr').acceptedAnswers[0],'РУКА');
assert.equal(find('body.hand','sr').acceptedAnswers[0],'ШАКА');
assert.equal(find('body.toe','sr').acceptedAnswers[0],'ПРСТ НА НОЗИ');
assert.equal(find('animal.rabbit','sr').acceptedAnswers[0],'КУНИЋ');
assert.equal(find('animal.eagle','ko').acceptedAnswers[0],'수리');
assert.equal(find('body.foot','ja').acceptedAnswers[0],find('body.leg','ja').acceptedAnswers[0]);
assert.notEqual(find('body.foot','ja').conceptId,find('body.leg','ja').conceptId);
assert.equal(bank.entries.filter(e=>e.entryId.startsWith('grammar.')&&e.reviewStatus==='published').length,0);
console.log(`${linked.length} concepts; ${pairs} cross-language hint lookups; category, grammar, script and semantic regression checks passed.`);

