'use strict';

const {createHash} = require('node:crypto');
const {isDeepStrictEqual} = require('node:util');
const {compareFileTrees,nextPackage,verifyClueManifest} = require('./central-publication.cjs');
const {snapshot} = require('./central-image-adoption.cjs');
const {validateTypedContentManifest,verifyTypedContentSource,InvalidContentAdapter,safeSourcePath} = require('./central-content-adapter.cjs');

const fence = /```json\n([\s\S]*?)\n```/g;
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const digest = value => createHash('sha256').update(value).digest('hex');
const allowedPath = /^(?:src\/[a-zA-Z0-9_./-]+\.(?:ts|tsx|js|jsx|css)|e2e\/[a-zA-Z0-9_./-]+\.spec\.ts)$/;
const demand = (yes, reason) => { if (!yes) throw new InvalidGeneralPackage(reason); };
class InvalidGeneralPackage extends Error {}

function manifests(body) {
  if (typeof body !== 'string') return [];
  return [...body.matchAll(fence)].flatMap(match => {
    try { return [JSON.parse(match[1])]; } catch { return []; }
  }).filter(value => value?.kind === 'central-general-package-approval-v1');
}

function approvalFrom(comments, pull) {
  const approvals = comments.flatMap(comment =>
    comment.user?.login === 'JGrunander' && comment.author_association === 'OWNER' &&
    Number.isSafeInteger(comment.id) && comment.id > 0
      ? manifests(comment.body).map(manifest => ({comment,manifest})) : []);
  const matching = approvals.filter(({manifest}) => manifest.pr === pull.number &&
    manifest.head === pull.head?.sha);
  demand(matching.length === 1, 'missing-or-ambiguous-owner-approval');
  return matching[0];
}

async function commentsFor(read, number) {
  const comments = [];
  for (let page=1; ; page++) {
    const batch = await read('/issues/'+number+'/comments?per_page=100&page='+page);
    if (!Array.isArray(batch)) throw Error('Incomplete PR comment inventory');
    comments.push(...batch);
    if (batch.length < 100) return comments;
  }
}

