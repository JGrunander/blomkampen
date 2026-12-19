'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { nextPackage, independentlyQueuedPackages, evaluate, verifyWaitingFilePackage, verifyDeployedClueReceipt, planFileMerge, compareFileTrees, planFileRebase, rebaseQueueBlocker, verifyTargetedBrowser, audioPullIdentity } =
  require('./central-publication.cjs');

const main = 'a'.repeat(40), head = 'b'.repeat(40);
const cluePath = 'content/source/launch-sv-clue-revisions.json';
const blob = 'd'.repeat(40);
const clue = {
  id:'legacy.sv.0133:vague', entryId:'legacy.sv.0133', name:'CHAMPINJON', language:'sv',
  mode:'alla-ord', level:'hard', operation:'replace', clueType:'vague', field:'vagueHint',
  previous:'Säljs ofta i små tråg.', next:'Du kan lägga skivor av den på pizza.',
};
const clueRows = [{
  entryId:clue.entryId, displayWord:clue.name,
  previous:{hint:'En vanlig matsvamp.',vagueHint:clue.previous},
  reviewed:{hint:'En vanlig matsvamp.',vagueHint:clue.next},
}];
const source = {path:cluePath,sha:blob,encoding:'base64',content:Buffer.from(JSON.stringify(clueRows)).toString('base64')};
const first = { id:'clues', pr:738, owner:':16', base:main, head, state:'queued', contentIds:[clue.id],
  integrationManifest:{kind:'launch-clue-revisions',source:{path:cluePath,blob},targetPath:'src/content/published.json',changes:[clue]},
  evidence:{regressionBaseArtifact:1,regressionCandidateArtifact:2,regressionFindings:0,
    targetedSurfaces:['/','/dela/alla-ord'],receiptComment:3} };
