'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {identity,productionReceipt,validHistoricalDela,reconcileHistoricalDela}=require('./central-historical-dela.cjs');
const {nextPackage}=require('./central-publication.cjs');
const main='a'.repeat(40);
function fixture({changed=false,badReceipt=false,race=false,notLive=false}={}){
  const item={id:identity.id,pr:742,owner:':16',head:identity.head,base:identity.base,state:'awaiting_qa',
    contentIds:identity.files.map(f=>'p0-dela-teacher:'+f.path),dependsOn:[],
    integrationManifest:{kind:'file-delta',sourceComment:identity.sourceComment,files:identity.files}};
  let note={body:'queue\n```json\n'+JSON.stringify({schemaVersion:1,packages:[item]})+'\n```',updated_at:'a'};
  let writes=0,reads=0;
  const commit=(sha,tree,parents=[])=>({sha,tree:{sha:tree},parents:parents.map(sha=>({sha}))});
  const baseTree='b'.repeat(40),candidateTree='c'.repeat(40),servedTree='d'.repeat(40),currentTree='e'.repeat(40);
  const files=(after,mutate=false)=>identity.files.map((f,i)=>({path:f.path,type:'blob',mode:'100644',sha:mutate&&i===0?'f'.repeat(40):after?f.after:f.before}));
  const map={
    '/pulls/742':{merged:true,number:742,base:{ref:'main'},head:{sha:identity.head},merge_commit_sha:identity.merge},
    ['/git/commits/'+identity.merge]:commit(identity.merge,candidateTree,[identity.base]),
    ['/git/commits/'+identity.head]:commit(identity.head,candidateTree),
    ['/git/commits/'+identity.base]:commit(identity.base,baseTree),
    ['/git/commits/'+identity.served]:commit(identity.served,servedTree),
    ['/git/commits/'+main]:commit(main,currentTree),
    ['/issues/comments/'+identity.receiptComment]:{id:identity.receiptComment,author_association:badReceipt?'NONE':'OWNER',
      issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/731',body:identity.merge+' '+identity.served+' **7/7 godkända** `/dela` `/dela/svenska/engelska` exakt build-info före och efter'},
    ['/compare/'+identity.merge+'...'+identity.served]:{behind_by:0,merge_base_commit:{sha:identity.merge}},
    ['/compare/'+identity.served+'...'+main]:{behind_by:0,merge_base_commit:{sha:identity.served}},
    ...Object.fromEntries([[baseTree,files(false)],[candidateTree,files(true)],[servedTree,files(true)],[currentTree,files(true,changed)]].map(([sha,tree])=>['/git/trees/'+sha+'?recursive=1',{sha,truncated:false,tree}])),
  };
  return {item,read:async path=>{assert.ok(map[path],path);return map[path]},readQueue:async()=>note,
    readMain:async()=>race&&++reads>1?'9'.repeat(40):main,
    readLive:async()=>notLive?identity.served:main,writeQueue:async body=>{writes++;note={...note,body}},writes:()=>writes};
}
test('historical #742 exact merge and prior 7/7 receipt, all four blobs unchanged on the current served main',async()=>{
  const f=fixture();const r=await reconcileHistoricalDela(f);assert.equal(r.state,'historical-dela-reconciled');assert.equal(f.writes(),1);
  const q=JSON.parse((await f.readQueue()).body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(q.packages[0].state,'published');assert.equal(nextPackage(q),undefined);assert.equal(validHistoricalDela(q.packages[0]),true);
  assert.equal((await reconcileHistoricalDela(f)).state,'historical-dela-already-reconciled');assert.equal(f.writes(),1);
});
test('historical receipt cannot certify changed files, a non-owner note or a journal race',async()=>{
  for(const options of [{changed:true},{badReceipt:true},{race:true}]){
    const f=fixture(options);await assert.rejects(reconcileHistoricalDela(f));assert.equal(f.writes(),0);
  }
  const f=fixture({notLive:true});assert.equal((await reconcileHistoricalDela(f)).state,'historical-dela-awaiting-current-live');assert.equal(f.writes(),0);
});
test('historical receipt restricted to exact known package, exact recorded proof and valid current SHA',()=>{
  const {item}=fixture();const published={...item,state:'published',production:productionReceipt(main)};
  assert.equal(validHistoricalDela(published),true);
  for(const bad of [{...published,pr:999},{...published,production:{...published.production,verifiedBrowserCases:8}},{...published,production:{...published.production,unchangedFilesOnServedMain:'invalid'}}]) assert.equal(validHistoricalDela(bad),false);
});
