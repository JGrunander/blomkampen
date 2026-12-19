'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {publishOnce}=require('./central-publication-live.cjs');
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
  return {api,writes:()=>writes};
}
test('exact release plan performs one normal merge, waits for live verification',async()=>{
  const f=fixture();assert.deepEqual(await publishOnce(f.api),{state:'awaiting_live',wroteMain:true,pr:100,base,head,merge:mergeSha});assert.equal(f.writes(),1);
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