const second = {...first,id:'teacher',pr:739,owner:':46',state:'awaiting_qa',contentIds:['teacher:sv']};
const queue = {schemaVersion:1,packages:[first,second]};
const evidence = { main,live:main,source,pr:{number:738,state:'open',head:{sha:head},base:{ref:'main',sha:main},mergeable:true},
  checks:['validate-and-test','word-bank-qa','Workers Builds: blomkampen'].map(name=>({name,head_sha:head,conclusion:'success'})),
  baseReport:{id:1,workflow_run:{head_sha:main}},candidateReport:{id:2,workflow_run:{head_sha:head}},
  receipt:{id:3,issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/738',body:main+' '+head} };
const update = first => ({...queue,packages:[first,second]});
const merge = 'c'.repeat(40);
const tree = {sha:'e'.repeat(40)};
const mergedEvidence = {
  main:merge, live:main,
  pr:{...evidence.pr, state:'closed', merged:true, merge_commit_sha:merge},
  mergeCommit:{sha:merge, tree, parents:[{sha:main},{sha:head}]},
  candidateCommit:{sha:head, tree},
};

test('first queued package is read without consuming it', () => {
  const copy = structuredClone(queue);
  assert.equal(evaluate(queue,evidence).state,'qa-ready-dry-run');
  assert.equal(evaluate(queue,evidence).contentCount,1);
  assert.equal(evaluate(queue,evidence).manifestCount,1);
  assert.deepEqual(queue,copy);
});
test('a replaced or cancelled waiting run does not drop the durable first row', () => {
  assert.equal(nextPackage(queue).pr,738);
  const pending = update({...first,state:'awaiting_live'});
  assert.equal(evaluate(pending,mergedEvidence).pr,738);
  assert.equal(evaluate(pending,mergedEvidence).state,'awaiting_live');
});
test('second package requires full production receipt on both surfaces', () => {
  const production={pr:738,head,merge,servedBefore:merge,servedAfter:merge,contentIds:[clue.id],
    probes:[{route:'/',runId:12,commit:merge}]};
  assert.throws(()=>nextPackage(update({...first,state:'published',production})),/receipt is incomplete/);
  production.probes.push({route:'/dela/alla-ord',runId:12,commit:merge});
  for (const patch of [{servedAfter:main},{contentIds:['other-id']},{head:main}]) {
    assert.throws(()=>nextPackage(update({...first,state:'published',production:{...production,...patch}})),
      /receipt is incomplete/);
  }
  assert.equal(nextPackage(update({...first,state:'published',production})).pr,739);
});

test('a merge observed before the journal was updated resumes the same package', () => {
  assert.equal(evaluate(queue,mergedEvidence).state,'awaiting_live');
  const result = evaluate(queue,{...mergedEvidence,live:merge});
  assert.equal(result.state,'ready-for-production-probes');
  assert.deepEqual(result.contentIds,[clue.id]);
  assert.deepEqual(result.surfaces,['/','/dela/alla-ord']);
  assert.equal(nextPackage(queue).pr,738);
  assert.equal(queue.packages[0].state,'queued');
});

test('a different merge ancestry or later main revision requires reconciliation', () => {
  assert.throws(()=>evaluate(queue,{...mergedEvidence,
    mergeCommit:{sha:merge,parents:[{sha:head},{sha:main}]}}),/reconcile merge/);
  assert.throws(()=>evaluate(queue,{...mergedEvidence,main}),/Main moved past/);
});

test('a squash result needs the exact base parent and previously verified candidate tree', () => {
  const mergeCommit = {...mergedEvidence.mergeCommit, parents:[{sha:main}]};
  assert.equal(evaluate(queue,{...mergedEvidence,mergeCommit,live:merge}).state,'ready-for-production-probes');
  for (const patch of [{parents:[{sha:head}]},{tree:{sha:main}}]) {
    assert.throws(()=>evaluate(queue,{...mergedEvidence,mergeCommit:{...mergeCommit,...patch}}),
      /reconcile merge/);
  }
  assert.throws(()=>evaluate(queue,{...mergedEvidence,mergeCommit,candidateCommit:{sha:main,tree}}),
    /reconcile merge/);
});
test('duplicate content cannot enter the queue', () => {
  assert.throws(()=>nextPackage({...queue,packages:[first,{...second,contentIds:first.contentIds}]}),/Duplicate/);
});
test('changes to main, deployment, or candidate head stop the dry run', () => {
  assert.throws(()=>evaluate(queue,{...evidence,main:'c'.repeat(40)}),/base changed/);
  assert.throws(()=>evaluate(queue,{...evidence,live:'c'.repeat(40)}),/base changed/);
  assert.throws(()=>evaluate(queue,{...evidence,pr:{...evidence.pr,head:{sha:'c'.repeat(40)}}}),/base changed/);
});
test('stale or failed checks, missing artifacts and wrong receipt are rejected', () => {
  assert.throws(()=>evaluate(queue,{...evidence,checks:evidence.checks.slice(1)}),/successful check/);
  assert.throws(()=>evaluate(queue,{...evidence,candidateReport:{...evidence.candidateReport,expired:true}}),/regression evidence/);
  assert.throws(()=>evaluate(queue,{...evidence,receipt:{...evidence.receipt,issue_url:'x/issues/739'}}),/QA receipt/);
});

test('a queued package requires an exact supported manifest and its pinned candidate blob', () => {
  assert.throws(()=>evaluate(update({...first,integrationManifest:null}),evidence),/Missing or unsupported/);
  assert.throws(()=>evaluate(queue,{...evidence,source:{...source,sha:main}}),/source blob/);
});

test('before and after values, stable ID, clue type and field cannot drift', () => {
  for (const patch of [{previous:clue.next},{next:clue.previous},{entryId:'other-id'},{clueType:'direct'},{field:'hint'}]) {
    const integrationManifest = {...first.integrationManifest,changes:[{...clue,...patch}]};
    assert.throws(()=>evaluate(update({...first,integrationManifest}),evidence),/manifest mismatch/);
  }
});

test('unlisted source changes or a duplicated manifest change stop the trial', () => {
  const secondRow = {...clueRows[0],entryId:'legacy.sv.0134'};
  const secondId = secondRow.entryId + ':vague';
  const changedSource = {...source,content:Buffer.from(JSON.stringify([...clueRows,secondRow])).toString('base64')};
  assert.throws(()=>evaluate(queue,{...evidence,source:changedSource}),/cover every/);
  const integrationManifest = {...first.integrationManifest,changes:[clue,clue]};
  assert.throws(()=>evaluate(update({...first,integrationManifest,contentIds:[clue.id,secondId]}),
    {...evidence,source:changedSource}),/duplicate/);
});

test('waiting package verifies exact file changes and existing checks without being promoted', () => {
  const path = 'src/content/aboutGame.ts';
  const waiting = {
    ...second,
    integrationManifest:{kind:'file-delta',files:[{path,before:main,after:head}]},
    evidence:{...first.evidence,regressionReceiptComment:4,targetedBrowserRun:5,targetedBrowserJob:6},
  };
  const liveEvidence = {
    ...evidence, pr:{...evidence.pr,number:739,draft:true},
    files:[{filename:path,sha:head,status:'modified'}],baseFiles:[{path,sha:main}],
    receipt:{id:4,issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/731',body:main+' '+head+' 5'},
    browser:{id:6,run_id:5,conclusion:'success',steps:[{name:'Confirm exact candidate',conclusion:'success'}]},
  };
  assert.deepEqual(verifyWaitingFilePackage(waiting,liveEvidence), {
    pr:739,head,base:main,fileCount:1,state:'waiting-package-qa-confirmed',queueState:'awaiting_qa',
  });
  assert.equal(nextPackage({...queue,packages:[first,waiting]}).pr,738);
  assert.throws(()=>verifyWaitingFilePackage(waiting,{...liveEvidence,files:[...liveEvidence.files,{filename:'unapproved'}]}),/file set/);
  assert.throws(()=>verifyWaitingFilePackage(waiting,{...liveEvidence,baseFiles:[{path,sha:head}]}),/Unexpected file/);
  assert.throws(()=>verifyWaitingFilePackage(waiting,{...liveEvidence,receipt:{...liveEvidence.receipt,body:head}}),/QA receipt/);
  assert.throws(()=>verifyWaitingFilePackage(waiting,{...liveEvidence,browser:{...liveEvidence.browser,steps:[]}}),/browser preflight/);

  const addedPath = 'public/sound-play/fixture.webp';
  const addition = { ...waiting, integrationManifest:{kind:'file-delta',files:[{path:addedPath,before:null,after:head}]} };
  const addedEvidence = {...liveEvidence,files:[{filename:addedPath,sha:head,status:'added'}]};
  assert.equal(verifyWaitingFilePackage(addition,addedEvidence).fileCount,1);
  assert.throws(()=>verifyWaitingFilePackage(addition,{...addedEvidence,baseFiles:[{path:addedPath,sha:main}]}),/Unexpected file/);
  assert.throws(()=>verifyWaitingFilePackage(addition,{...addedEvidence,files:[{filename:addedPath,sha:head,status:'unsupported'}]}),/Unexpected file/);
  const duplicate = {...waiting,integrationManifest:{kind:'file-delta',files:[
    {path,before:main,after:head},{path:addedPath,before:null,after:head},
  ]}};
  assert.throws(()=>verifyWaitingFilePackage(duplicate,{...addedEvidence,files:[addedEvidence.files[0],addedEvidence.files[0]]}),/Unexpected file/);
});

test('complete pinned git trees find 206 image changes and reject a truncated or non-regular tree', () => {
  const image = (i,value,mode='100644') => ({
    path:'src/assets/bornholmslek/bildbank/spraklekar-fixture'+i+'.webp',sha:value,type:'blob',mode,
  });
  const retained = {path:'src/retained.ts',sha:blob,type:'blob',mode:'100644'};
  const root = {path:'src',sha:head,type:'tree',mode:'040000'};
  const base = {truncated:false,tree:[root,retained,...Array.from({length:19},(_,i)=>image(i,main))]};
  const candidate = {truncated:false,tree:[root,retained,...Array.from({length:206},(_,i)=>image(i,head))]};
  const summary = compareFileTrees(base,candidate);
  assert.equal(summary.files.filter(file=>file.status==='added').length,187);
  assert.equal(summary.files.filter(file=>file.status==='modified').length,19);
  assert.throws(()=>compareFileTrees(base,{...candidate,truncated:true}),/Incomplete/);
  assert.throws(()=>compareFileTrees(base,{...candidate,tree:[...candidate.tree,retained]}),/Invalid git file tree/);
  const unexpected = {...candidate,tree:[...candidate.tree,image(206,head,'120000')]};
  assert.equal(compareFileTrees(base,unexpected).files.at(-1).status,'unsupported');
  assert.equal(compareFileTrees(base,{...candidate,tree:candidate.tree.filter(file=>file!==retained)})
    .files.find(file=>file.filename===retained.path).status,'unsupported');
});

test('a live clue receipt combines both route results with the exact public test run', () => {
  const publicRepository = 'JGrunander/blomkampen-webbtest';
  const item = {...first,observedProduction:{
    commit:merge,exactClueRows:1,targetedBrowserCases:4,evidenceComment:6,
    publicSuiteFix:{repository:publicRepository,verifiedProductionCommit:merge,verifiedHostedCases:2,
      receiptComment:7,head,premergeRun:8,premergeJob:9},
  }};
  const revision = {state:'ready-for-production-probes',merge};
  const ownerNote = {author_association:'OWNER',issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/731'};
  const evidence = {
    targetedReceipt:{...ownerNote,id:6,body:merge+' '+head+' `/` `/dela/alla-ord`'},
    publicReceipt:{...ownerNote,id:7,body:merge+' '+head+' 8 9'},
    publicRun:{id:8,repository:{full_name:publicRepository},head_sha:head,event:'pull_request',conclusion:'success'},
    publicJob:{id:9,run_id:8,conclusion:'success',steps:[{name:'Provspela den publicerade versionen',conclusion:'success'}]},
  };
  assert.equal(verifyDeployedClueReceipt(item,revision,evidence).state,'production-evidence-confirmed');
  assert.throws(()=>verifyDeployedClueReceipt(item,{...revision,merge:head},evidence),/Incomplete/);
  assert.throws(()=>verifyDeployedClueReceipt(item,revision,{...evidence,
    targetedReceipt:{...evidence.targetedReceipt,author_association:'NONE'}}),/both routes/);
  assert.throws(()=>verifyDeployedClueReceipt(item,revision,{...evidence,
    publicRun:{...evidence.publicRun,head_sha:main}}),/does not match/);
  assert.throws(()=>verifyDeployedClueReceipt(item,revision,{...evidence,
    publicJob:{...evidence.publicJob,steps:[]}}),/does not match/);
});

test('a closing receipt releases the next package only with the counted IDs and matching verification', () => {
  const done = {...first,state:'published',production:{
    kind:'combined-clue-production',pr:738,head,merge,servedBefore:merge,servedAfter:merge,
    contentIds:[clue.id],targetedReceiptComment:1,publicRun:2,validationRun:3,validationReceiptComment:4,
  },observedProduction:{
    commit:merge,targetedBrowserCases:4,evidenceComment:1,
    publicSuiteFix:{repository:'JGrunander/blomkampen-webbtest',verifiedProductionCommit:merge,
      verifiedHostedCases:2,premergeRun:2},
    centralVerification:{state:'production-evidence-confirmed',verifiedClueFields:1,
      countedContentIds:[clue.id],run:3,receiptComment:4},
  }};
  const q = update(done);
  const saved = structuredClone(q);
  assert.equal(nextPackage(q).pr,739);
  assert.equal(nextPackage(q).pr,739);
  assert.deepEqual(q,saved);
  for (const patch of [{servedAfter:main},{publicRun:99},{contentIds:['other-id']}]) {
    assert.throws(()=>nextPackage(update({...done,production:{...done.production,...patch}})),/receipt is incomplete/);
  }
  const centralVerification = {...done.observedProduction.centralVerification,countedContentIds:[]};
  assert.throws(()=>nextPackage(update({...done,observedProduction:{...done.observedProduction,centralVerification}})),
    /receipt is incomplete/);
});

test('a live merge plan is pinned and remains read-only even when its QA is confirmed', () => {
  const item = {...second,dependsOn:[],integrationManifest:{kind:'file-delta'}};
  const q = {schemaVersion:1,packages:[item]};
  const pr = {...evidence.pr,number:739,draft:true};
  const verified = {pr:739,head,base:main,state:'waiting-package-qa-confirmed'};
  const inputs = {main,live:main,pr,verified};
  const result = planFileMerge(q,inputs);
  assert.equal(result.canWriteMain,false);
  assert.equal(result.expectedBase,main);
  assert.deepEqual(result.proposedRequest,{method:'PUT',path:'/pulls/739/merge',body:{sha:head,merge_method:'squash'}});
  assert.deepEqual(result.blockers,
    ['central-writer-migration-unverified','queue-item-not-released','pull-request-is-draft']);
  const queued = {schemaVersion:1,packages:[{...item,state:'queued'}]};
  assert.deepEqual(planFileMerge(queued,{...inputs,pr:{...pr,draft:false}}).blockers,
    ['central-writer-migration-unverified']);
  assert.ok(planFileMerge({schemaVersion:1,packages:[{...item,dependsOn:['incomplete']}]},inputs)
    .blockers.includes('dependency-not-production-verified'));
  assert.equal(planFileMerge(q,{...inputs,live:head}).proposedRequest,undefined);
  assert.equal(planFileMerge(q,{...inputs,verified:{...verified,head:main}}).proposedRequest,undefined);
  assert.throws(()=>planFileMerge(q,{...inputs,pr:{...pr,head:{sha:main}}}),/different queue item/);
});

test('audio merge plans require the exact intake PR identity and real playback QA', () => {
  const id = 'asset-intake-' + '1'.repeat(32);
  const item = {
    id, pr:740, head, base:main, state:'queued', dependsOn:[], contentIds:['effects:sv:bicycle-bell'],
    integrationManifest:{kind:'file-delta',files:[]},
    evidence:{autoAudioQa:true},
    materialEvidence:[{kind:'effects'}],
  };
  const q = {schemaVersion:1,packages:[item]};
  const pull = {
    number:item.pr,state:'open',merged:false,draft:false,mergeable:true,
    head:{ref:'material-intake/'+id,repo:{full_name:'JGrunander/blomkampen'},sha:head},
    base:{ref:'main',repo:{full_name:'JGrunander/blomkampen'},sha:main},
  };
  const verified = {
    state:'waiting-package-qa-confirmed',pr:item.pr,head,base:main,
    exactAudioBase:true,priorityVerified:true,audioPlaybackVerified:true,
  };
  const plan = planFileMerge(q,{main,live:main,pr:pull,verified,selectedItem:item});
  assert.equal(audioPullIdentity(pull,item),true);
  assert.equal(plan.proposedRequest.body.sha,head);
  assert.deepEqual(plan.blockers,['central-writer-migration-unverified']);
  assert.equal(planFileMerge(q,{main,live:main,pr:pull,
    verified:{...verified,audioPlaybackVerified:false},selectedItem:item}).proposedRequest,undefined);
  assert.throws(()=>planFileMerge(q,{main,live:main,pr:{...pull,
    head:{...pull.head,ref:'material-intake/other'}},verified,selectedItem:item}),/different queue item/);
});

test('independent queued packages can proceed around QA-blocked rows, but not unmet dependencies', () => {
  const fileDelta={kind:'file-delta',files:[]};
  const queue={schemaVersion:1,packages:[
    {...second,id:'blocked',pr:739,state:'awaiting_qa',dependsOn:[]},
    {...second,id:'independent',pr:740,state:'queued',dependsOn:[],integrationManifest:fileDelta},
    {...second,id:'dependent',pr:741,state:'queued',dependsOn:['blocked'],integrationManifest:fileDelta},
    {...second,id:'after-published',pr:742,state:'queued',dependsOn:['done'],integrationManifest:fileDelta},
    {...second,id:'done',pr:743,state:'published',dependsOn:[]},
  ]};
  assert.deepEqual(independentlyQueuedPackages(queue).map(item=>item.id),['independent','after-published']);
  const selected=queue.packages[1];
  const result=planFileMerge(queue,{main,live:main,selectedItem:selected,
    pr:{...evidence.pr,number:selected.pr,draft:false},
    verified:{state:'waiting-package-qa-confirmed',pr:selected.pr,head,base:main}});
  assert.equal(result.proposedRequest.path,'/pulls/740/merge');
  const blocked=planFileMerge(queue,{main,live:main,selectedItem:queue.packages[2],
    pr:{...evidence.pr,number:741,draft:false},
    verified:{state:'waiting-package-qa-confirmed',pr:741,head,base:main}});
  assert.ok(blocked.blockers.includes('dependency-not-production-verified'));
});

test('a stale but exact file package can be projected onto newer main without reusing QA', () => {
  const replacement = 'src/content/aboutGame.ts', addition = 'public/sound/add.webp';
  const file = (path,sha,mode='100644',type='blob') => ({path,sha,mode,type});
  const tree = (...files) => ({truncated:false,tree:files});
  const item = {...second,base:main,head,integrationManifest:{kind:'file-delta',files:[
    {path:replacement,before:blob,after:head},{path:addition,before:null,after:blob},
  ]}};
  const inputs = {main:merge,pr:{...evidence.pr,number:item.pr},oldBaseTree:tree(file(replacement,blob)),
    candidateTree:tree(file(replacement,head),file(addition,blob)),
    currentMainTree:tree(file(replacement,blob),file('src/new.ts',merge)),
    ancestry:{status:'ahead',behind_by:0,base_commit:{sha:main},merge_base_commit:{sha:main}},
  };
  const saved = structuredClone(item);
  assert.deepEqual(planFileRebase(item,inputs), {state:'rebase-plan-read-only',canWriteMain:false,pr:item.pr,
    head,previousBase:main,expectedBase:merge,fileCount:2,conflicts:[],qa:'fresh-base-and-head-required'});
  assert.deepEqual(item,saved);
  const advance = tree(file(replacement,head),file('public/sound',blob));
  assert.deepEqual(planFileRebase(item,{...inputs,currentMainTree:advance}).conflicts,[replacement,addition]);
  assert.deepEqual(planFileRebase(item,{...inputs,currentMainTree:tree(file(replacement,blob,'100755'),
    file(addition,blob,'040000','tree'))}).conflicts,[replacement,addition]);
  assert.throws(()=>planFileRebase(item,{...inputs,ancestry:{...inputs.ancestry,behind_by:1}}),/descendant/);
  assert.throws(()=>planFileRebase(item,{...inputs,currentMainTree:{truncated:true,tree:[]}}),/Incomplete/);
  assert.throws(()=>planFileRebase(item,{...inputs,candidateTree:tree(...inputs.candidateTree.tree,
    file('src/extra.ts',head))}),/file set/);
  assert.throws(()=>planFileRebase(item,{...inputs,pr:{...inputs.pr,head:{sha:merge}}}),/different queue item/);
});

test('a queued package with a changed PR head is blocked read-only, not planned as a different candidate', () => {
  const item={pr:739,head,base:main};
  const changed={number:739,state:'open',head:{sha:'c'.repeat(40)},base:{ref:'main'}};
  assert.deepEqual(rebaseQueueBlocker(item,changed),{
    state:'rebase-blocked',reason:'queue-pr-head-mismatch',expectedHead:head,actualHead:'c'.repeat(40),
  });
  assert.equal(rebaseQueueBlocker(item,{...changed,head:{sha:head}}),undefined);
  assert.deepEqual(rebaseQueueBlocker(item,{...changed,number:740}),{
    state:'rebase-blocked',reason:'queue-pr-number-mismatch',expectedPr:739,actualPr:740,
  });
  assert.deepEqual(rebaseQueueBlocker(item,{...changed,head:{sha:head},base:{ref:'release'}}),{
    state:'rebase-blocked',reason:'queue-pr-not-open-on-main',base:'release',stateOnGitHub:'open',
  });
});

test('standard layout result is accepted only with the exact repository, PR, base, head, job and test step', () => {
  const item = {...second, pr:742, base:main, head, evidence:{
    targetedBrowserProof:'standard-layout',targetedBrowserJob:16,targetedBrowserRun:17,
  }};
  const repository = {full_name:'JGrunander/blomkampen'};
  const job = {id:16,run_id:17,name:'layout',head_sha:head,conclusion:'success',steps:[
    {name:'Run npx playwright test e2e/screenFit.spec.ts e2e/mobilePortrait.spec.ts e2e/startChoice.spec.ts',conclusion:'success'},
  ]};
  const run = {id:17,head_sha:head,repository,head_repository:repository,event:'pull_request',
    path:'.github/workflows/layout-qa.yml',conclusion:'success',pull_requests:[{number:742,head:{sha:head},base:{sha:main}}]};
  assert.doesNotThrow(()=>verifyTargetedBrowser(item,job,run));
  for (const patch of [{head_sha:main},{repository:{full_name:'other/repo'}},{head_repository:{full_name:'other/repo'}},
    {path:'.github/workflows/other.yml'},{conclusion:'failure'},{event:'push'},
    {pull_requests:[{number:742,head:{sha:head},base:{sha:blob}}]}]) {
    assert.throws(()=>verifyTargetedBrowser(item,job,{...run,...patch}),/does not match/);
  }
  for (const patch of [{head_sha:main},{name:'other'},{steps:[{...job.steps[0],conclusion:'failure'}]},
    {steps:[{name:'Confirm exact candidate',conclusion:'success'}]}]) {
    assert.throws(()=>verifyTargetedBrowser(item,{...job,...patch},run),/does not match/);
  }
  assert.throws(()=>verifyTargetedBrowser(item,{...job,run_id:42},run),/preflight/);
});

test('central P1–P4 evidence requires successful exact complete run and matching artifact trio',()=>{
  const {verifyPriorityEvidence}=require('./central-publication.cjs');
  const item={...first,evidence:{...first.evidence,regressionPriorityRun:88,regressionPriorityArtifact:9}};
  const repo={full_name:'JGrunander/blomkampen'};
  const art=(id,name)=>({id,name,expired:false,workflow_run:{id:88,head_sha:head}});
  const run={id:88,head_sha:head,repository:repo,head_repository:repo,event:'pull_request',path:'.github/workflows/blomkampen-qa.yml',status:'completed',conclusion:'success',pull_requests:[{number:item.pr,head:{sha:head},base:{ref:'main',sha:main}}]};
  const jobs={total_count:4,jobs:['risk-classification','validate-and-test','word-bank-qa','full-regression'].map(name=>({name,run_id:88,conclusion:'success',steps:['Validate candidate content (P1)','Check out exact PR base for regression comparison','Run identical unit tests on base','Compare complete regression reports and classify P1–P4','Upload prioritized follow-up queue','Build production app','Run browser end-to-end tests'].map(name=>({name,conclusion:'success'}))}))};
  const proof={run,jobs,baseReport:art(1,'blomkampen-base-vitest-report'),candidateReport:art(2,'blomkampen-full-vitest-report'),followUp:art(9,'blomkampen-qa-follow-up')};
  assert.equal(verifyPriorityEvidence(item,proof),true);
  for(const change of [{run:{...run,head_sha:main}},{run:{...run,conclusion:'failure'}},{followUp:{...proof.followUp,expired:true}},{baseReport:art(1,'wrong')}]) assert.throws(()=>verifyPriorityEvidence(item,{...proof,...change}));
  assert.throws(()=>verifyPriorityEvidence({...item,evidence:{...item.evidence,regressionFindings:1}},proof));
});

test('current four-shard image QA requires all exact browser comparisons and the final gate',()=>{
  const {verifyPriorityEvidence}=require('./central-publication.cjs');
  // Record the actual job/step and artifact metadata shape from the green AIRPLANE candidate.
  const imageHead='56e494fc3063817d8e6fa1b5eef5897990b2111c', runId=49884044805;
  const successful=(name,steps=[])=>({name,run_id:runId,conclusion:'success',steps:steps.map(name=>({name,conclusion:'success'}))});
  const snapshot={jobs:[
    successful('risk-classification'),successful('word-bank-qa'),successful('validate-and-test'),
    successful('full-regression',['Validate candidate content (P1)','Check out exact PR base for regression comparison',
      'Run identical unit tests on base','Compare complete regression reports and classify P1–P4',
      'Upload prioritized follow-up queue']),
    ...[1,2,3,4].map(i=>successful(`full-browser-shard (${i}/4)`,['Build production app',
      'List browser tests assigned to this shard','Run complete browser end-to-end shard','Resolve exact browser comparison base',
      'Check out exact PR base app','Build exact PR base app','Run identical browser shard against exact PR base app',
      'Compare exact base and candidate browser results as P1–P4','Upload complete browser comparison evidence'])),
    successful('full-browser',['Require selected browser shards and unit regression to succeed'])
  ],artifacts:[
    [17046736513,'blomkampen-full-playwright-report-1'],[17040571533,'blomkampen-full-playwright-report-2'],
    [17040413303,'blomkampen-full-playwright-report-3'],[17041466468,'blomkampen-full-playwright-report-4'],
    [17044005131,'blomkampen-base-vitest-report'],[17040379836,'blomkampen-full-vitest-report'],
    [17041742540,'blomkampen-qa-follow-up']
  ].map(([id,name])=>({id,name,expired:false,workflow_run:{id:runId,head_sha:imageHead}}))};
  const item={...first,pr:769,head:imageHead,materialEvidence:[{kind:'images'}],
    evidence:{...first.evidence,regressionPriorityRun:runId,regressionPriorityArtifact:17041742540,
      regressionBaseArtifact:17044005131,regressionCandidateArtifact:17040379836}};
  const repo={full_name:'JGrunander/blomkampen'};
  const run={id:runId,head_sha:imageHead,repository:repo,head_repository:repo,event:'pull_request',path:'.github/workflows/blomkampen-qa.yml',status:'completed',conclusion:'success',pull_requests:[{number:769,head:{sha:imageHead},base:{ref:'main',sha:main}}]};
  const proof={run,jobs:{total_count:snapshot.jobs.length,jobs:snapshot.jobs},
    artifacts:{total_count:snapshot.artifacts.length,artifacts:snapshot.artifacts},
    baseReport:snapshot.artifacts.find(a=>a.id===17044005131),
    candidateReport:snapshot.artifacts.find(a=>a.id===17040379836),
    followUp:snapshot.artifacts.find(a=>a.id===17041742540)};
  assert.equal(verifyPriorityEvidence(item,proof),true);
  for(const name of ['full-browser','full-browser-shard (1/4)','full-browser-shard (2/4)','full-browser-shard (3/4)','full-browser-shard (4/4)']){
    const bad=structuredClone(proof);
    bad.jobs.jobs.find(j=>j.name===name).conclusion='failure';
    assert.throws(()=>verifyPriorityEvidence(item,bad),/not successful|Missing successful/);
  }
  for(const name of ['full-browser','full-browser-shard (2/4)']){
    const bad=structuredClone(proof);
    bad.jobs.jobs=bad.jobs.jobs.filter(j=>j.name!==name);bad.jobs.total_count=bad.jobs.jobs.length;
    assert.throws(()=>verifyPriorityEvidence(item,bad));
  }
  for(const f of ['expired','head','missing','duplicate']){
    const bad=structuredClone(proof); const a=bad.artifacts.artifacts.find(a=>a.name==='blomkampen-full-playwright-report-1');
    if(f==='expired')a.expired=true;
    if(f==='head')a.workflow_run.head_sha=main;
    if(f==='missing')bad.artifacts.artifacts=bad.artifacts.artifacts.filter(a=>a.name!=='blomkampen-full-playwright-report-1');
    if(f==='duplicate')bad.artifacts.artifacts.push({...a,id:99});
    bad.artifacts.total_count=bad.artifacts.artifacts.length;
    assert.throws(()=>verifyPriorityEvidence(item,bad),/browser comparison artifact/);
  }
  const short=structuredClone(proof);
  short.jobs.jobs=short.jobs.jobs.filter(j=>!j.name.startsWith('full-browser-shard')||j.name==='full-browser-shard (1/4)');
  short.jobs.jobs.find(j=>j.name==='full-browser-shard (1/4)').name='full-browser-shard (1/1)';
  short.jobs.total_count=short.jobs.jobs.length;
  assert.throws(()=>verifyPriorityEvidence(item,short),/under-scoped/);
  assert.throws(()=>verifyPriorityEvidence({...item,evidence:{...item.evidence,regressionFindings:2}},proof),/Blocking/);
});
