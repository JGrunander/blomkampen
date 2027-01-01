'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const receiver = require('./clue-draft-receiver.cjs');
const p = require('./clue-publication.cjs');
const live = require('./clue-publication-live.cjs');

const hex = c => c.repeat(40), MAIN = hex('a'), HEAD = hex('b'), MERGE = hex('c'), TREE = hex('d'), DRAFT = hex('e');
const REVIEW = receiver.reviewPath('sv');
const row = { id: 'legacy.sv.1:direct', entryId: 'legacy.sv.1', field: 'hint', previous: 'Gammal text', next: 'Ny text',
  ref: 'drafts/clues/sv/paket', path: 'docs/content-review/drafts/clues/sv/paket.json', blob: DRAFT, packageId: 'paket', language: 'sv' };
const plan = () => receiver.buildPlan({ base: MAIN, language: 'sv', rows: [row], files: { [REVIEW]: 'nytt innehåll' } });
const REQUIRED = [...p.REQUIRED, p.WORKERS];

// A small GitHub: enough state to run the real flow from open PR to receipt.
function world(change = () => {}) {
  const prepared = plan(), { files, ...manifest } = prepared;
  const w = {
    main: MAIN, live: MAIN, deploys: true, log: [], notes: {}, probes: [], probeFails: null, nextNote: 1,
    recompute: prepared, blobs: { [REVIEW]: files[REVIEW] }, changed: [{ filename: REVIEW, status: 'modified' }], parents: [{ sha: MAIN }],
    run: { id: 7, status: 'completed', conclusion: 'success', head_sha: HEAD, event: 'pull_request', path: '.github/workflows/blomkampen-qa.yml',
      repository: { full_name: p.REPOSITORY }, head_repository: { full_name: p.REPOSITORY } },
    checks: REQUIRED.map(name => ({ name, head_sha: HEAD, status: 'completed', conclusion: 'success',
      app: name === p.WORKERS ? { id: 1, slug: 'cloudflare-workers-and-pages' } : { id: p.ACTIONS_APP, slug: 'github-actions' } })),
    pulls: [{ number: 900, node_id: 'N', state: 'open', draft: true, merged_at: null, merge_commit_sha: null, labels: [],
      head: { ref: receiver.BRANCH_PREFIX + prepared.id, sha: HEAD, repo: { full_name: p.REPOSITORY } }, base: { ref: 'main', sha: MAIN },
      body: '```json\n' + JSON.stringify({ ...manifest, branch: receiver.BRANCH_PREFIX + prepared.id, head: HEAD }) + '\n```' }],
    texts: { [MAIN]: 'Gammal text', [MERGE]: 'Ny text' },
  };
  change(w);
  const pull = number => w.pulls.find(item => item.number === number);
  const read = async route => {
    const url = new URL('https://x' + route), at = url.pathname;
    if (Number(url.searchParams.get('page') ?? 1) > 1) return at.includes('/runs') ? { workflow_runs: [] } : at.includes('check-runs') ? { check_runs: [] } : [];
    if (at === '/pulls') return w.pulls.filter(item => item.state === url.searchParams.get('state')).map(item => structuredClone(item));
    if (/^\/pulls\/\d+$/.test(at)) { w.onRead?.(w); return structuredClone(pull(Number(at.split('/')[2]))); }
    if (/^\/issues\/\d+\/comments$/.test(at)) return w.notes[at.split('/')[2]] ?? [];
    if (at.startsWith('/actions/workflows/')) return { workflow_runs: w.run ? [w.run] : [] };
    if (at.endsWith('/check-runs')) return { check_runs: w.checks };
    if (at === '/git/commits/' + HEAD) return { parents: w.parents, tree: { sha: TREE } };
    if (at === '/git/commits/' + MERGE) return { parents: [{ sha: MAIN }], tree: { sha: w.mergeTree ?? TREE } };
    if (at === '/compare/' + MAIN + '...' + HEAD) return { merge_base_commit: { sha: MAIN }, behind_by: 0, files: w.changed };
    if (at.startsWith('/compare/' + MERGE)) return { status: at.endsWith(MERGE) ? 'identical' : 'ahead' };
    throw Error('Unexpected read ' + route);
  };
  const io = {
    read, runId: 5, sleep: async () => {}, readMain: async () => w.main, readLive: async () => w.live,
    readBlob: async (commit, file) => w.blobs[file], recompute: async () => structuredClone(w.recompute),
    readTexts: async (language, commit) => new Map([['legacy.sv.1', { hint: w.texts[commit] ?? 'Ny text', vagueHint: 'Vag', answer: 'KATT' }]]),
    probe: async ({ side, entries, routes }) => {
      w.probes.push(side);
      assert.deepEqual(routes, p.ROUTES);
      assert.equal(entries[0][side].hint, side === 'before' ? 'Gammal text' : 'Ny text');
      if (w.probeFails === side) throw Error('clue not visible');
    },
    markReady: async () => { w.log.push('ready'); pull(900).draft = false; w.onReady?.(w); },
    write: async (route, method, body) => {
      w.log.push(method + ' ' + route);
      if (route === '/pulls/900/merge') {
        assert.deepEqual(body, { sha: HEAD, merge_method: 'squash' });
        Object.assign(pull(900), { state: 'closed', merged_at: '2026-12-26', merge_commit_sha: MERGE });
        w.main = MERGE;
        if (w.deploys) w.live = MERGE;
        return { merged: true, sha: MERGE };
      }
      if (route === '/issues/900/comments') { (w.notes[900] ??= []).push({ id: w.nextNote++, author_association: 'OWNER', body: body.body }); return {}; }
      throw Error('Unexpected write ' + route);
    },
  };
  return { w, io, run: () => p.publishClues(io), merged: () => w.log.some(line => line.startsWith('PUT')) };
}

