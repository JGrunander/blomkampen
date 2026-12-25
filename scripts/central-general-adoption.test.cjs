'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  adoptGeneralPackage,verifyAdoptedGeneral,generalPromotionBlockers,promoteGeneralPackage,
} = require('./central-general-adoption.cjs');
const {createHash}=require('node:crypto');

const base='1'.repeat(40),head='2'.repeat(40),baseTree='3'.repeat(40),headTree='4'.repeat(40);
const oldBlob='a'.repeat(40),newBlob='b'.repeat(40),repository='JGrunander/blomkampen';
const fence = value => '```json\n'+JSON.stringify(value)+'\n```';

function fixture() {
  const file={path:'src/components/ShareCategories.tsx',before:oldBlob,after:newBlob};
  const manifest={kind:'central-general-package-approval-v1',id:'general-share-copy',owner:':30',pr:800,
    base,head,contentIds:['design:share-copy'],dependsOn:[],
    integrationManifest:{kind:'general-package',files:[file]},productionManifest:{routes:['/','/dela/spraklekar']}};
  const pull={number:800,state:'open',merged:false,draft:false,
    head:{sha:head,ref:'fix/share-copy',repo:{full_name:repository}},
    base:{sha:base,ref:'main',repo:{full_name:repository}},mergeable:true};
  const comment={id:101,user:{login:'JGrunander'},author_association:'OWNER',body:fence(manifest)};
  const blob=(sha,path=file.path)=>({path,sha,type:'blob',mode:'100644'});
  const responses=new Map([
    ['/pulls/800',pull],
    ['/git/commits/'+base,{sha:base,tree:{sha:baseTree}}],
    ['/git/commits/'+head,{sha:head,tree:{sha:headTree}}],
    ['/git/trees/'+baseTree+'?recursive=1',{sha:baseTree,truncated:false,tree:[blob(oldBlob)]}],
    ['/git/trees/'+headTree+'?recursive=1',{sha:headTree,truncated:false,tree:[blob(newBlob)]}],
    ['/compare/'+base+'...'+head,{merge_base_commit:{sha:base},behind_by:0,ahead_by:1}],
  ]);
  let note={body:'Heading\n'+fence({schemaVersion:1,packages:[]})+'\nFooter',updated_at:'old'};
  let writes=0,comments=[comment];
  const api={repository,read:async path => path.startsWith('/pulls?')?[pull]:
    path.startsWith('/issues/800/comments?')?comments:responses.get(path),
    readQueue:async()=>note,readMain:async()=>base,
    writeQueue:async body=>{writes++;note={body,updated_at:'new'};}};
  return {api,pull,comment,manifest,file,responses,setComments:value=>{comments=value;},note:()=>note,writes:()=>writes};
}

