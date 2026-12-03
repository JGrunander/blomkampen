const assert = require('node:assert/strict');
const test = require('node:test');
const {parseBrowserTests, checkAfter} = require('./verify-production.cjs');

const commit = 'a'.repeat(40);
const other = 'b'.repeat(40);
const spec = 'e2e/screenFit.spec.ts';

test('preserves existing invocations and scopes Playwright when requested', () => {
  assert.deepEqual(parseBrowserTests([commit, spec]), {expected: commit, browserArgs: [spec]});
  assert.deepEqual(parseBrowserTests([commit, spec, '--grep', 'word|clue', '--timeout', '65000']), {
    expected: commit, browserArgs: [spec, '--grep', 'word|clue', '--timeout', '65000'],
  });
  for (const args of [[commit], [commit, '../outside.spec.ts'], [commit, spec, '--timeout', '0'], [commit, spec, '--grep', ' '], [commit, spec, '--project', 'other']]) {
    assert.throws(() => parseBrowserTests(args));
  }
});

test('allows bounded retries only when production metadata cannot be read', async () => {
  const pauses = [];
  let reads = 0;
  assert.equal(await checkAfter(commit, async () => {
    if (++reads < 3) throw new Error('Temporary read failure');
    return commit;
  }, async ms => pauses.push(ms)), commit);
  assert.deepEqual(pauses, [2_000, 4_000]);

  let failedReads = 0;
  await assert.rejects(checkAfter(commit, async () => {
    failedReads++;
    throw new Error('Still unreachable');
  }, async () => {}), /Could not confirm production SHA/);
  assert.equal(failedReads, 3);

  let versionReads = 0;
  await assert.rejects(checkAfter(commit, async () => {
    versionReads++;
    return other;
  }, async () => assert.fail('A confirmed version change must not be retried')), /Production changed during the tests/);
  assert.equal(versionReads, 1);
});
