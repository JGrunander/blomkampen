'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ACTIONS_APP, REPOSITORY, REQUIRED, WORKERS } = require('./clue-publication.cjs');
const { BRANCH_PREFIX, LEDGER, fileProblem, publishContent } = require('./content-publication.cjs');
const { enabled } = require('./content-publication-live.cjs');
const hex = letter => letter.repeat(40);
const MAIN = hex('a'), HEAD = hex('b'), MERGE = hex('c');
const EXERCISES = 'src/content/swedishSoundPlayAdditions.json';

function world(change = () => {}) {
  const w = {
    main: MAIN, live: MAIN, log: [], behind: 0, deploys: true, conflict: false, merge: true,
    files: [EXERCISES, LEDGER].map(filename => ({ filename, status: 'modified' })),
    ledgers: { [MAIN]: { version: 1, packages: [] }, [HEAD]: { version: 1, packages: [{ package: 'S01', reviewer: 'claude', reviewedAt: '2026-12-27' }] } },
    pulls: [{ number: 7, state: 'open', draft: false, labels: [], head: { ref: BRANCH_PREFIX + 's01', sha: HEAD, repo: { full_name: REPOSITORY } }, base: { ref: 'main' } }],
    run: { id: 5, head_sha: HEAD, path: '.github/workflows/blomkampen-qa.yml', event: 'pull_request', status: 'completed', conclusion: 'success',
      repository: { full_name: REPOSITORY }, head_repository: { full_name: REPOSITORY } },
    checks: [...REQUIRED.map(name => ({ name, app: { id: ACTIONS_APP } })), { name: WORKERS, app: { slug: 'cloudflare-workers-and-pages' } }]
      .map(check => ({ ...check, head_sha: HEAD, status: 'completed', conclusion: 'success' })),
  };
  change(w);
  const io = {
    read: async route => {
      if (route.startsWith('/pulls?')) return structuredClone(w.pulls.filter(pull => pull.state === 'open'));
      if (/^\/pulls\/\d+\/files/.test(route)) return w.files;
      if (/^\/pulls\/\d+$/.test(route)) return structuredClone(w.pulls.find(pull => route.endsWith('/' + pull.number)));
      if (route.startsWith('/compare/')) return { behind_by: w.behind };
      if (route.startsWith('/actions/')) return { workflow_runs: w.run ? [w.run] : [] };
      if (route.includes('/check-runs')) return { check_runs: w.checks };
      throw Error('Unexpected read ' + route);
    },
    write: async (route, method, body) => {
      w.log.push(method + ' ' + route);
      if (route.endsWith('/update-branch')) { assert.deepEqual(body, { expected_head_sha: HEAD }); return w.conflict ? null : {}; }
      assert.deepEqual(body, { sha: HEAD, merge_method: 'squash' });
      if (!w.merge) return { merged: false };
      w.main = MERGE; if (w.deploys) w.live = MERGE;
      return { merged: true, sha: MERGE };
    },
    readMain: async () => w.main, readLive: async () => w.live, readLedger: async commit => w.ledgers[commit] ?? null, sleep: async () => {},
  };
  return { w, run: () => publishContent(io) };
}

test('merges one reviewed package with green QA and waits for the game', async () => {
  const s = world();
  assert.deepEqual(await s.run(), { state: 'published', pr: 7, merge: MERGE, skipped: [], wroteMain: true });
  assert.deepEqual(s.w.log, ['PUT /pulls/7/merge']);
});

for (const [name, change, expected] of [
  ['tests still running', w => { w.run.status = 'in_progress'; }, 'waiting'],
  ['no test run', w => { w.run = null; }, 'waiting'],
  ['red tests', w => { w.run.conclusion = 'failure'; }, 'failed'],
  ['a red check', w => { w.checks[0].conclusion = 'failure'; }, 'failed'],
  ['a code file', w => { w.files.push({ filename: 'src/App.tsx', status: 'modified' }); }, 'refused'],
  ['a workflow file', w => { w.files.push({ filename: '.github/workflows/x.yml', status: 'added' }); }, 'refused'],
  ['a test file', w => { w.files.push({ filename: 'src/test/x.test.ts', status: 'modified' }); }, 'refused'],
  ['a deleted picture', w => { w.files.push({ filename: 'src/assets/bornholmslek/bildbank/spraklekar-dog.webp', status: 'removed' }); }, 'refused'],
  ['no review', w => { w.files.pop(); }, 'refused'],
  ['an unchanged review', w => { w.ledgers[HEAD] = w.ledgers[MAIN]; }, 'refused'],
  ['a review by its producer', w => { w.ledgers[HEAD].packages[0].reviewer = 'chatgpt'; }, 'refused'],
]) test('never merges with ' + name, async () => {
  const s = world(change), result = await s.run();
  assert.equal(result.state, 'nothing-ready');
  assert.equal(result.skipped[0].state, expected);
  assert.deepEqual(s.w.log, []);
});

