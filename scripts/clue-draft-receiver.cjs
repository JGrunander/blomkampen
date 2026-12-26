'use strict';
// Step 2 in #794: read existing clue drafts and prepare ONE ordinary pull
// request. It never writes main, never merges, never registers a publication
// and never treats a producer's own draft as approved.
const { createHash } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');

const DRAFT_PREFIX = 'docs/content-review/drafts/clues/';
const REF_PREFIX = 'drafts/clues/';
const BRANCH_PREFIX = 'clue-intake/';
const APPROVALS = 'docs/content-review/material-intake-approvals.json';
const LAUNCH = 'content/source/launch-sv-clue-revisions.json';
const SUCCESSORS = 'content/source/sync-review-successors.json';
const LANGUAGES = ['sv', 'en'];
const MIRROR = /^content\/source\/icelandic-[\w-]+\.json$/;
const FIELDS = { hint: 'direct', vagueHint: 'vague' };
const REVIEWERS = ['claude', 'joakim'];
const SIGNATURE_GROUPS = ['reviewedEntrySignatures', 'secondReviewSignatures', 'grammarReviewSignatures'];
const MAX_PACKAGE = 50;
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const demand = (ok, message) => { if (!ok) throw Error(message); };
const reviewPath = language => 'content/source/existing-review/' + language + '.json';
const serialize = value => JSON.stringify(value, null, 2) + '\n';
const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);

