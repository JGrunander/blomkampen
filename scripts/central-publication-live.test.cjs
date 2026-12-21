'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {publishOnce,verifierContext,fetchWithContext}=require('./central-publication-live.cjs');
const base='a'.repeat(40),head='b'.repeat(40),mergeSha='c'.repeat(40),tree='d'.repeat(40);
function fixture(){
  const item={id:'pictures-1',owner:':46',pr:100,base,head,state:'queued',dependsOn:[],contentIds:['one']};
  const body='\x60\x60\x60json\n'+JSON.stringify({schemaVersion:1,packages:[item]})+'\n\x60\x60\x60';
  const plan={id:item.id,base,head,pr:item.pr,queueRevision:createHash('sha256').update(body).digest('hex'),
    qa:{state:'waiting-package-qa-confirmed',priorityVerified:true},publication:{state:'merge-plan-read-only',
    blockers:['central-writer-migration-unverified'],proposedRequest:{method:'PUT',path:'/pulls/100/merge',body:{sha:head,merge_method:'squash'}}}};
  let writes=0,main=base,merged=false;
  const pull=()=>({number:100,state:merged?'closed':'open',draft:false,mergeable:true,
    base:{ref:'main',sha:base},head:{sha:head},merged,merge_commit_sha:merged?mergeSha:null});
  const api={plan,enabled:true,readQueue:async()=>({body}),readMain:async()=>main,readPr:async()=>pull(),
    readLive:async()=>base,readCommit:async id=>({sha:id,tree:{sha:tree},parents:[{sha:base}]}),
    merge:async(pr,values)=>{assert.equal(pr,100);assert.deepEqual(values,{sha:head,merge_method:'squash'});writes++;merged=true;main=mergeSha;return {merged:true,sha:mergeSha};}};
  return {api,writes:()=>writes,item,body};
}
test('exact release plan performs one normal merge, waits for live verification',async()=>{
  const f=fixture();assert.deepEqual(await publishOnce(f.api),{state:'awaiting_live',wroteMain:true,pr:100,base,head,merge:mergeSha});assert.equal(f.writes(),1);
});
test('an exact independent queued package can merge around an awaiting-QA row only when dependencies are published',async()=>{
  const f=fixture();
  const blocked={...f.item,id:'waiting',pr:99,state:'awaiting_qa',head:'e'.repeat(40),
    base:'f'.repeat(40),contentIds:['waiting']};
  const encode=packages=>'queue\n```json\n'+JSON.stringify({schemaVersion:1,packages})+'\n```';
  const body=encode([blocked,f.item]);
  const plan={...f.api.plan,queueRevision:createHash('sha256').update(body).digest('hex')};
  const result=await publishOnce({...f.api,plan,readQueue:async()=>({body})});
  assert.equal(result.state,'awaiting_live');
  assert.equal(result.pr,100);
  assert.equal(f.writes(),1);

  const dependent={...f.item,dependsOn:['waiting']};
  const dependentBody=encode([blocked,dependent]);
  const dependentPlan={...f.api.plan,queueRevision:createHash('sha256').update(dependentBody).digest('hex')};
  const fresh=fixture();
  await assert.rejects(publishOnce({...fresh.api,plan:dependentPlan,readQueue:async()=>({body:dependentBody})}),
    /Dependencies are not production verified/);
  assert.equal(fresh.writes(),0);
});
test('disabled and QA-blocked packages issue no write',async()=>{
  const f=fixture();assert.equal((await publishOnce({...f.api,enabled:false})).wroteMain,false);
  f.api.plan.publication.blockers.push('exact-qa-unconfirmed');assert.equal((await publishOnce(f.api)).wroteMain,false);assert.equal(f.writes(),0);
});
test('queue mutation, stale main, live mismatch, draft or moved head blocks merge',async()=>{
  for (const change of [{readQueue:async()=>({body:'changed'})},{readMain:async()=>head},{readLive:async()=>head},
    {readPr:async()=>({draft:true})},{readCommit:async()=>({sha:base,tree:{sha:tree}})}]){
    const f=fixture();await assert.rejects(publishOnce({...f.api,...change}));assert.equal(f.writes(),0);
  }
});
test('competing main change on last read blocks write',async()=>{
  const f=fixture();let reads=0;f.api.readMain=async()=>++reads===1?base:head;
  await assert.rejects(publishOnce(f.api),/Concurrent change/);assert.equal(f.writes(),0);
});
test('already merged retry does not duplicate a merge',async()=>{
  const f=fixture();f.api.readPr=async()=>({merged:true});assert.equal((await publishOnce(f.api)).state,'already-merged-reconcile');assert.equal(f.writes(),0);
});
test('merged but divergent tree stops rather than falsely reporting success',async()=>{
  const f=fixture();f.api.readCommit=async id=>({sha:id,tree:{sha:id===head?tree:base},parents:[{sha:base}]});
  await assert.rejects(publishOnce(f.api),/Merge happened but/);assert.equal(f.writes(),1);
});

