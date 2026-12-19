'use strict';
// The existing read-only verifier remains the only source of QA decisions.
// This small adapter grants an explicitly enabled, serialised workflow a single
// normal PR merge; it never pushes main, bypasses branch protection or counts a deployment.
const { createHash } = require('node:crypto');
const { run, imagePullIdentity, audioPullIdentity } = require('./central-publication.cjs');
const { adoptImagePackage } = require('./central-image-adoption.cjs');
const { promoteApprovedImage } = require('./central-image-promotion.cjs');
const { adoptAudioPackage } = require('./central-audio-adoption.cjs');
const { promoteApprovedAudio, hasAudioProbe } = require('./central-audio-promotion.cjs');
const { reconcileImageProduction,runBrowserProbe,hasImageProbe } = require('./central-image-production.cjs');
const { reconcileGeneralProduction,runBrowserProbe:runGeneralBrowserProbe } = require('./central-general-production.cjs');
const { reconcileAudioProduction, runAudioBrowserProbe } = require('./central-audio-production.cjs');
const { reconcileHistoricalDela } = require('./central-historical-dela.cjs');
const { rebaseApprovedImage } = require('./central-image-rebase.cjs');
const repository = 'JGrunander/blomkampen';
const journal = 731;
const queueComment = 7679677087;
const liveBuild = 'https://blomkampen.joakimgrunander.workers.dev/build-info.json';
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const requireProof = (ok, message) => { if (!ok) throw Error(message); };
const revision = body => createHash('sha256').update(body).digest('hex');

function verifierContext(env) {
  const verifyOnly = env.BLOMKAMPEN_VERIFY_ONLY === 'true';
  requireProof(!verifyOnly || (env.GITHUB_EVENT_NAME === 'workflow_run' &&
    sha(env.BLOMKAMPEN_QA_SHA) && env.GITHUB_SHA === env.BLOMKAMPEN_QA_SHA),
    'Production verification requires the exact successful main QA revision');
  return { verifyOnly };
}

function plannedRequest(plan) {
  if (plan.state === 'qa-ready-dry-run' && plan.manifestCount > 0) {
    return {method:'PUT',path:'/pulls/'+plan.pr+'/merge',body:{sha:plan.head,merge_method:'squash'}};
  }
  if (plan.publication?.state === 'merge-plan-read-only' &&
      plan.qa?.state === 'waiting-package-qa-confirmed' &&
      plan.publication.blockers?.length === 1 &&
      plan.publication.blockers[0] === 'central-writer-migration-unverified') {
    return plan.publication.proposedRequest;
  }
}

