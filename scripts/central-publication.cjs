'use strict';

const { readFile } = require('node:fs/promises');
const { createHash } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const audioPublication = require('./audio-publication-manifest.cjs');

const repository = 'JGrunander/blomkampen';
const publicWebbtest = 'JGrunander/blomkampen-webbtest';
const journal = 731;
const queueComment = 7679677087;
const liveBuild = 'https://blomkampen.joakimgrunander.workers.dev/build-info.json';
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const surfaces = ['/','/dela/alla-ord'];
const clueSource = 'content/source/launch-sv-clue-revisions.json';
const clueTarget = 'src/content/published.json';
const clueFields = { direct: 'hint', vague: 'vagueHint' };
const layoutTestStep = 'Run npx playwright test e2e/screenFit.spec.ts e2e/mobilePortrait.spec.ts e2e/startChoice.spec.ts';

function demand(condition, message) {
  if (!condition) throw new Error(message);
}

// PR base.sha may be stale. For approved image packages only, bind the
// actual repository/ref; the pinned commit parents, tree delta and actual QA
// comparison independently prove the exact base.
function imagePullIdentity(pull, item, repo = repository) {
  return /^asset-intake-[a-f0-9]{32}$/.test(item?.id || '') &&
    Number.isSafeInteger(item.pr) && item.pr > 0 && pull?.number === item.pr &&
    pull.state === 'open' && pull.merged !== true &&
    pull.head?.ref === 'material-intake/' + item.id &&
    pull.head.repo?.full_name === repo && pull.head.sha === item.head && sha(item.head) &&
    pull.base?.repo?.full_name === repo && pull.base.ref === 'main' && sha(pull.base.sha);
}

function audioPullIdentity(pull, item, repo = repository) {
  return /^asset-intake-[a-f0-9]{32}$/.test(item?.id || '') &&
    Number.isSafeInteger(item.pr) && item.pr > 0 && pull?.number === item.pr &&
    pull.state === 'open' && pull.merged !== true &&
    pull.head?.ref === 'material-intake/' + item.id &&
    pull.head.repo?.full_name === repo && pull.head.sha === item.head && sha(item.head) &&
    pull.base?.repo?.full_name === repo && pull.base.ref === 'main' && sha(pull.base.sha);
}

function validProductionReceipt(item) {
  const receipt = item.production;
  if (receipt?.kind === 'image-browser-production') return require('./central-image-production.cjs').validImageReceipt(item);
  if (receipt?.kind === 'general-browser-production') return require('./central-general-production.cjs').validGeneralReceipt(item);
  if (receipt?.kind === 'audio-game-production') return require('./central-audio-production.cjs').validAudioReceipt(item);
  if (receipt?.kind === 'historical-dela-production') return require('./central-historical-dela.cjs').validHistoricalDela(item);
  if (receipt?.pr !== item.pr || receipt.head !== item.head || !sha(receipt.merge) ||
    receipt.servedBefore !== receipt.merge || receipt.servedAfter !== receipt.merge ||
    !sameContentIds(receipt.contentIds, item.contentIds)) return false;
  if (receipt.kind !== 'combined-clue-production') {
    return surfaces.every(route => receipt.probes?.some(probe => probe.route === route &&
      Number.isSafeInteger(probe.runId) && probe.runId > 0 && probe.commit === receipt.merge));
  }
  const observation = item.observedProduction;
  const verification = observation?.centralVerification;
  const publicTest = observation?.publicSuiteFix;
  return item.integrationManifest?.kind === 'launch-clue-revisions' &&
    observation?.commit === receipt.merge && publicTest?.verifiedProductionCommit === receipt.merge &&
    publicTest.repository === publicWebbtest && publicTest.verifiedHostedCases >= 2 &&
    observation.targetedBrowserCases >= 4 &&
    verification?.state === 'production-evidence-confirmed' &&
    verification.verifiedClueFields === item.contentIds.length &&
    sameContentIds(verification.countedContentIds, item.contentIds) &&
    receipt.targetedReceiptComment === observation.evidenceComment &&
    receipt.publicRun === publicTest.premergeRun && receipt.validationRun === verification.run &&
    receipt.validationReceiptComment === verification.receiptComment &&
    [receipt.targetedReceiptComment,receipt.publicRun,receipt.validationRun,receipt.validationReceiptComment]
      .every(id => Number.isSafeInteger(id) && id > 0);
}

function sameContentIds(actual, expected) {
  return Array.isArray(actual) && actual.length === expected.length &&
    new Set(actual).size === expected.length && expected.every(id => actual.includes(id));
}

