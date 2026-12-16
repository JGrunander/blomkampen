const test=require('node:test');
const assert=require('node:assert/strict');
const {impact,sourceConflicts}=require('./qa-impact-plan.cjs');
const entry={entryId:'legacy.sv.0000',language:'sv',exerciseType:'vocabulary',reviewStatus:'published',acceptedAnswers:['KATT'],hint:'En vanlig huskamrat',vagueHint:'En liten jägare'};
const file=(a=entry,b={...entry,hint:'Ett husdjur som spinner'})=>({status:'M',path:'src/content/catalog/entries-00.json',before:JSON.stringify([a]),after:JSON.stringify([b])});
test('native hint selects only targeted route and exact ID',()=>{const p=impact([file()]);assert.equal(p.scope,'native-clues');assert.deepEqual(p.shards,[1]);assert.equal(p.entries[0].id,entry.entryId);assert.equal(p.entries[0].before.hint,entry.hint)});
test('vague-only change is selected',()=>assert.equal(impact([file(entry,{...entry,vagueHint:'Finns ofta i hemmet'})]).scope,'native-clues'));
for(const [name,files] of [
 ['answer',[file(entry,{...entry,acceptedAnswers:['HUND']})]],
 ['mixed source',[file(),{status:'M',path:'src/App.tsx'}]],
 ['asset',[{status:'M',path:'public/sound-play/a.webp'}]],
 ['audio',[{status:'M',path:'public/sound-play/a.mp3'}]],
 ['CSS',[{status:'M',path:'src/components/HintCard.css'}]],
 ['unknown',[{status:'M',path:'src/new.ts'}]],
 ['added',[{...file(),status:'A'}]],
 ['deleted',[{...file(),status:'D'}]],
 ['invalid json',[{...file(),after:'bad'}]],
 ['blank clue',[file(entry,{...entry,hint:' '})]],
 ['unchanged',[file(entry,entry)]],
 ['unsupported language',[file({...entry,language:'ja'},{...entry,language:'ja',hint:'new'})]],
 ['media link',[file(entry,{...entry,hint:'new',requiredMediaId:'image'})]],
 ['duplicate ID',[file(),file()]],
 ['empty',[]]
])test(name+' escalates to full QA',()=>{const p=impact(files);assert.equal(p.scope,'full');assert.deepEqual(p.shards,[1,2,3,4]);});

test('raw change overwritten by the editorial source blocks',()=>{const c={entryId:entry.entryId,hint:entry.hint,source:'content/source/existing-review/sv.json'};assert.deepEqual(sourceConflicts([file()],[c],[]),[{entryId:entry.entryId,field:'hint',source:c.source}]);});
test('aligned raw and authoritative source does not conflict',()=>assert.deepEqual(sourceConflicts([file()],[{entryId:entry.entryId,hint:'Ett husdjur som spinner',source:'review'}],[]),[]));
test('launch source takes precedence',()=>assert.equal(sourceConflicts([file()],[{entryId:entry.entryId,hint:'Ett husdjur som spinner'}],[{entryId:entry.entryId,reviewed:{hint:'Different'}}])[0].source,'content/source/launch-sv-clue-revisions.json'));
test('unshadowed raw entry remains eligible',()=>assert.deepEqual(sourceConflicts([file()],[],[]),[]));

const {editorialImpact}=require('./qa-impact-plan.cjs');
const source='content/source/existing-review/sv.json';
const raw={...entry,conceptId:'core.cat',displayWord:'KATT'};
const review={entryId:raw.entryId,conceptId:raw.conceptId,displayWord:raw.displayWord,hint:raw.hint,vagueHint:raw.vagueHint};
const reviewFile={status:'M',path:source,before:JSON.stringify([review]),after:JSON.stringify([{...review,hint:'Ett husdjur som spinner'}])};
const overlays={corrections:[{...review,source}],launch:[]};
test('real editorial source requires effective comparison before narrowing',()=>assert.equal(editorialImpact([reviewFile],[raw],overlays).scope,'review-pending'));
test('authoritative metadata changes require full',()=>assert.equal(editorialImpact([{...reviewFile,after:JSON.stringify([{...review,difficulty:'hard'}])}],[raw],overlays).scope,'full'));
test('later source override prevents narrow editorial selection',()=>assert.equal(editorialImpact([reviewFile],[raw],{...overlays,launch:[review]}).scope,'full'));
test('unknown canonical entry requires full',()=>assert.equal(editorialImpact([reviewFile],[],overlays).scope,'full'));

const {launchImpact}=require('./qa-impact-plan.cjs');
const launch={entryId:raw.entryId,conceptId:raw.conceptId,displayWord:raw.displayWord,previous:{hint:raw.hint,vagueHint:raw.vagueHint},reviewed:{hint:'Ett husdjur som spinner',vagueHint:raw.vagueHint}};
const launchFile={status:'M',path:'content/source/launch-sv-clue-revisions.json',before:'[]',after:JSON.stringify([launch])};
test('append-only approved launch source waits for effective comparison',()=>assert.equal(launchImpact([launchFile],[raw]).scope,'review-pending'));
test('changing historic launch record does not narrow',()=>assert.equal(launchImpact([{...launchFile,before:JSON.stringify([launch]),after:JSON.stringify([{...launch,reviewed:{...launch.reviewed,hint:'changed'}}])}],[raw]).scope,'full'));
