'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {hasImageProbe,validImageReceipt,reconcileImageProduction,origin,routes}=require('./central-image-production.cjs');
const {nextPackage}=require('./central-publication.cjs');
const fixed=c=>c.repeat(40),main=fixed('a'),base=fixed('b'),head=fixed('c'),tree=fixed('d'),expected='e'.repeat(64);
function fixture({wrongHash=false,missingRoute=false,wrongTree=false,live=main,race=false,unmerged=false}={}){
  const item={id:'asset-intake-'+'a'.repeat(32),pr:769,owner:':46',base,head,state:'queued',dependsOn:[],
    contentIds:['images:shared:airplane'],materialEvidence:[{id:'airplane',kind:'images',scope:'shared',target:'src/assets/bornholmslek/bildbank/spraklekar-airplane.webp',sha256:expected}]};
  let note={body:'queue\n```json\n'+JSON.stringify({schemaVersion:1,packages:[item]})+'\n```',updated_at:'a'};
  let writes=0,probes=0,mainReads=0;
  const map={
    '/pulls/769':{number:769,merged:!unmerged,head:{sha:head},base:{ref:'main'},merge_commit_sha:main},
    ['/git/commits/'+main]:{sha:main,tree:{sha:wrongTree?fixed('f'):tree},parents:[{sha:base}]},
    ['/git/commits/'+head]:{sha:head,tree:{sha:tree}},
  };
  const proof={servedBefore:main,servedAfter:main,probes:routes.slice(0,missingRoute?1:2).map(route=>({route,commit:main,id:'airplane',sha256:wrongHash?'0'.repeat(64):expected,src:origin+'/assets/spraklekar-airplane-abc.webp',visible:true,answeredCorrectly:true}))};
  return {item,read:async path=>{assert.ok(map[path],path);return map[path]},readQueue:async()=>note,
    readMain:async()=>race&&++mainReads>1?fixed('f'):main,readLive:async()=>live,
    writeQueue:async body=>{writes++;note={...note,body}},probe:async input=>{assert.deepEqual(input,{merge:main,expected});probes++;return proof},
    writes:()=>writes,probes:()=>probes,runId:123};
}
test('image receipt records real browser evidence on both routes exactly once',async()=>{
  const f=fixture();assert.equal((await reconcileImageProduction(f)).state,'image-production-verified');
  assert.equal(f.writes(),1);assert.equal(f.probes(),1);
  const q=JSON.parse((await f.readQueue()).body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(validImageReceipt(q.packages[0]),true);assert.equal(nextPackage(q),undefined);
  assert.equal((await reconcileImageProduction(f)).state,'image-production-no-pending-merge');
  assert.equal(f.writes(),1);
});
test('wrong bytes, one route, wrong merge tree or concurrent main prevent image receipt',async()=>{
  for(const options of [{wrongHash:true},{missingRoute:true},{wrongTree:true},{race:true}]){
    const f=fixture(options);await assert.rejects(reconcileImageProduction(f));assert.equal(f.writes(),0);
  }
});
test('no browser run before merge and exact production SHA',async()=>{
  for(const options of [{live:base},{unmerged:true}]){
    const f=fixture(options);await reconcileImageProduction(f);assert.equal(f.probes(),0);assert.equal(f.writes(),0);
  }
});
test('unsupported image or mixed batch needs a real new probe before automatic merge',()=>{
  const {item}=fixture();assert.equal(hasImageProbe(item),true);
  assert.equal(hasImageProbe({...item,materialEvidence:[{...item.materialEvidence[0],id:'unknown'}]}),false);
  assert.equal(hasImageProbe({...item,materialEvidence:[...item.materialEvidence,...item.materialEvidence]}),false);
});