function nextPackage(queue) {
  demand(queue.schemaVersion === 1 && Array.isArray(queue.packages), 'Invalid release queue');
  const packages = new Set(), content = new Map(), imageHashes = new Map();
  for (const item of queue.packages) {
    demand(typeof item.id === 'string' && item.id && !packages.has(item.id), 'Duplicate or invalid package ID');
    demand(Number.isSafeInteger(item.pr) && item.pr > 0 && sha(item.head) && sha(item.base) &&
      typeof item.owner === 'string' && item.owner, 'Invalid package identity');
    if (item.publicationTrack !== undefined) {
      demand(['fast','ordinary'].includes(item.publicationTrack), 'Invalid publication track');
    }
    demand(!item.integrationManifest || ['launch-clue-revisions','file-delta','general-package'].includes(item.integrationManifest.kind),
      'Unsupported package integration manifest');
    demand(['awaiting_qa','queued','awaiting_live','published'].includes(item.state), 'Invalid release state');
    demand(Array.isArray(item.contentIds) && item.contentIds.length, 'Package needs stable content IDs');
    const audio = (item.materialEvidence ?? []).filter(row => row.kind === 'speech' || row.kind === 'effects');
    if (audio.length) {
      demand(item.integrationManifest?.kind === 'file-delta' &&
        Array.isArray(item.integrationManifest.files) && item.integrationManifest.files.length === audio.length * 2 &&
        item.contentIds.length === audio.length && Array.isArray(item.sourceEvidence) &&
        item.sourceEvidence.length === audio.length, 'Audio package manifest is incomplete');
      const audioIds = new Set(), targets = new Set();
      for (const [index, material] of audio.entries()) {
        const { id, kind, scope, target, sha256, audioMetadata } = material;
        const contentId = [kind, scope, id].join(':');
        demand(typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,99}$/.test(id) &&
          /^[a-f0-9]{64}$/.test(sha256) && audioMetadata?.id === id &&
          audioMetadata.kind === kind && audioMetadata.scope === scope &&
          audioMetadata.target === target && audioMetadata.sha256 === sha256 &&
          /^[a-f0-9]{64}$/.test(audioMetadata.sourceManifestSha256) &&
          !audioIds.has(id) && !targets.has(target) && item.contentIds[index] === contentId,
        'Invalid audio package identity');
        let verified;
        try {
          verified = audioPublication.validateAudioAsset({
            ...audioMetadata, deliveryAllowed: true, deliveryMode: 'public-game-asset',
            state: 'ready', qa: { passed: true },
          });
        } catch { verified = null; }
        demand(verified && isDeepStrictEqual(verified, audioMetadata),
          'Invalid audio production metadata');
        const file = item.integrationManifest.files[index * 2];
        const sidecar = item.integrationManifest.files[index * 2 + 1];
        demand(file?.path === target && sidecar?.path === target + '.manifest.json' &&
          (file.before === null || sha(file.before)) && sha(file.after) &&
          (sidecar.before === null || sha(sidecar.before)) && sha(sidecar.after),
        'Invalid audio file delta');
        audioIds.add(id);
        targets.add(target);
      }
    }
    for (const id of item.contentIds) {
      demand(typeof id === 'string' && id, 'Duplicate or invalid content ID');
      const previous = content.get(id);
      const image = item.materialEvidence?.find?.(row =>
        row.kind === 'images' && row.scope === 'shared' && id === 'images:shared:' + row.id &&
        /^[a-f0-9]{64}$/.test(row.sha256));
      const file = image && item.integrationManifest?.kind === 'file-delta' &&
        item.integrationManifest.files?.find?.(entry => entry.path === image.target);
      const hashes = imageHashes.get(id) ?? new Set();
      demand(!previous || (image && previous.item.state === 'published' && previous.file && file &&
        previous.file.path === file.path && sha(file.before) && sha(file.after) &&
        file.before === previous.file.after && file.after !== file.before && !hashes.has(image.sha256)),
      'Duplicate or invalid content ID');
      content.set(id, { item, file });
      if (file) {
        hashes.add(image.sha256);
        imageHashes.set(id, hashes);
      }
    }
    packages.add(item.id);
    if (item.state === 'published') {
      demand(validProductionReceipt(item), 'Publication receipt is incomplete');
    }
  }
  return queue.packages.find(item => item.state !== 'published');
}

function independentlyQueuedPackages(queue) {
  const published = new Set(queue.packages.filter(item => item.state === 'published').map(item => item.id));
  return queue.packages.filter(item => item.state === 'queued' &&
    Array.isArray(item.dependsOn) && item.dependsOn.every(id => published.has(id)));
}

function clueManifest(item) {
  const manifest = item.integrationManifest;
  demand(manifest?.kind === 'launch-clue-revisions' &&
    manifest.source?.path === clueSource && sha(manifest.source.blob) &&
    manifest.targetPath === clueTarget && Array.isArray(manifest.changes),
    'Missing or unsupported integration manifest for ' + item.id);
  return manifest;
}

function verifyClueManifest(item, source) {
  const manifest = clueManifest(item);
  demand(source?.sha === manifest.source.blob && source.path === clueSource &&
    source.encoding === 'base64' && typeof source.content === 'string',
    'Manifest source blob does not match the candidate');
  const rows = JSON.parse(Buffer.from(source.content, 'base64').toString('utf8'));
  demand(Array.isArray(rows), 'Invalid clue revision source');
  const expected = new Map();
  const entries = new Set();
  for (const row of rows) {
    demand(typeof row.entryId === 'string' && row.entryId && !entries.has(row.entryId) &&
      typeof row.displayWord === 'string' && row.displayWord, 'Invalid or duplicate clue source entry');
    entries.add(row.entryId);
    for (const [type, field] of Object.entries(clueFields)) {
      const before = row.previous?.[field];
      const after = row.reviewed?.[field];
      demand(typeof before === 'string' && before.trim() && typeof after === 'string' && after.trim(),
        'Clue source is missing before/after text for ' + row.entryId);
      if (before !== after) expected.set(row.entryId + ':' + type, { row, field, before, after });
    }
  }
  const contentIds = new Set(item.contentIds);
  demand(expected.size === contentIds.size && expected.size === manifest.changes.length,
    'Clue manifest must cover every changed field and queued ID');
  for (const change of manifest.changes) {
    const revision = expected.get(change.id);
    demand(revision && contentIds.has(change.id) && change.entryId === revision.row.entryId &&
      change.name === revision.row.displayWord && change.language === 'sv' && change.mode === 'alla-ord' &&
      ['easy', 'medium', 'hard'].includes(change.level) &&
      change.operation === 'replace' && change.id === change.entryId + ':' + change.clueType &&
      change.field === revision.field && change.previous === revision.before && change.next === revision.after,
      'Clue manifest mismatch or duplicate: ' + change.id);
    expected.delete(change.id);
  }
  return manifest.changes.length;
}

