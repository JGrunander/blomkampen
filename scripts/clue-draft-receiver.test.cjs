'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const r = require('./clue-draft-receiver.cjs');
const live = require('./clue-draft-receiver-live.cjs');

const blobA = 'a'.repeat(40), blobB = 'b'.repeat(40), base = 'c'.repeat(40);
const copy = value => structuredClone(value);
const entry = (n, extra = {}) => ({ entryId: 'legacy.sv.' + n, conceptId: 'concept.' + n, language: 'sv', displayWord: 'KATT', acceptedAnswers: ['KATT'],
  exerciseType: 'vocabulary', reviewStatus: 'published', hint: 'Gammal direkt ' + n, vagueHint: 'Gammal vag ' + n, ...extra });
const change = (n, extra = {}) => ({ entryId: 'legacy.sv.' + n, field: 'hint', operation: 'replace', previous: 'Gammal direkt ' + n, next: 'Ny direkt ' + n, ...extra });
const draft = (changes, { name = 'paket', blob = blobA, language = 'sv', ...extra } = {}) => ({
  ref: 'drafts/clues/' + language + '/' + name, path: r.DRAFT_PREFIX + language + '/' + name + '.json', blob,
  text: JSON.stringify({ packageId: name, language, status: 'hold-F-receiver', activationApproved: false, changes, ...extra }),
});
const approve = (source, row, extra = {}) => ({ draftRef: source.ref, draftBlob: source.blob, entryId: row.entryId, field: row.field,
  previous: row.previous, next: row.next, reviewer: 'claude', reviewedAt: '2026-12-25', decision: 'Tydligare och barnvänlig.',
  acknowledgedHolds: ['package: hold-F-receiver'], approved: true, ...extra });
function world(changes = [change(1)], options) {
  const source = draft(changes, options);
  const catalog = [entry(1), entry(2), entry(3)];
  return { drafts: [source], catalog, launch: [], successors: { entries: [] }, reservations: [],
    reviews: { sv: catalog.map(({ entryId, conceptId, displayWord, hint, vagueHint }) => ({ entryId, conceptId, displayWord, hint, vagueHint })), en: [] },
    approvals: changes.map(row => approve(source, row)) };
}
const reasons = result => result.held.map(row => row.reason);

test('an exactly approved row is ready', () => {
  const result = r.selectClues(world());
  assert.deepEqual(result.ready.map(row => row.id), ['legacy.sv.1:direct']);
  assert.deepEqual(result.held, []);
});

test('no approval means no package, whatever the producer writes', () => {
  assert.deepEqual(reasons(r.selectClues({ ...world(), approvals: [] })), ['missing-independent-approval']);
  assert.deepEqual(reasons(r.selectClues(world([change(1)], { activationApproved: true }))), ['producer-self-approval']);
  assert.deepEqual(reasons(r.selectClues(world([change(1, { activationApproved: true })]))), ['producer-self-approval']);
});

for (const [name, extra, reason] of [
  ['another draft version', { draftBlob: blobB }, 'missing-independent-approval'],
  ['another branch', { draftRef: 'drafts/clues/sv/annan' }, 'missing-independent-approval'],
  ['another new text', { next: 'Något annat' }, 'approval-does-not-match'],
  ['another old text', { previous: 'Något annat' }, 'approval-does-not-match'],
  ['approved is not true', { approved: 'true' }, 'approval-does-not-match'],
  ['the producer as reviewer', { reviewer: ':16' }, 'reviewer-not-independent'],
  ['a missing reviewer', { reviewer: undefined }, 'reviewer-not-independent'],
  ['a missing decision', { decision: '' }, 'incomplete-approval'],
  ['an invalid date', { reviewedAt: '2026-13-45' }, 'incomplete-approval'],
  ['a hidden hold', { acknowledgedHolds: [] }, 'unacknowledged-hold'],
  ['holds left out entirely', { acknowledgedHolds: undefined }, 'unacknowledged-hold'],
]) test('approval is refused for ' + name, () => {
  const input = world();
  Object.assign(input.approvals[0], extra);
  const result = r.selectClues(input);
  assert.equal(result.ready.length, 0);
  assert.deepEqual(reasons(result), [reason]);
});

test('two approvals of the same row are ambiguous', () => {
  const input = world();
  input.approvals.push(copy(input.approvals[0]));
  assert.deepEqual(reasons(r.selectClues(input)), ['ambiguous-approval']);
});

