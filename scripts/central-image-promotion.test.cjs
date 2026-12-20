'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {promoteApprovedImage,verifiedQueuedImage}=require('./central-image-promotion.cjs');
const {planFileMerge}=require('./central-publication.cjs');
const {publishOnce}=require('./central-publication-live.cjs');
const repo='JGrunander/blomkampen',base='1'.repeat(40),head='2'.repeat(40),baseTree='3'.repeat(40),headTree='4'.repeat(40);
const sha=(algo,bytes)=>createHash(algo).update(bytes).digest('hex');
const block=v=>'\x60\x60\x60json\n'+JSON.stringify(v)+'\n\x60\x60\x60';
const decode=note=>JSON.parse(note.body.match(/\x60\x60\x60json\n([\s\S]*?)\n\x60\x60\x60/)[1]);
const blob=value=>{const bytes=Buffer.from(value);return{encoding:'base64',content:bytes.toString('base64'),
  sha:sha('sha1',Buffer.concat([Buffer.from('blob '+bytes.length+'\0'),bytes]))};};
function fixture({draft=true,older=true,staleMetadata=false,mutate=()=>{}}={}) {
  const pictures=['basket','bed','bicycle'].map(name=>({name,...blob('fixture picture: '+name)}));
  const evidence=pictures.map(({name,...picture})=>({
    id:name,kind:'images',scope:'shared',target:`src/assets/bornholmslek/bildbank/spraklekar-${name}.webp`,
    sha256:sha('sha256',Buffer.from(picture.content,'base64')),
  }));
  const sources=pictures.map(picture=>`material-inbox/images/spraklekar-${picture.name}.webp`);
  const id='asset-intake-'+sha('sha256',JSON.stringify(evidence)).slice(0,32);
  const registry=blob(JSON.stringify({version:1,approvals:evidence.map((material,index)=>({
    ...material,approved:true,path:sources[index],blob:pictures[index].sha,before:null,
  }))}));
  const manifest={id,owner:':46',base,head,state:'awaiting_qa',contentIds:evidence.map(row=>'images:shared:'+row.id),dependsOn:[],
    materialEvidence:evidence,integrationManifest:{kind:'file-delta',files:evidence.map((row,index)=>({
      path:row.target,before:null,after:pictures[index].sha,
    }))}};
  const item={...manifest,pr:769};
  const previous={id:'older-waiting',pr:739,owner:':30',head:'7'.repeat(40),base:'8'.repeat(40),state:'awaiting_qa',contentIds:['design:teacher'],dependsOn:[]};
  const pull={number:769,node_id:'fixture-node',state:'open',merged:false,draft,mergeable:true,body:block(manifest),
    head:{ref:'material-intake/'+id,sha:head,repo:{full_name:repo}},base:{ref:'main',sha:staleMetadata?'a'.repeat(40):base,repo:{full_name:repo}}};
  const otherPull={number:739,state:'open',merged:false,draft:false};
  const obj=(path,sha)=>({path,sha,type:'blob',mode:'100644'});
  const before=[...pictures.map((picture,index)=>obj(sources[index],picture.sha)),
    obj('docs/content-review/material-intake-approvals.json',registry.sha)];
  const after=[...before,...pictures.map((picture,index)=>obj(evidence[index].target,picture.sha))];
  const run={id:100,head_sha:head,event:'pull_request',status:'completed',conclusion:'success',path:'.github/workflows/blomkampen-qa.yml',
    repository:{full_name:repo},head_repository:{full_name:repo},pull_requests:[{number:769,head:{sha:head},base:{ref:'main',sha:staleMetadata?'a'.repeat(40):base}}]};
  const job=(name,steps=[])=>({name,run_id:100,conclusion:'success',steps:steps.map(name=>({name,conclusion:'success'}))});
  const jobs=[job('risk-classification',['Image QA '+base+' '+head]),job('validate-and-test'),job('word-bank-qa'),job('full-regression',[
    'Validate candidate content (P1)','Check out exact PR base for regression comparison','Run identical unit tests on base',
    'Compare complete regression reports and classify P1–P4','Upload prioritized follow-up queue']),
    ...[1,2,3,4].map(n=>job('full-browser-shard ('+n+'/4)',[
      'Build production app','List browser tests assigned to this shard','Run complete browser end-to-end shard',
      'Resolve exact browser comparison base','Check out exact PR base app','Build exact PR base app',
      'Run identical browser shard against exact PR base app','Compare exact base and candidate browser results as P1–P4',
      'Upload complete browser comparison evidence'])),
    job('full-browser',['Require selected browser shards and unit regression to succeed'])];
  const artifacts=['blomkampen-base-vitest-report','blomkampen-full-vitest-report','blomkampen-qa-follow-up',
    ...[1,2,3,4].map(n=>'blomkampen-full-playwright-report-'+n)].map((name,i)=>({name,id:i+1,expired:false,workflow_run:{id:100,head_sha:head}}));
  const checks=['validate-and-test','word-bank-qa','Workers Builds: blomkampen'].map(name=>({name,head_sha:head,conclusion:'success'}));
  const runs=[run];
  mutate({item,previous,pull,otherPull,run,runs,jobs,artifacts,checks,before,after,manifest});
  let note={body:'Heading\n'+block({schemaVersion:1,packages:older?[previous,item]:[item]})+'\nFooter',updated_at:'initial'};
  let writes=0,ready=0,main=base,mergeCalls=0;
  const read=async path=>{
    const fixed=new Map([
      ['/pulls/769',pull],['/pulls/739',otherPull],['/git/commits/'+base,{sha:base,tree:{sha:baseTree}}],
      ['/git/commits/'+head,{sha:head,tree:{sha:headTree},parents:[{sha:base}]}],
      ['/git/trees/'+baseTree+'?recursive=1',{sha:baseTree,truncated:false,tree:before}],
      ['/git/trees/'+headTree+'?recursive=1',{sha:headTree,truncated:false,tree:after}],
      ...pictures.map(picture=>['/git/blobs/'+picture.sha,picture]),
      ['/git/blobs/'+registry.sha,registry],
      ['/actions/workflows/blomkampen-qa.yml/runs?event=pull_request&head_sha='+head+'&per_page=100',{total_count:runs.length,workflow_runs:runs}],
      ['/actions/runs/100/jobs?per_page=100',{total_count:jobs.length,jobs}],
      ['/actions/runs/100/artifacts?per_page=100',{total_count:artifacts.length,artifacts}],
      ['/commits/'+head+'/check-runs?per_page=100',{total_count:checks.length,check_runs:checks}],
      ['/compare/'+base+'...'+head,{merge_base_commit:{sha:base},behind_by:0}],
    ]);
    if(!fixed.has(path))throw Error('Unexpected mocked route '+path);return fixed.get(path);
  };
  const ctx={repository:repo,read,readQueue:async()=>note,readMain:async()=>main,
    writeQueue:async body=>{writes++;note={body,updated_at:'written'};},
    markReady:async id=>{assert.equal(id,pull.node_id);ready++;pull.draft=false;}};
  return {ctx,pull,item,previous,note:()=>note,writes:()=>writes,ready:()=>ready,
    setMain:value=>{main=value;},setMerge:()=>{mergeCalls++;pull.merged=true;pull.state='closed';pull.merge_commit_sha='9'.repeat(40);main=pull.merge_commit_sha;},mergeCalls:()=>mergeCalls};
}
test('exact four-shard QA promotes a three-image package independently of older unready package, with no merge during promotion',async()=>{
  const f=fixture({staleMetadata:true});
  assert.equal((await promoteApprovedImage(f.ctx)).state,'image-marked-ready');
  assert.equal(f.ready(),1);assert.equal(f.writes(),0);
  assert.equal((await promoteApprovedImage(f.ctx)).state,'image-promoted');
  assert.equal(f.writes(),1);
  const q=decode(f.note()),item=q.packages[0];
  assert.equal(item.pr,769);assert.equal(item.state,'queued');assert.equal(item.evidence.autoImageQa,true);
  assert.equal(q.packages[1].pr,739);assert.equal(q.packages[1].state,'awaiting_qa');
  assert.ok(f.note().body.startsWith('Heading'));assert.ok(f.note().body.endsWith('Footer'));
  assert.equal((await promoteApprovedImage(f.ctx)).state,'promotion-existing-release');
  assert.equal(f.ready(),1);assert.equal(f.writes(),1);
  const verified=await verifiedQueuedImage({read:f.ctx.read,main:base,pull:f.pull,item,packages:q.packages,repository:repo});
  const publication=planFileMerge(q,{main:base,live:base,pr:f.pull,verified});
  const plan={id:item.id,base,head,pr:item.pr,queueRevision:sha('sha256',f.note().body),qa:verified,publication};
  const result=await publishOnce({plan,enabled:true,readQueue:f.ctx.readQueue,readMain:f.ctx.readMain,readPr:async()=>f.pull,
    readLive:async()=>base,readCommit:async id=>({sha:id,tree:{sha:headTree},parents:[{sha:base}]}),
    merge:async(pr,body)=>{assert.equal(pr,769);assert.deepEqual(body,{sha:head,merge_method:'squash'});f.setMerge();return{merged:true,sha:f.pull.merge_commit_sha};}});
  assert.equal(result.state,'awaiting_live');assert.equal(f.mergeCalls(),1);
  assert.equal(decode(f.note()).packages[0].state,'queued','never mark published on merge');
});
for(const [name,mutate] of [
  ['failed QA',x=>{x.run.conclusion='failure';}],
  ['newer unfinished exact QA',x=>{x.runs.push({...x.run,id:101,status:'in_progress',conclusion:null});}],
  ['wrong actual base despite apparently current PR metadata',x=>{x.jobs[0].steps[0].name='Image QA '+'a'.repeat(40)+' '+head;}],
  ['missing actual base proof',x=>{x.jobs[0].steps=[];}],
  ['failed actual base proof',x=>{x.jobs[0].steps[0].conclusion='failure';}],
  ['wrong base ref',x=>{x.run.pull_requests[0].base.ref='other';}],
  ['wrong base repository',x=>{x.pull.base.repo.full_name='foreign/blomkampen';}],
  ['missing shard',x=>{x.jobs.splice(x.jobs.findIndex(j=>j.name==='full-browser-shard (2/4)'),1);}],
  ['failed final gate',x=>{x.jobs.find(j=>j.name==='full-browser').conclusion='failure';}],
  ['expired browser artifact',x=>{x.artifacts[3].expired=true;}],
  ['missing required check',x=>{x.checks.splice(0,1);}],
  ['extra source change',x=>{x.after.push({...x.after[0],path:'src/other.ts'});}],
  ['changed manifest after admission',x=>{x.item.integrationManifest={kind:'file-delta',files:[]};}],
  ['unverified dependency',x=>{x.item.dependsOn=[x.previous.id];x.manifest.dependsOn=[x.previous.id];x.pull.body=block(x.manifest);}],
])test(name+' never promotes or marks ready',async()=>{
  const f=fixture({mutate});
  const result=await promoteApprovedImage(f.ctx);
  assert.equal(result.state,'promotion-no-ready-image');assert.equal(f.ready(),0);assert.equal(f.writes(),0);
});
test('ready PR without successful Workers Build waits; draft can be marked ready only after exact QA',async()=>{
  const f=fixture({mutate:x=>{x.checks.pop();}});
  assert.equal((await promoteApprovedImage(f.ctx)).state,'image-marked-ready');
  assert.equal((await promoteApprovedImage(f.ctx)).state,'promotion-no-ready-image');
  assert.equal(f.writes(),0);
});
test('an earlier merged but unreconciled package stops all automatic promotion',async()=>{
  const f=fixture({mutate:x=>{x.otherPull.merged=true;x.otherPull.state='closed';}});
  assert.equal((await promoteApprovedImage(f.ctx)).state,'promotion-reconcile-existing-pr');
  assert.equal(f.writes(),0);assert.equal(f.ready(),0);
});
test('changed main or queue prior to write stops promotion',async()=>{
  const f=fixture({draft:false});let reads=0;
  const result=await promoteApprovedImage({...f.ctx,readMain:async()=>++reads===1?base:'9'.repeat(40)});
  assert.equal(result.state,'promotion-stale');assert.equal(f.writes(),0);
});
test('ambiguous interrupted mark-ready recovers idempotently on next run',async()=>{
  const f=fixture();
  await assert.rejects(promoteApprovedImage({...f.ctx,markReady:async id=>{await f.ctx.markReady(id);throw Error('transport interrupted');}}),/interrupted/);
  assert.equal((await promoteApprovedImage(f.ctx)).state,'image-promoted');
  assert.equal(f.ready(),1);assert.equal(f.writes(),1);
});

test('stale run metadata without exact actual comparison proof never promotes',async()=>{
  const f=fixture({staleMetadata:true,mutate:x=>{x.jobs[0].steps=[];}});
  assert.equal((await promoteApprovedImage(f.ctx)).state,'promotion-no-ready-image');
  assert.equal(f.ready(),0);assert.equal(f.writes(),0);
});