function verifyMergedIdentity(item, { pr, mergeCommit, candidateCommit }) {
  const merge = pr.merge_commit_sha;
  const parents = mergeCommit?.parents;
  const exactTree = candidateCommit?.sha === item.head && sha(candidateCommit.tree?.sha) &&
    mergeCommit?.tree?.sha === candidateCommit.tree.sha;
  const exactParents = parents?.[0]?.sha === item.base &&
    (parents.length === 1 || (parents.length === 2 && parents[1].sha === item.head));
  demand(pr.merged === true && pr.number === item.pr && pr.base?.ref === 'main' &&
    pr.head?.sha === item.head && sha(merge) && mergeCommit?.sha === merge &&
    exactParents && exactTree, 'Cannot reconcile merge with the queued head, base and candidate tree');
  return merge;
}

function observeMergedPackage(item, { main, live, pr, mergeCommit, candidateCommit }) {
  const merge = verifyMergedIdentity(item, { pr, mergeCommit, candidateCommit });
  demand(main === merge, 'Main moved past the queued merge; production needs reconciliation');
  return {
    state: live === merge ? 'ready-for-production-probes' : 'awaiting_live',
    merge, main, live, contentIds: item.contentIds, surfaces,
  };
}

function verifyDeployedClueReceipt(item, revision, { targetedReceipt, publicReceipt, publicRun, publicJob }) {
  const observation = item.observedProduction;
  const trial = observation?.publicSuiteFix;
  demand(revision.state === 'ready-for-production-probes' && observation?.commit === revision.merge &&
    observation.exactClueRows === item.contentIds.length && observation.targetedBrowserCases >= 4 &&
    trial?.repository === publicWebbtest && trial.verifiedProductionCommit === revision.merge &&
    trial.verifiedHostedCases >= 2, 'Incomplete recorded production verification');

  const isJournalReceipt = (receipt, id) => receipt?.id === id && receipt.author_association === 'OWNER' &&
    receipt.issue_url.endsWith('/issues/'+journal) && receipt.body.includes(revision.merge);
  demand(isJournalReceipt(targetedReceipt, observation.evidenceComment) &&
    targetedReceipt.body.includes(item.head) && surfaces.every(route => targetedReceipt.body.includes('`'+route+'`')),
    'Missing owner-recorded targeted production results for both routes');
  demand(isJournalReceipt(publicReceipt, trial.receiptComment) &&
    publicReceipt.body.includes(trial.head) && publicReceipt.body.includes(String(trial.premergeRun)) &&
    publicReceipt.body.includes(String(trial.premergeJob)), 'Missing owner-recorded public production test revision');

  demand(publicRun?.id === trial.premergeRun && publicRun.repository?.full_name === publicWebbtest &&
    publicRun.head_sha === trial.head && publicRun.event === 'pull_request' && publicRun.conclusion === 'success' &&
    publicJob?.id === trial.premergeJob && publicJob.run_id === publicRun.id && publicJob.conclusion === 'success' &&
    publicJob.steps?.some(step => step.name === 'Provspela den publicerade versionen' && step.conclusion === 'success'),
    'Public production test run or execution does not match the recorded proof');
  return { state:'production-evidence-confirmed', verifiedClueFields:observation.exactClueRows,
    targetedCases:observation.targetedBrowserCases, publicCases:trial.verifiedHostedCases, publicRun:publicRun.id };
}

function verifyExactFileDelta(integrationManifest, files, baseFiles) {
  const expected = new Map(integrationManifest.files.map(file => [file.path, file]));
  demand(expected.size > 0 && expected.size === integrationManifest.files.length &&
    files.length === expected.size, 'Waiting package file set differs from manifest');
  const knownBase = new Map(baseFiles.map(file => [file.path, file.sha]));
  demand(knownBase.size === baseFiles.length, 'Duplicate waiting package base path');
  for (const file of files) {
    const revision = expected.get(file.filename);
    const addition = revision?.before === null && file.status === 'added' && !knownBase.has(file.filename);
    const replacement = sha(revision?.before) && file.status === 'modified' &&
      knownBase.get(file.filename) === revision.before;
    demand(revision && (addition || replacement) && sha(revision.after) &&
      revision.before !== revision.after && file.sha === revision.after,
      'Unexpected file or blob in waiting package: ' + file.filename);
    expected.delete(file.filename);
  }
}

function verifyTargetedBrowser(item, browser, browserRun) {
  const { evidence } = item;
  demand(browser.id === evidence.targetedBrowserJob && browser.run_id === evidence.targetedBrowserRun &&
    browser.conclusion === 'success', 'Missing successful targeted browser preflight');
  if (evidence.targetedBrowserProof === 'standard-layout') {
    demand(browserRun?.id === browser.run_id && browserRun.head_sha === item.head &&
      browser.head_sha === item.head && browserRun.repository?.full_name === repository &&
      browserRun.head_repository?.full_name === repository && browserRun.event === 'pull_request' &&
      browserRun.path === '.github/workflows/layout-qa.yml' && browserRun.conclusion === 'success' &&
      browserRun.pull_requests?.some(pr => pr.number === item.pr && pr.head?.sha === item.head && pr.base?.sha === item.base) &&
      browser.name === 'layout' &&
      browser.steps?.some(step => step.name === layoutTestStep && step.conclusion === 'success'),
      'Standard layout browser proof does not match the candidate revision');
    return;
  }
  demand(evidence.targetedBrowserProof === undefined &&
    browser.steps?.some(step => step.name === 'Confirm exact candidate' && step.conclusion === 'success'),
    'Missing successful SHA-pinned browser preflight');
}