test('all recorded holds are collected, also from the related entry and open PRs', () => {
  const input = world([change(1, { status: 'hold-x', recoveryHold: { a: 1 }, holdReason: 'jämför' })],
    { entries: [{ entryId: 'legacy.sv.1', hold: ['äldre PR'] }, { entryId: 'legacy.sv.2', hold: ['gäller inte'] }], heldContentIds: ['legacy.sv.1:direct'] });
  input.reservations = [{ entryId: 'legacy.sv.1', pr: 46 }, { entryId: 'legacy.sv.2', pr: 47 }];
  const [row] = r.selectClues(input).held;
  assert.deepEqual(row.holds, ['heldContentIds', 'hold: äldre PR', 'holdReason: jämför', 'open-pr: #46', 'package: hold-F-receiver', 'recoveryHold', 'status: hold-x']);
  input.approvals[0].acknowledgedHolds = row.holds;
  assert.equal(r.selectClues(input).ready.length, 1);
});

for (const [name, edit, reason] of [
  ['main has moved on', input => { input.reviews.sv[0].hint = 'Nyare text'; }, 'stale-previous-text'],
  ['the catalogue entry is missing', input => { input.catalog.shift(); }, 'missing-catalogue-entry'],
  ['there is no editorial source', input => { input.reviews.sv.shift(); }, 'no-editorial-source'],
  ['a launch revision overrides it', input => { input.launch.push({ entryId: 'legacy.sv.1' }); }, 'later-launch-override'],
  ['the word is a picture exercise', input => { input.catalog[0].requiredMediaId = 'bild'; }, 'outside-native-clue-contract'],
  ['the entry is another language', input => { input.catalog[0].language = 'en'; }, 'language-mismatch'],
  ['the identity differs', input => { input.reviews.sv[0].conceptId = 'annat'; }, 'identity-mismatch'],
]) test('an approved row is held when ' + name, () => {
  const input = world([change(1), change(2)]);
  edit(input);
  const result = r.selectClues(input);
  assert.deepEqual(reasons(result), [reason]);
  assert.deepEqual(result.ready.map(row => row.entryId), ['legacy.sv.2'], 'the independent row must continue');
});

test('a clue changed before can be changed again, but never in a circle', () => {
  const row = (previous, next) => change(1, { previous, next });
  const first = row('Gammal direkt 1', 'Text B'), second = row('Text B', 'Text C'), back = row('Text C', 'Gammal direkt 1');
  const state = (text, ...changes) => {
    const drafts = changes.map((item, index) => draft([item], { name: 'paket-' + index, blob: String(index + 1).repeat(40) }));
    const input = { ...world(), drafts, approvals: changes.map((item, index) => approve(drafts[index], item)) };
    input.reviews.sv[0].hint = text;
    return r.selectClues(input);
  };
  assert.deepEqual(state('Gammal direkt 1', first, second).ready.map(item => item.next), ['Text B']);
  assert.deepEqual(state('Text B', first, second).ready.map(item => item.next), ['Text C']);
  assert.equal(state('Text C', first, second).ready.length, 0);
  for (const text of ['Gammal direkt 1', 'Text B', 'Text C']) {
    const result = state(text, first, second, back);
    assert.equal(result.ready.length, 0);
    assert(reasons(result).includes('replacement-leads-back'));
  }
});

test('a text already on main is counted as done, not published again', () => {
  const input = world();
  input.reviews.sv[0].hint = 'Ny direkt 1';
  const result = r.selectClues(input);
  assert.equal(result.done.length, 1);
  assert.equal(result.ready.length + result.held.length, 0);
});

test('one complete approval settles which of several wordings is used', () => {
  const first = draft([change(1)]), second = draft([change(1, { next: 'Annan ny text' })], { name: 'senare', blob: blobB });
  const input = { ...world(), drafts: [first, second], approvals: [approve(first, change(1))] };
  const result = r.selectClues(input);
  assert.deepEqual(result.ready.map(row => row.next), ['Ny direkt 1']);
  assert.deepEqual(reasons(result), ['another-wording-approved']);
  input.approvals[0].approved = false;
  assert.deepEqual(reasons(r.selectClues(input)), ['conflicting-alternatives', 'conflicting-alternatives']);
});
test('conflicting alternatives are all held, never the newest', () => {
  const first = draft([change(1)]), second = draft([change(1, { next: 'Annan ny text' })], { name: 'senare', blob: blobB });
  const input = { ...world(), drafts: [first, second], approvals: [approve(first, change(1)), approve(second, change(1, { next: 'Annan ny text' }))] };
  const result = r.selectClues(input);
  assert.equal(result.ready.length, 0);
  assert.deepEqual(reasons(result), ['conflicting-alternatives', 'conflicting-alternatives']);
});

