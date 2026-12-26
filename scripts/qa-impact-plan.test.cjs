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

const {withReviewSuccessors,fromGit}=require('./qa-impact-plan.cjs');
const successorPath='content/source/sync-review-successors.json';
const digest='a'.repeat(64),nextDigest='b'.repeat(64);
const signed={entryId:raw.entryId,previous:{reviewedEntrySignatures:digest,secondReviewSignatures:digest},current:nextDigest,historicalComparisonSignature:digest,decision:'Reviewed exact clue'};
const ledger={historicalComparison:'original',entries:[]};
const companion=(after={...ledger,entries:[signed]},before=ledger)=>({status:'M',path:successorPath,before:JSON.stringify(before),after:JSON.stringify(after)});
const launchPlan=launchImpact([launchFile],[raw]);
test('matching append-only successor remains review-pending, never bypasses effective comparison',()=>{
 const p=withReviewSuccessors(launchPlan,[launchFile,companion()]);
 assert.equal(p.scope,'review-pending');assert.deepEqual(p.successors,[raw.entryId]);
});
for(const [name,change] of [
 ['unrelated ID',companion({...ledger,entries:[{...signed,entryId:'other'}]})],
 ['history rewrite',companion({...ledger,historicalComparison:'changed',entries:[signed]})],
 ['old signature rewrite',companion({...ledger,entries:[{...signed,entryId:'old',current:'c'.repeat(64)},signed]},{...ledger,entries:[{...signed,entryId:'old'}]})],
 ['duplicate ID',companion({...ledger,entries:[signed,signed]})],
 ['invalid hash',companion({...ledger,entries:[{...signed,current:'bad'}]})],
 ['unknown metadata',companion({...ledger,entries:[{...signed,override:true}]})],
 ['deleted ledger',{...companion(),status:'D'}]
])test('successor '+name+' escalates',()=>assert.equal(withReviewSuccessors(launchPlan,[launchFile,change]).scope,'full'));
const third='c'.repeat(64),before={...ledger,entries:[signed]};
const again={...signed,current:third,historicalComparisonSignature:nextDigest};
test('an entry changed before may get one new successor that continues the latest',()=>{
 assert.equal(withReviewSuccessors(launchPlan,[launchFile,companion({...ledger,entries:[signed,again]},before)]).scope,'review-pending');
});
for(const [name,rows] of [
 ['skips the latest version',[{...again,historicalComparisonSignature:digest}]],
 ['changes the original review',[{...again,previous:{reviewedEntrySignatures:third}}]],
 ['repeats the same version',[{...again,current:nextDigest}]],
 ['appears twice in one package',[again,{...again,current:'d'.repeat(64),historicalComparisonSignature:third}]]
])test('a second successor that '+name+' escalates',()=>assert.equal(withReviewSuccessors(launchPlan,[launchFile,companion({...ledger,entries:[signed,...rows]},before)]).scope,'full'));
test('real git diff of launch revision and matching signature ledger selects review-pending',()=>{
 const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qa-successor-'));
 const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
 const write=(p,v)=>{const f=path.join(dir,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,v);};
 const cwd=process.cwd();
 try{
  git('init');git('config','user.email','qa@example.invalid');git('config','user.name','QA fixture');
  write('src/content/catalog/entries-00.json',JSON.stringify([raw]));
  write(launchFile.path,launchFile.before);write(successorPath,companion().before);
  git('add','.');git('commit','-m','base');const base=git('rev-parse','HEAD');
  write(launchFile.path,launchFile.after);write(successorPath,companion().after);
  git('add','.');git('commit','-m','candidate');const candidate=git('rev-parse','HEAD');
  process.chdir(dir);assert.equal(fromGit(base,candidate).scope,'review-pending');
  write('src/unrelated.ts','export const unknown = true;');git('add','.');git('commit','-m','unrelated');
  assert.equal(fromGit(base,git('rev-parse','HEAD')).scope,'full');
 }finally{process.chdir(cwd);fs.rmSync(dir,{recursive:true,force:true});}
});
