'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {rebaseApprovedImage}=require('./central-image-rebase.cjs');
const {imagePackage}=require('./central-image-adoption.cjs');
const H=(ch)=>ch.repeat(40);
const hash=(algorithm,b)=>createHash(algorithm).update(b).digest('hex');
const blob=s=>{const b=Buffer.from(s);return {sha:hash('sha1',Buffer.concat([Buffer.from('blob '+b.length+'\0'),b])),encoding:'base64',content:b.toString('base64')};};
const file=(path,sha)=>({path,sha,type:'blob',mode:'100644'});
const fence=v=>'```json\n'+JSON.stringify(v)+'\n```';
const parse=s=>JSON.parse(s.match(/```json\n([\s\S]*?)\n```/)[1]);
function fixture({conflict=false,withdrawn=false,extra=false,adopted=false,interrupted=false,full=false,wrongParent=false}={}) {
  const repository='JGrunander/blomkampen',base=H('1'),oldHead=H('2'),main=H('3'),next=H('4');
  const target='src/assets/bornholmslek/bildbank/spraklekar-airplane.webp',source='material-inbox/images/spraklekar-airplane.webp',approval='docs/content-review/material-intake-approvals.json';
  const pic=blob('new artwork'),old=blob('old artwork');
  const material={id:'airplane',kind:'images',scope:'shared',sha256:hash('sha256','new artwork'),target};
  const reg=blob(JSON.stringify({version:1,approvals:[{...material,approved:true,path:source,blob:pic.sha,before:old.sha}]}));
  const revoked=blob(JSON.stringify({version:1,approvals:[]}));
  const id='asset-intake-'+hash('sha256',JSON.stringify([material])).slice(0,32);
  const manifest={id,owner:':46',base,head:oldHead,state:'awaiting_qa',contentIds:['images:shared:airplane'],dependsOn:[],integrationManifest:{kind:'file-delta',files:[{path:target,before:old.sha,after:pic.sha}]},materialEvidence:[material]};
  const pull={number:769,state:'open',draft:true,merged:false,body:'Description\n'+fence(manifest),head:{sha:oldHead,ref:'material-intake/'+id,repo:{full_name:repository}},base:{sha:base,ref:'main',repo:{full_name:repository}}};
  const prior=[file(source,pic.sha),file(target,old.sha),file(approval,reg.sha)];
  const candidate=prior.map(row=>row.path===target?file(target,pic.sha):row);
  const current=[...prior.filter(row=>row.path!==target&&row.path!==approval),file(target,conflict?H('c'):old.sha),file(approval,withdrawn?revoked.sha:reg.sha),file('src/index.css',H('9'))];
  const result=current.map(row=>row.path===target?file(target,pic.sha):row);
  if(extra) result.push(file('secret-extra',H('a')));
  const responses=new Map();
  const putSnapshot=(commit,tree,parents,rows)=>{responses.set('/git/commits/'+commit,{sha:commit,tree:{sha:tree},parents:parents.map(sha=>({sha}))});responses.set('/git/trees/'+tree+'?recursive=1',{sha:tree,truncated:false,tree:rows});};
  putSnapshot(base,H('5'),[],prior);putSnapshot(oldHead,H('6'),[base],candidate);putSnapshot(main,H('7'),[base],current);
  responses.set('/compare/'+base+'...'+main,{status:'ahead',behind_by:0,base_commit:{sha:base},merge_base_commit:{sha:base}});
  for(const b of [pic,old,reg,revoked])responses.set('/git/blobs/'+b.sha,b);
  let note={id:123,body:'keep\n'+fence({schemaVersion:1,packages:adopted?[{...manifest,pr:769,state:'queued',evidence:{obsolete:true}}]:full?[1,2,3].map(n=>({id:'other-'+n,pr:n,owner:':16',state:'awaiting_qa',head:H('a'),base:H('b'),contentIds:['other-'+n]})):[]}),updated_at:'a'};
  const calls=[];
  const input={repository,read:async path=>path.startsWith('/pulls?')?[structuredClone(pull)]:path==='/pulls/769'?structuredClone(pull):responses.get(path),
    readMain:async()=>main,readQueue:async()=>structuredClone(note),write:async (path,method,body)=>{
      calls.push({path,method,body});
      if(path==='/git/trees'){assert.equal(body.base_tree,H('7'));assert.deepEqual(body.tree,[{path:target,mode:'100644',type:'blob',sha:pic.sha}]);return {sha:H('8')};}
      if(path==='/git/commits'){assert.deepEqual(body.parents,[main,oldHead]);putSnapshot(next,H('8'),wrongParent?[main,H('a')]:[main,oldHead],result);return {sha:next};}
      if(path.startsWith('/git/refs/heads/')){assert.deepEqual(body,{sha:next,force:false});pull.head.sha=next;if(interrupted)throw Error('interrupted after ref');return {object:{sha:next}};}
      if(path==='/pulls/769'){pull.body=body.body;return structuredClone(pull);}
      if(path==='/issues/comments/123'){note={...note,body:body.body,updated_at:'b'};return structuredClone(note);}
      throw Error('unexpected write '+path);
    }};
  return {input,calls,pull,note:()=>note,main,next,oldHead,id};
}
test('rebases exactly one approved image via normal fast-forward and resets exact QA',async()=>{
  const f=fixture();let r=await rebaseApprovedImage(f.input);assert.equal(r.state,'image-rebased-awaiting-qa');
  assert.equal(r.wroteMain,false);assert.equal(f.pull.head.sha,f.next);const m=parse(f.pull.body);assert.equal(m.base,f.main);assert.equal(m.rebasedFrom,f.oldHead);
  assert.equal(m.state,'awaiting_qa');assert.equal(f.calls.length,4);assert.ok(f.calls.every(c=>!c.path.includes('/heads/main')));
  assert.equal((await rebaseApprovedImage(f.input)).state,'no-image-rebase');
});
test('recovers interrupted non-force ref update without another commit or ref write',async()=>{
  const f=fixture({interrupted:true});await assert.rejects(rebaseApprovedImage(f.input),/interrupted/);
  assert.equal(f.pull.head.sha,f.next);assert.equal(parse(f.pull.body).head,f.oldHead);
  const r=await rebaseApprovedImage(f.input);assert.equal(r.state,'image-rebased-awaiting-qa');assert.equal(f.calls.length,4);assert.equal(parse(f.pull.body).head,f.next);
});
test('reconciles an adopted stale queued image once and discards obsolete QA',async()=>{
  const f=fixture({adopted:true});assert.equal((await rebaseApprovedImage(f.input)).state,'image-rebased-awaiting-qa');
  assert.equal((await rebaseApprovedImage(f.input)).state,'image-rebase-queue-updated');
  const rows=parse(f.note().body).packages;assert.equal(rows.length,1);assert.equal(rows[0].head,f.next);assert.equal(rows[0].state,'awaiting_qa');assert.equal(rows[0].evidence,undefined);
  assert.equal((await rebaseApprovedImage(f.input)).state,'no-image-rebase');
});
for(const option of ['conflict','withdrawn','extra','full','wrongParent'])test('never moves candidate or main on '+option,async()=>{
  const f=fixture({[option]:true});let r=await rebaseApprovedImage(f.input);assert.equal(r.state,'no-image-rebase');assert.equal(f.pull.head.sha,f.oldHead);assert.ok(f.calls.every(c=>c.method==='POST'));
});
test('fails closed if a newer main appeared between planning and ref update',async()=>{
  const f=fixture();let n=0;f.input.readMain=async()=>++n===1?f.main:H('a');await assert.rejects(rebaseApprovedImage(f.input),/race/);assert.equal(f.pull.head.sha,f.oldHead);
});

test('stale base metadata does not permit a foreign base repository or retargeted PR',async()=>{
  for(const change of [{repo:{full_name:'foreign/blomkampen'}},{ref:'other'}]){
    const f=fixture();Object.assign(f.pull.base,change);
    const r=await rebaseApprovedImage(f.input);assert.equal(r.state,'no-image-rebase');
    assert.equal(f.calls.length,0);assert.equal(f.pull.head.sha,f.oldHead);
  }
});
