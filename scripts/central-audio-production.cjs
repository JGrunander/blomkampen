'use strict';

const { isDeepStrictEqual } = require('node:util');
const origin = 'https://blomkampen.joakimgrunander.workers.dev';
const routes = ['/', '/dela/spraklekar'];
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const demand = (yes, why) => { if (!yes) throw Error(why); };

function audioEvidence(item) {
  const rows = item?.materialEvidence;
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 180) return null;
  const ids = new Set(), audio = [];
  for (const row of rows) {
    const metadata = row?.audioMetadata;
    if (!row || !['speech', 'effects'].includes(row.kind) ||
        typeof row.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,99}$/.test(row.id) ||
        !digest(row.sha256) || row.sha256 !== metadata?.sha256 ||
        row.target !== metadata?.target || row.id !== metadata?.id ||
        row.kind !== metadata?.kind || row.scope !== metadata?.scope ||
        typeof metadata?.exerciseId !== 'string' ||
        !digest(metadata?.sourceManifestSha256) || ids.has(row.id)) return null;
    ids.add(row.id);
    audio.push({
      id: row.id, kind: row.kind, scope: row.scope, exerciseId: metadata.exerciseId,
      target: row.target, sha256: row.sha256,
    });
  }
  const expectedContent = audio.map(row => [row.kind, row.scope, row.id].join(':'));
  if (!isDeepStrictEqual(item.contentIds, expectedContent)) return null;
  const files = item.integrationManifest?.kind === 'file-delta' && item.integrationManifest.files;
  if (!Array.isArray(files) || files.length !== audio.length * 2) return null;
  for (const row of audio) {
    const file = files.find(entry => entry.path === row.target);
    const sidecar = files.find(entry => entry.path === row.target + '.manifest.json');
    if (!file || !sidecar || !sha(file.after) || !sha(sidecar.after) ||
        !(file.before === null || sha(file.before)) ||
        !(sidecar.before === null || sha(sidecar.before)) ||
        file.before === file.after || sidecar.before === sidecar.after) return null;
    row.manifestSha = sidecar.after;
  }
  return audio;
}

function playbackSamples(audio) {
  return audio;
}

function routesForAudio(row) {
  if (/^word-practice:/.test(row.exerciseId)) return ['/ovningar'];
  return /^word:|^hint:/.test(row.exerciseId) ? ['/'] : routes;
}

function validAudioReceipt(item) {
  const receipt = item.production;
  const audio = audioEvidence(item);
  if (!audio || receipt?.kind !== 'audio-game-production' ||
      receipt.pr !== item.pr || receipt.head !== item.head || !sha(receipt.merge) ||
      receipt.servedBefore !== receipt.merge || receipt.servedAfter !== receipt.merge ||
      !isDeepStrictEqual(receipt.contentIds, item.contentIds) ||
      !isDeepStrictEqual(receipt.audio, audio) ||
      !Number.isSafeInteger(receipt.runId) || receipt.runId <= 0 ||
      !Array.isArray(receipt.probes)) return false;
  const samples = playbackSamples(audio);
  const expected = new Set(samples.flatMap(row =>
    routesForAudio(row).map(route => route + '\0' + row.id)));
  if (receipt.probes.length !== expected.size) return false;
  for (const probe of receipt.probes) {
    const row = samples.find(candidate => candidate.id === probe.id);
    const key = probe.route + '\0' + probe.id;
    if (!row || !expected.has(key) || probe.commit !== receipt.merge ||
        probe.exerciseId !== row.exerciseId || probe.sha256 !== row.sha256 ||
        probe.servedSha256 !== row.sha256 || probe.played !== true ||
        typeof probe.src !== 'string' || !probe.src.startsWith(origin + '/')) return false;
    expected.delete(key);
  }
  return expected.size === 0;
}

