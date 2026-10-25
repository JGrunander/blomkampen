const assert=require('node:assert/strict');
const {readBank,assertValid,loadTS}=require('./content-tools.cjs');
const {equivalentEntry,exerciseHint}=loadTS('src/content/exercises.ts');
const bank=readBank();assertValid(bank);const langs=Object.keys(bank.languageVariants);
for(const key of ['school-desk','classroom-board','lesson','physical-education','drawing-compass','protractor']){
const rows=bank.entries.filter(e=>e.reviewStatus==='published'&&e.conceptId==='subject.school.'+key);assert.equal(rows.length,9);assert.equal(new Set(rows.map(e=>e.language)).size,9);
for(const e of rows){assert.equal(e.partOfSpeech,'noun');for(const l of langs){const target=equivalentEntry(bank,e,l);assert.ok(target);assert.equal(exerciseHint(bank,e,l).hint,target.hint);assert.equal(exerciseHint(bank,e,l).vagueHint,target.vagueHint);}if(['ja','ko','zh-Hans'].includes(e.language)){assert.equal(e.answerUnits.join(''),e.acceptedAnswers[0]);assert.ok(!e.hint.includes(e.acceptedAnswers[0]));}}
}
console.log('54 entries, 486 cross-language hint pairs, answer units and no CJK answer leakage passed');
