const assert=require('node:assert/strict');
const {readReviewedBank,assertValid,loadTS}=require('./content-tools.cjs');
const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
const bank=readReviewedBank();assertValid(bank);
const languages=Object.keys(bank.languageVariants);
const instructions=require('../content/source/practice-instructions.json');
const rows=bank.entries.filter(e=>e.entryId.startsWith('practice.'));
assert.equal(rows.length,(languages.length-2)*5+47+24);
for(const language of languages){
 const local=rows.filter(e=>e.language===language);
 assert.equal(local.length,language==='fr'?47:language==='fi'?24:5);
 assert.deepEqual(new Set(local.map(e=>e.difficulty)),language==='fi'?new Set(['hard']):new Set(['easy','hard']));
}
for(const entry of rows){
 assert.equal(entry.reviewStatus,'published');
 assert.equal(entry.exerciseKey,entry.entryId);
 assert.ok(entry.hint.includes('___'));
 for(const language of languages){
  const instruction=instructions.exercises[entry.entryId.slice('practice.'.length)];
  const clue=exerciseHint(bank,entry,language);assert.ok(clue?.hint,entry.entryId+' '+language+' direct');assert.ok(clue?.vagueHint,entry.entryId+' '+language+' indirect');assert.notEqual(clue.hint,clue.vagueHint);
  if(instruction){const [rule,prompt]=instruction;assert.equal(clue.hint,instructions.rules[rule][languages.indexOf(language)]+'\n'+prompt);}
  if(language!==entry.language)assert.equal(equivalentEntry(bank,entry,language),null);
 }
 if(['ja','ko','zh-Hans'].includes(entry.language)){
  assert.equal(entry.answerUnits.join(''),entry.acceptedAnswers[0]);
  assert.ok(!entry.hint.includes(entry.acceptedAnswers[0]),entry.entryId+' exposes answer');
 }
}
const get=(id)=>rows.find(e=>e.entryId===id);
assert.equal(get('practice.sr.accusative').acceptedAnswers[0],'ПСА');
assert.equal(get('practice.sv.agreement').acceptedAnswers[0],'RÖTT');
assert.equal(get('practice.en.past').acceptedAnswers[0],'RAN');
assert.equal(get('practice.de.article-neuter').acceptedAnswers[0],'DAS');
assert.equal(get('practice.es.agreement').acceptedAnswers[0],'ROJA');
assert.equal(get('practice.zh-Hans.classifier-book').acceptedAnswers[0],'本');
assert.equal(get('practice.ja.object-particle').acceptedAnswers[0],'を');
assert.equal(get('practice.ko.object-vowel').acceptedAnswers[0],'를');
console.log(`${rows.length} native exercises; ${rows.length*languages.length} translated-instruction checks; grammar isolation and script checks passed.`);