test('publishes one package from open PR to saved receipt', async () => {
  const s = world();
  const result = await s.run();
  assert.equal(result.state, 'published');
  assert.deepEqual(s.w.log, ['ready', 'PUT /pulls/900/merge', 'POST /issues/900/comments']);
  assert.deepEqual(s.w.probes, ['before', 'after']);
  const receipt = JSON.parse(s.w.notes[900][0].body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.deepEqual([receipt.servedBefore, receipt.servedAfter, receipt.merge], [MAIN, MERGE, MERGE]);
  assert.deepEqual(await s.run(), { state: 'no-clue-package', wroteMain: false }, 'a second run must not repeat anything');
  assert.equal(s.w.log.length, 3);
});

test('an empty queue does nothing', async () => {
  const s = world(w => { w.pulls = []; });
  assert.deepEqual(await s.run(), { state: 'no-clue-package', wroteMain: false });
  assert.deepEqual(s.w.log, []);
});

test('a slow deployment is finished by the next run without merging again', async () => {
  const s = world(w => { w.deploys = false; });
  assert.equal((await s.run()).state, 'awaiting-live');
  s.w.live = MERGE;
  assert.equal((await s.run()).state, 'published');
  assert.equal(s.w.log.filter(line => line.startsWith('PUT')).length, 1);
});

test('a failed production check blocks the next package until it is repaired', async () => {
  const s = world(w => { w.probeFails = 'after'; });
  await assert.rejects(s.run(), /not visible/);
  s.w.pulls.push({ ...structuredClone(s.w.pulls[0]), number: 901, state: 'open', merged_at: null });
  await assert.rejects(s.run(), /not visible/);
  assert.equal(s.w.log.filter(line => line.startsWith('PUT')).length, 1);
  s.w.probeFails = null;
  assert.equal((await s.run()).pr, 900);
});

test('later progress on main still verifies the original merge', async () => {
  const s = world(w => { w.deploys = false; });
  await s.run();
  s.w.main = s.w.live = hex('f');
  assert.equal((await s.run()).state, 'published');
});

for (const [name, change, state] of [
  ['QA has not started', w => { w.run = null; }, 'waiting-for-qa'],
  ['QA is running', w => { w.run.status = 'in_progress'; }, 'waiting-for-qa'],
  ['QA belongs to another head', w => { w.run.head_sha = hex('9'); }, 'waiting-for-qa'],
  ['QA was started by hand instead of the PR', w => { w.run.event = 'workflow_dispatch'; }, 'waiting-for-qa'],
  ['QA is from a fork', w => { w.run.head_repository.full_name = 'annan/repo'; }, 'waiting-for-qa'],
  ['another workflow reports success', w => { w.run.path = '.github/workflows/falsk.yml'; }, 'waiting-for-qa'],
  ['the description still names an older head', w => { w.pulls[0].body = w.pulls[0].body.replace(HEAD, hex('9')); }, 'package-needs-new-base'],
  ['main has moved', w => { w.main = w.live = hex('f'); }, 'package-needs-new-base'],
  ['main is not deployed yet', w => { w.live = hex('f'); }, 'awaiting-live-main'],
  ['a finished manual delivery is waiting', w => { w.pulls.push({ number: 950, state: 'open', draft: false, head: { ref: 'design/x' }, labels: [{ name: p.PRIORITY_LABEL }] }); }, 'manual-delivery-first'],
]) test('waits without writing when ' + name, async () => {
  const s = world(change);
  assert.equal((await s.run()).state, state);
  assert.deepEqual(s.w.log, []);
});

for (const name of REQUIRED) test('waits without ' + name + ' and stops when it fails', async () => {
  const missing = world(w => { w.checks = w.checks.filter(check => check.name !== name); });
  assert.equal((await missing.run()).state, 'waiting-for-qa');
  const imitation = world(w => { w.checks.find(check => check.name === name).app = { id: 999, slug: 'annan-app' }; });
  assert.equal((await imitation.run()).state, 'waiting-for-qa');
  const failed = world(w => { w.checks.find(check => check.name === name).conclusion = 'failure'; });
  await assert.rejects(failed.run(), /failed QA/);
  assert.deepEqual([missing.w.log, imitation.w.log, failed.w.log], [[], [], []]);
});

test('a draft with the priority label does not block', async () => {
  const s = world(w => { w.pulls.push({ number: 950, state: 'open', draft: true, head: { ref: 'design/x' }, labels: [{ name: p.PRIORITY_LABEL }] }); });
  assert.equal((await s.run()).state, 'published');
});

for (const [name, change, message] of [
  ['QA is red', w => { w.run.conclusion = 'failure'; }, /failed QA/],
  ['QA was cancelled', w => { w.run.conclusion = 'cancelled'; }, /failed QA/],
  ['any other check is red', w => { w.checks.push({ name: 'layout', head_sha: HEAD, status: 'completed', conclusion: 'failure', app: {} }); }, /failed QA/],
  ['a file differs from the approved drafts', w => { w.blobs[REVIEW] = 'manipulerat'; }, /content differs/],
  ['an extra file is included', w => { w.changed.push({ filename: 'src/main.tsx', status: 'modified' }); }, /other files/],
  ['a file is deleted', w => { w.changed[0].status = 'removed'; }, /other files/],
  ['the branch is not built on main', w => { w.parents = [{ sha: hex('9') }]; }, /exact main/],
  ['the approval no longer gives this package', w => { w.recompute = receiver.buildPlan({ base: MAIN, language: 'sv', rows: [{ ...row, next: 'Något annat' }], files: w.recompute.files }); }, /no longer give/],
  ['the manifest text was edited', w => { w.pulls[0].body = w.pulls[0].body.replace('Ny text', 'Fel text'); }, /manifest/],
  ['the manifest names another branch', w => { w.pulls[0].body = w.pulls[0].body.replace('clue-intake/', 'clue-intake/x'); }, /manifest/],
  ['the old text is not what players see', w => { w.probeFails = 'before'; }, /not visible/],
  ['there are two clue packages', w => { w.pulls.push({ ...structuredClone(w.pulls[0]), number: 901 }); }, /More than one/],
  ['main moves while the PR is made ready', w => { w.onReady = x => { x.main = hex('f'); }; }, /nothing merged/],
  ['the branch moves while the PR is made ready', w => { w.onReady = x => { x.pulls[0].head.sha = hex('f'); }; }, /nothing merged/],
  ['QA is restarted while the PR is made ready', w => { w.onReady = x => { x.run.status = 'in_progress'; }; }, /nothing merged/],
]) test('refuses to merge when ' + name, async () => {
  const s = world(change);
  await assert.rejects(s.run(), message);
  assert.equal(s.merged(), false);
});

test('a package moved to current main by an extra commit is accepted', async () => {
  const s = world(w => { w.parents = [{ sha: hex('9') }, { sha: MAIN }]; });
  assert.equal((await s.run()).state, 'published');
});

test('a merge that differs from the tested tree is not reported as published', async () => {
  const s = world(w => { w.mergeTree = hex('9'); });
  await assert.rejects(s.run(), /Merge differs/);
  assert.equal(s.w.notes[900], undefined);
});

test('a receipt written by someone else is ignored', async () => {
  const s = world(w => { w.deploys = false; });
  await s.run();
  s.w.notes[900] = [{ author_association: 'NONE', body: p.RECEIPT + '\n```json\n' + JSON.stringify({ pr: 900, head: HEAD, merge: MERGE, routes: p.ROUTES }) + '\n```' }];
  s.w.live = MERGE;
  assert.equal((await s.run()).state, 'published');
});

test('a look-alike branch from a fork is never a clue package', async () => {
  const s = world(w => { w.pulls[0].head.repo.full_name = 'annan/repo'; });
  assert.equal((await s.run()).state, 'no-clue-package');
});

test('both switches, the repository and main are required', async () => {
  const on = { GITHUB_REPOSITORY: p.REPOSITORY, GITHUB_REF: 'refs/heads/main', BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED: 'true', BLOMKAMPEN_CLUE_RECEIVER_ENABLED: 'true' };
  assert.equal(live.enabled(on), true);
  for (const key of Object.keys(on)) {
    assert.equal(live.enabled({ ...on, [key]: undefined }), false);
    assert.deepEqual(await live.main({ ...on, [key]: 'annat' }), { state: 'disabled', wroteMain: false });
  }
});

test('the browser probe gets no credentials and covers every route', () => {
  process.env.BLOMKAMPEN_PUBLICATION_TOKEN = 'hemlig';
  const calls = [];
  try { live.probe({ side: 'after', entries: [{ id: 'x' }], routes: p.ROUTES }, { run: (...call) => calls.push(call) }); }
  finally { delete process.env.BLOMKAMPEN_PUBLICATION_TOKEN; }
  assert.deepEqual(Object.keys(live.CONFIGS), p.ROUTES);
  assert.equal(calls.length, p.ROUTES.length);
  for (const [, , options] of calls) assert.ok(!Object.keys(options.env).some(key => /TOKEN|SECRET/.test(key)));
});

test('the probe expects the clues of the built game, not the older text of the review file', () => {
  const asked = [];
  const entry = (entryId, language) => ({ entryId, language, hint: 'Visas i spelet', vagueHint: 'Vag i spelet', acceptedAnswers: ['KATT', 'KATTEN'] });
  const texts = live.readTexts('sv', hex('c'), commit => { asked.push(commit); return [entry('legacy.sv.1', 'sv'), entry('legacy.en.1', 'en')]; });
  assert.deepEqual(asked, [hex('c')]);
  assert.deepEqual([...texts], [['legacy.sv.1', { hint: 'Visas i spelet', vagueHint: 'Vag i spelet', answer: 'KATT' }]]);
  // Only the changed field differs between the sides; the other keeps what the game shows.
  const [item] = p.impactEntries({ language: 'sv', changes: [{ entryId: 'legacy.sv.1', field: 'hint', previous: 'Visas i spelet', next: 'Ny' }] }, texts);
  assert.deepEqual([item.before, item.after], [{ hint: 'Visas i spelet', vagueHint: 'Vag i spelet' }, { hint: 'Ny', vagueHint: 'Vag i spelet' }]);
});

test('every new workflow step is behind the owner switch and adds no permission', () => {
  const text = fs.readFileSync(path.join(__dirname, '../.github/workflows/central-publication-live.yml'), 'utf8');
  const job = text.slice(text.indexOf('  publish:'), text.indexOf('  # Pictures from the owner'));
  const added = job.slice(job.indexOf('# Reviewed clue packages')).split(/\n {6}- /).slice(1);
  assert.equal(added.length, 3);
  for (const step of added) assert.match(step, /\n {8}if: vars\.BLOMKAMPEN_CLUE_RECEIVER_ENABLED == 'true'\n/);
  assert.equal(added.filter(step => step.includes('secrets.')).length, 1);
  assert.doesNotMatch(text.slice(0, text.indexOf('  verify-production:')), /:\s*write\b|write-all|continue-on-error/);
  assert.match(text, /concurrency:\n {2}group: blomkampen-central-publication\n {2}cancel-in-progress: false/);
});
