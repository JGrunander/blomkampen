'use strict';
const { serializeQueue } = require('./central-queue-format.cjs');
// Approved source-only image candidates may be promoted by exact GitHub
// Actions evidence, never by a free-text receipt, an old base or a draft guess.
const { isDeepStrictEqual } = require('node:util');
const { nextPackage, verifyPriorityEvidence, imagePullIdentity } = require('./central-publication.cjs');
const { imagePackage } = require('./central-image-adoption.cjs');
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const jsonBlock = /\x60\x60\x60json\n([\s\S]*?)\n\x60\x60\x60/;
const demand = (yes, why) => { if (!yes) throw Error(why); };
const isImage = item => /^asset-intake-[a-f0-9]{32}$/.test(item?.id || '') &&
  item.integrationManifest?.kind === 'file-delta' && item.materialEvidence?.length > 0;
function parse(note) {
  const match=note.body?.match(jsonBlock);
  demand(match,'Missing queue JSON');
  const queue=JSON.parse(match[1]);
  nextPackage(queue);
  return queue;
}
function exactRun(run,item,repository) {
  return run.head_sha===item.head && run.event==='pull_request' &&
    run.path==='.github/workflows/blomkampen-qa.yml' &&
    run.repository?.full_name===repository && run.head_repository?.full_name===repository &&
    run.pull_requests?.some(p=>p.number===item.pr && p.head?.sha===item.head &&
      p.base?.ref==='main' && sha(p.base.sha));
}
async function discoverImageQa({read,item,pull,main,packages,repository,requireWorker=true}) {
  demand(isImage(item) && sha(main) && item.base===main,'Image is not on exact main');
  const actual=await imagePackage({read,repository,pull,main,packages:packages.filter(p=>p.id!==item.id),allowReady:true});
  for(const key of ['id','owner','pr','base','head','contentIds','dependsOn','integrationManifest','materialEvidence'])
    demand(isDeepStrictEqual(actual[key],item[key]),'Image package changed: '+key);
  const runs=await read('/actions/workflows/blomkampen-qa.yml/runs?event=pull_request&head_sha='+item.head+'&per_page=100');
  demand(Array.isArray(runs.workflow_runs) && runs.total_count===runs.workflow_runs.length,
    'Image QA run inventory incomplete');
  const candidates=runs.workflow_runs.filter(r=>exactRun(r,item,repository));
  demand(candidates.length>0 && candidates.every(r=>Number.isSafeInteger(r.id)),'No exact current image QA');
  candidates.sort((a,b)=>b.id-a.id);
  const run=candidates[0];
  demand(run.status==='completed' && run.conclusion==='success','Latest exact image QA not successful');
  const [jobs,artifacts,checks,ancestry]=await Promise.all([
    read('/actions/runs/'+run.id+'/jobs?per_page=100'),
    read('/actions/runs/'+run.id+'/artifacts?per_page=100'),
    read('/commits/'+item.head+'/check-runs?per_page=100'),
    read('/compare/'+item.base+'...'+item.head),
  ]);
  demand(ancestry.merge_base_commit?.sha===item.base && ancestry.behind_by===0,'Image candidate is not on exact current base');
  demand(artifacts.total_count===artifacts.artifacts?.length && Array.isArray(artifacts.artifacts),'Image QA artifact inventory incomplete');
  function artifact(name) {
    const found=artifacts.artifacts.filter(a=>a.name===name && a.expired===false &&
      a.workflow_run?.id===run.id && a.workflow_run?.head_sha===item.head);
    demand(found.length===1 && Number.isSafeInteger(found[0].id) && found[0].id>0,'Missing exact image artifact: '+name);
    return found[0];
  }
  const baseReport=artifact('blomkampen-base-vitest-report'),candidateReport=artifact('blomkampen-full-vitest-report'),followUp=artifact('blomkampen-qa-follow-up');
  const evidence={autoImageQa:true,regressionPriorityRun:run.id,regressionBaseArtifact:baseReport.id,
    regressionCandidateArtifact:candidateReport.id,regressionPriorityArtifact:followUp.id,
    // These are blocking findings only: verified exact comparison steps and
    // the final gate below must succeed. P3/P4 still stay in follow-up artifacts.
    regressionFindings:0};
  demand(verifyPriorityEvidence({...item,evidence},{run,jobs,followUp,baseReport,candidateReport,artifacts}),'Unverified image priority proof');
  const finalGate=jobs.jobs.filter(job=>job.name==='full-browser');
  demand(finalGate.length===1 && finalGate[0].conclusion==='success' &&
    [1,2,3,4].every(n=>jobs.jobs.some(j=>j.name==='full-browser-shard ('+n+'/4)' && j.conclusion==='success')),
    'Automatic image promotion requires the complete four-shard browser gate');
  demand(checks.total_count===checks.check_runs?.length && Array.isArray(checks.check_runs),'Incomplete image check inventory');
  for(const name of ['validate-and-test','word-bank-qa',...(requireWorker?['Workers Builds: blomkampen']:[])]) {
    const exact=checks.check_runs.filter(c=>c.name===name && c.head_sha===item.head);
    demand(exact.length===1 && exact[0].conclusion==='success','Missing exact image check: '+name);
  }
  return evidence;
}
async function verifiedQueuedImage({read,item,main,pull,packages,repository}) {
  demand(item.state==='queued' && item.evidence?.autoImageQa===true && pull.draft===false,'Automatic image QA state not released');
  const evidence=await discoverImageQa({read,item,main,pull,packages,repository,requireWorker:true});
  demand(isDeepStrictEqual(evidence,item.evidence),'Image QA proof changed; requalification required');
  return {pr:item.pr,head:item.head,base:item.base,fileCount:item.integrationManifest.files.length,
    state:'waiting-package-qa-confirmed',queueState:item.state,priorityVerified:true,exactImageBase:true};
}
async function promoteApprovedImage({read,readQueue,readMain,writeQueue,markReady,repository,eligible=()=>true}) {
  const [note,main]=await Promise.all([readQueue(),readMain()]);
  const queue=parse(note);
  // Never hop over an actual merge awaiting reconciliation or a released item.
  if(queue.packages.some(p=>p.state==='queued'||p.state==='awaiting_live'))return {state:'promotion-existing-release'};
  const waiting=queue.packages.filter(p=>p.state==='awaiting_qa');
  if(!waiting.length)return {state:'promotion-empty'};
  const details=await Promise.all(waiting.map(p=>read('/pulls/'+p.pr)));
  if(details.some(p=>p.merged===true || p.state!=='open'))return {state:'promotion-reconcile-existing-pr'};
  const published=new Set(queue.packages.filter(p=>p.state==='published').map(p=>p.id));
  const rejected=[];
  for(const item of waiting) {
    if(!isImage(item)||!eligible(item)||item.base!==main||!Array.isArray(item.dependsOn)||!item.dependsOn.every(id=>published.has(id)))continue;
    const pull=details[waiting.indexOf(item)];
    let evidence;
    try {
      evidence=await discoverImageQa({read,item,main,pull,packages:queue.packages,repository,requireWorker:!pull.draft});
    } catch(error) {
      rejected.push({pr:item.pr,reason:error.message});continue;
    }
    const [freshNote,freshMain,freshPull]=await Promise.all([readQueue(),readMain(),read('/pulls/'+item.pr)]);
    if(freshNote.body!==note.body || freshNote.updated_at!==note.updated_at || freshMain!==main ||
      !imagePullIdentity(freshPull,item,repository) ||
      freshPull.draft!==pull.draft || freshPull.body!==pull.body)
      return {state:'promotion-stale',rejected};
    if(pull.draft) {
      demand(typeof pull.node_id==='string' && pull.node_id.length>0,'Draft node ID unavailable');
      await markReady(pull.node_id);
      const ready=await read('/pulls/'+item.pr);
      demand(ready.draft===false && imagePullIdentity(ready,item,repository) && ready.body===pull.body,
        'Draft transition interrupted; reconcile before retry');
      // The next run will require fresh exact QA plus Workers Build.
      return {state:'image-marked-ready',pr:item.pr,id:item.id,rejected};
    }
    // Move only a fully verified independent package ahead of unready rows.
    // Previously published history, dependencies and stable IDs are preserved.
    const queued={...item,state:'queued',evidence};
    const remaining=queue.packages.filter(p=>p.id!==item.id);
    const at=remaining.findIndex(p=>p.state!=='published');
    remaining.splice(at===-1?remaining.length:at,0,queued);
    const updated={...queue,packages:remaining};
    demand(nextPackage(updated)?.id===item.id,'Promotion did not select exact queue item');
    const body=note.body.replace(jsonBlock,()=> '\x60\x60\x60json\n'+serializeQueue(updated)+'\n\x60\x60\x60');
    demand(Buffer.byteLength(body)<=65536,'Queue size limit reached');
    await writeQueue(body);
    demand((await readQueue()).body===body,'Promotion write requires reconciliation');
    return {state:'image-promoted',pr:item.pr,id:item.id,rejected};
  }
  return {state:'promotion-no-ready-image',rejected};
}
module.exports={discoverImageQa,verifiedQueuedImage,promoteApprovedImage};