test('the same change from two drafts is used once', () => {
  const first = draft([change(1)]), second = draft([change(1)], { name: 'kopia', blob: blobB });
  const result = r.selectClues({ ...world(), drafts: [first, second], approvals: [approve(second, change(1))] });
  assert.equal(result.ready.length, 1);
  assert.deepEqual(reasons(result), ['duplicate-of-ready-row']);
});

for (const [name, source, reason] of [
  ['broken JSON', { ...draft([change(1)]), text: '{' }, 'invalid-json'],
  ['no changes list', draft(undefined), 'no-structured-changes'],
  ['a path outside the drafts folder', { ...draft([change(1)]), path: 'content/source/x.json' }, 'invalid-draft-location'],
  ['another branch namespace', { ...draft([change(1)]), ref: 'main' }, 'invalid-draft-location'],
  ['a language that differs from its folder', { ...draft([change(1)]), path: r.DRAFT_PREFIX + 'en/paket.json' }, 'invalid-draft-identity'],
  ['delete operations', draft([change(1, { operation: 'delete' })]), 'unsupported-operation'],
  ['another field', draft([change(1, { field: 'acceptedAnswers' })]), 'unsupported-operation'],
  ['an inherited field name', draft([change(1, { field: 'constructor' })]), 'unsupported-operation'],
  ['markup', draft([change(1, { next: 'Ett <b>djur</b>' })]), 'invalid-text'],
  ['hidden characters', draft([change(1, { next: 'Ett\u202e djur' })]), 'invalid-text'],
  ['an empty text', draft([change(1, { next: ' ' })]), 'invalid-text'],
  ['a non-text value', draft([change(1, { next: { a: 1 } })]), 'invalid-text'],
]) test('a draft with ' + name + ' is held on its own', () => {
  const healthy = draft([change(2)], { name: 'frisk', blob: blobB });
  const result = r.selectClues({ ...world(), drafts: [source, healthy], approvals: [approve(healthy, change(2))] });
  assert.deepEqual(reasons(result), [reason]);
  assert.deepEqual(result.ready.map(row => row.entryId), ['legacy.sv.2']);
});

test('packages have one language and a limit, and an empty intake gives none', () => {
  const rows = [...Array(60)].map((_, i) => ({ id: 'sv' + i, language: 'sv' })).concat({ id: 'en0', language: 'en' });
  const chosen = r.choosePackage(rows);
  assert.equal(chosen.rows.length, r.MAX_PACKAGE);
  assert.ok(chosen.rows.every(row => row.language === 'sv'));
  assert.equal(r.choosePackage([rows.at(-1)]).rows.length, 1);
  assert.equal(r.choosePackage([]), null);
});

test('rows that break the build are isolated without stopping the others', () => {
  const rows = [...Array(20).keys()];
  const { good, bad } = r.isolate(rows, part => !part.includes(3) && !part.includes(17));
  assert.deepEqual(bad.sort((a, b) => a - b), [3, 17]);
  assert.equal(good.length, 18);
  const pair = r.isolate([1, 2, 3], part => !(part.includes(1) && part.includes(2)));
  assert.equal(pair.bad.length, 1, 'only one half of an incompatible pair is held');
  assert.deepEqual(r.isolate([1, 2], () => false), { good: [], bad: [1, 2] });
});

test('only the named fields change and the file format is preserved', () => {
  const input = world([change(1)]), text = r.serialize(input.reviews.sv);
  const next = JSON.parse(r.applyRows(text, r.selectClues(input).ready));
  const expected = copy(input.reviews.sv);
  expected[0].hint = 'Ny direkt 1';
  assert.deepEqual(next, expected);
  assert.throws(() => r.applyRows(JSON.stringify(input.reviews.sv), []), /format/);
  assert.throws(() => r.applyRows(text, [{ ...change(1), id: 'x', previous: 'fel' }]), /changed/);
});