function validateIdentity({manifest,comment}, pull, main, repository, packages) {
  const {id,owner,pr,base,head,contentIds,dependsOn,integrationManifest,productionManifest} = manifest;
  demand(typeof id === 'string' && /^general-[a-z0-9][a-z0-9-]{0,80}$/.test(id) &&
    [':16',':30',':46'].includes(owner) && Number.isSafeInteger(pr) && pr > 0 &&
    sha(base) && sha(head) && base === main && head !== base &&
    pull.number === pr && pull.state === 'open' && pull.merged !== true &&
    pull.head?.repo?.full_name === repository && pull.head.sha === head &&
    pull.base?.repo?.full_name === repository && pull.base.ref === 'main',
    'pull-request-revision-mismatch');
  demand(Array.isArray(contentIds) && contentIds.length > 0 && contentIds.length <= 100 &&
    contentIds.every(id => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9:._-]{0,159}$/.test(id)) &&
    new Set(contentIds).size === contentIds.length &&
    Array.isArray(dependsOn) && new Set(dependsOn).size === dependsOn.length &&
    dependsOn.every(id => typeof id === 'string' && id !== manifest.id && packages.some(item => item.id === id)),
    'invalid-identities-or-dependencies');
  demand(['general-package','launch-clue-revisions','typed-content-delta'].includes(integrationManifest?.kind) &&
    Array.isArray(integrationManifest.files) && integrationManifest.files.length > 0 &&
    integrationManifest.files.length <= 100 &&
    integrationManifest.files.every(file => typeof file.path === 'string' &&
      (allowedPath.test(file.path) ||
       file.path === 'src/content/published.json' ||
       file.path === 'content/source/launch-sv-clue-revisions.json' ||
       safeSourcePath(integrationManifest.contentManifest?.category, integrationManifest.contentManifest?.language, file.path)) &&
      !file.path.split('/').includes('..') && (file.before === null || sha(file.before)) &&
      sha(file.after) && file.before !== file.after) &&
    new Set(integrationManifest.files.map(file => file.path)).size === integrationManifest.files.length,
    'unsupported-or-invalid-file-manifest');
  if (integrationManifest.kind === 'launch-clue-revisions') {
    demand(integrationManifest.source?.path === 'content/source/launch-sv-clue-revisions.json' &&
      sha(integrationManifest.source.blob) && integrationManifest.targetPath === 'src/content/published.json' &&
      Array.isArray(integrationManifest.changes) && integrationManifest.changes.length > 0,
      'unsupported-clue-content-manifest');
  }
  if (integrationManifest.kind === 'typed-content-delta') {
    const typed = validateTypedContentManifest(integrationManifest.contentManifest);
    demand(integrationManifest.files.length === 1 &&
      integrationManifest.files[0].path === typed.source.path &&
      integrationManifest.files[0].before !== null &&
      integrationManifest.files[0].after === typed.source.blob,
      'typed-content-file-delta-mismatch');
  }
  if (manifest.evidence !== undefined) {
    const evidence = manifest.evidence;
    const evidenceKeys=['targetedBrowserRun','targetedBrowserJob','regressionBaseArtifact',
      'regressionCandidateArtifact','regressionReceiptComment','regressionPriorityRun',
      'regressionPriorityArtifact','regressionFindings'];
    demand(evidence && ['targetedBrowserRun','targetedBrowserJob','regressionBaseArtifact',
      'regressionCandidateArtifact','regressionReceiptComment','regressionPriorityRun',
      'regressionPriorityArtifact'].every(key => Number.isSafeInteger(evidence[key]) && evidence[key] > 0) &&
      Number.isSafeInteger(evidence.regressionFindings) && evidence.regressionFindings === 0 &&
      isDeepStrictEqual(Object.keys(evidence).sort(),evidenceKeys.sort()),
      'invalid-owner-qa-evidence-references');
  }
  demand(Array.isArray(productionManifest?.routes) && productionManifest.routes.length > 0 &&
    productionManifest.routes.length <= 20 && new Set(productionManifest.routes).size === productionManifest.routes.length &&
    productionManifest.routes.every(route => typeof route === 'string' &&
      /^\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*)?$/.test(route)),
    'invalid-production-routes');
  demand(!packages.some(item => item.pr === pr || item.id === id), 'duplicate-package');
  demand(!packages.some(item => ['queued','awaiting_qa','awaiting_live'].includes(item.state) &&
    item.integrationManifest?.files?.some(existing =>
      integrationManifest.files.some(file => file.path === existing.path))), 'active-file-overlap');
  return {id,owner,pr,base,head,state:'awaiting_qa',contentIds,dependsOn,integrationManifest,
    ...(manifest.evidence && {evidence:manifest.evidence}),
    productionManifest,approval:{kind:manifest.kind,comment:comment.id,bodySha256:digest(comment.body)}};
}

async function generalPackage({read,repository,pull,main,packages,comments}) {
  const approval = approvalFrom(comments,pull);
  const item = validateIdentity(approval,pull,main,repository,packages);
  const [before,after] = await Promise.all([snapshot(read,item.base),snapshot(read,item.head)]);
  const ancestry = await read('/compare/'+item.base+'...'+item.head);
  demand(ancestry.merge_base_commit?.sha === item.base && ancestry.behind_by === 0 &&
    ancestry.ahead_by > 0, 'candidate-not-based-on-main');
  const {files,baseFiles} = compareFileTrees(before.tree,after.tree);
  const expected = new Map(item.integrationManifest.files.map(file => [file.path,file]));
  const previous = new Map(baseFiles.map(file => [file.path,file]));
  demand(files.length === expected.size, 'file-manifest-mismatch');
  for (const file of files) {
    const entry = expected.get(file.filename);
    const old = previous.get(file.filename);
    demand(entry && file.sha === entry.after &&
      (entry.before === null ? file.status === 'added' && !old :
        file.status === 'modified' && old?.sha === entry.before && old.mode === '100644' && old.type === 'blob'),
      'file-manifest-mismatch');
    expected.delete(file.filename);
  }
  demand(expected.size === 0, 'file-manifest-mismatch');
  if (item.integrationManifest.kind === 'typed-content-delta') {
    const content = item.integrationManifest.contentManifest;
    const file = item.integrationManifest.files[0];
    const [baseSource,candidateSource] = await Promise.all([
      read('/contents/'+content.source.path+'?ref='+item.base),
      read('/contents/'+content.source.path+'?ref='+item.head),
    ]);
    verifyTypedContentSource(content,baseSource,candidateSource,file.before,item.contentIds);
  } else if (item.integrationManifest.kind === 'launch-clue-revisions') {
    const source = await read('/contents/'+item.integrationManifest.source.path+'?ref='+item.head);
    verifyClueManifest(item,source);
  }
  return item;
}

