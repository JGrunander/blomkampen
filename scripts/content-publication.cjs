'use strict';
// Merge at most one reviewed content package per run, serialised by the existing
// central publication workflow. It is the same route as a manual delivery: an
// ordinary pull request, the full QA on its exact head and a normal expected-head
// merge. Only content files qualify; code, design, tests and workflows never do.
const { REPOSITORY, PRIORITY_LABEL, verifyQa } = require('./clue-publication.cjs');

const BRANCH_PREFIX = 'innehall-klart/';
const LEDGER = 'docs/content-review/granskade-paket.json';
const ALLOWED = [
  /^src\/content\/((swedish|english)SoundPlayAdditions|addedPictureWords|objectSoundAdditions|word-levels)\.json$/,
  /^content\/source\/added-words\.json$/,
  /^content\/audio\/private-audio\.json$/,
  /^src\/assets\/bornholmslek\/bildbank\/spraklekar-[a-z0-9-]+\.webp$/,
  /^docs\/content-review\/(granskade-paket|material-intake-approvals)\.json$/,
];
// A voice order is a new file and is never changed afterwards: what was made is what was ordered.
const NEW_ONLY = [/^content\/audio-orders\/azure-(sv|en)-auto-\d{3}\.json$/];
const MAX_FILES = 200;
const REVIEWERS = ['claude', 'joakim'];
// Pictures from the owner's list and the voice are checked by scripts/auto-intake.cjs. Language never is.
const AUTOMATIC = ['pictures', 'voice', 'voice-order'];
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const demand = (ok, message) => { if (!ok) throw Error(message); };

async function pages(read, route) {
  const rows = [];
  for (let page = 1; page <= 20; page++) {
    const part = await read(route + (route.includes('?') ? '&' : '?') + 'per_page=100&page=' + page);
    demand(Array.isArray(part), 'Incomplete GitHub inventory: ' + route);
    rows.push(...part);
    if (part.length < 100) return rows;
  }
  throw Error('GitHub inventory is too large: ' + route);
}

const isPackage = pull => pull.head?.ref?.startsWith(BRANCH_PREFIX) && pull.head.repo?.full_name === REPOSITORY &&
  pull.base?.ref === 'main' && !pull.draft;

function fileProblem(files) {
  if (!files.length || files.length > MAX_FILES) return 'wrong-number-of-files';
  const other = files.find(file => !(['added', 'modified'].includes(file.status) && ALLOWED.some(rule => rule.test(file.filename)) ||
    file.status === 'added' && NEW_ONLY.some(rule => rule.test(file.filename))));
  if (other) return 'not-a-content-file: ' + other.filename;
  return files.some(file => file.filename === LEDGER) ? null : 'missing-review-ledger';
}

// Every package brings its own review: a new or changed row in the ledger.
function reviewProblem(before, after) {
  const known = new Set((before?.packages ?? []).map(row => JSON.stringify(row)));
  if (after?.version !== 1 || !Array.isArray(after.packages)) return 'invalid-review-ledger';
  const changed = after.packages.filter(row => !known.has(JSON.stringify(row)));
  if (!changed.length) return 'no-reviewed-package';
  return changed.every(row => row.package && (REVIEWERS.includes(row.reviewer) || row.reviewer === 'automatisk' && AUTOMATIC.includes(row.kind)) && /^\d{4}-\d{2}-\d{2}$/.test(row.reviewedAt ?? '')) ? null : 'incomplete-review';
}

async function judge(io, pull, main) {
  const files = await pages(io.read, '/pulls/' + pull.number + '/files');
  const problem = fileProblem(files);
  if (problem) return { state: 'refused', reason: problem };
  const review = reviewProblem(await io.readLedger(main), await io.readLedger(pull.head.sha));
  if (review) return { state: 'refused', reason: review };
  const compare = await io.read('/compare/' + main + '...' + pull.head.sha);
  if (compare.behind_by !== 0) return { state: 'behind' };
  const qa = await verifyQa(io.read, pull);
  return qa.state === 'passed' ? { state: 'ready', qa } : { state: qa.state, reason: qa.reason };
}

// io: read, write, readMain, readLive, readLedger, sleep
async function publishContent(io) {
  const open = await pages(io.read, '/pulls?state=open&base=main&sort=created&direction=asc');
  const candidates = open.filter(isPackage);
  if (!candidates.length) return { state: 'no-content-package', wroteMain: false };
  const manual = open.find(pull => !pull.draft && pull.labels?.some(label => label.name === PRIORITY_LABEL));
  if (manual) return { state: 'manual-delivery-first', pr: manual.number, wroteMain: false };
  const main = await io.readMain();
  if (await io.readLive() !== main) return { state: 'awaiting-live-main', wroteMain: false };
  const skipped = [];
  let updated = false;
  for (const row of candidates) {
    const pull = await io.read('/pulls/' + row.number);
    const verdict = await judge(io, pull, main);
    if (verdict.state === 'behind' && !updated) {
      // Put main into the package; GitHub then starts the whole QA again. One at a
      // time, so that packages do not keep restarting each other's tests.
      updated = true;
      const answer = await io.write('/pulls/' + pull.number + '/update-branch', 'PUT', { expected_head_sha: pull.head.sha }, true);
      skipped.push({ pr: pull.number, state: answer ? 'moved-to-current-main' : 'conflicts-with-main' });
      if (answer) return { state: 'package-moved-to-current-main', pr: pull.number, skipped, wroteMain: false };
      updated = false;
      continue;
    }
    if (verdict.state !== 'ready') { skipped.push({ pr: pull.number, ...verdict }); continue; }
    const [fresh, freshMain, freshQa] = [await io.read('/pulls/' + pull.number), await io.readMain(), await verifyQa(io.read, pull)];
    demand(freshMain === main && fresh.state === 'open' && !fresh.draft && fresh.head.sha === pull.head.sha && fresh.base.ref === 'main' &&
      freshQa.state === 'passed' && freshQa.run === verdict.qa.run, 'Something changed before merge; nothing merged');
    const merged = await io.write('/pulls/' + pull.number + '/merge', 'PUT', { sha: pull.head.sha, merge_method: 'squash' });
    demand(merged?.merged === true && sha(merged.sha), 'GitHub did not accept the merge');
    let live = false;
    for (let attempt = 0; attempt < 40 && !(live = await io.readLive() === merged.sha); attempt++) await io.sleep(15000);
    return { state: live ? 'published' : 'merged-awaiting-live', pr: pull.number, merge: merged.sha, skipped, wroteMain: true };
  }
  return { state: 'nothing-ready', skipped, wroteMain: false };
}

module.exports = { ALLOWED, BRANCH_PREFIX, LEDGER, fileProblem, isPackage, pages, publishContent, reviewProblem };