test('an Icelandic copy follows its original, and nothing else does', () => {
  const file = 'content/source/icelandic-09.json', texts = { hint: 'Gammal direkt 1.', vagueHint: 'Gammal vag 1' };
  const row = (id, extra = {}) => ({ entryId: id, conceptId: 'concept.1', reusedSupportEvidence: { entryId: 'legacy.sv.1' },
    hintTranslations: { sv: { ...texts }, en: { ...texts } }, ...extra });
  const original = { rows: [row('is.1'), row('is.2', { conceptId: 'concept.2' }), row('is.3', { reusedSupportEvidence: { entryId: 'legacy.sv.2' } }),
    row('is.4', { hintTranslations: { sv: { ...texts, hint: 'Egen granskad text' } } }), row('is.5', { reusedSupportEvidence: null })] };
  const input = world(), rows = r.selectClues(input).ready;
  const { files, mirrored } = r.mirrorCopies({ sources: { [file]: r.serialize(original), 'content/source/icelandic-10.json': r.serialize({ rows: [] }) }, rows, catalog: input.catalog });
  const expected = copy(original);
  expected.rows[0].hintTranslations.sv.hint = 'Ny direkt 1';
  assert.deepEqual(Object.keys(files), [file]);
  assert.deepEqual(JSON.parse(files[file]), expected);
  assert.deepEqual(mirrored, [{ path: file, entryId: 'is.1', language: 'sv', field: 'hint', original: 'legacy.sv.1' }]);
  assert.throws(() => r.mirrorCopies({ sources: { 'src/main.tsx': '{}' }, rows, catalog: input.catalog }), /Unexpected/);
  const plan = r.buildPlan({ base, language: 'sv', rows, files: { [r.reviewPath('sv')]: 'nytt', ...files }, mirrored });
  assert.equal(r.validatePlan(plan), plan);
  assert.throws(() => r.validatePlan({ ...plan, mirrored: [] }), /Unexpected file/);
});

test('successor signatures are appended only when history matches', () => {
  const input = world(), rows = r.selectClues(input).ready, digit = n => String(n).repeat(64);
  const options = { text: r.serialize({ historicalComparison: base, entries: [] }), rows, approvals: input.approvals,
    before: new Map([['legacy.sv.1', 1]]), after: new Map([['legacy.sv.1', 2]]), signature: digit,
    baseline: { reviewedEntrySignatures: { 'legacy.sv.1': digit(1) } }, expansion: {} };
  assert.deepEqual(JSON.parse(r.appendSuccessors(options)).entries, [{ entryId: 'legacy.sv.1', previous: { reviewedEntrySignatures: digit(1) },
    current: digit(2), historicalComparisonSignature: digit(1), decision: 'Tydligare och barnvänlig.' }]);
  assert.equal(r.appendSuccessors({ ...options, baseline: {} }), null);
  const once = r.appendSuccessors(options);
  const again = { ...options, text: once, before: new Map([['legacy.sv.1', 2]]), after: new Map([['legacy.sv.1', 3]]) };
  const ledger = JSON.parse(r.appendSuccessors(again)).entries;
  assert.deepEqual(ledger[0], JSON.parse(once).entries[0], 'history is kept');
  assert.deepEqual([ledger.length, ledger[1].previous, ledger[1].current, ledger[1].historicalComparisonSignature],
    [2, { reviewedEntrySignatures: digit(1) }, digit(3), digit(2)]);
  assert.throws(() => r.appendSuccessors({ ...again, before: new Map([['legacy.sv.1', 4]]) }), /manual/);
  assert.throws(() => r.appendSuccessors({ ...again, baseline: { reviewedEntrySignatures: { 'legacy.sv.1': digit(5) } } }), /manual/);
  assert.throws(() => r.appendSuccessors({ ...options, baseline: { reviewedEntrySignatures: { 'legacy.sv.1': digit(9) } } }), /manual/);
});