// New release evidence must be generated by the central P1–P4 classifier in the
// exact PR run. Older artifacts remain readable for historical read-only receipts.
function verifyPriorityEvidence(item, { run, jobs, followUp, baseReport, candidateReport, artifacts }) {
  const e = item.evidence;
  demand(Number.isSafeInteger(e.regressionPriorityRun) && e.regressionPriorityRun > 0 &&
    Number.isSafeInteger(e.regressionPriorityArtifact) && e.regressionPriorityArtifact > 0,
    'Missing central priority evidence references');
  demand(run.id === e.regressionPriorityRun && run.head_sha === item.head &&
    run.repository?.full_name === repository && run.head_repository?.full_name === repository &&
    run.event === 'pull_request' && run.path === '.github/workflows/blomkampen-qa.yml' &&
    run.status === 'completed' && run.conclusion === 'success' &&
    run.pull_requests?.some(pr => pr.number === item.pr && pr.head?.sha === item.head &&
      pr.base?.ref === 'main' && (e.autoImageQa === true ? sha(pr.base?.sha) : pr.base?.sha === item.base)),
    'Central QA run not exact or not successful');
  demand(jobs.total_count === jobs.jobs?.length, 'Central QA job inventory incomplete');
  for (const name of ['risk-classification','validate-and-test','word-bank-qa','full-regression']) {
    const exact = jobs.jobs.filter(j => j.name === name);
    demand(exact.length === 1 && exact[0].run_id === run.id &&
      exact[0].conclusion === 'success', 'Missing successful central QA job: '+name);
  }
  if (e.autoImageQa === true) {
    const risk = jobs.jobs.find(j => j.name === 'risk-classification');
    const exact = risk.steps?.filter(step => step.name === 'Image QA '+item.base+' '+item.head);
    demand(exact?.length === 1 && exact[0].conclusion === 'success',
      'Actual image QA comparison base/head not proven');
  }
  const full = jobs.jobs.find(j => j.name === 'full-regression');
  const requireStep = (job,name) => demand(job.steps?.some(step => step.name === name && step.conclusion === 'success'),
    'Central QA step not successful: '+name);
  for (const name of ['Validate candidate content (P1)','Check out exact PR base for regression comparison',
    'Run identical unit tests on base','Compare complete regression reports and classify P1–P4',
    'Upload prioritized follow-up queue']) requireStep(full,name);

  // The current main QA moved browser comparison into a matrix and an explicit
  // final gate. Do not equate unit regression success with browser success.
  const browserJobs = jobs.jobs.filter(j => j.name === 'full-browser' || j.name.startsWith('full-browser-shard'));
  if (browserJobs.length) {
    const gate = browserJobs.filter(j=>j.name==='full-browser');
    demand(gate.length === 1 && gate[0].run_id === run.id && gate[0].conclusion === 'success',
      'Central browser final gate not successful');
    requireStep(gate[0],'Require selected browser shards and unit regression to succeed');
    const shards = browserJobs.filter(j=>j.name!=='full-browser');
    const total = shards.length;
    const assetIntegration = item.materialEvidence?.some(row=>
      row.kind==='images' || row.kind==='speech' || row.kind==='effects');
    demand(total===4 || (total===1 && !assetIntegration),'Incomplete or under-scoped browser matrix');
    const names = new Set(shards.map(j=>j.name));
    demand(names.size===total,'Duplicate browser shard');
    demand(artifacts?.total_count===artifacts?.artifacts?.length && Array.isArray(artifacts?.artifacts),
      'Incomplete central browser artifact inventory');
    for(let i=1;i<=total;i++){
      const job = shards.find(j=>j.name===`full-browser-shard (${i}/${total})`);
      demand(job?.run_id===run.id && job.conclusion==='success','Missing successful browser shard '+i);
      for(const name of ['Build production app','List browser tests assigned to this shard',
        'Run complete browser end-to-end shard','Resolve exact browser comparison base',
        'Check out exact PR base app','Build exact PR base app',
        'Run identical browser shard against exact PR base app',
        'Compare exact base and candidate browser results as P1–P4',
        'Upload complete browser comparison evidence']) requireStep(job,name);
      const matching = artifacts.artifacts.filter(a=>a.name===`blomkampen-full-playwright-report-${i}`);
      demand(matching.length===1 && matching[0].expired===false &&
        matching[0].workflow_run?.id===run.id && matching[0].workflow_run?.head_sha===item.head,
        'Missing exact browser comparison artifact for shard '+i);
    }
  } else {
    // Historical unsplit runs must still prove the original browser steps.
    requireStep(full,'Build production app');
    requireStep(full,'Run browser end-to-end tests');
  }
  const expected = [[baseReport,e.regressionBaseArtifact,'blomkampen-base-vitest-report'],
    [candidateReport,e.regressionCandidateArtifact,'blomkampen-full-vitest-report'],
    [followUp,e.regressionPriorityArtifact,'blomkampen-qa-follow-up']];
  demand(new Set(expected.map(([,id])=>id)).size === expected.length &&
    expected.every(([a,id,name])=>a?.id === id && a.name === name && a.expired === false &&
      a.workflow_run?.id === run.id && a.workflow_run?.head_sha === item.head),
    'Central QA artifact trio missing, expired or not from exact run');
  demand(e.regressionFindings === 0, 'Blocking P1/P2 or unknown regression');
  return true;
}

async function loadPriorityEvidence(item, get, baseReport, candidateReport) {
  const e = item.evidence;
  if (e.regressionPriorityRun === undefined && e.regressionPriorityArtifact === undefined) return undefined;
  demand(Number.isSafeInteger(e.regressionPriorityRun) && Number.isSafeInteger(e.regressionPriorityArtifact),
    'Invalid central QA evidence references');
  const [run,jobs,followUp,ancestry,artifacts] = await Promise.all([
    get('/actions/runs/'+e.regressionPriorityRun),
    get('/actions/runs/'+e.regressionPriorityRun+'/jobs?per_page=100'),
    get('/actions/artifacts/'+e.regressionPriorityArtifact),
    get('/compare/'+item.base+'...'+item.head),
    get('/actions/runs/'+e.regressionPriorityRun+'/artifacts?per_page=100'),
  ]);
  demand(ancestry.merge_base_commit?.sha === item.base && ancestry.behind_by === 0,
    'Candidate is not based on the exact current main');
  return {run,jobs,followUp,baseReport,candidateReport,artifacts};
}

