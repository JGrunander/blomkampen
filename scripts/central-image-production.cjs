'use strict';
const {isDeepStrictEqual}=require('node:util');
const {createHash}=require('node:crypto');
const {browserCommand}=require('./central-browser-command.cjs');
const {serializeQueue}=require('./central-queue-format.cjs');
const origin='https://blomkampen.joakimgrunander.workers.dev';
const routes=['/','/dela/spraklekar'];
const fence=/```json\n([\s\S]*?)\n```/;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const demand=(v,m)=>{if(!v)throw Error(m)};
function imageEvidence(item){
  // Keep this receipt image-only; future audio kinds need their own QA adapter.
  const rows=item?.materialEvidence;
  if(!Array.isArray(rows)||rows.length<1||rows.length>75)return null;
  const ids=new Set(),images=[];
  for(const row of rows){
    if(typeof row?.id!=='string'||!/^[a-z0-9][a-z0-9-]*$/.test(row.id)||ids.has(row.id)||
      row.kind!=='images'||row.scope!=='shared'||!digest(row.sha256)||
      row.target!=='src/assets/bornholmslek/bildbank/spraklekar-'+row.id+'.webp')return null;
    ids.add(row.id);
    images.push({id:row.id,target:row.target,sha256:row.sha256});
  }
  const contentIds=item.contentIds;
  const expectedContentIds=images.map(image=>'images:shared:'+image.id);
  if(!Array.isArray(contentIds)||contentIds.length!==expectedContentIds.length||
    new Set(contentIds).size!==contentIds.length||
    !expectedContentIds.every(id=>contentIds.includes(id)))return null;
  const files=item.integrationManifest?.kind==='file-delta'&&item.integrationManifest.files;
  if(!Array.isArray(files)||files.length!==images.length)return null;
  const targets=new Set();
  for(const image of images){
    const file=files.find(entry=>entry.path===image.target);
    if(!file||targets.has(file.path)||!sha(file.after)||
      !(file.before===null||sha(file.before))||file.before===file.after)return null;
    targets.add(file.path);
  }
  return images;
}
function hasImageProbe(item){
  return imageEvidence(item)!==null;
}
function matchesImageSource(src,image,expectedOrigin=origin){
  if(typeof src!=='string'||!image||typeof image.id!=='string')return false;
  try{
    const url=new URL(src);
    return url.origin===expectedOrigin&&
      new RegExp('/spraklekar-'+image.id+'(?:-[^./]+)?\\.webp$').test(url.pathname);
  }catch{return false}
}
// Some pictures are only wrong alternatives, or belong to words without a
// Swedish round. The exact published bytes are proven in every case.
function validUse({visible,answeredCorrectly,shownAs}){
  if(shownAs===undefined||shownAs==='correct-answer')return visible===true&&answeredCorrectly===true;
  if(shownAs==='alternative')return visible===true&&answeredCorrectly===false;
  return shownAs==='published-file'&&visible===false&&answeredCorrectly===false;
}
// Every picture is proven on every route. Written out in full, 54 pictures need
// about 60 kB and do not fit in the queue. Format 2 stores what was measured once:
// the published file name and how it was shown. All other fields are copies of the
// package itself, and a fingerprint of the complete receipt detects any difference.
const USES={'correct-answer':'c','alternative':'a','published-file':'f'};
const fingerprint=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const canonical=p=>[p.kind,p.pr,p.head,p.merge,p.successor?[p.successor.commit,p.successor.ancestor,p.successor.qaRun,
  p.successor.files.map(f=>[f.path,f.sha])]:null,p.servedBefore,p.servedAfter,p.contentIds,p.images.map(i=>[i.id,i.target,i.sha256]),p.runId,
  p.probes.map(b=>[b.route,b.commit,b.id,b.target,b.sha256,b.src,b.visible,b.answeredCorrectly,b.shownAs??'correct-answer'])
    .sort((a,b)=>a[0]+a[2]<b[0]+b[2]?-1:1)];
