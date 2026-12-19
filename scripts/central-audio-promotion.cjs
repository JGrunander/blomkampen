'use strict';

const { isDeepStrictEqual } = require('node:util');
const {
  nextPackage, verifyPriorityEvidence, audioPullIdentity,
} = require('./central-publication.cjs');
const { audioPackage } = require('./central-audio-adoption.cjs');

const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const fence = /```json\n([\s\S]*?)\n```/;
const demand = (yes, why) => { if (!yes) throw Error(why); };
const audioRows = item => (item?.materialEvidence ?? [])
  .filter(row => row.kind === 'speech' || row.kind === 'effects');
const isAudio = item => /^asset-intake-[a-f0-9]{32}$/.test(item?.id || '') &&
  item.integrationManifest?.kind === 'file-delta' && audioRows(item).length > 0;

function parse(note) {
  const match = note.body?.match(fence);
  demand(match, 'Missing queue JSON');
  const queue = JSON.parse(match[1]);
  nextPackage(queue);
  return queue;
}

function exactRun(run, item, repository) {
  return run.head_sha === item.head && run.event === 'pull_request' &&
    run.path === '.github/workflows/blomkampen-qa.yml' &&
    run.repository?.full_name === repository && run.head_repository?.full_name === repository &&
    run.pull_requests?.some(pr => pr.number === item.pr && pr.head?.sha === item.head &&
      pr.base?.ref === 'main' && sha(pr.base.sha));
}

async function discoverAudioQa({ read, readPrivate, item, pull, main, packages, repository }) {
  demand(isAudio(item) && sha(main) && item.base === main && pull.draft === false,
    'Audio candidate is not on exact main or marked ready');
  const actual = await audioPackage({
    read, readPrivate, repositoryName: repository, pull, main,
    packages: packages.filter(row => row.id !== item.id), allowReady: true,
  });
  for (const key of [
    'id', 'owner', 'pr', 'base', 'head', 'contentIds', 'dependsOn',
    'integrationManifest', 'materialEvidence', 'sourceEvidence',
  ]) demand(isDeepStrictEqual(actual[key], item[key]), 'Audio package changed: ' + key);
  const runs = await read('/actions/workflows/blomkampen-qa.yml/runs?event=pull_request&head_sha=' +
    item.head + '&per_page=100');
  demand(Array.isArray(runs.workflow_runs) && runs.total_count === runs.workflow_runs.length,
    'Audio QA run inventory incomplete');
  const candidates = runs.workflow_runs.filter(run => exactRun(run, item, repository));
  demand(candidates.length > 0 && candidates.every(run => Number.isSafeInteger(run.id)),
    'No exact audio QA run');
  candidates.sort((left, right) => right.id - left.id);
  const run = candidates[0];
  demand(run.status === 'completed' && run.conclusion === 'success',
    'Latest exact audio QA not successful');
  const [jobs, artifacts, checks, ancestry] = await Promise.all([
    read('/actions/runs/' + run.id + '/jobs?per_page=100'),
    read('/actions/runs/' + run.id + '/artifacts?per_page=100'),
    read('/commits/' + item.head + '/check-runs?per_page=100'),
    read('/compare/' + item.base + '...' + item.head),
  ]);
  demand(ancestry.merge_base_commit?.sha === item.base && ancestry.behind_by === 0,
    'Audio candidate is not based on exact current main');
  demand(artifacts.total_count === artifacts.artifacts?.length && Array.isArray(artifacts.artifacts),
    'Audio QA artifact inventory incomplete');
  const validateJobs = jobs.jobs.filter(job => job.name === 'validate-and-test' &&
    job.run_id === run.id && job.conclusion === 'success');
  demand(validateJobs.length === 1 && validateJobs[0].steps?.some(step =>
    step.name === 'Verify actual approved audio playback in the game' &&
    step.conclusion === 'success'), 'Actual in-game audio playback QA did not pass');
  const audioArtifacts = artifacts.artifacts.filter(artifact =>
    artifact.name === 'blomkampen-audio-game-playback-' + item.head &&
    artifact.expired === false && artifact.workflow_run?.id === run.id &&
    artifact.workflow_run?.head_sha === item.head);
  demand(audioArtifacts.length === 1 && Number.isSafeInteger(audioArtifacts[0].id),
    'Missing exact in-game audio playback report');
  const required = ['blomkampen-base-vitest-report', 'blomkampen-full-vitest-report',
    'blomkampen-qa-follow-up', ...[1, 2, 3, 4].map(number =>
      'blomkampen-full-playwright-report-' + number)];
  for (const name of required) {
    const matches = artifacts.artifacts.filter(artifact => artifact.name === name &&
      artifact.expired === false && artifact.workflow_run?.id === run.id &&
      artifact.workflow_run?.head_sha === item.head);
    demand(matches.length === 1, 'Missing exact audio QA artifact: ' + name);
  }
  const browserShards = jobs.jobs.filter(job => job.name.startsWith('full-browser-shard'));
  demand(browserShards.length === 4 && [1, 2, 3, 4].every(number =>
    browserShards.some(job => job.name === `full-browser-shard (${number}/4)` &&
      job.run_id === run.id && job.conclusion === 'success')) &&
    jobs.jobs.some(job => job.name === 'full-browser' && job.run_id === run.id &&
      job.conclusion === 'success'), 'Audio requires all four successful browser shards');
  for (const name of ['validate-and-test', 'word-bank-qa', 'Workers Builds: blomkampen']) {
    const matching = checks.check_runs.filter(check => check.name === name && check.head_sha === item.head);
    demand(checks.total_count === checks.check_runs.length && matching.length === 1 &&
      matching[0].conclusion === 'success', 'Missing exact audio check: ' + name);
  }
  const baseReport = artifacts.artifacts.find(artifact => artifact.name === required[0]);
  const candidateReport = artifacts.artifacts.find(artifact => artifact.name === required[1]);
  const followUp = artifacts.artifacts.find(artifact => artifact.name === required[2]);
  const evidence = {
    autoAudioQa: true, regressionPriorityRun: run.id,
    regressionBaseArtifact: baseReport.id, regressionCandidateArtifact: candidateReport.id,
    regressionPriorityArtifact: followUp.id, regressionFindings: 0,
    audioPlaybackArtifact: audioArtifacts[0].id,
  };
  demand(verifyPriorityEvidence({ ...item, evidence }, {
    run, jobs, followUp, baseReport, candidateReport, artifacts,
  }), 'Audio central P1–P4 proof failed');
  return evidence;
}

