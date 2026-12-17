'use strict';
// An actual browser receipt, not a build success or a reference to a file.
// Pilot scope is explicit; unknown image routes must not be blindly merged.
const {isDeepStrictEqual}=require('node:util');
const {execFileSync}=require('node:child_process');
const origin='https://blomkampen.joakimgrunander.workers.dev';
const routes=['/','/dela/spraklekar'];
const fence=/```json\n([\s\S]*?)\n```/;
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const demand=(v,m)=>{if(!v)throw Error(m)};
function hasImageProbe(item){
  return item?.materialEvidence?.length===1 && item.materialEvidence[0].id==='airplane' &&
    item.materialEvidence[0].kind==='images' && item.materialEvidence[0].scope==='shared' &&
    item.materialEvidence[0].target==='src/assets/bornholmslek/bildbank/spraklekar-airplane.webp' &&
    digest(item.materialEvidence[0].sha256) && isDeepStrictEqual(item.contentIds,['images:shared:airplane']);
}
function validImageReceipt(item){
  const p=item.production;
  if(!hasImageProbe(item)||p?.kind!=='image-browser-production'||p.pr!==item.pr||p.head!==item.head||
    !sha(p.merge)||p.servedBefore!==p.merge||p.servedAfter!==p.merge||
    !isDeepStrictEqual(p.contentIds,item.contentIds)||!Number.isSafeInteger(p.runId)||p.runId<=0||
    !Array.isArray(p.probes)||p.probes.length!==routes.length)return false;
  return routes.every(route=>p.probes.some(probe=>probe.route===route&&probe.commit===p.merge&&
    probe.id==='airplane'&&probe.sha256===item.materialEvidence[0].sha256&&probe.visible===true&&
    probe.answeredCorrectly===true&&typeof probe.src==='string'&&probe.src.startsWith(origin+'/')&&
    /\/spraklekar-airplane(?:-[^./]+)?\.webp$/.test(new URL(probe.src).pathname)));
}
async function reconcileImageProduction({read,readQueue,readMain,readLive,writeQueue,probe,runId}){
  const {nextPackage,observeMergedPackage}=require('./central-publication.cjs');
  const [note,main]=await Promise.all([readQueue(),readMain()]);
  const queue=JSON.parse(note.body.match(fence)[1]);nextPackage(queue);
  const item=queue.packages.find(row=>['queued','awaiting_live'].includes(row.state)&&hasImageProbe(row));
  if(!item)return {state:'image-production-no-pending-merge'};
  const pull=await read('/pulls/'+item.pr);
  if(!pull.merged) return {state:'image-production-not-merged'};
  const merge=pull.merge_commit_sha;
  demand(sha(merge),'Unexpected image merge SHA');
  const [mergeCommit,candidateCommit,live]=await Promise.all([read('/git/commits/'+merge),read('/git/commits/'+item.head),readLive()]);
  const observation=observeMergedPackage(item,{main,live,pr:pull,mergeCommit,candidateCommit});
  if(observation.state!=='ready-for-production-probes')return observation;
  demand(Number.isSafeInteger(runId)&&runId>0,'Missing actual Actions run ID');
  const proofs=await probe({merge,expected:item.materialEvidence[0].sha256});
  const published={...item,state:'published',production:{kind:'image-browser-production',pr:item.pr,head:item.head,
    merge,servedBefore:proofs.servedBefore,servedAfter:proofs.servedAfter,contentIds:item.contentIds,runId,probes:proofs.probes}};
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
  return {state:'image-production-verified',pr:item.pr,merge,runId,contentIds:item.contentIds,wroteMain:false};
}
function runBrowserProbe(args){
  // No publication credential is inherited by npm, browser or test process.
  const env=Object.fromEntries(['PATH','HOME','CI','RUNNER_TEMP','TMPDIR','PLAYWRIGHT_BROWSERS_PATH','LANG'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));
  const options={env,timeout:240000,stdio:['ignore','pipe','inherit'],maxBuffer:4*1024*1024};
  execFileSync('npm',['ci','--no-audit','--no-fund'],options);
  execFileSync('npx',['--no-install','playwright','install','chromium'],options);
  return JSON.parse(execFileSync(process.execPath,[require.resolve('./central-airplane-browser.cjs'),JSON.stringify(args)],{...options,encoding:'utf8'}));
}
module.exports={hasImageProbe,validImageReceipt,reconcileImageProduction,runBrowserProbe,origin,routes};