test('registers an approved exact package once, preserving the journal and leaving QA pending',async()=>{
  const f=fixture();
  assert.deepEqual(await adoptGeneralPackage(f.api),
    {state:'general-adopted-awaiting-qa',pr:800,id:'general-share-copy',rejected:[]});
  const note=f.note();
  const queue=JSON.parse(note.body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(queue.packages[0].state,'awaiting_qa');
  assert.equal(queue.packages[0].approval.comment,101);
  assert.ok(note.body.startsWith('Heading\n'));
  assert.ok(note.body.endsWith('\nFooter'));
  assert.equal((await adoptGeneralPackage(f.api)).state,'no-general-adoption');
  assert.equal(f.writes(),1);
});

for (const [name,mutate,reason] of [
  ['foreign PR',f=>{f.pull.head.repo.full_name='other/repo';},'pull-request-revision-mismatch'],
  ['untrusted approval',f=>{f.comment.author_association='MEMBER';},'missing-or-ambiguous-owner-approval'],
  ['stale head',f=>{f.manifest.head='c'.repeat(40);f.comment.body=fence(f.manifest);},'missing-or-ambiguous-owner-approval'],
  ['mismatched blob',f=>{f.manifest.integrationManifest.files[0].after='c'.repeat(40);f.comment.body=fence(f.manifest);},'file-manifest-mismatch'],
  ['unlisted change',f=>{f.responses.get('/git/trees/'+headTree+'?recursive=1').tree.push(
    {path:'src/pages/SharedEdition.tsx',sha:newBlob,type:'blob',mode:'100644'});},'file-manifest-mismatch'],
  ['unsupported workflow',f=>{f.file.path='.github/workflows/qa.yml';f.comment.body=fence(f.manifest);},'unsupported-or-invalid-file-manifest'],
  ['external route',f=>{f.manifest.productionManifest.routes=['//evil.example'];f.comment.body=fence(f.manifest);},'invalid-production-routes'],
  ['stale base',f=>{f.manifest.base='c'.repeat(40);f.comment.body=fence(f.manifest);},'pull-request-revision-mismatch'],
  ['unknown dependency',f=>{f.manifest.dependsOn=['unknown'];f.comment.body=fence(f.manifest);},'invalid-identities-or-dependencies'],
  ['duplicate approval',f=>{f.setComments([f.comment,{...f.comment,id:102}]);},'missing-or-ambiguous-owner-approval'],
]) test('rejects '+name+' without writing',async()=>{
  const f=fixture();mutate(f);
  assert.deepEqual(await adoptGeneralPackage(f.api),{state:'no-general-adoption',rejected:[{pr:800,reason}]});
  assert.equal(f.writes(),0);
});

test('stale journal, main, PR or approval never overwrites a concurrent write',async()=>{
  for (const change of ['journal','main','pull','approval']) {
    const f=fixture();let reads=0;
    if(change==='journal') f.api.readQueue=async()=>++reads===1?f.note():{...f.note(),updated_at:'newer'};
    else if(change==='main') f.api.readMain=async()=>++reads===1?base:'d'.repeat(40);
    else if(change==='pull') {
      const read=f.api.read;
      f.api.read=async path=>path==='/pulls/800'?{...f.pull,draft:true}:read(path);
    }
    else {
      const read=f.api.read;
      f.api.read=async path=>path.startsWith('/issues/800/comments?') && ++reads===2
        ? [{...f.comment,body:f.comment.body+' edited'}] : read(path);
    }
    assert.equal((await adoptGeneralPackage(f.api)).state,'general-adoption-stale');
    assert.equal(f.writes(),0);
  }
});

test('does not register an overlapping active file or exceed the existing three-package WIP limit',async()=>{
  for(const full of [false,true]) {
    const f=fixture();
    const packages=Array.from({length:full?3:1},(_,i)=>({id:'other-'+i,owner:':30',pr:i+1,
      base,head,state:'awaiting_qa',contentIds:['other:'+i],
      integrationManifest:{kind:'file-delta',files:[{path:f.file.path}]}}));
    f.api.readQueue=async()=>({body:fence({schemaVersion:1,packages}),updated_at:'old'});
    const result=await adoptGeneralPackage(f.api);
    assert.equal(result.state,full?'general-adoption-wip-full':'no-general-adoption');
    if(!full) assert.equal(result.rejected[0].reason,'active-file-overlap');
    assert.equal(f.writes(),0);
  }
});

test('recovers after an interrupted queue write without adding a duplicate',async()=>{
  const f=fixture();const write=f.api.writeQueue;
  await assert.rejects(adoptGeneralPackage({...f.api,writeQueue:async body=>{await write(body);throw Error('interrupted');}}),/interrupted/);
  assert.equal((await adoptGeneralPackage(f.api)).state,'no-general-adoption');
  assert.equal(f.writes(),1);
});

test('registers a typed content package only with exact activation, source and entry identity',async()=>{
  const f=fixture();
  const sourcePath='content/source/german-beginner-01-2026-11-04.json';
  const makeSource=row=>{
    const content=JSON.stringify([row]);
    const sha=createHash('sha1').update('blob '+Buffer.byteLength(content)+'\0').update(content).digest('hex');
    return {path:sourcePath,sha,encoding:'base64',content:Buffer.from(content).toString('base64')};
  };
  const baseSource=makeSource({entryId:'de-hallo',language:'de',hint:'Old',name:'HALLO'});
  const candidateSource=makeSource({entryId:'de-hallo',language:'de',hint:'New',name:'HALLO'});
  f.manifest.integrationManifest={
    kind:'typed-content-delta',
    contentManifest:{kind:'typed-content-delta-v1',category:'ordinary-words',language:'de',
      activationApproved:true,source:{path:sourcePath,blob:candidateSource.sha,encoding:'base64'},
      changes:[{id:'word:de:hallo',entryId:'de-hallo',operation:'replace',
        category:'ordinary-words',language:'de',fields:['hint'],
        previous:{hint:'Old'},next:{hint:'New'}}]},
    files:[{path:sourcePath,before:baseSource.sha,after:candidateSource.sha}],
  };
  f.manifest.contentIds=['word:de:hallo'];
  f.pull.head.sha=head;
  f.comment.body=fence(f.manifest);
  f.file.path=sourcePath;
  f.responses.set('/git/trees/'+headTree+'?recursive=1',{sha:headTree,truncated:false,
    tree:[{path:sourcePath,sha:candidateSource.sha,type:'blob',mode:'100644'}]});
  f.responses.set('/git/trees/'+baseTree+'?recursive=1',{sha:baseTree,truncated:false,
    tree:[{path:sourcePath,sha:baseSource.sha,type:'blob',mode:'100644'}]});
  f.responses.set('/contents/'+sourcePath+'?ref='+base,baseSource);
  f.responses.set('/contents/'+sourcePath+'?ref='+head,candidateSource);
  const read=f.api.read;
  f.api.read=async path=>path.startsWith('/contents/')?f.responses.get(path):read(path);
  assert.deepEqual(await adoptGeneralPackage(f.api),
    {state:'general-adopted-awaiting-qa',pr:800,id:'general-share-copy',rejected:[]});
});

test('promotion requires exact QA, published dependencies, current base/head and ready PR',()=>{
  const f=fixture();
  const item={id:'general-copy',pr:800,head,base,state:'awaiting_qa',
    approval:{kind:'central-general-package-approval-v1'},dependsOn:[],
    integrationManifest:{kind:'general-package'}};
  const qa={state:'waiting-package-qa-confirmed',pr:800,head,base,
    priorityVerified:true,fileCount:1};
  assert.deepEqual(generalPromotionBlockers(item,{qa,pr:f.pull,main:base,packages:[item]}),[]);
  assert.ok(generalPromotionBlockers(item,{qa:{...qa,head:'c'.repeat(40)},
    pr:f.pull,main:base,packages:[item]}).includes('exact-current-qa-unconfirmed'));
  assert.ok(generalPromotionBlockers(item,{qa,pr:{...f.pull,draft:true},
    main:base,packages:[item]}).includes('pull-request-is-draft'));
  assert.ok(generalPromotionBlockers({...item,dependsOn:['blocked']},{qa,pr:f.pull,
    main:base,packages:[item]}).includes('dependency-not-production-verified'));
  assert.ok(generalPromotionBlockers({...item,integrationManifest:{kind:'typed-content-delta'}},
    {qa,pr:f.pull,main:base,packages:[item]}).includes('typed-content-runtime-proof-missing'));
});

test('promotion rechecks approval and revisions and writes queued once only after QA',async()=>{
  const f=fixture();
  await adoptGeneralPackage(f.api);
  const item=JSON.parse(f.note().body.match(/```json\n([\s\S]*?)\n```/)[1]).packages[0];
  const plan={id:item.id,pr:item.pr,head:item.head,base:item.base,main:base,
    queueRevision:createHash('sha256').update(f.note().body).digest('hex'),
    qa:{state:'waiting-package-qa-confirmed',pr:item.pr,head:item.head,base:item.base,
      priorityVerified:true,fileCount:1}};
  const promotion=()=>promoteGeneralPackage({...f.api,readPr:async()=>f.pull,plan});
  assert.equal((await promotion()).state,'general-promoted-queued');
  const saved=JSON.parse(f.note().body.match(/```json\n([\s\S]*?)\n```/)[1]).packages[0];
  assert.equal(saved.state,'queued');
  assert.equal(saved.qaPromotion.kind,'central-exact-qa-promotion-v1');
  assert.equal(f.writes(),2);
  assert.equal((await promotion()).state,'general-promotion-stale');
  assert.equal(f.writes(),2);
});

test('promotion rejects an owner approval changed after registration',async()=>{
  const f=fixture();
  await adoptGeneralPackage(f.api);
  const item=JSON.parse(f.note().body.match(/```json\n([\s\S]*?)\n```/)[1]).packages[0];
  const plan={id:item.id,pr:item.pr,head:item.head,base:item.base,main:base,
    queueRevision:createHash('sha256').update(f.note().body).digest('hex'),
    qa:{state:'waiting-package-qa-confirmed',pr:item.pr,head:item.head,base:item.base,
      priorityVerified:true,fileCount:1}};
  f.setComments([{...f.comment,body:f.comment.body+' changed'}]);
  await assert.rejects(promoteGeneralPackage({...f.api,readPr:async()=>f.pull,plan}),
    /general-approval-or-package-changed: approval/);
  assert.equal(f.writes(),1);
});

test('revalidates owner approval and exact package before future promotion or merge',async()=>{
  const f=fixture();
  await adoptGeneralPackage(f.api);
  const item=JSON.parse(f.note().body.match(/```json\n([\s\S]*?)\n```/)[1]).packages[0];
  const verify=()=>verifyAdoptedGeneral({read:f.api.read,repository,item,main:base,packages:[item]});
  assert.equal(await verify(),true);
  f.comment.body+=' edited';
  await assert.rejects(verify(),/general-approval-or-package-changed/);
  f.setComments([]);
  await assert.rejects(verify(),/missing-or-ambiguous-owner-approval/);
});