async function verifiedQueuedAudio({ read, readPrivate, main, pull, item, packages, repository }) {
  demand(item.state === 'queued' && item.evidence?.autoAudioQa === true && pull.draft === false,
    'Audio QA state is not released');
  const evidence = await discoverAudioQa({ read, readPrivate, item, pull, main, packages, repository });
  demand(isDeepStrictEqual(evidence, item.evidence), 'Audio QA proof changed; requalification required');
  return {
    pr: item.pr, head: item.head, base: item.base,
    fileCount: item.integrationManifest.files.length, state: 'waiting-package-qa-confirmed',
    queueState: item.state, priorityVerified: true, exactAudioBase: true,
    audioPlaybackVerified: true,
  };
}

async function promoteApprovedAudio({
  read, readPrivate, readQueue, readMain, writeQueue, markReady, repository, eligible = isAudio,
}) {
  const [note, main] = await Promise.all([readQueue(), readMain()]);
  const queue = parse(note);
  if (queue.packages.some(item => item.state === 'queued' || item.state === 'awaiting_live')) {
    return { state: 'promotion-existing-release' };
  }
  const waiting = queue.packages.filter(item => item.state === 'awaiting_qa');
  if (!waiting.length) return { state: 'audio-promotion-empty' };
  const details = await Promise.all(waiting.map(item => read('/pulls/' + item.pr)));
  if (details.some(pull => pull.merged === true || pull.state !== 'open')) {
    return { state: 'audio-promotion-reconcile-existing-pr' };
  }
  const published = new Set(queue.packages.filter(item => item.state === 'published').map(item => item.id));
  const rejected = [];
  for (const [index, item] of waiting.entries()) {
    const pull = details[index];
    if (!isAudio(item) || !eligible(item) || item.base !== main ||
        !Array.isArray(item.dependsOn) || !item.dependsOn.every(id => published.has(id))) continue;
    let evidence;
    try {
      if (pull.draft) {
        // Discover the exact successful QA before changing draft state; the
        // next central pass requires a fresh run and Workers Build check.
        const draftEvidence = await discoverAudioQa({
          read, readPrivate, item, pull: { ...pull, draft: false }, main,
          packages: queue.packages, repository,
        });
        evidence = draftEvidence;
      } else {
        evidence = await discoverAudioQa({ read, readPrivate, item, pull, main,
          packages: queue.packages, repository });
      }
    } catch (error) {
      rejected.push({ pr: item.pr, reason: error.message });
      continue;
    }
    const [freshNote, freshMain, freshPull] = await Promise.all([
      readQueue(), readMain(), read('/pulls/' + item.pr),
    ]);
    if (freshNote.body !== note.body || freshNote.updated_at !== note.updated_at ||
        freshMain !== main || !audioPullIdentity(freshPull, item, repository) ||
        freshPull.draft !== pull.draft || freshPull.body !== pull.body) {
      return { state: 'audio-promotion-stale', rejected };
    }
    if (pull.draft) {
      demand(typeof pull.node_id === 'string' && pull.node_id.length > 0,
        'Audio draft node ID unavailable');
      await markReady(pull.node_id);
      const ready = await read('/pulls/' + item.pr);
      demand(ready.draft === false && audioPullIdentity(ready, item, repository) &&
        ready.body === pull.body, 'Audio draft transition interrupted; reconcile');
      return { state: 'audio-marked-ready', pr: item.pr, id: item.id, rejected };
    }
    const queued = { ...item, state: 'queued', evidence };
    const remaining = queue.packages.filter(row => row.id !== item.id);
    const indexToInsert = remaining.findIndex(row => row.state !== 'published');
    remaining.splice(indexToInsert < 0 ? remaining.length : indexToInsert, 0, queued);
    const updated = { ...queue, packages: remaining };
    demand(nextPackage(updated)?.id === item.id, 'Audio promotion did not select exact queue item');
    const body = note.body.replace(fence, () =>
      '```json\n' + JSON.stringify(updated, null, 2) + '\n```');
    demand(Buffer.byteLength(body) <= 65536, 'Queue size limit reached');
    await writeQueue(body);
    demand((await readQueue()).body === body, 'Audio promotion write needs reconciliation');
    return { state: 'audio-promoted', pr: item.pr, id: item.id, rejected };
  }
  return { state: 'audio-promotion-no-ready-package', rejected };
}

function hasAudioProbe(item) {
  const rows = audioRows(item);
  return rows.length > 0 && rows.every(row => row.audioMetadata?.target === row.target &&
    digest(row.audioMetadata?.sha256) && row.audioMetadata.sha256 === row.sha256 &&
    digest(row.audioMetadata.sourceManifestSha256) &&
    item.integrationManifest.files.some(file => file.path === row.target) &&
    item.integrationManifest.files.some(file => file.path === row.target + '.manifest.json'));
}

module.exports = {
  discoverAudioQa, verifiedQueuedAudio, promoteApprovedAudio, hasAudioProbe, isAudio,
};