function regressionEvidence(item, baseReport, candidateReport, priorityProof) {
  if (item.evidence.regressionPriorityRun !== undefined || item.evidence.regressionPriorityArtifact !== undefined) {
    demand(priorityProof && verifyPriorityEvidence(item,{...priorityProof,baseReport,candidateReport}),
      'Missing verified central priority proof');
    return true;
  }
  const e=item.evidence;
  demand(baseReport.id === e.regressionBaseArtifact && baseReport.workflow_run?.head_sha === item.base &&
    candidateReport.id === e.regressionCandidateArtifact && candidateReport.workflow_run?.head_sha === item.head &&
    !baseReport.expired && !candidateReport.expired && e.regressionFindings === 0,
    'Missing historical regression evidence');
  return false;
}

function verifyWaitingFilePackage(item, { main, pr, files, baseFiles, checks, baseReport, candidateReport, receipt, browser, browserRun, priorityProof }) {
  const { evidence, integrationManifest } = item;
  demand(['file-delta','general-package'].includes(integrationManifest?.kind),
    'Unsupported waiting package manifest');
  demand(main === item.base && pr.number === item.pr && pr.base?.ref === 'main' &&
    pr.base.sha === main && pr.head?.sha === item.head && pr.state === 'open',
    'Waiting candidate or base changed');
  verifyExactFileDelta(integrationManifest, files, baseFiles);
  for (const name of ['validate-and-test','word-bank-qa','Workers Builds: blomkampen']) {
    const exact = checks.filter(check => check.name === name && check.head_sha === item.head);
    demand(exact.length === 1 && exact[0].conclusion === 'success', 'Missing exact waiting package check: ' + name);
  }
  const priorityVerified = regressionEvidence(item,baseReport,candidateReport,priorityProof);
  demand(receipt.id === evidence.regressionReceiptComment && receipt.issue_url.endsWith('/issues/'+journal) &&
    receipt.body.includes(main) && receipt.body.includes(item.head) &&
    receipt.body.includes(String(evidence.targetedBrowserRun)), 'Missing exact waiting package QA receipt');
  verifyTargetedBrowser(item,browser,browserRun);
  return { pr:item.pr, head:item.head, base:item.base, fileCount:files.length,
    state:'waiting-package-qa-confirmed', queueState:item.state, ...(priorityVerified && {priorityVerified:true}) };
}

function treeIndex(snapshot) {
  demand(snapshot?.truncated === false && Array.isArray(snapshot.tree), 'Incomplete git file tree');
  const byPath = new Map(snapshot.tree.map(file => [file.path, file]));
  demand(byPath.size === snapshot.tree.length &&
    snapshot.tree.every(file => typeof file.path === 'string' && file.path && sha(file.sha)), 'Invalid git file tree');
  return byPath;
}

function compareFileTrees(base, candidate) {
  const regularPaths = tree => new Map([...treeIndex(tree)].filter(([, file]) => file.type !== 'tree'));
  const before = regularPaths(base);
  const after = regularPaths(candidate);
  const files = [];
  for (const path of new Set([...before.keys(), ...after.keys()])) {
    const old = before.get(path);
    const next = after.get(path);
    if (old?.sha === next?.sha && old?.mode === next?.mode && old?.type === next?.type) continue;
    const regular = next?.type === 'blob' && next.mode === '100644';
    const status = regular && !old ? 'added'
      : regular && old?.type === 'blob' && old.mode === next.mode ? 'modified'
        : 'unsupported';
    files.push({ filename:path, sha:next?.sha, status });
  }
  return { files, baseFiles:[...before.values()] };
}

function planFileRebase(item, { main, pr, oldBaseTree, candidateTree, currentMainTree, ancestry }) {
  demand(['file-delta','general-package'].includes(item.integrationManifest?.kind) && sha(main) && main !== item.base &&
    pr.number === item.pr && pr.head?.sha === item.head && pr.base?.ref === 'main' && pr.state === 'open',
    'Cannot plan rebase for a different queue item or head');
  demand(ancestry?.status === 'ahead' && ancestry.behind_by === 0 &&
    ancestry.base_commit?.sha === item.base && ancestry.merge_base_commit?.sha === item.base,
    'Current main is not a verified descendant of the queued base');
  const {files,baseFiles} = compareFileTrees(oldBaseTree,candidateTree);
  verifyExactFileDelta(item.integrationManifest,files,baseFiles);
  const current = treeIndex(currentMainTree);
  const conflicts = [];
  for (const {path,before} of item.integrationManifest.files) {
    const now = current.get(path);
    const parents = path.split('/').slice(0,-1).map((_,i,parts)=>parts.slice(0,i+1).join('/'));
    if ((before === null ? now !== undefined : now?.sha !== before || now.mode !== '100644' || now.type !== 'blob') ||
      parents.some(parent => current.has(parent) && current.get(parent).type !== 'tree')) conflicts.push(path);
  }
  return {state:conflicts.length ? 'rebase-conflict' : 'rebase-plan-read-only', canWriteMain:false,
    pr:item.pr, head:item.head, previousBase:item.base, expectedBase:main,
    fileCount:files.length, conflicts, qa:'fresh-base-and-head-required'};
}