function preparedPlan() {
  const input = world();
  return r.buildPlan({ base, language: 'sv', rows: r.selectClues(input).ready, files: { [r.reviewPath('sv')]: 'nytt' } });
}
function github({ main = base, open = [], earlier = [], branch = null, commits = {}, moveAfterCommit = false, compare = {} } = {}) {
  const calls = [];
  const request = async (route, method = 'GET', body) => {
    calls.push([method, route, body]);
    if (route.startsWith('/pulls?state=open')) return open;
    if (route.startsWith('/pulls?state=all')) return earlier;
    if (route === '/git/ref/heads/main') return { object: { sha: moveAfterCommit && calls.some(c => c[1] === '/git/commits') ? 'd'.repeat(40) : main } };
    if (route.startsWith('/compare/')) return compare;
    if (route.startsWith('/git/ref/heads/clue-intake/')) return branch;
    if (route === '/git/commits/' + base || route === '/git/commits/' + main) return { tree: { sha: '1'.repeat(40) } };
    if (route.startsWith('/git/commits/')) return commits[route.split('/').at(-1)];
    if (route === '/git/trees') return { sha: '2'.repeat(40) };
    if (route === '/git/commits') return { sha: '3'.repeat(40) };
    if (route === '/git/refs') return {};
    if (route === '/pulls') return { number: 900, head: { sha: branch?.object.sha ?? '3'.repeat(40) }, base: { ref: 'main' } };
    throw Error('Unexpected request ' + route);
  };
  return { request, calls, writes: () => calls.filter(([method]) => method !== 'GET').map(([method, route]) => method + ' ' + route) };
}

test('opens exactly one draft PR and never touches main or merges', async () => {
  const api = github();
  const result = await r.openPullRequest({ plan: preparedPlan(), request: api.request });
  assert.equal(result.state, 'draft-pr-opened');
  assert.deepEqual(api.writes(), ['POST /git/trees', 'POST /git/commits', 'POST /git/refs', 'POST /pulls']);
  const reference = api.calls.find(call => call[1] === '/git/refs')[2], pull = api.calls.find(call => call[1] === '/pulls')[2];
  assert.match(reference.ref, /^refs\/heads\/clue-intake\/sv-[a-f0-9]{16}$/);
  assert.equal(pull.draft, true);
  assert.equal(JSON.parse(pull.body.match(/```json\n([\s\S]*?)\n```/)[1]).head, '3'.repeat(40));
});

test('nothing is written when a PR exists, was closed or merged, or main moved', async () => {
  const plan = preparedPlan();
  for (const [options, state] of [
    [{ open: [{ number: 5, head: { ref: 'clue-intake/en-1' } }] }, 'open-clue-pr-exists'],
    [{ earlier: [{ number: 6, merged_at: null }] }, 'closed-pr-needs-decision'],
    [{ earlier: [{ number: 7, merged_at: '2026-12-25' }] }, 'already-merged'],
    [{ main: 'd'.repeat(40) }, 'main-moved'],
  ]) {
    const api = github(options), result = await r.openPullRequest({ plan, request: api.request });
    assert.equal(result.state, state);
    assert.deepEqual(api.writes(), []);
  }
  const moving = github({ moveAfterCommit: true });
  assert.equal((await r.openPullRequest({ plan, request: moving.request })).state, 'main-moved');
  assert.ok(!moving.writes().includes('POST /git/refs') && !moving.writes().includes('POST /pulls'));
});

test('a package survives an unrelated change on main and starts from the new revision', async () => {
  const main = 'd'.repeat(40), files = [{ filename: 'src/components/HintCard.tsx' }, { filename: 'src/index.css' }];
  const api = github({ main, compare: { status: 'ahead', files } });
  const result = await r.openPullRequest({ plan: preparedPlan(), request: api.request });
  assert.equal(result.state, 'draft-pr-opened');
  assert.equal(api.calls.filter(c => c[1] === '/compare/' + base + '...' + main).length, 1);
  assert.deepEqual(api.calls.find(c => c[0] === 'POST' && c[1] === '/git/commits')[2].parents, [main]);
  const body = api.calls.find(c => c[0] === 'POST' && c[1] === '/pulls')[2].body;
  assert(body.includes(main) && !body.includes(base));
});
for (const [name, compare] of [
  ['the same clue file', { status: 'ahead', files: [{ filename: r.reviewPath('sv') }] }],
  ['the word bank', { status: 'ahead', files: [{ filename: 'src/index.css' }, { filename: 'src/content/catalog/entries-00.json' }] }],
  ['the approvals', { status: 'ahead', files: [{ filename: r.APPROVALS }] }],
  ['a check', { status: 'ahead', files: [{ filename: 'scripts/build-content.cjs' }] }],
  ['a file moved from the word bank', { status: 'ahead', files: [{ filename: 'docs/x.json', previous_filename: 'content/source/x.json' }] }],
  ['the dependencies', { status: 'ahead', files: [{ filename: 'package-lock.json' }] }],
  ['another history', { status: 'diverged', files: [{ filename: 'src/index.css' }] }],
  ['too many files to be listed', { status: 'ahead', files: Array.from({ length: 300 }, (_, i) => ({ filename: 'src/' + i })) }],
  ['an unreadable answer', {}],
]) test('a package starts over when main moved with ' + name, async () => {
  const api = github({ main: 'd'.repeat(40), compare });
  assert.equal((await r.openPullRequest({ plan: preparedPlan(), request: api.request })).state, 'main-moved');
  assert.deepEqual(api.writes(), []);
});