for (const [name, change, state] of [
  ['nothing is ready', w => { w.pulls = []; }, 'no-content-package'],
  ['a package is paused as a draft', w => { w.pulls[0].draft = true; }, 'no-content-package'],
  ['the branch is a producer draft', w => { w.pulls[0].head.ref = 'drafts/sound-play/sv/S01'; }, 'no-content-package'],
  ['the branch is in a fork', w => { w.pulls[0].head.repo.full_name = 'someone/blomkampen'; }, 'no-content-package'],
  ['a manual delivery is ready', w => { w.pulls.push({ ...structuredClone(w.pulls[0]), number: 8, labels: [{ name: 'direktleverans' }], head: { ref: 'fix/x' } }); }, 'manual-delivery-first'],
  ['the previous version is not live', w => { w.live = hex('d'); }, 'awaiting-live-main'],
]) test('waits when ' + name, async () => {
  const s = world(change);
  assert.equal((await s.run()).state, state);
  assert.deepEqual(s.w.log, []);
});

test('a package behind main is moved and tested again, never merged at once', async () => {
  const s = world(w => { w.behind = 2; });
  assert.equal((await s.run()).state, 'package-moved-to-current-main');
  assert.deepEqual(s.w.log, ['PUT /pulls/7/update-branch']);
});

test('one bad package does not stop the next', async () => {
  const s = world(w => { w.behind = 1; w.conflict = true; });
  const result = await s.run();
  assert.equal(result.state, 'nothing-ready');
  assert.deepEqual(result.skipped, [{ pr: 7, state: 'conflicts-with-main' }]);
});

test('a slow deployment is reported and the next run waits for it', async () => {
  const s = world(w => { w.deploys = false; });
  assert.equal((await s.run()).state, 'merged-awaiting-live');
  s.w.pulls[0].state = 'open';
  assert.equal((await s.run()).state, 'awaiting-live-main');
});

test('a refused merge is an error', async () => { await assert.rejects(world(w => { w.merge = false; }).run(), /did not accept/); });
test('no package may be empty', () => { assert.equal(fileProblem([]), 'wrong-number-of-files'); });
test('runs only on main with the central switch on', () => {
  const env = { GITHUB_REPOSITORY: REPOSITORY, GITHUB_REF: 'refs/heads/main', BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED: 'true' };
  assert.equal(enabled(env), true);
  for (const [key, value] of Object.entries({ GITHUB_REPOSITORY: 'x/y', GITHUB_REF: 'refs/heads/x', BLOMKAMPEN_CENTRAL_PUBLICATION_ENABLED: 'false' })) assert.equal(enabled({ ...env, [key]: value }), false);
});

test('lets every approved kind of content through, and a voice order only as a new file', () => {
  const { fileProblem } = require('./content-publication.cjs');
  const files = (...rows) => [['docs/content-review/granskade-paket.json', 'modified'], ...rows].map(([filename, status]) => ({ filename, status }));
  for (const name of ['src/content/addedPictureWords.json', 'src/content/objectSoundAdditions.json', 'src/content/word-levels.json', 'content/source/added-words.json', 'content/audio/private-audio.json']) assert.equal(fileProblem(files([name, 'modified'])), null, name);
  assert.equal(fileProblem(files(['content/audio-orders/azure-sv-auto-001.json', 'added'])), null);
  for (const row of [['content/audio-orders/azure-sv-auto-001.json', 'modified'], ['content/audio-orders/azure-sv-001.json', 'added'], ['scripts/azure-audio.cjs', 'modified'], ['.github/workflows/azure-audio.yml', 'modified'],
    ['src/content/objectSoundPlay.ts', 'modified'], ['content/audio/private-audio.json', 'removed']]) assert.match(fileProblem(files(row)), /not-a-content-file/, row.join());
});