function rebaseQueueBlocker(item, pr) {
  if (pr.number !== item.pr) {
    return {state:'rebase-blocked',reason:'queue-pr-number-mismatch',expectedPr:item.pr,actualPr:pr.number};
  }
  if (pr.head?.sha !== item.head) {
    return {state:'rebase-blocked',reason:'queue-pr-head-mismatch',expectedHead:item.head,actualHead:pr.head?.sha};
  }
  if (pr.base?.ref !== 'main' || pr.state !== 'open') {
    return {state:'rebase-blocked',reason:'queue-pr-not-open-on-main',base:pr.base?.ref,stateOnGitHub:pr.state};
  }
}

async function treeFor(revision, get) {
  demand(sha(revision), 'Invalid git commit revision');
  const commit = await get('/git/commits/'+revision);
  demand(commit.sha === revision && sha(commit.tree?.sha), 'Git tree is not pinned to the requested commit');
  const tree = await get('/git/trees/'+commit.tree.sha+'?recursive=1');
  demand(tree.sha === commit.tree.sha, 'Git tree revision differs from pinned commit');
  return tree;
}

async function rehearseFilePackage(waiting, main, get, packages = [waiting], readPrivate) {
  try {
    if(waiting.evidence?.autoAudioQa===true) {
      const pull=await get('/pulls/'+waiting.pr);
      return await require('./central-audio-promotion.cjs').verifiedQueuedAudio({
        read:get, readPrivate, item:waiting, main, pull, packages, repository,
      });
    }
    if(waiting.evidence?.autoImageQa===true) {
      const pull=await get('/pulls/'+waiting.pr);
      return await require('./central-image-promotion.cjs').verifiedQueuedImage({read:get,item:waiting,main,pull,packages,repository});
    }
    const { evidence } = waiting;
    demand(Number.isSafeInteger(evidence?.targetedBrowserRun) && evidence.targetedBrowserRun > 0 &&
      Number.isSafeInteger(evidence.targetedBrowserJob) && evidence.targetedBrowserJob > 0,
      'Current candidate is waiting for targeted browser evidence');
    const [pr,baseTree,headTree,checks,baseReport,candidateReport,receipt,browser,browserRun] = await Promise.all([
      get('/pulls/'+waiting.pr),
      treeFor(waiting.base,get),
      treeFor(waiting.head,get),
      get('/commits/'+waiting.head+'/check-runs?per_page=100'),
      get('/actions/artifacts/'+evidence.regressionBaseArtifact),
      get('/actions/artifacts/'+evidence.regressionCandidateArtifact),
      get('/issues/comments/'+evidence.regressionReceiptComment),
      get('/actions/jobs/'+evidence.targetedBrowserJob),
      evidence.targetedBrowserProof === 'standard-layout'
        ? get('/actions/runs/'+evidence.targetedBrowserRun) : undefined,
    ]);
    demand(checks.total_count === checks.check_runs.length, 'Waiting package check inventory is incomplete');
    const priorityProof = await loadPriorityEvidence(waiting,get,baseReport,candidateReport);
    const result = verifyWaitingFilePackage(waiting, {
      main,pr,...compareFileTrees(baseTree,headTree),checks:checks.check_runs,baseReport,candidateReport,receipt,browser,browserRun,priorityProof,
    });
    const currentPr = await get('/pulls/'+waiting.pr);
    demand(currentPr.head?.sha === result.head && currentPr.base?.sha === result.base &&
      currentPr.state === 'open', 'Waiting PR changed during the read-only trial');
    return result;
  } catch (error) {
    return { pr:waiting.pr, state:'waiting-package-qa-unconfirmed', reason:error.message };
  }
}

function rehearseSuccessor(queue, active, main, get, readPrivate) {
  const waiting = queue.packages[queue.packages.indexOf(active) + 1];
  if (waiting?.state === 'awaiting_qa' && waiting.integrationManifest?.kind === 'file-delta' &&
    waiting.dependsOn?.includes(active.id)) return rehearseFilePackage(waiting,main,get,queue.packages,readPrivate);
}

function planFileMerge(queue, { main, live, pr, verified, selectedItem }) {
  const item = selectedItem ?? nextPackage(queue);
  demand(queue.packages.includes(item), 'Selected package is not in the release queue');
  const autoImage = item?.evidence?.autoImageQa === true;
  const autoAudio = item?.evidence?.autoAudioQa === true;
  demand(['file-delta','general-package'].includes(item?.integrationManifest?.kind) &&
    item.base === main && (autoImage ? imagePullIdentity(pr,item) :
      autoAudio ? audioPullIdentity(pr,item) :
      pr.base?.ref === 'main' && pr.base.sha === main) &&
    pr.state === 'open' && pr.number === item.pr && pr.head?.sha === item.head,
    'Cannot plan merge for a different queue item, base, or head');
  const blockers = ['central-writer-migration-unverified'];
  if (item.state !== 'queued') blockers.push('queue-item-not-released');
  if (pr.draft) blockers.push('pull-request-is-draft');
  if (pr.mergeable !== true) blockers.push('mergeability-unconfirmed');
  if (live !== main) blockers.push('deployed-base-differs');
  const publishedIds = new Set(queue.packages.filter(row => row.state === 'published').map(row => row.id));
  if (!Array.isArray(item.dependsOn) || !item.dependsOn.every(id => publishedIds.has(id))) {
    blockers.push('dependency-not-production-verified');
  }
  const qaConfirmed = verified?.state === 'waiting-package-qa-confirmed' &&
    verified.pr === item.pr && verified.head === item.head && verified.base === item.base &&
    (!autoImage || verified.exactImageBase === true && verified.priorityVerified === true) &&
    (!autoAudio || verified.exactAudioBase === true && verified.priorityVerified === true &&
      verified.audioPlaybackVerified === true);
  if (!qaConfirmed) blockers.push('exact-qa-unconfirmed');
  return {
    state:'merge-plan-read-only', canWriteMain:false, blockers,
    ...(qaConfirmed && live === main ? {
      expectedBase:main,
      proposedRequest:{method:'PUT',path:'/pulls/'+item.pr+'/merge',body:{sha:item.head,merge_method:'squash'}},
    } : {}),
  };
}