async function verifyAdoptedGeneral({read,repository,item,main,packages}) {
  demand(item.approval?.kind === 'central-general-package-approval-v1', 'missing-general-approval');
  const [pull,comments] = await Promise.all([read('/pulls/'+item.pr),commentsFor(read,item.pr)]);
  const actual = await generalPackage({read,repository,pull,main,comments,
    packages:packages.filter(row => row.id !== item.id)});
  for (const key of ['id','owner','pr','base','head','contentIds','dependsOn','integrationManifest',
    'productionManifest','approval','evidence'])
    demand(isDeepStrictEqual(actual[key],item[key]), 'general-approval-or-package-changed: '+key);
  return true;
}

async function adoptGeneralPackage({read,readQueue,readMain,writeQueue,repository}) {
  const [note,main] = await Promise.all([readQueue(),readMain()]);
  const block = note.body?.match(/```json\n([\s\S]*?)\n```/);
  if (!block) throw Error('Missing publication queue');
  const queue = JSON.parse(block[1]);
  nextPackage(queue);
  if (queue.packages.filter(item => ['awaiting_qa','queued','awaiting_live'].includes(item.state)).length >= 3)
    return {state:'general-adoption-wip-full'};
  const rejected = [];
  for (let page=1; ; page++) {
    const pulls = await read('/pulls?state=open&base=main&sort=created&direction=asc&per_page=100&page='+page);
    if (!Array.isArray(pulls)) throw Error('Incomplete pull request inventory');
    for (const pull of pulls) {
      if (queue.packages.some(item => item.pr === pull.number)) continue;
      const comments = await commentsFor(read,pull.number);
      if (!comments.some(comment => manifests(comment.body).length)) continue;
      try {
        const item = await generalPackage({read,repository,pull,main,packages:queue.packages,comments});
        const updated = {...queue,packages:[...queue.packages,item]};
        try { nextPackage(updated); } catch { throw new InvalidGeneralPackage('conflicting-publication-identity'); }
        const body = note.body.replace(/```json\n([\s\S]*?)\n```/,() =>
          '```json\n'+JSON.stringify(updated,null,2)+'\n```');
        demand(Buffer.byteLength(body) <= 65536, 'publication-queue-size-limit');
        const [freshNote,freshMain,freshPull,freshComments] = await Promise.all([
          readQueue(),readMain(),read('/pulls/'+item.pr),commentsFor(read,item.pr),
        ]);
        if (freshMain !== main || freshNote.body !== note.body || freshNote.updated_at !== note.updated_at ||
          !isDeepStrictEqual(freshPull.head,pull.head) || !isDeepStrictEqual(freshPull.base,pull.base) ||
          freshPull.state !== pull.state || freshPull.merged !== pull.merged || freshPull.draft !== pull.draft ||
          !isDeepStrictEqual(freshComments,comments)) return {state:'general-adoption-stale',rejected};
        await writeQueue(body);
        if ((await readQueue()).body !== body) throw Error('General adoption write needs reconciliation');
        return {state:'general-adopted-awaiting-qa',pr:item.pr,id:item.id,rejected};
      } catch (error) {
        if (!(error instanceof InvalidGeneralPackage || error instanceof InvalidContentAdapter)) throw error;
        rejected.push({pr:pull.number,reason:error.message});
      }
    }
    if (pulls.length < 100) return {state:'no-general-adoption',rejected};
  }
}