function compactImageReceipt(item){
  demand(validImageReceipt(item)&&item.production.format===undefined,'Incomplete image browser production receipt');
  const {images,contentIds,probes,successor,...rest}=item.production,shown={};
  for(const route of routes)shown[route]=Object.fromEntries(images.map(({id})=>{
    const probe=probes.find(row=>row.route===route&&row.id===id);
    return [id,USES[probe.shownAs??'correct-answer']+new URL(probe.src).pathname.slice(('/assets/spraklekar-'+id).length,-'.webp'.length)];
  }));
  const compact={...item,production:{...rest,format:2,
    ...(successor?{successor:{commit:successor.commit,ancestor:successor.ancestor,qaRun:successor.qaRun}}:{}),
    shown,fingerprint:fingerprint(canonical(item.production))}};
  demand(validImageReceipt(compact),'Shortened receipt differs from the complete one');
  return compact;
}
function expandImageReceipt(item){
  const images=imageEvidence(item),{format,shown,fingerprint:expected,successor,...rest}=item.production;
  if(!images||format!==2||!shown||!isDeepStrictEqual(Object.keys(shown).sort(),[...routes].sort()))return null;
  // No field may both be stored and derived: a contradicting copy is refused.
  const keys=value=>Object.keys(value).sort().join();
  if(keys(rest)!=='head,kind,merge,pr,runId,servedAfter,servedBefore'||
    successor!==undefined&&(!successor||keys(successor)!=='ancestor,commit,qaRun'))return null;
  const served=successor?.commit??rest.merge,probes=[];
  for(const route of routes){
    if(!isDeepStrictEqual(Object.keys(shown[route]).sort(),images.map(i=>i.id).sort()))return null;
    for(const {id,target,sha256} of images){
      const value=shown[route][id],shownAs=Object.keys(USES).find(use=>USES[use]===value?.[0]);
      if(typeof value!=='string'||!shownAs||!/^[acf](-[A-Za-z0-9_-]+)?$/.test(value))return null;
      probes.push({route,commit:served,id,target,sha256,src:origin+'/assets/spraklekar-'+id+value.slice(1)+'.webp',
        visible:shownAs!=='published-file',answeredCorrectly:shownAs==='correct-answer',shownAs});
    }
  }
  const production={...rest,...(successor?{successor:{...successor,files:item.integrationManifest.files.map(({path,after})=>({path,sha:after}))}}:{}),
    contentIds:item.contentIds,images,probes};
  return fingerprint(canonical(production))===expected?{...item,production}:null;
}
function validImageReceipt(item){
  if(item.production?.format!==undefined){
    const complete=expandImageReceipt(item);
    return complete!==null&&validImageReceipt(complete);
  }
  const p=item.production;
  const images=imageEvidence(item);
  const served=p?.successor?.commit??p?.merge;
  if(!images||p?.kind!=='image-browser-production'||p.pr!==item.pr||p.head!==item.head||
    !sha(p.merge)||!sha(served)||p.servedBefore!==served||p.servedAfter!==served||
    !isDeepStrictEqual(p.contentIds,item.contentIds)||!Number.isSafeInteger(p.runId)||p.runId<=0||
    !isDeepStrictEqual(p.images,images)||!Array.isArray(p.probes)||
    p.probes.length!==images.length*routes.length)return false;
  if(p.successor!==undefined){
    const proof=p.successor;
    if(!proof||served===p.merge||proof.ancestor!==p.merge||
      !Number.isSafeInteger(proof.qaRun)||proof.qaRun<=0||
      !isDeepStrictEqual(proof.files,item.integrationManifest.files.map(({path,after})=>({path,sha:after}))))return false;
  }
  const expected=new Set(images.flatMap(image=>routes.map(route=>route+'\0'+image.id)));
  for(const probe of p.probes){
    const image=images.find(row=>row.id===probe.id);
    const key=probe.route+'\0'+probe.id;
    if(!image||!expected.has(key)||probe.commit!==served||probe.target!==image.target||
      probe.sha256!==image.sha256||!validUse(probe)||
      !matchesImageSource(probe.src,image))return false;
    expected.delete(key);
  }
  return expected.size===0;
}
// The old merge is still verified against its exact candidate tree and parents.
 // For an already merged image, independently prove ancestry, current immutable
 // blobs, successful full main QA and the currently served SHA. Never remerge.