function validText(value) {
  return typeof value === 'string' && value.length >= 3 && value.length <= 300 && value === value.trim() &&
    value === value.normalize('NFC') && !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}<>`]/u.test(value);
}

// Every hold the producer recorded, in a stable readable form. A reviewer has
// to acknowledge this exact list; the draft blob pins the underlying details.
function recordedHolds(draft, change) {
  const holds = new Set();
  const add = (label, value) => {
    if (typeof value === 'string' && value.trim()) holds.add(label + ': ' + value.trim());
    else if (Array.isArray(value)) value.forEach(item => add(label, typeof item === 'string' ? item : JSON.stringify(item)));
    else if (isObject(value) && Object.keys(value).length) holds.add(label);
  };
  add('package', draft.status);
  const related = Array.isArray(draft.entries) ? draft.entries.filter(row => row?.entryId === change.entryId) : [];
  for (const row of [change, ...related]) {
    add('status', row.status);
    for (const key of ['hold', 'holdReason', 'recoveryHold', 'competingCandidate']) add(key, row[key]);
  }
  const id = change.entryId + ':' + FIELDS[change.field];
  if (Array.isArray(draft.heldContentIds) && draft.heldContentIds.includes(id)) holds.add('heldContentIds');
  return [...holds].sort();
}

function inspectDraft(source) {
  const { ref, path, blob, text } = source;
  const origin = { ref, path, blob };
  const reject = reason => ({ rows: [], held: [{ ...origin, reason }] });
  if (!sha(blob) || !ref?.startsWith(REF_PREFIX) || !path?.startsWith(DRAFT_PREFIX) || !path.endsWith('.json')) {
    return reject('invalid-draft-location');
  }
  let draft;
  try { draft = JSON.parse(text); } catch { return reject('invalid-json'); }
  if (!isObject(draft) || !LANGUAGES.includes(draft.language) || typeof draft.packageId !== 'string' || !draft.packageId ||
      !path.startsWith(DRAFT_PREFIX + draft.language + '/') || !ref.startsWith(REF_PREFIX + draft.language + '/')) {
    return reject('invalid-draft-identity');
  }
  if (!Array.isArray(draft.changes) || !draft.changes.length) return reject('no-structured-changes');
  const rows = [], held = [];
  for (const change of draft.changes) {
    const row = {
      ...origin, packageId: draft.packageId, language: draft.language,
      entryId: change?.entryId, field: change?.field, previous: change?.previous, next: change?.next,
    };
    const hold = reason => held.push({ ...row, reason });
    if (!isObject(change) || typeof change.entryId !== 'string' || !/^[\w.-]+$/.test(change.entryId)) { hold('invalid-entry-id'); continue; }
    if (change.operation !== 'replace' || !Object.hasOwn(FIELDS, change.field)) { hold('unsupported-operation'); continue; }
    if (change.language !== undefined && change.language !== draft.language) { hold('language-mismatch'); continue; }
    if (typeof change.previous !== 'string' || !validText(change.next) || change.previous === change.next) { hold('invalid-text'); continue; }
    // A producer may never approve its own delivery.
    if (draft.activationApproved === true || change.activationApproved === true) { hold('producer-self-approval'); continue; }
    rows.push({ ...row, id: change.entryId + ':' + FIELDS[change.field], holds: recordedHolds(draft, change) });
  }
  return { rows, held };
}

function readApprovals(text) {
  const manifest = JSON.parse(text);
  demand(manifest?.version === 1, 'Invalid approval register');
  const approvals = manifest.clueApprovals ?? [];
  demand(Array.isArray(approvals), 'Invalid clue approvals');
  return approvals;
}

function approvalProblem(row, approvals) {
  const matches = approvals.filter(item => item?.draftBlob === row.blob && item.draftRef === row.ref &&
    item.entryId === row.entryId && item.field === row.field);
  if (!matches.length) return 'missing-independent-approval';
  if (matches.length !== 1) return 'ambiguous-approval';
  const [approval] = matches;
  if (approval.approved !== true || approval.previous !== row.previous || approval.next !== row.next) return 'approval-does-not-match';
  if (!REVIEWERS.includes(approval.reviewer)) return 'reviewer-not-independent';
  if (typeof approval.reviewedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(approval.reviewedAt) ||
      Number.isNaN(Date.parse(approval.reviewedAt)) || !validText(approval.decision)) {
    return 'incomplete-approval';
  }
  const acknowledged = Array.isArray(approval.acknowledgedHolds) ? [...approval.acknowledgedHolds].sort() : null;
  if (!acknowledged || JSON.stringify(acknowledged) !== JSON.stringify(row.holds)) return 'unacknowledged-hold';
  return null;
}

// reservations: [{ entryId, pr }] for entries already changed in open PRs.
// An approved text may later be replaced by another approved text. Every approval
// stays in the file, so A->B and B->A would otherwise publish each other forever:
// hold a replacement that leads back to the text it replaces.
function leadsBack(row, approvals) {
  const steps = approvals.filter(item => item.approved === true && item.entryId === row.entryId && item.field === row.field);
  const seen = new Set([row.next]), queue = [row.next];
  while (queue.length) {
    const text = queue.pop();
    if (text === row.previous) return true;
    for (const step of steps) if (step.previous === text && !seen.has(step.next)) { seen.add(step.next); queue.push(step.next); }
  }
  return false;
}

function selectClues({ drafts, catalog, reviews, launch, approvals, reservations = [] }) {
  const inspected = drafts.map(inspectDraft);
  const held = inspected.flatMap(result => result.held), ready = [], done = [];
  const entries = new Map(catalog.map(entry => [entry.entryId, entry]));
  demand(entries.size === catalog.length, 'Duplicate catalogue entry');
  const authored = Object.fromEntries(LANGUAGES.map(language => {
    const rows = new Map(reviews[language].map(row => [row.entryId, row]));
    demand(rows.size === reviews[language].length, 'Duplicate editorial entry for ' + language);
    return [language, rows];
  }));
  const launched = new Set(launch.map(row => row.entryId));
  const groups = new Map();
  for (const row of inspected.flatMap(result => result.rows)) {
    if (!groups.has(row.id)) groups.set(row.id, []);
    groups.get(row.id).push(row);
  }
  for (const id of [...groups.keys()].sort()) {
    const group = groups.get(id);
    const hold = (row, reason) => held.push({ ...row, reason });
    const open = [];
    for (const row of group) {
      const entry = entries.get(row.entryId), source = authored[row.language].get(row.entryId);
      const prs = [...new Set(reservations.filter(item => item.entryId === row.entryId).map(item => item.pr))].sort((a, b) => a - b);
      const current = { ...row, holds: [...row.holds, ...prs.map(pr => 'open-pr: #' + pr)].sort() };
      if (!entry) { hold(current, 'missing-catalogue-entry'); continue; }
      if (entry.language !== row.language) { hold(current, 'language-mismatch'); continue; }
      if (!source) { hold(current, 'no-editorial-source'); continue; }
      if (source.conceptId !== entry.conceptId || source.displayWord !== entry.displayWord) { hold(current, 'identity-mismatch'); continue; }
      if (source[row.field] === row.next) { done.push(current); continue; }
      if (source[row.field] !== row.previous) { hold(current, 'stale-previous-text'); continue; }
      if (launched.has(row.entryId)) { hold(current, 'later-launch-override'); continue; }
      if (leadsBack(row, approvals)) { hold(current, 'replacement-leads-back'); continue; }
      // The same narrow contract as qa-impact-plan.cjs: ordinary native words only.
      if (entry.exerciseType !== 'vocabulary' || entry.reviewStatus !== 'published' || entry.requiredMediaId || entry.supportClueKey ||
          entry.exercisePrompt || entry.acceptedAnswers?.length !== 1 || !/^[A-ZÅÄÖ]+$/.test(entry.acceptedAnswers[0])) {
        hold(current, 'outside-native-clue-contract'); continue;
      }
      open.push(current);
    }
    // Never let the newest date decide between different wordings. Only a complete
    // approval of exactly one of them does; two approved wordings hold them all.
    let judged = open.map(row => ({ row, problem: approvalProblem(row, approvals) }));
    if (new Set(open.map(row => row.next)).size > 1) {
      const chosen = new Set(judged.filter(item => !item.problem).map(item => item.row.next));
      if (chosen.size !== 1) { open.forEach(row => hold(row, 'conflicting-alternatives')); continue; }
      judged.filter(item => !chosen.has(item.row.next)).forEach(item => hold(item.row, 'another-wording-approved'));
      judged = judged.filter(item => chosen.has(item.row.next));
    }
    const accepted = judged.find(item => !item.problem);
    if (accepted) {
      ready.push(accepted.row);
      judged.filter(item => item !== accepted).forEach(item => hold(item.row, 'duplicate-of-ready-row'));
    } else judged.forEach(item => hold(item.row, item.problem));
  }
  return { ready, held, done };
}

// One language per package, never wait for a full package.
function choosePackage(ready, limit = MAX_PACKAGE) {
  const [language] = LANGUAGES.map(name => ({ name, count: ready.filter(row => row.language === name).length }))
    .sort((a, b) => b.count - a.count);
  if (!language.count) return null;
  return { language: language.name, rows: ready.filter(row => row.language === language.name).slice(0, limit) };
}

function applyRows(reviewText, rows) {
  const review = JSON.parse(reviewText);
  demand(serialize(review) === reviewText, 'Unexpected editorial source format');
  const byId = new Map(review.map(row => [row.entryId, row]));
  for (const row of rows) {
    const target = byId.get(row.entryId);
    demand(target && target[row.field] === row.previous, 'Editorial source changed: ' + row.id);
    target[row.field] = row.next;
  }
  return serialize(review);
}

// Icelandic words show the same Swedish/English clues, stored as reviewed copies
// that the content build compares with the original. Update such a copy together
// with its original, but only for the same concept, language and previous text.
// Separately reviewed Icelandic wordings differ from the original and stay as is.
function mirrorCopies({ sources, rows, catalog }) {
  const entries = new Map(catalog.map(entry => [entry.entryId, entry]));
  const plain = text => typeof text === 'string' ? text.trim().replace(/\.$/, '') : null;
  const files = {}, mirrored = [];
  for (const [path, text] of Object.entries(sources)) {
    demand(MIRROR.test(path), 'Unexpected clue copy source: ' + path);
    const source = JSON.parse(text);
    if (!Array.isArray(source.rows) || serialize(source) !== text) continue;
    let changed = false;
    for (const row of rows) {
      const original = entries.get(row.entryId);
      for (const copy of source.rows) {
        const reference = entries.get(copy.reusedSupportEvidence?.entryId), pair = copy.hintTranslations?.[row.language];
        if (!original || !reference || !pair || reference.conceptId !== original.conceptId || copy.conceptId !== original.conceptId) continue;
        if (plain(pair[row.field]) !== plain(row.previous)) continue;
        pair[row.field] = row.next;
        mirrored.push({ path, entryId: copy.entryId, language: row.language, field: row.field, original: row.entryId });
        changed = true;
      }
    }
    if (changed) files[path] = serialize(source);
  }
  return { files, mirrored };
}

// probe(rows) says whether that exact combination passes the content build.
// One incompatible row is held; the remaining rows continue.
function isolate(rows, probe) {
  let good = [];
  const bad = [];
  const add = part => {
    if (!part.length) return;
    if (probe([...good, ...part])) { good = [...good, ...part]; return; }
    if (part.length === 1) { bad.push(part[0]); return; }
    const middle = Math.ceil(part.length / 2);
    add(part.slice(0, middle));
    add(part.slice(middle));
  };
  add(rows);
  return { good, bad };
}

// The word-bank QA keeps original review signatures. Record an append-only
// successor for each previously reviewed entry that this package changes. An entry
// changed before gets one more row: it must start from exactly the version the
// latest row approved, and the latest row is the one that applies.
function appendSuccessors({ text, rows, before, after, baseline, expansion, approvals, signature }) {
  const ledger = JSON.parse(text);
  demand(serialize(ledger) === text, 'Unexpected successor ledger format');
  const latest = new Map(ledger.entries.map(row => [row.entryId, row]));
  const added = [];
  for (const entryId of [...new Set(rows.map(row => row.entryId))].sort()) {
    const old = before.get(entryId), next = after.get(entryId);
    demand(old && next, 'Entry missing from built bank: ' + entryId);
    const previous = {};
    for (const group of SIGNATURE_GROUPS) if (baseline[group]?.[entryId]) previous[group] = baseline[group][entryId];
    if (expansion.entrySignatures?.[entryId]) previous.entrySignatures = expansion.entrySignatures[entryId];
    if (!Object.keys(previous).length) continue;
    const original = signature(old), current = signature(next);
    const earlier = latest.get(entryId);
    const continues = earlier ? earlier.current === original && isDeepStrictEqual(earlier.previous, previous)
      : Object.values(previous).every(value => value === original);
    demand(continues && current !== original,
      'Reviewed signature needs manual reconciliation: ' + entryId);
    const decisions = rows.filter(row => row.entryId === entryId).map(row => approvals.find(item =>
      item.draftBlob === row.blob && item.draftRef === row.ref && item.entryId === row.entryId && item.field === row.field).decision);
    added.push({ entryId, previous, current, historicalComparisonSignature: original, decision: [...new Set(decisions)].join(' ') });
  }
  if (!added.length) return null;
  ledger.entries.push(...added);
  return serialize(ledger);
}

function packageId(language, rows) {
  const identity = rows.map(row => [row.id, row.previous, row.next, row.blob]).sort((a, b) => a[0] < b[0] ? -1 : 1);
  return language + '-' + createHash('sha256').update(JSON.stringify(identity)).digest('hex').slice(0, 16);
}

function buildPlan({ base, language, rows, files, mirrored = [] }) {
  demand(sha(base) && rows.length > 0 && rows.length <= MAX_PACKAGE && rows.every(row => row.language === language), 'Invalid clue package');
  return {
    version: 1, id: packageId(language, rows), base, language, files, mirrored,
    changes: rows.map(row => ({
      id: row.id, entryId: row.entryId, field: row.field, operation: 'replace', previous: row.previous, next: row.next,
      draft: { ref: row.ref, path: row.path, blob: row.blob, packageId: row.packageId },
    })),
  };
}

function validatePlan(plan) {
  demand(plan?.version === 1 && LANGUAGES.includes(plan.language) && sha(plan.base) && Array.isArray(plan.changes) &&
    plan.changes.length > 0 && plan.changes.length <= MAX_PACKAGE, 'Invalid clue plan');
  const allowed = [reviewPath(plan.language), SUCCESSORS];
  const paths = Object.keys(plan.files ?? {});
  demand(paths.includes(allowed[0]) && paths.every(path => typeof plan.files[path] === 'string' &&
    (allowed.includes(path) || (MIRROR.test(path) && plan.mirrored?.some(item => item.path === path)))), 'Unexpected file in clue plan');
  demand(plan.id === packageId(plan.language, plan.changes.map(row => ({ ...row, blob: row.draft.blob }))), 'Clue plan identity mismatch');
  return plan;
}

function describe(plan, branch, head) {
  const { files, refresh, ...manifest } = plan;
  return 'Automatiskt förberett ledtrådspaket enligt #794. Varje rad har ett separat granskningsgodkännande.\n' +
    'Ordinarie QA krävs på exakt denna version innan den centrala publiceraren får slå ihop den.\n\n```json\n' +
    JSON.stringify({ ...manifest, branch, head, paths: Object.keys(files) }, null, 2) + '\n```';
}

