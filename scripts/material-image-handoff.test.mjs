import test from 'node:test';
import assert from 'node:assert/strict';
import { materialBatchId } from './material-file-manifest.mjs';
import { githubImageQueue, inspectImages } from './material-image-handoff.mjs';
const base='1'.repeat(40), tree0='2'.repeat(40), tree1='3'.repeat(40), head='4'.repeat(40), blob='5'.repeat(40), digest='6'.repeat(64);
const target='src/assets/bornholmslek/bildbank/spraklekar-sol.webp';
const materials=[{id:'sol',kind:'images',scope:'shared',sha256:digest,target}];
const batch={materials,id:materialBatchId(materials)};
const files=[{path:target,before:null,after:blob}];
const branch='material-intake/'+batch.id;
function fixture({main=base,prior=null,exists=[],journal=[]}={}){
 const calls=[]; let prs=exists; let ref=prior;
 const storage={read:async()=>({bytes:'{}',head:base})};
 const queue=githubImageQueue({token:'test-only',storage,source:{head:base},inspect:()=>files,request:async(url,options)=>{
   const path=url.split('/repos/JGrunander/blomkampen')[1], method=options.method, body=options.body&&JSON.parse(options.body); calls.push({path,method,body});
   let data,status=200;
   if(path.startsWith('/issues/comments/')) data={issue_url:'https://api.github.com/repos/JGrunander/blomkampen/issues/731',body:'```json\n'+JSON.stringify({schemaVersion:1,packages:journal})+'\n```'};
   else if(path.startsWith('/pulls?'))data=prs;
   else if(path==='/git/ref/heads/main')data={object:{sha:main}};
   else if(path==='/git/commits/'+base)data={sha:base,tree:{sha:tree0}};
   else if(path==='/git/commits/'+head)data={sha:head,tree:{sha:tree1},parents:[{sha:base}]};
   else if(path.startsWith('/contents/')){status=404;data={};}
   else if(path==='/git/trees')data={sha:tree1};
   else if(path==='/git/ref/heads/'+branch){if(ref)data={object:{sha:ref}};else{status=404;data={};}}
   else if(path==='/git/commits'&&method==='POST')data={sha:head};
   else if(path==='/git/refs'&&method==='POST'){ref=head;data={ref:body.ref,object:{sha:head}};}
   else if(path==='/pulls'&&method==='POST'){data={number:12,head:{ref:branch,sha:head},base:{ref:'main',sha:base},state:'open',body:body.body};prs=[data];}
   else if(path==='/dispatches'&&method==='POST')status=204;
   else throw Error('Unexpected request '+method+' '+path);
   return {ok:status<300,status,json:async()=>data};
 }});
 return {queue,calls};
}
test('creates only a draft exact image PR, then reuses it without another write',async()=>{
 const {queue,calls}=fixture();assert.equal(await queue.stageOnce(batch),null);const pr=calls.find(c=>c.path==='/pulls'&&c.method==='POST');assert.equal(pr.body.draft,true);assert.equal(pr.body.head,branch);assert.equal(pr.body.base,'main');assert.equal(calls.find(c=>c.path==='/git/trees').body.tree[0].sha,blob);
 assert.equal(await queue.stageOnce(batch),null);assert.equal(calls.filter(c=>c.method==='POST'&&c.path==='/pulls').length,1);assert.equal(calls.filter(c=>c.method==='PUT'||c.method==='PATCH').length,0);
 const signals=calls.filter(c=>c.method==='POST'&&c.path==='/dispatches');assert.equal(signals.length,1);assert.deepEqual(signals[0].body,{event_type:'blomkampen-material-ready'});
});
test('only the canonical queue receipt marks handoff accepted',async()=>{
 const {queue}=fixture({journal:[{id:batch.id,materialEvidence:materials}]});assert.deepEqual(await queue.getAcceptedBatch(batch.id),batch);
});
test('main drift is detected before any candidate writes',async()=>{
 const {queue,calls}=fixture({main:'8'.repeat(40)});await assert.rejects(queue.stageOnce(batch),/Main changed/);assert.equal(calls.filter(c=>c.method!=='GET').length,0);
});
test('uncertain previous ref is recovered without overwriting it',async()=>{
 const {queue,calls}=fixture({prior:head});assert.equal(await queue.stageOnce(batch),null);assert.equal(calls.filter(c=>c.path==='/git/refs'&&c.method==='POST').length,0);assert.equal(calls.filter(c=>c.path==='/git/commits'&&c.method==='POST').length,0);
});
test('audio and arbitrary targets cannot enter the public staging adapter',()=>{
 for(const row of [{...materials[0],kind:'effects'},{...materials[0],target:'src/assets/private.mp3'}]) {const m=[row];assert.throws(()=>inspectImages({batch:{id:materialBatchId(m),materials:m},state:{records:{}},source:{source:'images'}}),/Only exact shared picture targets/);}
});

test('real pinned transparent WebP passes decoding and exact-byte acceptance',async t=>{
 const {mkdtempSync,mkdirSync,writeFileSync,rmSync}=await import('node:fs');
 const {join}=await import('node:path');const {tmpdir}=await import('node:os');const {execFileSync}=await import('node:child_process');const {createHash}=await import('node:crypto');
 const directory=mkdtempSync(join(tmpdir(),'image-handoff-real-'));t.after(()=>rmSync(directory,{recursive:true,force:true}));
 execFileSync('git',['init','-q'],{cwd:directory});const path='material-inbox/images/sol.webp';mkdirSync(join(directory,'material-inbox/images'),{recursive:true});
 const rgba=Buffer.alloc(4*4*4);rgba.set([255,200,0,255],(1*4+1)*4);rgba.set([255,200,0,255],(2*4+2)*4);
 const bytes=execFileSync('ffmpeg',['-hide_banner','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','4x4','-i','pipe:0','-frames:v','1','-c:v','libwebp','-lossless','1','-f','webp','pipe:1'],{input:rgba});
 writeFileSync(join(directory,path),bytes);const blob=execFileSync('git',['hash-object','-w',path],{cwd:directory,encoding:'utf8'}).trim();const sha256=createHash('sha256').update(bytes).digest('hex');
 const material={...materials[0],sha256};const list=[material];const state={records:{'images:shared:sol':{...material,source:'images',path,blob}}};const source={source:'images',directory,approvals:[{...material,path,blob,before:null,approved:true}]};assert.deepEqual(inspectImages({batch:{id:materialBatchId(list),materials:list},state,source}),[{path:target,before:null,after:blob}]);
 source.approvals[0].blob=undefined;assert.throws(()=>inspectImages({batch:{id:materialBatchId(list),materials:list},state,source}),/Source revision was not approved/);
 source.approvals[0].blob=blob;
 source.approvals[0].before=undefined;assert.throws(()=>inspectImages({batch:{id:materialBatchId(list),materials:list},state,source}),/Missing current approval/);
});