function evaluate(queue, evidence) {
  const item = nextPackage(queue);
  if (!item) return { state: 'empty' };
  const result = { id: item.id, pr: item.pr, head: item.head, base: item.base };
  if (item.state === 'awaiting_live' || (item.state === 'queued' && evidence?.pr?.merged === true)) {
    demand(evidence?.pr, 'An integrated package needs GitHub and production revision evidence');
    return { ...result, ...observeMergedPackage(item, evidence) };
  }
  if (item.state !== 'queued') return { ...result, state: item.state };
  const { main, live, pr, checks, baseReport, candidateReport, receipt, source, priorityProof } = evidence;
  demand(main === item.base && live === main && pr.base?.sha === main &&
    pr.base?.ref === 'main' && pr.head?.sha === item.head && pr.number === item.pr &&
    pr.state === 'open' && !pr.draft && pr.mergeable === true, 'PR or deployed base changed, or mergeability is unverified');
  for (const name of ['validate-and-test','word-bank-qa','Workers Builds: blomkampen']) {
    const exact = checks.filter(check => check.name === name && check.head_sha === item.head);
    demand(exact.length === 1 && exact[0].conclusion === 'success', 'Missing exact successful check: ' + name);
  }
  const priorityVerified = regressionEvidence(item,baseReport,candidateReport,priorityProof);
  demand(receipt.id === item.evidence.receiptComment && receipt.issue_url.endsWith('/issues/'+item.pr) &&
    receipt.body.includes(item.head) && receipt.body.includes(main) &&
    surfaces.every(route => item.evidence.targetedSurfaces.includes(route)), 'Missing targeted QA receipt');
  const manifestCount = verifyClueManifest(item, source);
  return { ...result, state: 'qa-ready-dry-run', contentCount: item.contentIds.length, manifestCount, main, live, ...(priorityVerified && {priorityVerified:true}) };
}