async function publishOnce({plan, enabled, readQueue, readMain, readPr, readLive, readCommit, merge}) {
  if (!enabled) return {state:'disabled',wroteMain:false};
  const proposed = plannedRequest(plan);
  if (!proposed) return {state:plan.state ?? 'not-ready',wroteMain:false};
  requireProof(plan.priorityVerified === true || plan.qa?.priorityVerified === true,
    'Current central P1–P4 proof required; historical receipts are read-only');
  const {head, base, pr} = plan;
  requireProof(sha(head) && sha(base) && Number.isSafeInteger(pr) && pr > 0 &&
    /^[a-f0-9]{64}$/.test(plan.queueRevision) &&
    proposed.method === 'PUT' && proposed.path === '/pulls/'+pr+'/merge' &&
    proposed.body?.sha === head && proposed.body.merge_method === 'squash', 'Invalid release plan');
  const [queueNote, main, pull, served, candidate] = await Promise.all([
    readQueue(),readMain(),readPr(pr),readLive(),readCommit(head)
  ]);
  requireProof(revision(queueNote.body) === plan.queueRevision, 'Release journal changed after exact QA');
  const block = queueNote.body.match(/```json\n([\s\S]*?)\n```/);
  requireProof(block, 'Missing release journal');
  const queue = JSON.parse(block[1]);
  const active = queue.packages.find(item=>item.id===plan.id);
  requireProof(active?.id === plan.id && active.pr === pr && active.head === head &&
    active.base === base && active.state === 'queued', 'Active queue position changed');
  const autoImage = active.evidence?.autoImageQa === true;
  const autoAudio = active.evidence?.autoAudioQa === true;
  if (active.materialEvidence?.some(row=>row.kind==='images')) {
    requireProof(hasImageProbe(active),'No exact live browser probe for this image package');
    requireProof(autoImage && plan.qa?.exactImageBase === true && plan.qa?.priorityVerified === true,
      'Actual image QA base/head proof required');
  }
  if (active.materialEvidence?.some(row=>row.kind==='speech'||row.kind==='effects')) {
    requireProof(hasAudioProbe(active) && autoAudio && plan.qa?.exactAudioBase === true &&
      plan.qa?.priorityVerified === true && plan.qa?.audioPlaybackVerified === true,
    'Actual audio QA and playback proof required');
  }
  const published = new Set(queue.packages.filter(row=>row.state==='published').map(row=>row.id));
  requireProof(Array.isArray(active.dependsOn) && active.dependsOn.every(id=>published.has(id)),
    'Dependencies are not production verified');
  if (pull.merged) return {state:'already-merged-reconcile',wroteMain:false,pr};
  requireProof(main === base && served === base && pull.number === pr && pull.state === 'open' &&
    !pull.draft && pull.mergeable === true && (autoImage ?
      imagePullIdentity(pull,active,repository) && candidate.parents?.[0]?.sha === base :
      pull.base?.ref === 'main' && pull.base.sha === base) &&
    pull.head?.sha === head && candidate.sha === head && sha(candidate.tree?.sha) &&
    (autoAudio ? audioPullIdentity(pull,active,repository) && candidate.parents?.[0]?.sha===base : true),
    'Main, live deployment, PR identity or mergeability changed');
  // Recheck the journal and main immediately before the only write. GitHub's
  // normal expected-head merge and existing branch rules remain authoritative.
  const [finalMain,finalNote,finalPull] = await Promise.all([readMain(),readQueue(),readPr(pr)]);
  requireProof(finalMain === base && revision(finalNote.body) === plan.queueRevision &&
    finalPull.head?.sha === head && finalPull.state === 'open' && !finalPull.draft &&
    finalPull.merged !== true && finalPull.mergeable === true && (autoImage ?
      imagePullIdentity(finalPull,active,repository) && finalPull.body === pull.body :
      autoAudio ? audioPullIdentity(finalPull,active,repository) && finalPull.body === pull.body :
      finalPull.base?.ref === 'main' && finalPull.base.sha === base),
    'Concurrent change: stop before writing main');
  const merged = await merge(pr,{sha:head,merge_method:'squash'});
  requireProof(merged.merged === true && sha(merged.sha), 'GitHub did not accept the normal merge');
  const [actualMain, exactMerge, actualPr] = await Promise.all([
    readMain(), readCommit(merged.sha), readPr(pr)
  ]);
  requireProof(actualMain === merged.sha && actualPr.merged === true &&
    actualPr.merge_commit_sha === merged.sha && exactMerge.sha === merged.sha &&
    exactMerge.parents?.length === 1 && exactMerge.parents[0].sha === base &&
    exactMerge.tree?.sha === candidate.tree.sha,
    'Merge happened but SHA/tree verification disagreed; STOP for reconciliation');
  // An interruption before this return is recovered by the existing verifier,
  // which detects the merged PR on the next run. Do not mark published here.
  return {state:'awaiting_live',wroteMain:true,pr,head,base,merge:merged.sha};
}

