import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { initialState, nextBatch, reconcileSource, recordOutcome } from './material-intake.mjs';

const start = 1_000;
const due = start + 300_000;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), 'material-intake-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: directory, encoding: 'utf8' }).trim();
  git('init', '-q'); git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid');
  const commit = files => {
    for (const [file, data] of Object.entries(files)) {
      mkdirSync(dirname(join(directory, file)), { recursive: true });
      writeFileSync(join(directory, file), data);
    }
    git('add', '.'); git('commit', '-qm', 'Fixture upload');
    return git('rev-parse', 'HEAD');
  };
  return { directory, commit, git };
}

const image = (path, id, bytes, target = 'bank/' + id + '.webp') =>
  ({ path, id, kind: 'images', scope: 'shared', target, sha256: sha256(bytes), approved: true });
const simulate = (state, repo, head, approvals, now = start, source = 'images') =>
  reconcileSource(state, { ...repo, head, approvals, source, prefixes: ['inbox'] }, now);

test('missed push notifications and interrupted runs recover all chronological uploads', t => {
  const repo = fixture(t);
  const files = [ ['inbox/one.webp', 'one', 'A'], ['inbox/two.webp', 'two', 'B'], ['inbox/three.webp', 'three', 'C'] ];
  const [first, , latest] = files.map(([path, , bytes]) => repo.commit({ [path]: bytes }));
  const approvals = files.map(row => image(...row));
  const checkpoint = simulate(initialState(), repo, first, approvals);
  simulate(checkpoint, repo, latest, approvals); // Simulate cancellation before durable write.
  const recovered = simulate(JSON.parse(JSON.stringify(checkpoint)), repo, latest, approvals);
  assert.equal(recovered.checkpoints.images, latest);
  assert.equal(Object.keys(recovered.records).length, 3);
  assert.deepEqual(nextBatch(recovered, due - 1), []);
  assert.equal(nextBatch(recovered, due).length, 3);
  assert.deepEqual(simulate(recovered, repo, latest, approvals), recovered);
});

test('duplicate content for one stable ID deduplicates and conflicts are isolated', t => {
  const repo = fixture(t);
  const rows = [
    image('inbox/a.webp', 'a', 'OK'), image('inbox/b.webp', 'a', 'OK'),
    image('inbox/c.webp', 'a', 'DIFFERENT'), image('inbox/d.webp', 'd', 'OK', 'bank/a.webp'),
    image('inbox/e.webp', 'e', 'EXPECT'), image('inbox/f.webp', 'f', 'F'),
  ];
  const head = repo.commit(Object.fromEntries(rows.map((row, i) => [row.path, ['OK', 'OK', 'DIFFERENT', 'OK', 'WRONG', 'F'][i]])));
  const result = simulate(initialState(), repo, head, rows);
  assert.deepEqual(Object.keys(result.records), ['images:shared:a', 'images:shared:f']);
  assert.deepEqual(Object.values(result.rejected).map(row => row.reason),
    ['stable-id-conflict', 'target-conflict', 'file-hash-mismatch']);
});

test('approval added later recovers a scanned file without another source push', t => {
  const repo = fixture(t);
  const head = repo.commit({ 'inbox/example.webp': 'A' });
  const unapproved = simulate(initialState(), repo, head, []);
  assert.equal(Object.keys(unapproved.rejected).length, 1);
  const recovered = simulate(unapproved, repo, head, [image('inbox/example.webp', 'example', 'A')]);
  assert.equal(Object.keys(recovered.rejected).length, 0);
  assert.equal(Object.keys(recovered.records).length, 1);
});

test('a large backlog drains in deterministic bounded batches including after restart', t => {
  const repo = fixture(t);
  const rows = Array.from({ length: 166 }, (_, i) => image('inbox/i' + i + '.webp', 'i' + i, 'content ' + i));
  const head = repo.commit(Object.fromEntries(rows.map((row, i) => [row.path, 'content ' + i])));
  let state = simulate(initialState(), repo, head, rows);
  const sizes = [];
  for (let keys = nextBatch(state, due); keys.length; keys = nextBatch(state, due)) {
    sizes.push(keys.length);
    for (const key of keys) state = recordOutcome(state, key, { type: 'queued', packageId: 'batch-' + sizes.length }, due);
    state = JSON.parse(JSON.stringify(state));
  }
  assert.deepEqual(sizes, [75, 75, 16]);
  assert.equal(Object.values(state.records).filter(row => row.status === 'queued').length, 166);
});

test('speech and effects have separate batch limits', () => {
  const state = initialState();
  for (const [kind, size] of [['speech', 153], ['effects', 35]]) {
    for (let i = 0; i < size; i++) {
      const key = kind + ':sv:file-' + i;
      state.records[key] = { key, kind, status: 'pending', readyAt: due };
    }
  }
  const batch = nextBatch(state, due);
  assert.equal(batch.filter(key => key.startsWith('speech:')).length, 150);
  assert.equal(batch.filter(key => key.startsWith('effects:')).length, 30);
});

test('cross-repo audio remains blocked until its delivery is explicitly approved', t => {
  const repo = fixture(t);
  const path = 'inbox/speech.mp3';
  const head = repo.commit({ [path]: 'synthetic-only' });
  const audio = { ...image(path, 'speech', 'synthetic-only', 'approved/speech.mp3'), kind: 'speech', scope: 'sv' };
  const pending = simulate(initialState(), repo, head, [audio], start, 'private-audio');
  assert.deepEqual(Object.keys(pending.records), []);
  assert.equal(Object.values(pending.rejected)[0].reason, 'private-delivery-unapproved');
  const verified = simulate(pending, repo, head, [{ ...audio, deliveryAllowed: true }], start, 'private-audio');
  assert.equal(Object.keys(verified.records).length, 1);
  assert.equal(verified.records['speech:sv:speech'].sha256, audio.sha256);
  assert.doesNotMatch(JSON.stringify(verified), /synthetic-only/);
});

test('four retries stop with backoff and retain the record for reconciliation', t => {
  const repo = fixture(t);
  const path = 'inbox/a.webp';
  const head = repo.commit({ [path]: 'A' });
  let state = simulate(initialState(), repo, head, [image(path, 'a', 'A')]);
  let now = due;
  for (const seconds of [300, 600, 1200, 2400]) {
    state = recordOutcome(state, 'images:shared:a', { type: 'retry' }, now);
    assert.deepEqual(nextBatch(state, now + seconds * 1000 - 1), []);
    now += seconds * 1000;
  }
  assert.equal(state.records['images:shared:a'].status, 'blocked');
  assert.equal(state.checkpoints.images, head);
  assert.deepEqual(nextBatch(state, now + 86400_000), []);
});

test('a divergent source history never overwrites the last checkpoint', t => {
  const repo = fixture(t);
  const first = repo.commit({ 'inbox/a.webp': 'A' });
  const second = repo.commit({ 'inbox/b.webp': 'B' });
  const state = simulate(initialState(), repo, second, []);
  repo.git('checkout', '--detach', first);
  const other = repo.commit({ 'inbox/c.webp': 'C' });
  assert.throws(() => simulate(state, repo, other, []), /history diverged/);
  assert.equal(state.checkpoints.images, second);
});
