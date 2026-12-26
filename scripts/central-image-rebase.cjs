'use strict';
const { serializeQueue } = require('./central-queue-format.cjs');
// Move only an exact, approved image delta onto a verified newer main. No
// force push, no write to main, no preservation of stale QA. The two-parent
// commit keeps the prior candidate as an ancestor so the ref is fast-forward.
const { isDeepStrictEqual } = require('node:util');
const { nextPackage, planFileRebase, imagePullIdentity } = require('./central-publication.cjs');
const { imagePackage, parseManifest, snapshot, InvalidImagePackage } = require('./central-image-adoption.cjs');
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const fence = /```json\n([\s\S]*?)\n```/;
const branchPattern = /^material-intake\/(asset-intake-[a-f0-9]{32})$/;
const need = (ok, message) => { if (!ok) throw new InvalidImagePackage(message); };
const jsonBody = (body, value) => body.replace(fence, () => '```json\n'+(Array.isArray(value.packages) ? serializeQueue(value) : JSON.stringify(value, null, 2))+'\n```');
const stable = ['id','owner','pr','contentIds','dependsOn','integrationManifest','materialEvidence'];
const sameItem = (left,right) => stable.every(key=>isDeepStrictEqual(left[key],right[key]));
function candidatePull(pull, manifest) {
  return {...pull, body:jsonBody(pull.body,manifest), head:{...pull.head,sha:manifest.head}};
}
async function rebaseOne({read,readQueue,readMain,write,repository,pull,note,queue,main}) {
  const id=pull.head?.ref?.match(branchPattern)?.[1];
  need(id && sha(main) && imagePullIdentity(pull,{id,pr:pull.number,head:pull.head?.sha},repository),
    'unsafe-image-rebase-identity');
  const old=parseManifest(pull.body);
  need(old.id===id && sha(old.base) && sha(old.head),'invalid-stale-image-manifest');
  const existing=queue.packages.find(item=>item.pr===pull.number || item.id===id);
  need(!existing || (existing.pr===pull.number && existing.id===id && ['awaiting_qa','queued'].includes(existing.state)),
    'image-release-already-integrated');
  need(pull.draft===true || existing,'unregistered-ready-image');
  const others=queue.packages.filter(item=>item!==existing);
  const original=await imagePackage({read,repository,pull:candidatePull(pull,old),main:old.base,packages:others,allowReady:true});
  need(!existing || sameItem(existing,original),'queued-image-manifest-mismatch');
  const manifestAlreadyUpdated=existing && existing.head!==old.head;
  if(manifestAlreadyUpdated) {
    // An interruption after updating the PR body but before updating the
    // canonical queue. Reconstruct the prior manifest from the queue.
    need(existing.head===old.rebasedFrom && existing.base!==old.base && pull.head.sha===old.head,
      'unexpected-image-queue-revision');
    const prior={...old,base:existing.base,head:existing.head}; delete prior.rebasedFrom;
    // For a previous two-parent candidate, recover its proven previous head.
    const previousCommit=await snapshot(read,prior.head);
    if(previousCommit.commit.parents?.length===2) prior.rebasedFrom=previousCommit.commit.parents[1].sha;
    const checked=await imagePackage({read,repository,pull:candidatePull(pull,prior),main:prior.base,packages:others,allowReady:true});
    need(sameItem(existing,checked),'prior-image-mismatch');
    const [mainNow,noteNow,prNow]=await Promise.all([readMain(),readQueue(),read('/pulls/'+pull.number)]);
    need(mainNow===main && noteNow.body===note.body && noteNow.updated_at===note.updated_at &&
      imagePullIdentity(prNow,{id,pr:pull.number,head:old.head},repository) &&
      prNow.body===pull.body,'image-rebase-race');
    const updated={...queue,packages:queue.packages.map(row=>row===existing?original:row)};
    nextPackage(updated);
    const body=jsonBody(note.body,updated);
    need(Buffer.byteLength(body)<=65536,'queue-size-limit');
    await write('/issues/comments/'+note.id,'PATCH',{body});
    need((await readQueue()).body===body,'image-rebase-queue-recovery-required');
    return {state:'image-rebase-queue-updated',pr:pull.number,id,base:old.base,head:old.head,wroteMain:false};
  }
  if(old.base===main && pull.head.sha===old.head)return {state:'image-already-current',pr:pull.number};
  // When the branch is already updated, recover after an interrupted ref
  // write by checking both parents and rebuilding the expected exact tree.
  const recovering=pull.head.sha!==old.head;
  const base=recovering?(await snapshot(read,pull.head.sha)).commit.parents?.[0]?.sha:main;
  need(sha(base) && base!==old.base,'unexpected-rebase-target');
  const [oldBase,oldHead,newBase,ancestry]=await Promise.all([
    snapshot(read,old.base),snapshot(read,old.head),snapshot(read,base),read('/compare/'+old.base+'...'+base),
  ]);
  const plan=planFileRebase(original,{main:base,pr:{...pull,head:{...pull.head,sha:old.head}},
    oldBaseTree:oldBase.tree,candidateTree:oldHead.tree,currentMainTree:newBase.tree,ancestry});
  need(plan.state==='rebase-plan-read-only','image-rebase-conflict: '+plan.conflicts.join(', '));
  const entries=old.integrationManifest.files.map(file=>({path:file.path,mode:'100644',type:'blob',sha:file.after}));
  // Validate source/approval on the newer base *before* writing a branch.
  const map=new Map(newBase.tree.tree.map(row=>[row.path,row]));
  const approval=map.get('docs/content-review/material-intake-approvals.json');
  need(approval?.type==='blob' && approval.mode==='100644','new-image-approval-file-missing');
  const approvalBlob=await read('/git/blobs/'+approval.sha);
  need(approvalBlob.sha===approval.sha && approvalBlob.encoding==='base64','new-image-approval-blob-mismatch');
  const registry=JSON.parse(Buffer.from(approvalBlob.content,'base64').toString('utf8'));
  need(registry.version===1 && Array.isArray(registry.approvals),'new-image-approval-invalid');
  for(const [index,material] of old.materialEvidence.entries()) {
    const file=old.integrationManifest.files[index];
    const matches=registry.approvals.filter(row=>row.approved===true && row.id===material.id && row.kind===material.kind &&
      row.scope===material.scope && row.target===file.path && row.sha256===material.sha256 && row.before===file.before &&
      row.blob===file.after && typeof row.path==='string' && row.path.startsWith('material-inbox/images/'));
    need(matches.length===1 && map.get(matches[0].path)?.sha===file.after && map.get(matches[0].path)?.mode==='100644',
      'image-approval-or-source-changed');
  }
  let head=pull.head.sha;
  if(!recovering) {
    const createdTree=await write('/git/trees','POST',{base_tree:newBase.commit.tree.sha,tree:entries});
    need(sha(createdTree.sha),'missing-rebase-tree');
    const created=await write('/git/commits','POST',{message:'Rebase approved image intake '+id+' onto '+base,
      tree:createdTree.sha,parents:[base,old.head]});
    need(sha(created.sha),'missing-rebase-commit');
    head=created.sha;
  }
  const rebased={...old,base,head,rebasedFrom:old.head};
  const verified=await imagePackage({read,repository,pull:candidatePull(pull,rebased),main:base,packages:others,allowReady:true});
  need(sameItem(original,verified),'rebased-image-delta-changed');
  const [freshMain,freshNote,freshPull]=await Promise.all([readMain(),readQueue(),read('/pulls/'+pull.number)]);
  need(freshMain===main && freshNote.body===note.body && freshNote.updated_at===note.updated_at &&
    imagePullIdentity(freshPull,{id,pr:pull.number,head:pull.head.sha},repository) &&
    freshPull.body===pull.body,
    'image-rebase-race');
  if(!recovering) {
    const ref=await write('/git/refs/heads/'+pull.head.ref,'PATCH',{sha:head,force:false});
    need(ref.object?.sha===head,'image-ref-write-recovery-required');
  }
  const current=await read('/pulls/'+pull.number);
  need(imagePullIdentity(current,{id,pr:pull.number,head},repository) &&
    current.body===pull.body,'image-ref-changed');
  const body=jsonBody(pull.body,rebased);
  await write('/pulls/'+pull.number,'PATCH',{body});
  const saved=await read('/pulls/'+pull.number);
  need(imagePullIdentity(saved,{id,pr:pull.number,head},repository) &&
    saved.body===body,'image-manifest-write-recovery-required');
  // If previously adopted, the next run sees the updated PR body and updates
  // the existing queue row, resetting QA without a second package.
  return {state:'image-rebased-awaiting-qa',pr:pull.number,id,base,head,wroteMain:false};
}
async function rebaseApprovedImage({read,readQueue,readMain,write,repository}) {
  const [note,main]=await Promise.all([readQueue(),readMain()]);
  const queue=parseManifest(note.body); nextPackage(queue);
  const active=queue.packages.filter(row=>row.state!=='published');
  if(active.some(row=>row.state==='awaiting_live'))return {state:'image-rebase-awaiting-live'};
  const candidates=[];
  for(let page=1;;page++) {
    const pulls=await read('/pulls?state=open&base=main&sort=created&direction=asc&per_page=100&page='+page);
    for(const pull of pulls) {
      if(!branchPattern.test(pull.head?.ref||''))continue;
      try {
        const manifest=parseManifest(pull.body);
        const existing=active.find(row=>row.pr===pull.number);
        if(manifest.base!==main || manifest.head!==pull.head.sha || (existing && existing.head!==manifest.head))
          candidates.push({pull,existing});
      } catch(error) { if(!(error instanceof InvalidImagePackage))throw error; }
    }
    if(pulls.length<100)break;
  }
  const rejected=[];
  for(const {pull,existing} of candidates) {
    if(!existing && active.length>=3)continue;
    try { return await rebaseOne({read,readQueue,readMain,write,repository,pull,note,queue,main}); }
    catch(error) { if(!(error instanceof InvalidImagePackage))throw error;
      // An interrupted or uncertain write must stop the run, not start a
      // second candidate. Conflicting or withdrawn approvals may be skipped.
      if(/race|recovery-required|ref-changed/.test(error.message))throw error;
      rejected.push({pr:pull.number,reason:error.message});
    }
  }
  return {state:'no-image-rebase',rejected};
}
module.exports={rebaseApprovedImage,rebaseOne};
