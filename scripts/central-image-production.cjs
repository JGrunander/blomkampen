'use strict';
const {isDeepStrictEqual}=require('node:util');
const {browserCommand}=require('./central-browser-command.cjs');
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
function validImageReceipt(item){
  const p=item.production;
  const images=imageEvidence(item);
  if(!images||p?.kind!=='image-browser-production'||p.pr!==item.pr||p.head!==item.head||
    !sha(p.merge)||p.servedBefore!==p.merge||p.servedAfter!==p.merge||
    !isDeepStrictEqual(p.contentIds,item.contentIds)||!Number.isSafeInteger(p.runId)||p.runId<=0||
    !isDeepStrictEqual(p.images,images)||!Array.isArray(p.probes)||
    p.probes.length!==images.length*routes.length)return false;
  const expected=new Set(images.flatMap(image=>routes.map(route=>route+'\0'+image.id)));
  for(const probe of p.probes){
    const image=images.find(row=>row.id===probe.id);
    const key=probe.route+'\0'+probe.id;
    if(!image||!expected.has(key)||probe.commit!==p.merge||probe.target!==image.target||
      probe.sha256!==image.sha256||probe.visible!==true||probe.answeredCorrectly!==true||
      !matchesImageSource(probe.src,image))return false;
    expected.delete(key);
  }
  return expected.size===0;
}
async function reconcileImageProduction({read,readQueue,readMain,readLive,writeQueue,probe,runId}){
  const {nextPackage,observeMergedPackage}=require('./central-publication.cjs');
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
  const observation=observeMergedPackage(item,{main,live,pr:pull,mergeCommit,candidateCommit});
  if(observation.state!=='ready-for-production-probes')return observation;
  demand(Number.isSafeInteger(runId)&&runId>0,'Missing actual Actions run ID');
  const proofs=await probe({merge,images});
  const published={...item,state:'published',production:{kind:'image-browser-production',pr:item.pr,head:item.head,
    merge,servedBefore:proofs.servedBefore,servedAfter:proofs.servedAfter,contentIds:item.contentIds,
    images,runId,probes:proofs.probes}};
  demand(validImageReceipt(published),'Incomplete image browser production receipt');
  const updated={...queue,packages:queue.packages.map(row=>row===item?published:row)};
  nextPackage(updated);
  const body=note.body.replace(fence,()=>'```json\n'+JSON.stringify(updated,null,2)+'\n```');
  demand(Buffer.byteLength(body)<=65536,'Queue size limit reached');
  const [freshNote,freshMain,freshLive]=await Promise.all([readQueue(),readMain(),readLive()]);
  demand(freshNote.body===note.body&&freshNote.updated_at===note.updated_at&&freshMain===merge&&freshLive===merge,
    'Image production changed during browser verification');
  await writeQueue(body);
  demand((await readQueue()).body===body,'Image production receipt write requires reconciliation');
  return {state:'image-production-verified',pr:item.pr,merge,runId,contentIds:item.contentIds,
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
module.exports={imageEvidence,hasImageProbe,matchesImageSource,validImageReceipt,reconcileImageProduction,runBrowserProbe,origin,routes};