function readManifest(pull) {
  const manifest = JSON.parse(pull.body?.match(/```json\n([\s\S]*?)\n```/)?.[1] ?? 'null');
  demand(manifest?.version === 1 && LANGUAGES.includes(manifest.language) && sha(manifest.base) && sha(manifest.head) &&
    pull.head.ref.startsWith(BRANCH_PREFIX) && manifest.branch === pull.head.ref && Array.isArray(manifest.changes) && manifest.changes.length > 0 &&
    manifest.id === packageId(manifest.language, manifest.changes.map(row => ({ ...row, blob: row.draft?.blob }))),
  'Clue PR manifest does not match its branch: #' + pull.number);
  return manifest;
}

// Main moved while the package waited. Put the same approved rows on the new
// main as an ordinary extra commit: no force push, and QA starts again.
async function refreshPullRequest({ plan, pull, request }) {
  const branch = pull.head.ref, old = pull.head.sha;
  const readMain = async () => (await request('/git/ref/heads/main')).object.sha;
  if (await readMain() !== plan.base) return { state: 'main-moved', wrote: false };
  const [base, current] = [await request('/git/commits/' + plan.base), await request('/git/commits/' + old)];
  const tree = await request('/git/trees', 'POST', {
    base_tree: base.tree.sha,
    tree: Object.entries(plan.files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })),
  });
  demand(sha(tree.sha) && tree.sha !== base.tree.sha, 'Clue package does not change main');
  let head = old;
  // After an interruption only the description may be missing.
  if (current.tree.sha !== tree.sha || !current.parents.some(parent => parent.sha === plan.base)) {
    const commit = await request('/git/commits', 'POST', { message: 'Move clue package to current main (' + plan.id + ')', parents: [old, plan.base], tree: tree.sha });
    demand(sha(commit.sha), 'Clue commit not confirmed');
    if (await readMain() !== plan.base) return { state: 'main-moved', wrote: false };
    await request('/git/refs/heads/' + branch, 'PATCH', { sha: commit.sha, force: false });
    head = commit.sha;
  }
  await request('/pulls/' + pull.number, 'PATCH', { body: describe(plan, branch, head) });
  return { state: 'package-moved-to-current-main', pr: pull.number, head, wrote: true };
}

