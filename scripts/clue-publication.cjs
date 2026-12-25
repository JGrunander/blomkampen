'use strict';
// Step 3 in #794: publish at most one reviewed clue package, serialised by the
// existing central publication workflow. Every decision is read from GitHub and
// from trusted main; the pull request text is never proof of anything.
const receiver = require('./clue-draft-receiver.cjs');

const REPOSITORY = 'JGrunander/blomkampen';
const QA_WORKFLOW = '.github/workflows/blomkampen-qa.yml';
const PRIORITY_LABEL = 'direktleverans';
const RECEIPT = '<!-- blomkampen-clue-publication -->';
const ACTIONS_APP = 15368;
const REQUIRED = ['validate-and-test', 'word-bank-qa', 'full-regression', 'full-browser'];
const WORKERS = 'Workers Builds: blomkampen';
const ROUTES = ['/', '/dela/alla-ord'];
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const demand = (ok, message) => { if (!ok) throw Error(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function pages(read, route, pick = value => value) {
  const rows = [];
  for (let page = 1; page <= 50; page++) {
    const part = pick(await read(route + (route.includes('?') ? '&' : '?') + 'per_page=100&page=' + page));
    demand(Array.isArray(part), 'Incomplete GitHub inventory: ' + route);
    rows.push(...part);
    if (part.length < 100) return rows;
  }
  throw Error('GitHub inventory is too large: ' + route);
}

const isCluePull = pull => pull.head?.ref?.startsWith(receiver.BRANCH_PREFIX) &&
  pull.head.repo?.full_name === REPOSITORY && pull.base?.ref === 'main';

function readManifest(pull) {
  const block = pull.body?.match(/```json\n([\s\S]*?)\n```/);
  demand(block, 'Clue PR has no manifest: #' + pull.number);
  const manifest = JSON.parse(block[1]);
  demand(manifest.version === 1 && receiver.LANGUAGES.includes(manifest.language) && sha(manifest.base) && manifest.head === pull.head.sha &&
    pull.head.ref === receiver.BRANCH_PREFIX + manifest.id && Array.isArray(manifest.changes) && manifest.changes.length > 0 &&
    manifest.id === receiver.packageId(manifest.language, manifest.changes.map(row => ({ ...row, blob: row.draft?.blob }))),
  'Clue PR manifest does not match its branch: #' + pull.number);
  return manifest;
}

// A receipt counts only when the repository owner's identity wrote it.
async function readReceipt(read, pull) {
  const notes = await pages(read, '/issues/' + pull.number + '/comments');
  const found = notes.filter(note => note.author_association === 'OWNER' && note.body?.startsWith(RECEIPT));
  if (!found.length) return null;
  const receipt = JSON.parse(found.at(-1).body.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? 'null');
  demand(receipt?.pr === pull.number && receipt.head === pull.head.sha && receipt.merge === pull.merge_commit_sha &&
    same(receipt.routes, ROUTES), 'Production receipt does not match its merge: #' + pull.number);
  return receipt;
}

// Actual results for this exact head. Reruns are judged by their latest result.
async function verifyQa(read, pull) {
  const head = pull.head.sha;
  const runs = (await pages(read, '/actions/workflows/blomkampen-qa.yml/runs?event=pull_request&head_sha=' + head, value => value.workflow_runs))
    .filter(run => run.head_sha === head && run.path === QA_WORKFLOW && run.event === 'pull_request' &&
      run.repository?.full_name === REPOSITORY && run.head_repository?.full_name === REPOSITORY)
    .sort((a, b) => b.id - a.id);
  if (!runs.length) return { state: 'waiting', reason: 'qa-not-started' };
  const [run] = runs;
  if (run.status !== 'completed') return { state: 'waiting', reason: 'qa-running' };
  if (run.conclusion !== 'success') return { state: 'failed', reason: 'qa-' + run.conclusion, run: run.id };
  const checks = await pages(read, '/commits/' + head + '/check-runs?filter=latest', value => value.check_runs);
  for (const name of [...REQUIRED, WORKERS]) {
    const matches = checks.filter(check => check.name === name && check.head_sha === head &&
      (name === WORKERS ? check.app?.slug === 'cloudflare-workers-and-pages' : check.app?.id === ACTIONS_APP));
    if (!matches.length || matches.some(check => check.status !== 'completed')) return { state: 'waiting', reason: 'missing-check: ' + name };
    if (matches.some(check => check.conclusion !== 'success')) return { state: 'failed', reason: 'failed-check: ' + name, run: run.id };
  }
  const bad = checks.find(check => check.status === 'completed' && !['success', 'skipped', 'neutral'].includes(check.conclusion));
  if (bad) return { state: 'failed', reason: 'failed-check: ' + bad.name, run: run.id };
  return { state: 'passed', run: run.id };
}

// The candidate must be byte-identical to what trusted main prepares from the
// approved drafts right now. This is the policy check immediately before merge.
async function verifyContent({ read, pull, manifest, main, recompute, readBlob }) {
  const [commit, compare] = await Promise.all([read('/git/commits/' + pull.head.sha), read('/compare/' + main + '...' + pull.head.sha)]);
  demand(commit.parents?.length === 1 && commit.parents[0].sha === main && compare.merge_base_commit?.sha === main && compare.behind_by === 0,
    'Clue PR is not one commit on exact main');
  const expected = receiver.validatePlan(await recompute(manifest));
  demand(expected.id === manifest.id && expected.base === main && same(expected.changes, manifest.changes) && same(expected.mirrored, manifest.mirrored),
    'Approved drafts no longer give this exact package');
  const paths = Object.keys(expected.files).sort();
  demand(Array.isArray(compare.files) && same(compare.files.map(file => file.filename).sort(), paths) &&
    compare.files.every(file => file.status === 'modified'), 'Clue PR changes other files');
  for (const path of paths) demand(await readBlob(pull.head.sha, path) === expected.files[path], 'Clue PR content differs: ' + path);
  return commit.tree.sha;
}

function impactEntries(manifest, texts) {
  const ids = [...new Set(manifest.changes.map(row => row.entryId))];
  return ids.map(id => {
    const source = texts.get(id);
    demand(source, 'Unknown clue entry: ' + id);
    const pair = { hint: source.hint, vagueHint: source.vagueHint }, before = { ...pair }, after = { ...pair };
    for (const row of manifest.changes.filter(change => change.entryId === id)) {
      before[row.field] = row.previous;
      after[row.field] = row.next;
    }
    return { id, language: manifest.language, answer: source.answer, before, after };
  });
}

async function verifyProduction({ io, pull, manifest, merge, servedBefore }) {
  const main = await io.readMain(), served = await io.readLive();
  if (served !== main) return { state: 'awaiting-live', pr: pull.number, merge, served, wroteMain: false };
  const ancestry = await io.read('/compare/' + merge + '...' + main);
  demand(['identical', 'ahead'].includes(ancestry.status), 'Published main does not contain the clue merge');
  const texts = await io.readTexts(manifest.language, main);
  demand(manifest.changes.every(row => texts.get(row.entryId)?.[row.field] === row.next),
    'Clues changed again before their production check; reconcile #' + pull.number);
  await io.probe({ side: 'after', entries: impactEntries(manifest, texts), routes: ROUTES });
  demand(await io.readLive() === served, 'Production changed during the clue probe');
  const receipt = { version: 1, pr: pull.number, head: pull.head.sha, merge, servedBefore, servedAfter: served, routes: ROUTES,
    contentIds: manifest.changes.map(row => row.id), runId: io.runId };
  await io.write('/issues/' + pull.number + '/comments', 'POST', {
    body: RECEIPT + '\nPublicerat och kontrollerat i spelet: ' + manifest.changes.length + ' ledtrådar (' + manifest.language + ').\n\n```json\n' + JSON.stringify(receipt, null, 2) + '\n```',
  });
  demand(await readReceipt(io.read, pull), 'Production receipt was not saved');
  return { state: 'published', pr: pull.number, merge, clues: manifest.changes.length, wroteMain: false };
}

// io: read, write, readMain, readLive, readBlob, readTexts, recompute, probe, markReady, sleep, runId
async function publishClues(io) {
  // 1. Finish an interrupted or not yet verified publication before anything else.
  const closed = (await pages(io.read, '/pulls?state=closed&base=main&sort=created&direction=desc')).filter(pull => isCluePull(pull) && pull.merged_at);
  for (const pull of closed.reverse()) {
    if (await readReceipt(io.read, pull)) continue;
    demand(sha(pull.merge_commit_sha), 'Merged clue PR without merge commit');
    return verifyProduction({ io, pull, manifest: readManifest(pull), merge: pull.merge_commit_sha, servedBefore: null });
  }
  const open = await pages(io.read, '/pulls?state=open&base=main');
  const candidates = open.filter(isCluePull);
  if (!candidates.length) return { state: 'no-clue-package', wroteMain: false };
  demand(candidates.length === 1, 'More than one open clue package');
  // 2. A finished manual delivery goes first; drafts do not block.
  const manual = open.find(pull => !pull.draft && pull.labels?.some(label => label.name === PRIORITY_LABEL));
  if (manual) return { state: 'manual-delivery-first', pr: manual.number, wroteMain: false };
  const pull = await io.read('/pulls/' + candidates[0].number), manifest = readManifest(pull);
  const main = await io.readMain();
  if (manifest.base !== main) return { state: 'package-needs-new-base', pr: pull.number, wroteMain: false };
  const qa = await verifyQa(io.read, pull);
  if (qa.state === 'waiting') return { state: 'waiting-for-qa', reason: qa.reason, pr: pull.number, wroteMain: false };
  demand(qa.state === 'passed', 'Clue package #' + pull.number + ' failed QA: ' + qa.reason);
  const servedBefore = await io.readLive();
  if (servedBefore !== main) return { state: 'awaiting-live-main', wroteMain: false };
  // 3. Prove content and the old text in the real game, then recheck everything.
  const tree = await verifyContent({ read: io.read, pull, manifest, main, recompute: io.recompute, readBlob: io.readBlob });
  await io.probe({ side: 'before', entries: impactEntries(manifest, await io.readTexts(manifest.language, main)), routes: ROUTES });
  if (pull.draft) await io.markReady(pull.node_id);
  const [fresh, freshMain, freshLive, freshQa] = [await io.read('/pulls/' + pull.number), await io.readMain(), await io.readLive(), await verifyQa(io.read, pull)];
  demand(freshMain === main && freshLive === main && fresh.state === 'open' && !fresh.draft && fresh.head.sha === pull.head.sha &&
    fresh.body === pull.body && fresh.base.ref === 'main' && freshQa.state === 'passed' && freshQa.run === qa.run, 'Something changed before merge; nothing merged');
  const merged = await io.write('/pulls/' + pull.number + '/merge', 'PUT', { sha: pull.head.sha, merge_method: 'squash' });
  demand(merged.merged === true && sha(merged.sha), 'GitHub did not accept the merge');
  const commit = await io.read('/git/commits/' + merged.sha);
  demand(commit.tree.sha === tree && commit.parents?.length === 1 && commit.parents[0].sha === main, 'Merge differs from the tested package; stop');
  // 4. Wait for the deployment. If it takes longer, the next run continues at 1.
  for (let attempt = 0; attempt < 40 && await io.readLive() !== merged.sha; attempt++) await io.sleep(15000);
  const after = await io.read('/pulls/' + pull.number);
  return { ...await verifyProduction({ io, pull: after, manifest, merge: merged.sha, servedBefore }), wroteMain: true };
}

module.exports = { ACTIONS_APP, PRIORITY_LABEL, RECEIPT, REPOSITORY, REQUIRED, ROUTES, WORKERS,
  impactEntries, publishClues, readManifest, readReceipt, verifyContent, verifyQa };