function generalPromotionBlockers(item,{qa,pr,main,packages}) {
  const blockers=[];
  if (!['general-package','typed-content-delta'].includes(item?.integrationManifest?.kind))
    blockers.push('unsupported-general-promotion-kind');
  if (item?.state !== 'awaiting_qa') blockers.push('package-not-awaiting-qa');
  if (item?.base !== main || pr?.base?.sha !== main || pr?.base?.ref !== 'main' ||
      pr?.head?.sha !== item?.head || pr?.number !== item?.pr || pr?.state !== 'open' || pr?.merged)
    blockers.push('candidate-base-head-or-state-mismatch');
  if (pr?.draft) blockers.push('pull-request-is-draft');
  if (pr?.mergeable !== true) blockers.push('mergeability-unconfirmed');
  if (item?.approval?.kind !== 'central-general-package-approval-v1')
    blockers.push('missing-exact-owner-approval');
  if (qa?.state !== 'waiting-package-qa-confirmed' || qa.pr !== item.pr ||
      qa.head !== item.head || qa.base !== item.base || qa.priorityVerified !== true)
    blockers.push('exact-current-qa-unconfirmed');
  if (item?.integrationManifest?.kind === 'typed-content-delta' &&
      qa?.typedContentRuntimeVerified !== true)
    blockers.push('typed-content-runtime-proof-missing');
  const published=new Set((packages||[]).filter(row=>row.state==='published').map(row=>row.id));
  if (!Array.isArray(item?.dependsOn) || !item.dependsOn.every(id=>published.has(id)))
    blockers.push('dependency-not-production-verified');
  return blockers;
}

async function promoteGeneralPackage({
  read,readQueue,readMain,readPr,writeQueue,repository,plan,
}) {
  const [note,main]=await Promise.all([readQueue(),readMain()]);
  if (createHash('sha256').update(note.body).digest('hex')!==plan.queueRevision ||
      main!==plan.main) return {state:'general-promotion-stale'};
  const block=note.body?.match(/```json\n([\s\S]*?)\n```/);
  if(!block) throw Error('Missing publication queue');
  const queue=JSON.parse(block[1]);
  const item=queue.packages.find(row=>row.id===plan.id);
  if(!item||item.pr!==plan.pr||item.head!==plan.head||item.base!==plan.base)
    return {state:'general-promotion-stale'};
  const [pr]=await Promise.all([readPr(item.pr)]);
  const blockers=generalPromotionBlockers(item,{qa:plan.qa,pr,main,packages:queue.packages});
  if(blockers.length)return {state:'general-promotion-blocked',pr:item.pr,id:item.id,blockers};
  await verifyAdoptedGeneral({read,repository,item,main,packages:queue.packages});
  const updated={...queue,packages:queue.packages.map(row=>row===item
    ? {...row,state:'queued',qaPromotion:{kind:'central-exact-qa-promotion-v1',
      base:plan.base,head:plan.head,contentIds:plan.qa.contentIds??item.contentIds,
      fileCount:plan.qa.fileCount,priorityVerified:true}}
    : row)};
  nextPackage(updated);
  const body=note.body.replace(/```json\n([\s\S]*?)\n```/,
    ()=>'```json\n'+JSON.stringify(updated,null,2)+'\n```');
  demand(Buffer.byteLength(body)<=65536,'publication-queue-size-limit');
  const [freshNote,freshMain,freshPr]=await Promise.all([readQueue(),readMain(),readPr(item.pr)]);
  if(freshNote.body!==note.body||freshNote.updated_at!==note.updated_at||freshMain!==main||
      !isDeepStrictEqual(freshPr,pr))
    return {state:'general-promotion-stale'};
  await verifyAdoptedGeneral({read,repository,item,main,packages:queue.packages});
  await writeQueue(body);
  if((await readQueue()).body!==body)throw Error('General QA promotion write needs reconciliation');
  return {state:'general-promoted-queued',pr:item.pr,id:item.id,base:main,head:item.head};
}

module.exports = {
  adoptGeneralPackage,generalPackage,verifyAdoptedGeneral,approvalFrom,commentsFor,
  generalPromotionBlockers,promoteGeneralPackage,InvalidGeneralPackage,
};