test('a retry reuses the exact interrupted branch and refuses a different one', async () => {
  const head = '4'.repeat(40), branch = { object: { sha: head } };
  const same = github({ branch, commits: { [head]: { tree: { sha: '2'.repeat(40) }, parents: [{ sha: base }] } } });
  assert.equal((await r.openPullRequest({ plan: preparedPlan(), request: same.request })).head, head);
  assert.ok(!same.writes().includes('POST /git/refs'));
  const other = github({ branch, commits: { [head]: { tree: { sha: '9'.repeat(40) }, parents: [{ sha: base }] } } });
  await assert.rejects(r.openPullRequest({ plan: preparedPlan(), request: other.request }), /do not overwrite/);
});

test('a waiting package follows main without force, and an interrupted move is completed', async () => {
  const old = '7'.repeat(40), branch = r.BRANCH_PREFIX + 'sv-gammal', files = { [r.reviewPath('sv')]: 'nytt' };
  const make = current => {
    const calls = [], plan = { ...preparedPlan(), files, refresh: { pr: 5, head: old } };
    const request = async (route, method = 'GET', body) => {
      calls.push([method, route, body]);
      if (route.startsWith('/pulls?')) return [{ number: 5, head: { ref: branch, sha: old } }];
      if (route === '/git/ref/heads/main') return { object: { sha: base } };
      if (route === '/git/commits/' + base) return { tree: { sha: '1'.repeat(40) } };
      if (route === '/git/commits/' + old) return current;
      if (route === '/git/trees') return { sha: '2'.repeat(40) };
      if (route === '/git/commits') return { sha: '3'.repeat(40) };
      if (method === 'PATCH') return {};
      throw Error('Unexpected request ' + route);
    };
    return { calls, plan, request };
  };
  const moved = make({ tree: { sha: '9'.repeat(40) }, parents: [{ sha: '8'.repeat(40) }] });
  assert.equal((await r.openPullRequest({ plan: moved.plan, request: moved.request })).state, 'package-moved-to-current-main');
  assert.deepEqual(moved.calls.find(call => call[1] === '/git/commits')[2].parents, [old, base]);
  assert.deepEqual(moved.calls.find(call => call[1] === '/git/refs/heads/' + branch)[2], { sha: '3'.repeat(40), force: false });
  const body = moved.calls.at(-1)[2].body;
  assert.equal(r.readManifest({ number: 5, body, head: { ref: branch } }).head, '3'.repeat(40));
  assert.doesNotMatch(body, /refresh/);
  const interrupted = make({ tree: { sha: '2'.repeat(40) }, parents: [{ sha: '8'.repeat(40) }, { sha: base }] });
  assert.equal((await r.openPullRequest({ plan: interrupted.plan, request: interrupted.request })).head, old);
  assert.deepEqual(interrupted.calls.filter(call => call[0] === 'PATCH').map(call => call[1]), ['/pulls/5']);
  const other = make({});
  other.plan.refresh.head = '6'.repeat(40);
  assert.equal((await r.openPullRequest({ plan: other.plan, request: other.request })).state, 'package-changed-during-refresh');
});

test('a changed plan or another file is refused before any request', async () => {
  for (const edit of [
    plan => { plan.changes[0].next = 'Ändrad efteråt'; },
    plan => { plan.files['.github/workflows/x.yml'] = 'x'; },
    plan => { plan.files = { [r.SUCCESSORS]: 'x' }; },
    plan => { plan.language = 'en'; },
  ]) {
    const plan = preparedPlan(), api = github();
    edit(plan);
    await assert.rejects(r.openPullRequest({ plan, request: api.request }));
    assert.equal(api.calls.length, 0);
  }
});

