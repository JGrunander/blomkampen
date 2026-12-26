'use strict';
const { serializeQueue } = require('./central-queue-format.cjs');
const { browserCommand } = require('./central-browser-command.cjs');
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const demand = (ok, message) => { if (!ok) throw new Error(message); };

function hasGeneralProbe(item) {
  return item?.integrationManifest?.kind === 'general-package' &&
    Array.isArray(item.productionManifest?.routes) &&
    item.productionManifest.routes.length > 0 &&
    item.productionManifest.routes.every(route => typeof route === 'string' && route.startsWith('/')) &&
    Array.isArray(item.contentIds) && item.contentIds.length > 0;
}

function validGeneralReceipt(item) {
  const p = item.production;
  if (!hasGeneralProbe(item) || p?.kind !== 'general-browser-production' ||
    p.pr !== item.pr || p.head !== item.head || !sha(p.merge) ||
    p.servedBefore !== p.merge || p.servedAfter !== p.merge ||
    !Array.isArray(p.contentIds) || p.contentIds.length !== item.contentIds.length ||
    !item.contentIds.every(id => p.contentIds.includes(id)) ||
    !Array.isArray(p.probes) || p.probes.length !== item.productionManifest.routes.length ||
    !Number.isSafeInteger(p.runId) || p.runId <= 0) return false;
  return item.productionManifest.routes.every(route => p.probes.some(probe =>
    probe.route === route && probe.commit === p.merge &&
    probe.loaded === true && probe.visible === true &&
    probe.mobile === true && probe.tablet === true && probe.desktop === true));
}

async function reconcileGeneralProduction({ read, readQueue, readMain, readLive, writeQueue, probe, runId }) {
  const { nextPackage, observeMergedPackage } = require('./central-publication.cjs');
  const [note, main] = await Promise.all([readQueue(), readMain()]);
  const fence = /```json\n([\s\S]*?)\n```/;
  const block = note.body.match(fence);
  demand(block, 'Missing release journal');
  const queue = JSON.parse(block[1]);
  nextPackage(queue);
  const item = queue.packages.find(row =>
    ['queued','awaiting_live'].includes(row.state) && hasGeneralProbe(row));
  if (!item) return { state: 'general-production-no-pending-merge' };
  const pull = await read('/pulls/' + item.pr);
  if (!pull.merged) return { state: 'general-production-not-merged' };
  const merge = pull.merge_commit_sha;
  demand(sha(merge), 'Unexpected general package merge SHA');
  const [mergeCommit, candidateCommit, live] = await Promise.all([
    read('/git/commits/' + merge),
    read('/git/commits/' + item.head),
    readLive(),
  ]);
  const observation = observeMergedPackage(item, { main, live, pr: pull, mergeCommit, candidateCommit });
  if (observation.state !== 'ready-for-production-probes') return observation;
  demand(Number.isSafeInteger(runId) && runId > 0, 'Missing actual Actions run ID');
  const proofs = await probe({ merge, routes: item.productionManifest.routes });
  const published = {
    ...item,
    state: 'published',
    production: {
      kind: 'general-browser-production',
      pr: item.pr,
      head: item.head,
      merge,
      servedBefore: proofs.servedBefore,
      servedAfter: proofs.servedAfter,
      contentIds: item.contentIds,
      runId,
      probes: proofs.probes,
    },
  };
  demand(validGeneralReceipt(published), 'Incomplete general browser production receipt');
  const updated = { ...queue, packages: queue.packages.map(row => row === item ? published : row) };
  nextPackage(updated);
  const body = note.body.replace(fence, () => '```json\n' + serializeQueue(updated) + '\n```');
  demand(Buffer.byteLength(body) <= 65536, 'Queue size limit reached');
  const [freshNote, freshMain, freshLive] = await Promise.all([readQueue(), readMain(), readLive()]);
  demand(freshNote.body === note.body && freshNote.updated_at === note.updated_at &&
    freshMain === merge && freshLive === merge,
    'General package production changed during browser verification');
  await writeQueue(body);
  demand((await readQueue()).body === body, 'General production receipt write requires reconciliation');
  return { state: 'general-production-verified', pr: item.pr, merge, runId,
    contentIds: item.contentIds, wroteMain: false };
}

async function runBrowserProbe(args) {
  const env = Object.fromEntries(['PATH','HOME','CI','RUNNER_TEMP','TMPDIR','PLAYWRIGHT_BROWSERS_PATH','LANG']
    .filter(key => process.env[key] !== undefined).map(key => [key, process.env[key]]));
  const options = { env, timeout: 240000, maxBuffer: 4 * 1024 * 1024, encoding: 'utf8', attempts: 3 };
  await browserCommand('npm',['ci','--no-audit','--no-fund'],options);
  await browserCommand('npx',['--no-install','playwright','install','chromium'],options);
  return JSON.parse(await browserCommand(process.execPath,[require.resolve('./central-general-browser.cjs'),JSON.stringify(args)],options));
}

module.exports = { hasGeneralProbe, validGeneralReceipt, reconcileGeneralProduction, runBrowserProbe };