async function reconcileAudioProduction({ read, readQueue, readMain, readLive, writeQueue, probe, runId }) {
  const { nextPackage, observeMergedPackage } = require('./central-publication.cjs');
  const [note, main] = await Promise.all([readQueue(), readMain()]);
  const block = note.body.match(/```json\n([\s\S]*?)\n```/);
  demand(block, 'Missing release queue');
  const queue = JSON.parse(block[1]);
  nextPackage(queue);
  const item = queue.packages.find(row =>
    ['queued', 'awaiting_live'].includes(row.state) && audioEvidence(row));
  if (!item) return { state: 'audio-production-no-pending-merge' };
  const pull = await read('/pulls/' + item.pr);
  if (!pull.merged) return { state: 'audio-production-not-merged' };
  const merge = pull.merge_commit_sha;
  demand(sha(merge), 'Unexpected audio merge SHA');
  const [mergeCommit, candidateCommit, live] = await Promise.all([
    read('/git/commits/' + merge), read('/git/commits/' + item.head), readLive(),
  ]);
  const observation = observeMergedPackage(item, {
    main, live, pr: pull, mergeCommit, candidateCommit,
  });
  if (observation.state !== 'ready-for-production-probes') return observation;
  demand(Number.isSafeInteger(runId) && runId > 0, 'Missing actual central Actions run ID');
  const audio = audioEvidence(item);
  const proofs = await probe({ merge, audio });
  const published = {
    ...item, state: 'published',
    production: {
      kind: 'audio-game-production', pr: item.pr, head: item.head, merge,
      servedBefore: proofs.servedBefore, servedAfter: proofs.servedAfter,
      contentIds: item.contentIds, audio, runId, probes: proofs.probes,
    },
  };
  demand(validAudioReceipt(published), 'Incomplete in-game audio production receipt');
  const updated = { ...queue, packages: queue.packages.map(row => row === item ? published : row) };
  nextPackage(updated);
  const body = note.body.replace(/```json\n([\s\S]*?)\n```/,
    () => '```json\n' + JSON.stringify(updated, null, 2) + '\n```');
  demand(Buffer.byteLength(body) <= 65536, 'Queue size limit reached');
  const [freshNote, freshMain, freshLive] = await Promise.all([readQueue(), readMain(), readLive()]);
  demand(freshNote.body === note.body && freshNote.updated_at === note.updated_at &&
    freshMain === merge && freshLive === merge,
  'Audio production changed during browser verification');
  await writeQueue(body);
  demand((await readQueue()).body === body, 'Audio production receipt write needs reconciliation');
  return {
    state: 'audio-game-production-verified', pr: item.pr, merge, runId,
    contentIds: item.contentIds, audioCount: audio.length, wroteMain: false,
  };
}

function runAudioBrowserProbe(args) {
  const env = Object.fromEntries(
    ['PATH', 'HOME', 'CI', 'RUNNER_TEMP', 'TMPDIR', 'PLAYWRIGHT_BROWSERS_PATH', 'LANG']
      .filter(key => process.env[key] !== undefined).map(key => [key, process.env[key]]),
  );
  env.E2E_DEPLOYED_URL = origin;
  env.AUDIO_QA_EXPECTED_COMMIT = args.merge;
  env.AUDIO_QA_EXPECTED_IDS = JSON.stringify(args.audio.map(row => row.id));
  const options = { env, timeout: 600000, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 4 * 1024 * 1024 };
  const { execFileSync } = require('node:child_process');
  const { readFileSync } = require('node:fs');
  execFileSync('npm', ['ci', '--no-audit', '--no-fund'], options);
  execFileSync('npx', ['--no-install', 'playwright', 'install', 'chromium'], options);
  execFileSync('npx', ['--no-install', 'playwright', 'test', 'e2e/materialAudioPlayback.spec.ts'], options);
  const report = JSON.parse(readFileSync('test-results/audio-game-playback.json', 'utf8'));
  demand(report.schemaVersion === 1 && report.commit === args.merge &&
    report.assets.length === args.audio.length && report.assets.every(row =>
      args.audio.some(expected => row.id === expected.id && row.kind === expected.kind &&
        row.scope === expected.scope && row.target === expected.target &&
        row.exerciseId === expected.exerciseId && row.sha256 === expected.sha256)),
  'Production audio test report differs from the queue');
  const probes = report.probes.flatMap(route =>
    route.probes.map(probe => ({ ...probe, route: route.route, commit: report.commit })));
  demand(probes.every(row => row.commit === args.merge), 'Playback report commit mismatch');
  return { servedBefore: args.merge, servedAfter: args.merge, probes };
}

module.exports = {
  audioEvidence, playbackSamples, validAudioReceipt, reconcileAudioProduction,
  runAudioBrowserProbe, origin, routes, routesForAudio,
};