async function verifyImageSuccessor(read,item,merge,main){
  demand(sha(main)&&main!==merge,'Invalid successor SHA');
  const [comparison,commit,qa]=await Promise.all([
    read('/compare/'+merge+'...'+main),
    read('/git/commits/'+main),
    read('/actions/workflows/blomkampen-qa.yml/runs?head_sha='+main+'&event=push&status=success&per_page=100'),
  ]);
  demand(comparison.status==='ahead'&&comparison.behind_by===0&&comparison.ahead_by>0&&
    comparison.base_commit?.sha===merge&&comparison.merge_base_commit?.sha===merge,
    'Image merge is not a verified ancestor of current main');
  demand(commit.sha===main&&sha(commit.tree?.sha),'Unexpected current main tree');
  const run=qa.workflow_runs?.find(r=>r.head_sha===main&&r.head_branch==='main'&&r.event==='push'&&
    r.conclusion==='success'&&r.status==='completed'&&r.repository?.full_name==='JGrunander/blomkampen'&&
    r.head_repository?.full_name==='JGrunander/blomkampen'&&r.path==='.github/workflows/blomkampen-qa.yml'&&
    Number.isSafeInteger(r.id)&&r.id>0);
  if(!run)return null;
  let treeSha=commit.tree.sha;
  for(const name of ['src','assets','bornholmslek','bildbank']){
    const tree=await read('/git/trees/'+treeSha);
    demand(tree.sha===treeSha&&tree.truncated===false&&Array.isArray(tree.tree),'Incomplete current main tree');
    const entry=tree.tree.find(row=>row.path===name);
    demand(entry?.type==='tree'&&entry.mode==='040000'&&sha(entry.sha),'Missing exact image directory');
    treeSha=entry.sha;
  }
  const tree=await read('/git/trees/'+treeSha);
  demand(tree.sha===treeSha&&tree.truncated===false&&Array.isArray(tree.tree),'Incomplete image tree');
  const files=item.integrationManifest.files.map(({path,after})=>{
    const entry=tree.tree.find(row=>row.path===path.split('/').at(-1));
    demand(entry?.type==='blob'&&entry.mode==='100644'&&entry.sha===after,'Image blob differs on current main: '+path);
    return {path,sha:after};
  });
  return {commit:main,ancestor:merge,qaRun:run.id,files};
}
async function reconcileImageProduction({read,readQueue,readMain,readLive,writeQueue,probe,runId}){
  const {nextPackage,verifyMergedIdentity,observeMergedPackage}=require('./central-publication.cjs');
  const [note,main]=await Promise.all([readQueue(),readMain()]);
  const block=note.body.match(fence);demand(block,'Missing release queue');
  const queue=JSON.parse(block[1]);nextPackage(queue);
  const item=queue.packages.find(row=>['queued','awaiting_live'].includes(row.state)&&hasImageProbe(row));
  if(!item)return {state:'image-production-no-pending-merge'};
  const images=imageEvidence(item);
  const pull=await read('/pulls/'+item.pr);
  if(!pull.merged) return {state:'image-production-not-merged'};
  const merge=pull.merge_commit_sha;
  demand(sha(merge),'Unexpected image merge SHA');
  const [mergeCommit,candidateCommit,live]=await Promise.all([read('/git/commits/'+merge),read('/git/commits/'+item.head),readLive()]);
  let successor;
  if(main===merge){
    const observation=observeMergedPackage(item,{main,live,pr:pull,mergeCommit,candidateCommit});
    if(observation.state!=='ready-for-production-probes')return observation;
  }else{
    verifyMergedIdentity(item,{pr:pull,mergeCommit,candidateCommit});
    if(live!==main)return {state:'awaiting_live',merge,main,live};
    successor=await verifyImageSuccessor(read,item,merge,main);
    if(!successor)return {state:'image-successor-awaiting-main-qa',merge,main};
  }
  const served=main;
  demand(Number.isSafeInteger(runId)&&runId>0,'Missing actual Actions run ID');
  const proofs=await probe({merge:served,images});
  const published=compactImageReceipt({...item,state:'published',production:{kind:'image-browser-production',pr:item.pr,head:item.head,
    merge,...(successor?{successor}:{}),servedBefore:proofs.servedBefore,servedAfter:proofs.servedAfter,contentIds:item.contentIds,
    images,runId,probes:proofs.probes}});
  demand(validImageReceipt(published),'Incomplete image browser production receipt');
  const updated={...queue,packages:queue.packages.map(row=>row===item?published:row)};
  nextPackage(updated);
  const body=note.body.replace(fence,()=>'```json\n'+serializeQueue(updated)+'\n```');
  demand(Buffer.byteLength(body)<=65536,'Queue size limit reached');
  const [freshNote,freshMain,freshLive]=await Promise.all([readQueue(),readMain(),readLive()]);
  demand(freshNote.body===note.body&&freshNote.updated_at===note.updated_at&&freshMain===served&&freshLive===served,
    'Image production changed during browser verification');
  await writeQueue(body);
  demand((await readQueue()).body===body,'Image production receipt write requires reconciliation');
  return {state:'image-production-verified',pr:item.pr,merge,served,runId,contentIds:item.contentIds,
    imageCount:images.length,wroteMain:false};
}
async function runBrowserProbe(args){
  // No publication credential is inherited by npm, browser or test process.
  const env=Object.fromEntries(['PATH','HOME','CI','RUNNER_TEMP','TMPDIR','PLAYWRIGHT_BROWSERS_PATH','LANG'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));
  const options={env,timeout:600000,maxBuffer:4*1024*1024,encoding:'utf8',attempts:3};
  await browserCommand('npm',['ci','--no-audit','--no-fund'],options);
  await browserCommand('npx',['--no-install','playwright','install','chromium'],options);
  return JSON.parse(await browserCommand(process.execPath,[require.resolve('./central-image-browser.cjs'),JSON.stringify(args)],options));
}
module.exports={compactImageReceipt,expandImageReceipt,imageEvidence,hasImageProbe,matchesImageSource,validImageReceipt,reconcileImageProduction,runBrowserProbe,origin,routes};