test('the write step is closed unless every condition holds', async () => {
  const on = { GITHUB_REPOSITORY: 'JGrunander/blomkampen', GITHUB_REF: 'refs/heads/main', BLOMKAMPEN_CLUE_RECEIVER_ENABLED: 'true' };
  for (const extra of [{ BLOMKAMPEN_CLUE_RECEIVER_ENABLED: undefined }, { BLOMKAMPEN_CLUE_RECEIVER_ENABLED: 'false' },
    { GITHUB_REF: 'refs/heads/annan' }, { GITHUB_REPOSITORY: 'annan/repo' }]) {
    assert.deepEqual(await live.open('/finns/inte', { ...on, ...extra }), { state: 'disabled', wrote: false });
  }
  await assert.rejects(live.open('/finns/inte', on), /publication identity/);
});

test('the automatic runs stay behind the switch, and the workflow is read-only and keeps the token in one step', () => {
  const workflow = fs.readFileSync(path.join(__dirname, '../.github/workflows/clue-draft-intake.yml'), 'utf8');
  const trigger = workflow.slice(workflow.indexOf('\non:'), workflow.indexOf('\npermissions:'));
  assert.doesNotMatch(trigger, /pull_request|repository_dispatch/);
  // Only main itself may wake it: a push anywhere else never starts the receiver.
  assert.equal(trigger.match(/push:[^]*?(?=\n  \w)/)[0], 'push:\n    branches: [main]');
  assert.match(workflow, /\n  plan:\n[^]*?\n    if: >-\n      \(github\.event_name == 'workflow_dispatch' \|\| vars\.BLOMKAMPEN_CLUE_RECEIVER_ENABLED == 'true'\) &&/);
  assert.doesNotMatch(workflow, /:\s*write\b|write-all|continue-on-error|pull_request_target/);
  const [plan, open] = workflow.split('\n  open-pr:');
  assert.doesNotMatch(plan, /secrets\./);
  assert.equal(open.match(/secrets\./g).length, 1);
  assert.match(open, /if: .*vars\.BLOMKAMPEN_CLUE_RECEIVER_ENABLED == 'true'.*github\.ref == 'refs\/heads\/main'/);
  assert.equal(workflow.match(/actions\/checkout@/g).length, workflow.match(/persist-credentials: false/g).length);
});

test('the approval register on main stays readable for the receiver', () => {
  const approvals = r.readApprovals(fs.readFileSync(path.join(__dirname, '..', r.APPROVALS), 'utf8'));
  assert.ok(approvals.every(row => row.approved === true));
  assert.throws(() => r.readApprovals('{"version":2}'));
});

// A server that silently closes idle connections, as GitHub does.
async function withClosingServer(use) {
  const { spawn } = require('node:child_process');
  const source = `const s=require('node:net').createServer(c=>{let t;c.on('error',()=>{});c.on('data',()=>{clearTimeout(t);
    c.write('HTTP/1.1 200 OK\\r\\nContent-Length: 2\\r\\nConnection: keep-alive\\r\\n\\r\\nok');t=setTimeout(()=>c.destroy(),200)})});
    s.listen(0,'127.0.0.1',()=>console.log(s.address().port));`;
  const server = spawn(process.execPath, ['-e', source], { stdio: ['ignore', 'pipe', 'inherit'] });
  try { return await use('http://127.0.0.1:' + String(await new Promise(resolve => server.stdout.once('data', resolve))).trim() + '/'); }
  finally { server.kill(); }
}

test('a request after a long blocking check does not use a closed connection', async () => {
  await withClosingServer(async url => {
    for (const method of ['GET', 'POST']) for (let round = 0; round < 3; round++) {
      await (await live.request(url)).text();
      require('node:child_process').execFileSync(process.execPath, ['-e', 'setTimeout(()=>{},700)']);
      assert.equal(await (await live.request(url, { method, ...(method === 'POST' && { body: 'x' }) })).text(), 'ok');
    }
  });
});

test('a lost read is retried, a write is never repeated, and the error names the request', async () => {
  let calls = 0;
  const flaky = async () => { if (++calls < 3) throw Object.assign(TypeError('fetch failed'), { cause: { code: 'UND_ERR_SOCKET' } }); return 'svar'; };
  assert.equal(await live.request('https://example.test/a', {}, { fetcher: flaky, pause: 1 }), 'svar');
  assert.equal(calls, 3);
  calls = 0;
  await assert.rejects(live.request('https://example.test/merge?x=1', { method: 'PUT' }, { fetcher: flaky, pause: 1 }),
    /PUT https:\/\/example\.test\/merge: fetch failed \(UND_ERR_SOCKET\)/);
  assert.equal(calls, 1);
});