test('legacy QA receipt cannot authorize a live merge',async()=>{
  const f=fixture();delete f.api.plan.qa.priorityVerified;
  await assert.rejects(publishOnce(f.api),/P1–P4 proof/);assert.equal(f.writes(),0);
});

test('a general package cannot merge without revalidating its current approval',async()=>{
  const f=fixture();
  const note=await f.api.readQueue();
  const queue=JSON.parse(note.body.match(/```json\n([\s\S]*?)\n```/)[1]);
  queue.packages[0].integrationManifest={kind:'general-package',files:[]};
  const body='```json\n'+JSON.stringify(queue)+'\n```';
  f.api.readQueue=async()=>({body});
  f.api.plan.queueRevision=createHash('sha256').update(body).digest('hex');
  await assert.rejects(publishOnce(f.api),/Current general approval/);
  assert.equal(f.writes(),0);
  assert.equal((await publishOnce({...f.api,verifyGeneral:async()=>true})).state,'awaiting_live');
  assert.equal(f.writes(),1);
});

test('verification mode is pinned to the successful main QA revision',()=>{
  const event={BLOMKAMPEN_VERIFY_ONLY:'true',GITHUB_EVENT_NAME:'workflow_run',
    BLOMKAMPEN_QA_SHA:head,GITHUB_SHA:head};
  assert.deepEqual(verifierContext(event),{verifyOnly:true});
  assert.throws(()=>verifierContext({...event,GITHUB_SHA:base}),/exact successful main QA/);
  assert.deepEqual(verifierContext({}),{verifyOnly:false});
});

test('network failures retain operation and transport cause',async()=>{
  const cause=Object.assign(new Error('getaddrinfo ENOTFOUND host'),{code:'ENOTFOUND'});
  await assert.rejects(fetchWithContext('Production build-info','https://invalid',{},
    async()=>{throw Object.assign(new Error('fetch failed'),{cause})}),
    /Production build-info: fetch failed \(ENOTFOUND\)/);
});

test('main-push QA starts a production-only job without the merge secret',()=>{
  const workflow=readFileSync(require.resolve('../.github/workflows/central-publication-live.yml'),'utf8');
  const verification=workflow.split('  verify-production:\n')[1];
  assert.match(verification,/github\.event_name == 'workflow_run'/);
  assert.match(verification,/github\.event\.workflow_run\.event == 'push'/);
  assert.match(verification,/github\.event\.workflow_run\.head_branch == 'main'/);
  assert.match(verification,/BLOMKAMPEN_VERIFY_ONLY: 'true'/);
  assert.match(verification,/BLOMKAMPEN_QA_SHA:/);
  assert.doesNotMatch(verification,/BLOMKAMPEN_PUBLICATION_TOKEN/);
  assert.match(workflow.split('  verify-production:\n')[0],/BLOMKAMPEN_PUBLICATION_TOKEN/);
});