// request(path, method, body, allowMissing) talks to the repository API.
// Preparing a package takes many minutes. If main moved meanwhile, the package is
// still valid when nothing it was read from or checked with has changed. It then
// starts from the new main; the pull request goes through the full QA as always.
// Everything else, and every answer that is not clearly complete, starts over.
const PACKAGE_INPUTS = /^(content|src\/content|scripts|docs\/content-review)\/|^(package|package-lock)\.json$/;
const COMPARE_LIMIT = 300;
async function currentBase({ plan, main, request }) {
  if (main === plan.base) return plan;
  const moved = await request('/compare/' + plan.base + '...' + main);
  const files = moved?.files;
  if (moved?.status !== 'ahead' || !Array.isArray(files) || !files.length || files.length >= COMPARE_LIMIT) return null;
  const names = files.flatMap(file => [file.filename, ...(file.previous_filename ? [file.previous_filename] : [])]);
  if (!names.every(name => typeof name === 'string' && !PACKAGE_INPUTS.test(name) && !Object.hasOwn(plan.files, name))) return null;
  return { ...plan, base: main };
}

async function openPullRequest({ plan, request, owner = 'JGrunander' }) {
  validatePlan(plan);
  const open = [];
  for (let page = 1; ; page++) {
    const rows = await request('/pulls?state=open&per_page=100&page=' + page);
    demand(Array.isArray(rows), 'Open pull request inventory failed');
    open.push(...rows);
    if (rows.length < 100) break;
  }
  const active = open.filter(pull => pull.head?.ref?.startsWith(BRANCH_PREFIX));
  if (plan.refresh && active.length === 1 && active[0].number === plan.refresh.pr && active[0].head.sha === plan.refresh.head) {
    return refreshPullRequest({ plan, pull: active[0], request });
  }
  if (plan.refresh) return { state: 'package-changed-during-refresh', wrote: false };
  if (active.length) return { state: 'open-clue-pr-exists', pr: active[0].number, wrote: false };
  const branch = BRANCH_PREFIX + plan.id;
  const earlier = await request('/pulls?state=all&head=' + encodeURIComponent(owner + ':' + branch));
  if (earlier.length) return { state: earlier[0].merged_at ? 'already-merged' : 'closed-pr-needs-decision', pr: earlier[0].number, wrote: false };
  const readMain = async () => (await request('/git/ref/heads/main')).object.sha;
  const main = await readMain();
  demand(sha(main), 'Main revision not readable');
  plan = await currentBase({ plan, main, request });
  if (!plan) return { state: 'main-moved', wrote: false };
  const baseCommit = await request('/git/commits/' + plan.base);
  const tree = await request('/git/trees', 'POST', {
    base_tree: baseCommit.tree.sha,
    tree: Object.entries(plan.files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })),
  });
  demand(sha(tree.sha) && tree.sha !== baseCommit.tree.sha, 'Clue package does not change main');
  // A retry after an interruption reuses the exact branch and never overwrites it.
  const prior = await request('/git/ref/heads/' + branch, 'GET', undefined, true);
  let head;
  if (prior) {
    const commit = await request('/git/commits/' + prior.object.sha);
    demand(commit.tree.sha === tree.sha && commit.parents?.length === 1 && commit.parents[0].sha === plan.base,
      'Existing clue branch differs; do not overwrite');
    head = prior.object.sha;
  } else {
    const commit = await request('/git/commits', 'POST', {
      message: 'Prepare ' + plan.changes.length + ' reviewed ' + plan.language + ' clues (' + plan.id + ')',
      parents: [plan.base], tree: tree.sha,
    });
    demand(sha(commit.sha), 'Clue commit not confirmed');
    head = commit.sha;
    if (await readMain() !== plan.base) return { state: 'main-moved', wrote: false };
    await request('/git/refs', 'POST', { ref: 'refs/heads/' + branch, sha: head });
  }
  const body = describe(plan, branch, head);
  const pull = await request('/pulls', 'POST', {
    title: 'Ledtrådar ' + plan.language + ' – ' + plan.changes.length + ' granskade ändringar', head: branch, base: 'main', body, draft: true,
  });
  demand(pull.head?.sha === head && pull.base?.ref === 'main', 'Clue pull request differs from the prepared revision');
  return { state: 'draft-pr-opened', pr: pull.number, head, wrote: true };
}

function summarize({ ready, held, done }) {
  const count = {};
  for (const row of held) count[row.reason] = (count[row.reason] ?? 0) + 1;
  return { ready: ready.length, alreadyOnMain: done.length, held: held.length,
    heldByReason: Object.fromEntries(Object.entries(count).sort(([a], [b]) => a < b ? -1 : 1)) };
}

module.exports = {
  APPROVALS, BRANCH_PREFIX, DRAFT_PREFIX, LANGUAGES, LAUNCH, MAX_PACKAGE, MIRROR, REF_PREFIX, SUCCESSORS,
  appendSuccessors, applyRows, buildPlan, choosePackage, inspectDraft, isolate, mirrorCopies, openPullRequest,
  packageId, readApprovals, readManifest, recordedHolds, reviewPath, selectClues, serialize, summarize, validatePlan,
};
