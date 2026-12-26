'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {spawnSync}=require('node:child_process');
const {compactImageReceipt,expandImageReceipt,hasImageProbe,imageEvidence,matchesImageSource,validImageReceipt,reconcileImageProduction,origin,routes}=require('./central-image-production.cjs');
const {findPublishedSource,isExactSource,validateImages}=require('./central-image-browser.cjs');
const {nextPackage}=require('./central-publication.cjs');
const fixed=c=>c.repeat(40),main=fixed('a'),base=fixed('b'),head=fixed('c'),tree=fixed('d');
const images=['basket','bed','bicycle'].map((id,index)=>({
  id,kind:'images',scope:'shared',target:`src/assets/bornholmslek/bildbank/spraklekar-${id}.webp`,
  sha256:String(index+1).repeat(64),
}));
function fixture({wrongHash=false,missingProbe=false,wrongTree=false,live=main,race=false,unmerged=false,
  wrongAnswer=false,uses=[],wrongTarget=false,duplicateProbe=false,successor=false,wrongAncestor=false,wrongBlob=false,noQa=false,badQa=false}={}){
  const served=successor?fixed('e'):main;
  if(successor&&live===main)live=served;
  const contentIds=images.map(image=>'images:shared:'+image.id);
  const item={id:'asset-intake-'+'a'.repeat(32),pr:769,owner:':46',base,head,state:'queued',dependsOn:[],
    contentIds,materialEvidence:images,
    integrationManifest:{kind:'file-delta',files:images.map((image,index)=>({path:image.target,before:fixed(String(index+1)),after:fixed(String(index+4))}))}};
  let note={body:'queue\n```json\n'+JSON.stringify({schemaVersion:1,packages:[item]})+'\n```',updated_at:'a'};
  let writes=0,probes=0,mainReads=0;
  const map={
    '/pulls/769':{number:769,merged:!unmerged,head:{sha:head},base:{ref:'main'},merge_commit_sha:main},
    ['/git/commits/'+main]:{sha:main,tree:{sha:wrongTree?fixed('f'):tree},parents:[{sha:base}]},
    ['/git/commits/'+head]:{sha:head,tree:{sha:tree}},
  };
  if(successor){
    const chain=['src','assets','bornholmslek','bildbank'];
    const trees=['0','1','2','3','4'].map(fixed);
    map['/compare/'+main+'...'+served]={status:wrongAncestor?'diverged':'ahead',behind_by:0,ahead_by:2,
      base_commit:{sha:main},merge_base_commit:{sha:main}};
    map['/git/commits/'+served]={sha:served,tree:{sha:trees[0]}};
    map['/actions/workflows/blomkampen-qa.yml/runs?head_sha='+served+'&event=push&status=success&per_page=100']={
      workflow_runs:noQa?[]:[{id:234,status:'completed',conclusion:'success',event:'push',head_sha:badQa?base:served,
        head_branch:'main',path:'.github/workflows/blomkampen-qa.yml',repository:{full_name:'JGrunander/blomkampen'},
        head_repository:{full_name:'JGrunander/blomkampen'}}]};
    chain.forEach((name,index)=>map['/git/trees/'+trees[index]]={sha:trees[index],truncated:false,
      tree:[{path:name,type:'tree',mode:'040000',sha:trees[index+1]}]});
    map['/git/trees/'+trees.at(-1)]={sha:trees.at(-1),truncated:false,tree:item.integrationManifest.files.map((file,index)=>({
      path:file.path.split('/').at(-1),type:'blob',mode:'100644',sha:wrongBlob&&index===0?fixed('f'):file.after
    }))};
  }
  const proof={servedBefore:served,servedAfter:served,probes:routes.flatMap(route=>images.map((image,index)=>({
    route,commit:served,id:image.id,target:wrongTarget&&index===0?'src/wrong.webp':image.target,
    sha256:wrongHash&&index===1?'0'.repeat(64):image.sha256,
    src:origin+`/assets/spraklekar-${image.id}-abc.webp`,visible:true,
    answeredCorrectly:!(wrongAnswer&&index===2),...uses[index],
  }))).filter((_,index)=>!(missingProbe&&index===routes.length*images.length-1))};
  if(duplicateProbe)proof.probes.push(proof.probes[0]);
  return {item,read:async path=>{assert.ok(map[path],path);return map[path]},readQueue:async()=>note,
    readMain:async()=>race&&++mainReads>1?fixed('f'):served,readLive:async()=>live,
    writeQueue:async body=>{writes++;note={...note,body}},probe:async input=>{assert.deepEqual(input,{
      merge:served,images:images.map(({id,target,sha256})=>({id,target,sha256})),
    });probes++;return proof},
    writes:()=>writes,probes:()=>probes,runId:123};
}
test('multi-image receipt records each hash, mapping and game answer on both routes exactly once',async()=>{
  const f=fixture();assert.equal((await reconcileImageProduction(f)).state,'image-production-verified');
  assert.equal(f.writes(),1);assert.equal(f.probes(),1);
  const q=JSON.parse((await f.readQueue()).body.match(/```json\n([\s\S]*?)\n```/)[1]);
  const complete=expandImageReceipt(q.packages[0]).production;
  assert.equal(complete.images.length,images.length);
  assert.equal(complete.probes.length,images.length*routes.length);
  assert.equal(validImageReceipt(q.packages[0]),true);assert.equal(nextPackage(q),undefined);
  assert.equal((await reconcileImageProduction(f)).state,'image-production-no-pending-merge');
  assert.equal(f.writes(),1);
});
test('wrong bytes, missing image, incorrect answer, wrong target, duplicate probe, wrong tree or concurrent main prevent receipt',async()=>{
  for(const options of [{wrongHash:true},{missingProbe:true},{wrongAnswer:true},{wrongTarget:true},
    {duplicateProbe:true},{wrongTree:true},{race:true}]){
    const f=fixture(options);await assert.rejects(reconcileImageProduction(f));assert.equal(f.writes(),0);
  }
});
test('no browser run before merge and exact production SHA',async()=>{
  for(const options of [{live:base},{unmerged:true}]){
    const f=fixture(options);await reconcileImageProduction(f);assert.equal(f.probes(),0);assert.equal(f.writes(),0);
  }
});
test('manifest eligibility is dynamic and rejects bad mappings, duplicates and non-image evidence',()=>{
  const {item}=fixture();assert.equal(hasImageProbe(item),true);
  assert.deepEqual(imageEvidence(item),images.map(({id,target,sha256})=>({id,target,sha256})));
  assert.equal(hasImageProbe({...item,materialEvidence:[{...images[0],id:'unknown',
    target:'src/assets/bornholmslek/bildbank/spraklekar-unknown.webp'}],
    contentIds:['images:shared:unknown'],integrationManifest:{kind:'file-delta',files:[{path:'src/assets/bornholmslek/bildbank/spraklekar-unknown.webp',before:null,after:fixed('1')} ]}}),true);
  assert.equal(hasImageProbe({...item,materialEvidence:[{...images[0],id:'bad id'}]}),false);
  assert.equal(hasImageProbe({...item,materialEvidence:[...images,images[0]]}),false);
  assert.equal(hasImageProbe({...item,materialEvidence:images.map((image,index)=>index?image:{...image,kind:'audio'})}),false);
  assert.equal(hasImageProbe({...item,contentIds:['images:shared:other',...item.contentIds.slice(1)]}),false);
  assert.equal(hasImageProbe({...item,integrationManifest:{kind:'file-delta',files:item.integrationManifest.files.slice(1)}}),false);
});
test('live URL matching requires exact image identity and production origin',()=>{
  assert.equal(matchesImageSource(origin+'/assets/spraklekar-basket-abc.webp',images[0]),true);
  assert.equal(matchesImageSource(origin+'/assets/spraklekar-basket.webp',images[0]),true);
  assert.equal(matchesImageSource(origin+'/assets/spraklekar-basketball-abc.webp',images[0]),false);
  assert.equal(matchesImageSource('https://untrusted.example/assets/spraklekar-basket-abc.webp',images[0]),false);
});
test('browser probe accepts manifest-based images and rejects malformed or duplicate identities',()=>{
  assert.equal(validateImages(images.map(({id,target,sha256})=>({id,target,sha256}))).length,3);
  assert.throws(()=>validateImages([]),/manifest/);
  assert.throws(()=>validateImages([...images.map(({id,target,sha256})=>({id,target,sha256})),
    {id:'basket',target:'src/assets/bornholmslek/bildbank/spraklekar-basket.webp',sha256:'4'.repeat(64)}]),/manifest/);
  assert.throws(()=>validateImages([{id:'../basket',target:'src/assets/bornholmslek/bildbank/spraklekar-../basket.webp',
    sha256:'4'.repeat(64)}]),/manifest/);
});
test('manifest validation loads without Playwright, while browser execution requires it',()=>{
  const script=`
    const Module=require('node:module');
    const load=Module._load;
    Module._load=function(id,...args){
      if(id==='@playwright/test')throw Error('Playwright unavailable');
      return load.call(this,id,...args);
    };
    const assert=require('node:assert/strict');
    const {validateImages,prove}=require('./central-image-browser.cjs');
    const images=[{id:'basket',target:'src/assets/bornholmslek/bildbank/spraklekar-basket.webp',sha256:'a'.repeat(64)}];
    assert.equal(validateImages(images),images);
    prove({merge:'b'.repeat(40),images}).then(
      ()=>{throw Error('Browser probe unexpectedly succeeded');},
      error=>{assert.match(error.message,/Playwright unavailable/);}
    ).catch(error=>{console.error(error);process.exitCode=1;});
  `;
  const result=spawnSync(process.execPath,['-e',script],{cwd:__dirname,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
});

test('already merged images can be verified on a fully QA-approved descendant without remerge',async()=>{
  const f=fixture({successor:true});
  assert.equal((await reconcileImageProduction(f)).state,'image-production-verified');
  const q=JSON.parse((await f.readQueue()).body.match(/```json\n([\s\S]*?)\n```/)[1]);
  const item=q.packages[0];assert.equal(item.production.merge,main);
  assert.equal(item.production.successor.commit,fixed('e'));
  assert.equal(item.production.successor.qaRun,234);
  assert.equal(validImageReceipt(item),true);assert.equal(nextPackage(q),undefined);
  assert.equal(validImageReceipt({...item,production:{...item.production,successor:undefined}}),false);
  assert.equal(validImageReceipt({...item,production:{...item.production,successor:{...item.production.successor,files:[]}}}),false);
  assert.equal((await reconcileImageProduction(f)).state,'image-production-no-pending-merge');
  assert.equal(f.writes(),1);
});
test('successor must have exact ancestry, blobs, live SHA, main QA and stable journal before receipt',async()=>{
  for(const options of [{wrongAncestor:true},{wrongBlob:true},{wrongHash:true},{wrongTree:true},{race:true}]){
    const f=fixture({successor:true,...options});await assert.rejects(reconcileImageProduction(f));assert.equal(f.writes(),0);
  }
  for(const options of [{noQa:true},{badQa:true},{live:base}]){
    const f=fixture({successor:true,...options});await reconcileImageProduction(f);
    assert.equal(f.probes(),0);assert.equal(f.writes(),0);
  }
});

test('a picture that is only an alternative or only published still gets an exact receipt',async()=>{
  const alternative={visible:true,answeredCorrectly:false,shownAs:'alternative'};
  const file={visible:false,answeredCorrectly:false,shownAs:'published-file'};
  const f=fixture({uses:[{shownAs:'correct-answer'},alternative,file]});
  assert.equal((await reconcileImageProduction(f)).state,'image-production-verified');
  for(const options of [{uses:[alternative],wrongHash:true},{uses:[file],missingProbe:true},{uses:[{...file,shownAs:'correct-answer'}]},
    {uses:[{...alternative,visible:false}]},{uses:[{...file,shownAs:'unknown'}]}]){
    const bad=fixture(options);await assert.rejects(reconcileImageProduction(bad));assert.equal(bad.writes(),0);
  }
});
test('a picture is never confused with another picture whose name starts the same',()=>{
  const mouse={id:'mouse'};
  assert.equal(isExactSource(origin+'/assets/spraklekar-mouse-aB3_-x9Z.webp',mouse,origin),true);
  assert.equal(isExactSource(origin+'/assets/spraklekar-mouse-animal-aB3_-x9Z.webp',mouse,origin),false);
  const code='"./bildbank/spraklekar-mouse.webp",x="/assets/spraklekar-mouse-animal-aB3dEx9Z.webp",y="/assets/spraklekar-mouse-Q1w2E3r4.webp",z="/assets/spraklekar-mouse-Q1w2E3r4.webp"';
  assert.equal(findPublishedSource([code],mouse,origin),origin+'/assets/spraklekar-mouse-Q1w2E3r4.webp');
  assert.throws(()=>findPublishedSource([code,'spraklekar-mouse-00000000.webp'],mouse,origin),/exactly once/);
  assert.throws(()=>findPublishedSource([''],mouse,origin),/exactly once/);
});

const {LIMIT,serializeQueue}=require('./central-queue-format.cjs');
test('the queue text is read back exactly, one package per line',()=>{
  for(const queue of [{schemaVersion:1,packages:[{id:'a',text:'rad\nrad'},{id:'b'}]},{packages:[]}])assert.deepEqual(JSON.parse(serializeQueue(queue)),queue);
  assert.equal(serializeQueue({schemaVersion:1,packages:[{id:'a'},{id:'b'}]}).split('\n').length,4);
});
function receipt(count,uses=['correct-answer','alternative','published-file']){
  const rows=Array.from({length:count},(_,i)=>({id:'picture-name-'+i,kind:'images',scope:'shared',
    target:`src/assets/bornholmslek/bildbank/spraklekar-picture-name-${i}.webp`,sha256:String(i%10).repeat(64)}));
  const files=rows.map((row,i)=>({path:row.target,before:null,after:fixed(String(i%10))}));
  const contentIds=rows.map(row=>'images:shared:'+row.id),served=fixed('e');
  return {id:'asset-intake-x',pr:820,head,state:'published',contentIds,materialEvidence:rows,integrationManifest:{kind:'file-delta',files},
    production:{kind:'image-browser-production',pr:820,head,merge:main,successor:{commit:served,ancestor:main,qaRun:9,files:files.map(f=>({path:f.path,sha:f.after}))},
      servedBefore:served,servedAfter:served,contentIds,images:rows.map(({id,target,sha256})=>({id,target,sha256})),runId:7,
      probes:routes.flatMap(route=>rows.map((row,i)=>{const shownAs=uses[i%uses.length];return {route,commit:served,id:row.id,target:row.target,sha256:row.sha256,
        src:origin+`/assets/spraklekar-${row.id}-A_b-${i}xyz.webp`,visible:shownAs!=='published-file',answeredCorrectly:shownAs==='correct-answer',shownAs}}))}};
}
test('a short receipt keeps every fact of the complete one, and the largest package fits beside the history',()=>{
  const complete=receipt(75),short=compactImageReceipt(complete);
  assert(validImageReceipt(complete)&&validImageReceipt(short));
  assert.deepEqual(expandImageReceipt(short).production,complete.production);
  const added=JSON.stringify(short.production).length;
  assert(added<7000,String(added));
  assert(JSON.stringify(complete.production).length>LIMIT);
});
test('a short receipt is refused after any change',()=>{
  const change=edit=>{const item=structuredClone(compactImageReceipt(receipt(4)));edit(item);return validImageReceipt(item)};
  assert.equal(change(()=>{}),true);
  for(const [name,edit] of Object.entries({
    'another published file':i=>{i.production.shown['/']['picture-name-0']='c-other'},
    'another way it was shown':i=>{i.production.shown['/']['picture-name-0']=i.production.shown['/']['picture-name-0'].replace('c','a')},
    'a missing picture':i=>{delete i.production.shown['/']['picture-name-1']},
    'an extra picture':i=>{i.production.shown['/'].extra='c-abc'},
    'a missing route':i=>{delete i.production.shown['/dela/spraklekar']},
    'another picture hash':i=>{i.materialEvidence[0].sha256='f'.repeat(64)},
    'another file':i=>{i.integrationManifest.files[0].after=fixed('f')},
    'another merge':i=>{i.production.merge=fixed('f')},
    'another run':i=>{i.production.runId=8},
    'another served version':i=>{i.production.servedAfter=fixed('f')},
    'another pull request':i=>{i.pr=821},
    'no fingerprint':i=>{delete i.production.fingerprint},
    'a contradicting copy':i=>{i.production.images=[]},
    'an unknown format':i=>{i.production.format=3},
    'an unsafe name':i=>{i.production.shown['/']['picture-name-0']='c/../x'},
  }))assert.equal(change(edit),false,name);
});