async function main(env=process.env) {
  if (env.GITHUB_REPOSITORY !== repository || env.GITHUB_REF !== 'refs/heads/main' ||
      env.BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED !== 'true') {
    console.log(JSON.stringify({state:'disabled',wroteMain:false})); return;
  }
  const { verifyOnly } = verifierContext(env);
  requireProof(env.GH_TOKEN && (verifyOnly || env.BLOMKAMPEN_PUBLICATION_TOKEN),
    'Missing BLOMKAMPEN_PUBLICATION_TOKEN; no merge attempted');
  async function get(path, method='GET', body) {
    if (verifyOnly) requireProof(method === 'GET' ||
      (method === 'PATCH' && path === '/issues/comments/'+queueComment),
      'Production verification cannot perform merge-related writes');
    const token = method==='GET' || verifyOnly ? env.GH_TOKEN : env.BLOMKAMPEN_PUBLICATION_TOKEN;
    const response = await fetchWithContext('GitHub '+method+' '+path, 'https://api.github.com/repos/'+repository+path,{
      method,headers:{authorization:'Bearer '+token,accept:'application/vnd.github+json',
        'content-type':'application/json'},...(body && {body:JSON.stringify(body)}),
      signal:AbortSignal.timeout(20000)
    });
    requireProof(response.ok, 'GitHub request failed ('+response.status+'); check state before retrying');
    return response.json();
  }
  async function getPrivate(path) {
    requireProof(env.BLOMKAMPEN_AUDIO_TOKEN,
      'Private audio source identity unavailable; audio publication is blocked');
    const response=await fetch('https://api.github.com/repos/JGrunander/blomkampen-audio'+path,{
      headers:{authorization:'Bearer '+env.BLOMKAMPEN_AUDIO_TOKEN,accept:'application/vnd.github+json'},
      signal:AbortSignal.timeout(20000)
    });
    requireProof(response.ok,'Private audio source read failed ('+response.status+'); audio publication is blocked');
    return response.json();
  }
  const readQueue = () => get('/issues/comments/'+queueComment).then(note=>{
    requireProof(note.issue_url.endsWith('/issues/'+journal),'Unexpected release journal'); return note;
  });
  const readMain = () => get('/git/ref/heads/main').then(ref=>ref.object.sha);
  const readLive = async()=>{const r=await fetchWithContext('Production build-info',liveBuild,{cache:'no-store',signal:AbortSignal.timeout(15000)});
    requireProof(r.ok,'Live build-info unavailable'); return (await r.json()).commit;};
  if (verifyOnly) requireProof(await readMain() === env.BLOMKAMPEN_QA_SHA,
    'Main changed since successful QA; production verification stopped');
  const historical = await reconcileHistoricalDela({read:get,readQueue,readMain,readLive,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body})});
  console.log(JSON.stringify(historical));
  if (historical.state !== 'historical-dela-already-reconciled') return;
  const imageProduction=await reconcileImageProduction({read:get,readQueue,readMain,readLive,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
    probe:runBrowserProbe,runId:Number(env.GITHUB_RUN_ID)});
  console.log(JSON.stringify(imageProduction));
  if(!['image-production-no-pending-merge','image-production-not-merged'].includes(imageProduction.state))return;
  const generalProduction = await reconcileGeneralProduction({read:get,readQueue,readMain,readLive,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
    probe:runGeneralBrowserProbe,runId:Number(env.GITHUB_RUN_ID)});
  console.log(JSON.stringify(generalProduction));
  if(!['general-production-no-pending-merge','general-production-not-merged'].includes(generalProduction.state))return;
  const audioProduction=await reconcileAudioProduction({read:get,readQueue,readMain,readLive,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
    probe:runAudioBrowserProbe,runId:Number(env.GITHUB_RUN_ID)});
  console.log(JSON.stringify(audioProduction));
  if(!['audio-production-no-pending-merge','audio-production-not-merged'].includes(audioProduction.state))return;
  if (verifyOnly) {
    console.log(JSON.stringify({state:'production-no-pending-merged-package',commit:env.BLOMKAMPEN_QA_SHA,wroteMain:false}));
    return;
  }
  const activeQA = await Promise.all(['in_progress','queued'].map(status=>
    get('/actions/workflows/blomkampen-qa.yml/runs?status='+status+'&per_page=100')));
  requireProof(activeQA.every(r=>Array.isArray(r.workflow_runs)&&r.total_count===r.workflow_runs.length),'Incomplete QA WIP inventory');
  if(new Set(activeQA.flatMap(r=>r.workflow_runs.map(run=>run.head_sha))).size>=3){
    console.log(JSON.stringify({state:'qa-wip-full',wroteMain:false}));return;
  }
  const rebase = await rebaseApprovedImage({read:get,readQueue,readMain,write:get,repository});
  console.log(JSON.stringify(rebase));
  if (['image-rebased-awaiting-qa','image-rebase-queue-updated'].includes(rebase.state)) return;
  const adoption = await adoptImagePackage({read:get, readQueue, readMain, repository,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body})});
  console.log(JSON.stringify(adoption));
  if (['image-adopted-awaiting-qa','image-adoption-stale'].includes(adoption.state)) return;
  if (env.BLOMKAMPEN_AUDIO_TOKEN) {
    const audioAdoption = await adoptAudioPackage({
      read:get, readPrivate:getPrivate, readQueue, readMain, repositoryName:repository,
      writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
    });
    console.log(JSON.stringify(audioAdoption));
    if (['audio-adopted-awaiting-qa','audio-adoption-stale'].includes(audioAdoption.state)) return;
  }
  const promotion = await promoteApprovedImage({read:get, readQueue, readMain, repository,
    writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
    eligible:hasImageProbe,
    markReady:async id=>{
      const response=await fetchWithContext('GitHub draft transition','https://api.github.com/graphql',{method:'POST',
        headers:{authorization:'Bearer '+env.BLOMKAMPEN_PUBLICATION_TOKEN,'content-type':'application/json'},
        body:JSON.stringify({query:'mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{isDraft}}}',variables:{id}}),
        signal:AbortSignal.timeout(20000)});
      requireProof(response.ok,'GitHub draft transition rejected');
      const result=await response.json();
      requireProof(!result.errors?.length && result.data?.markPullRequestReadyForReview?.pullRequest?.isDraft===false,
        'GitHub draft transition not confirmed; reconcile before retry');
    }});
  console.log(JSON.stringify(promotion));
  if(['image-marked-ready','image-promoted','promotion-stale','promotion-reconcile-existing-pr'].includes(promotion.state)) return;
  if (env.BLOMKAMPEN_AUDIO_TOKEN) {
    const audioPromotion = await promoteApprovedAudio({
      read:get, readPrivate:getPrivate, readQueue, readMain, repository,
      writeQueue:body=>get('/issues/comments/'+queueComment,'PATCH',{body}),
      markReady:async id=>{
        const response=await fetch('https://api.github.com/graphql',{method:'POST',
          headers:{authorization:'Bearer '+env.BLOMKAMPEN_PUBLICATION_TOKEN,'content-type':'application/json'},
          body:JSON.stringify({query:'mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{isDraft}}}',variables:{id}}),
          signal:AbortSignal.timeout(20000)});
        requireProof(response.ok,'GitHub audio draft transition rejected');
        const result=await response.json();
        requireProof(!result.errors?.length && result.data?.markPullRequestReadyForReview?.pullRequest?.isDraft===false,
          'GitHub audio draft transition not confirmed; reconcile before retry');
      },
    });
    console.log(JSON.stringify(audioPromotion));
    if(['audio-marked-ready','audio-promoted','audio-promotion-stale',
      'audio-promotion-reconcile-existing-pr'].includes(audioPromotion.state)) return;
  }
  const plan = await run({eventPath:env.GITHUB_EVENT_PATH,repo:repository,
    token:env.GH_TOKEN,audioToken:env.BLOMKAMPEN_AUDIO_TOKEN});
  const result = await publishOnce({plan,enabled:true,
    readQueue,
    readMain,
    readPr:pr=>get('/pulls/'+pr),
    readLive,
    readCommit:commit=>get('/git/commits/'+commit),
    merge:(pr,body)=>get('/pulls/'+pr+'/merge','PUT',body)
  });
  console.log(JSON.stringify(result));
}
async function fetchWithContext(label,url,options,request=fetch) {
  try { return await request(url,options); }
  catch(error) {
    const code=error.cause?.code ? ' ('+error.cause.code+')' : '';
    throw new Error(label+': '+error.message+code,{cause:error});
  }
}
if (require.main===module) main().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={plannedRequest,publishOnce,verifierContext,fetchWithContext};