async function run({ eventPath, repo, token, audioToken }) {
  const event = JSON.parse(await readFile(eventPath, 'utf8'));
  demand(repo === repository && event.repository?.full_name === repository && token, 'Invalid Actions repository context');
  async function get(endpoint, target = repository) {
    const headers = { accept:'application/vnd.github+json' };
    if (target === repository) headers.authorization = 'Bearer '+token;
    const response = await fetch('https://api.github.com/repos/'+target+endpoint, {
      headers,
      signal: AbortSignal.timeout(20000),
    });
    demand(response.ok, 'GitHub read failed: '+endpoint+' ('+response.status+')');
    return response.json();
  }
  async function getPrivate(endpoint) {
    demand(audioToken, 'Private audio source identity unavailable; audio publication is blocked');
    const response = await fetch('https://api.github.com/repos/JGrunander/blomkampen-audio'+endpoint,{
      headers:{authorization:'Bearer '+audioToken,accept:'application/vnd.github+json'},
      signal:AbortSignal.timeout(20000),
    });
    demand(response.ok,'Private audio source read failed ('+response.status+'); audio publication is blocked');
    return response.json();
  }
  const note = await get('/issues/comments/'+queueComment);
  demand(note.issue_url.endsWith('/issues/'+journal), 'Queue note is outside the release journal');
  const queueBlock = note.body.match(/```json\n([\s\S]*?)\n```/);
  demand(queueBlock, 'Release journal has no queue block');
  const queue = JSON.parse(queueBlock[1]);
  const firstPending = nextPackage(queue);
  if (!firstPending) return evaluate(queue);
  const awaitingLive = queue.packages.find(row => row.state === 'awaiting_live');
  const readMain = () => get('/git/ref/heads/main').then(ref => ref.object.sha);
  const main = await readMain();
  let item = awaitingLive;
  let pr;
  let verifiedForSelected;
  const skippedPackages = [];
  if (item) {
    pr = await get('/pulls/'+item.pr);
  } else {
    for (const candidate of independentlyQueuedPackages(queue)) {
      if (!['file-delta','general-package'].includes(candidate.integrationManifest?.kind)) continue;
      const pull = await get('/pulls/'+candidate.pr);
      if (pull.merged === true) {
        item = candidate;
        pr = pull;
        break;
      }
      const identityBlocker = rebaseQueueBlocker(candidate,pull);
      if (identityBlocker) {
        skippedPackages.push({id:candidate.id,pr:candidate.pr,...identityBlocker});
        continue;
      }
      if (candidate.base !== main) {
        skippedPackages.push({id:candidate.id,pr:candidate.pr,state:'rebase-blocked',reason:'stale-queue-base'});
        continue;
      }
      const qa = await rehearseFilePackage(candidate,main,get,queue.packages,getPrivate);
      if (qa.state !== 'waiting-package-qa-confirmed') {
        skippedPackages.push({id:candidate.id,pr:candidate.pr,state:'publication-blocked',
          reason:qa.reason ?? qa.state ?? 'exact-qa-unconfirmed'});
        continue;
      }
      if (pull.draft || pull.mergeable !== true ||
        (candidate.evidence?.autoImageQa !== true && pull.base?.sha !== main)) {
        skippedPackages.push({id:candidate.id,pr:candidate.pr,state:'publication-blocked',
          reason:pull.draft?'pull-request-is-draft':pull.mergeable!==true?'mergeability-unconfirmed':'pr-base-mismatch'});
        continue;
      }
      item = candidate;
      pr = pull;
      verifiedForSelected = qa;
      break;
    }
    if (!item) {
      item = firstPending;
      if (item) pr = await get('/pulls/'+item.pr);
    }
  }
  if (!item || (item.state === 'awaiting_qa' &&
    !['file-delta','general-package'].includes(item.integrationManifest?.kind))) {
    return {...evaluate(queue),...(skippedPackages.length&&{skippedPackages})};
  }
  const readPr = () => get('/pulls/'+item.pr);
  const readLive = () => fetch(liveBuild, { signal: AbortSignal.timeout(20000), cache: 'no-store' }).then(response => {
    demand(response.ok, 'Cannot read Cloudflare production revision');
    return response.json();
  }).then(build => build.commit);
  async function confirmUnchanged(result, expectedPrHead=result.head) {
    const [freshMain, freshNote, freshPr] = await Promise.all([
      readMain(), get('/issues/comments/'+queueComment), readPr(),
    ]);
    demand(freshMain === result.main && freshPr.head.sha === expectedPrHead &&
      freshPr.merged === pr.merged && freshPr.base.sha === pr.base.sha &&
      freshPr.state === pr.state && freshPr.draft === pr.draft &&
      freshPr.mergeable === pr.mergeable && freshNote.body === note.body,
      'Main, candidate or release queue changed during the read-only trial');
    return {...result,...(skippedPackages.length&&{skippedPackages}),
      queueRevision:createHash('sha256').update(note.body).digest('hex')};
  }
  if (item.state === 'awaiting_live' || pr.merged) {
    demand(pr.merged === true && sha(pr.merge_commit_sha), 'Missing GitHub merge evidence for queued package');
    const [mergeCommit, candidateCommit, live] = await Promise.all([
      get('/git/commits/'+pr.merge_commit_sha), get('/git/commits/'+item.head), readLive(),
    ]);
    const result = evaluate(queue, { main, pr, mergeCommit, candidateCommit, live });
    const followUpPromise = rehearseSuccessor(queue,item,main,get,getPrivate);
    let productionProof;
    const trial = item.observedProduction?.publicSuiteFix;
    if (result.state === 'ready-for-production-probes' && trial && item.integrationManifest?.kind === 'launch-clue-revisions') {
      try {
        const [targetedReceipt, publicReceipt, publicRun, jobs] = await Promise.all([
          get('/issues/comments/'+item.observedProduction.evidenceComment),
          get('/issues/comments/'+trial.receiptComment),
          get('/actions/runs/'+trial.premergeRun,publicWebbtest),
          get('/actions/runs/'+trial.premergeRun+'/jobs?per_page=50',publicWebbtest),
        ]);
        productionProof = verifyDeployedClueReceipt(item,result,{targetedReceipt,publicReceipt,publicRun,
          publicJob:jobs.jobs?.find(job => job.id === trial.premergeJob)});
      } catch (error) {
        productionProof = { state:'production-evidence-unconfirmed', reason:error.message };
      }
    }
    return confirmUnchanged({ ...result, followUp:await followUpPromise, productionProof });
  }
  if (['file-delta','general-package'].includes(item.integrationManifest?.kind)) {
    if (item.base !== main) {
      const blocker = rebaseQueueBlocker(item,pr);
      if (blocker) {
        return confirmUnchanged({id:item.id,pr:item.pr,head:item.head,base:item.base,main,rebase:blocker},pr.head?.sha);
      }
      const [oldBaseTree,candidateTree,currentMainTree,ancestry] = await Promise.all([
        treeFor(item.base,get),treeFor(item.head,get),treeFor(main,get),get('/compare/'+item.base+'...'+main),
      ]);
      const rebase = planFileRebase(item,{main,pr,oldBaseTree,candidateTree,currentMainTree,ancestry});
      return confirmUnchanged({id:item.id,head:item.head,base:item.base,main,rebase});
    }
    const [verified,live] = await Promise.all([
      verifiedForSelected ?? rehearseFilePackage(item,main,get,queue.packages,getPrivate),readLive(),
    ]);
    return confirmUnchanged({ id: item.id, pr: item.pr, head: item.head, base: item.base, main, live,
      qa:verified, publication:planFileMerge(queue,{main,live,pr,verified,selectedItem:item}) });
  }
  const { evidence } = item;
  const manifest = clueManifest(item);
  demand(Number.isSafeInteger(evidence.receiptComment) && Number.isSafeInteger(evidence.regressionBaseArtifact) &&
    Number.isSafeInteger(evidence.regressionCandidateArtifact), 'Invalid QA evidence references');
  const [checks,baseReport,candidateReport,receipt,live,source] = await Promise.all([
    get('/commits/'+item.head+'/check-runs?per_page=100'),
    get('/actions/artifacts/'+evidence.regressionBaseArtifact),
    get('/actions/artifacts/'+evidence.regressionCandidateArtifact),
    get('/issues/comments/'+evidence.receiptComment),
    readLive(),
    get('/contents/'+manifest.source.path+'?ref='+item.head),
  ]);
  demand(checks.total_count === checks.check_runs.length, 'Check inventory is incomplete');
  const priorityProof = await loadPriorityEvidence(item,get,baseReport,candidateReport);
  return confirmUnchanged(evaluate(queue, { main, pr, checks:checks.check_runs, baseReport, candidateReport, receipt, live, source,priorityProof }));
}

if (require.main === module) {
  run({eventPath:process.env.GITHUB_EVENT_PATH,repo:process.env.GITHUB_REPOSITORY,token:process.env.GH_TOKEN})
    .then(result => console.log(JSON.stringify({...result,wroteMain:false,changedQueue:false})))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { run, nextPackage, verifyMergedIdentity, observeMergedPackage, evaluate, verifyWaitingFilePackage, verifyDeployedClueReceipt, planFileMerge,
  independentlyQueuedPackages, compareFileTrees, planFileRebase, rebaseQueueBlocker, verifyTargetedBrowser,
  verifyPriorityEvidence, imagePullIdentity, audioPullIdentity };
