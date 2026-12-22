import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';
import { initialState, nextBatch, reconcileSource, recordOutcome } from './material-intake.mjs';
import { materialBatchId, prepareMaterialFileManifest } from './material-file-manifest.mjs';
import { persistIntake, persistHandoff, acknowledgeHandoff, runMaterialIntake, githubCheckpointStorage } from './material-intake-checkpoint.mjs';
import audioPublication from './audio-publication-manifest.cjs';
import { inspectAudio } from './material-audio-handoff.mjs';

const start = 1_000;
const due = start + 300_000;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function audioMember(bankFile, bytes, attrs = {}) {
  const id = attrs.id ?? bankFile.split('/').at(-1).slice(0, -4);
  const kind = attrs.kind ?? 'speech';
  const scope = attrs.scope ?? (kind === 'effects' ? 'shared' : 'sv');
  const locale = scope === 'en' ? 'en-GB' : 'sv-SE';
  const voice = scope === 'en' ? 'en-GB-SoniaNeural' : 'sv-SE-SofieNeural';
  const rate = scope === 'en' ? '-35%' : '-15%';
  return {
    id, bankFile, kind, scope, sha256: sha256(bytes),
    target: kind === 'effects' ? audioPublication.audioRoot + id + '.mp3' : audioPublication.speechTarget(scope, id),
    state: 'ready', qa: { passed: true }, fallback: 'tts', deliveryAllowed: true,
    deliveryMode: 'public-game-asset', before: null, manifestBefore: null,
    ...(kind === 'effects' ? { producer: 'ElevenLabs', exerciseId: 'sound-play:object:' + id } : {
      locale, producer: 'Azure', voice, rate, text: 'ord',
      ssml: `<speak><voice name="${voice}"><prosody rate="${rate}">ord</prosody></voice></speak>`,
      exerciseId: 'beginner:' + scope + ':word:clue',
    }),
    ...attrs,
  };
}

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
  const path = 'inbox/bicycle_bell.mp3';
  const head = repo.commit({ [path]: 'synthetic-only' });
  const approval = { ...audioMember(path, 'synthetic-only'), approved: true, path, deliveryAllowed: false };
  const pending = simulate(initialState(), repo, head, [approval], start, 'private-audio');
  assert.deepEqual(Object.keys(pending.records), []);
  assert.equal(Object.values(pending.rejected)[0].reason, 'private-delivery-unapproved');
  const verified = simulate(pending, repo, head, [{ ...approval, deliveryAllowed: true }], start, 'private-audio');
  assert.equal(Object.keys(verified.records).length, 1);
  assert.equal(verified.records['speech:sv:bicycle_bell'].sha256, approval.sha256);
  assert.doesNotMatch(JSON.stringify(verified), /synthetic-only/);
});

test('a corrected production approval retries a previously rejected audio revision', t => {
  const repo = fixture(t);
  const path = 'inbox/voice.mp3';
  const head = repo.commit({ [path]: 'synthetic-only' });
  const approval = { ...audioMember(path, 'synthetic-only'), path, approved: true };
  const rejected = simulate(initialState(), repo, head, [{ ...approval, voice: '' }], start, 'private-audio');
  assert.equal(Object.values(rejected.rejected)[0].reason, 'audio-production-metadata-invalid');
  const recovered = simulate(rejected, repo, head, [approval], due, 'private-audio');
  assert.equal(Object.keys(recovered.rejected).length, 0);
  assert.deepEqual(nextBatch(recovered, due + 300_000), ['speech:sv:voice']);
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

test('checkpoint and batch survive a worker restart and a later push before central receipt', async t => {
  const repo = fixture(t);
  const checkpoint = join(repo.directory, '..', repo.directory.split('/').at(-1) + '.checkpoint');
  t.after(() => rmSync(checkpoint, { force: true }));
  const readDisk = () => {
    try { return JSON.parse(readFileSync(checkpoint)); }
    catch (error) { if (error.code === 'ENOENT') return { head: 'a'.repeat(40), bytes: null }; throw error; }
  };
  const storage = () => ({
    read: readDisk,
    write(expected, bytes) {
      assert.equal(readDisk().head, expected);
      const head = sha256(bytes).slice(0, 40);
      writeFileSync(checkpoint + '.next', JSON.stringify({ head, bytes }));
      renameSync(checkpoint + '.next', checkpoint);
      return head;
    },
  });
  const first = repo.commit({ 'inbox/one.webp': 'one' });
  const approvals = [image('inbox/one.webp', 'one', 'one'), image('inbox/two.webp', 'two', 'two')];
  const source = head => ({ source: 'images', directory: repo.directory, head, prefixes: ['inbox'], approvals });
  await persistIntake(storage(), [source(first)], start);
  assert.equal((await persistHandoff(storage(), due - 1)).changed, false);
  const reserved = (await persistHandoff(storage(), due)).state.handoff;
  assert.deepEqual(Object.keys(reserved.materials[0]), ['id', 'kind', 'scope', 'sha256', 'target']);

  const second = repo.commit({ 'inbox/two.webp': 'two' });
  await persistIntake(storage(), [source(second)], due);
  const resumed = await persistHandoff(storage(), due + 300_000);
  assert.deepEqual(resumed.state.handoff, reserved);
  const acknowledged = await acknowledgeHandoff(storage(), reserved, due + 300_000);
  assert.equal(acknowledged.state.records['images:shared:one'].status, 'queued');
  assert.equal(acknowledged.state.records['images:shared:two'].status, 'pending');
  assert.equal((await acknowledgeHandoff(storage(), reserved, due + 300_000)).changed, false);
  assert.deepEqual((await persistHandoff(storage(), due + 300_000)).state.handoff.materials.map(row => row.id), ['two']);
});

test('private checkpoint GitHub adapter pins reads and rejects a stale competing write', async () => {
  let head = 'a'.repeat(40);
  let bytes = null;
  const queries = [];
  const request = async (url, options) => {
    assert.equal(url, 'https://api.github.com/graphql');
    const body = JSON.parse(options.body);
    queries.push(body);
    let response;
    if (body.variables.ref) {
      response = { data: { repository: { isPrivate: true, ref: { target: { oid: head } } } } };
    } else if (body.variables.file) {
      assert.equal(body.variables.file, head + ':checkpoints/material-intake-v1.json');
      response = { data: { repository: { isPrivate: true, object: bytes && { text: bytes } } } };
    } else {
      const input = body.variables.input;
      assert.deepEqual(input.branch, { repositoryNameWithOwner: 'JGrunander/blomkampen-audio', branchName: 'material-intake-checkpoint' });
      if (input.expectedHeadOid !== head) response = { errors: [{ message: 'stale fixture' }] };
      else {
        bytes = Buffer.from(input.fileChanges.additions[0].contents, 'base64').toString('utf8');
        head = 'b'.repeat(40);
        response = { data: { createCommitOnBranch: { commit: { oid: head } } } };
      }
    }
    return { ok: true, json: async () => response };
  };
  const one = githubCheckpointStorage('fixture', request);
  const two = githubCheckpointStorage('fixture', request);
  await assert.rejects(() => one.write(head, 'unverified'), /Read the verified private checkpoint/);
  await Promise.all([one.read(), two.read()]);
  assert.equal(await one.write('a'.repeat(40), '{"version":1}'), 'b'.repeat(40));
  await assert.rejects(() => two.write('a'.repeat(40), 'discarded'), /re-read before retry/);
  assert.equal(bytes, '{"version":1}');
  assert.equal(queries.length, 6);
});

test('parallel Git pushes from two repositories survive a central write with lost acknowledgement', async t => {
  const imageRepo = fixture(t);
  const audioRepo = fixture(t);
  for (const repo of [imageRepo, audioRepo]) repo.git('init', '--bare', '-q', '.git/remote.git');
  const push = repo => promisify(execFile)('git', ['push', '-q', '.git/remote.git', 'HEAD:refs/heads/uploads'], { cwd: repo.directory });
  const imageApprovals = ['one', 'two', 'three'].map(id => image('inbox/' + id + '.webp', id, id));
  imageRepo.commit({ 'inbox/one.webp': 'one' });
  const audioPath = 'inbox/effect.mp3';
  audioRepo.commit({ [audioPath]: 'synthetic-only' });
  await Promise.all([push(imageRepo), push(audioRepo)]);
  imageRepo.commit({ 'inbox/two.webp': 'two' });
  await push(imageRepo); // Its webhook is deliberately not delivered.
  const sources = () => [
    { source: 'images', directory: imageRepo.directory,
      head: imageRepo.git('--git-dir=.git/remote.git', 'rev-parse', 'uploads'),
      prefixes: ['inbox'], approvals: imageApprovals },
    { source: 'private-audio', directory: audioRepo.directory,
      head: audioRepo.git('--git-dir=.git/remote.git', 'rev-parse', 'uploads'), prefixes: ['inbox'],
      approvals: [{ ...audioMember(audioPath, 'synthetic-only', { kind: 'effects' }), path: audioPath, approved: true }] },
  ];
  let durable = { head: 'a'.repeat(40), bytes: null };
  const storage = {
    read: () => ({ ...durable }),
    write(expected, bytes) {
      assert.equal(expected, durable.head);
      durable = { head: sha256(bytes).slice(0, 40), bytes };
      return durable.head;
    },
  };
  const received = new Map();
  let deliveries = 0;
  const queue = {
    getAcceptedBatch: id => received.get(id),
    stageOnce(batch) {
      deliveries++;
      received.set(batch.id, structuredClone(batch));
      throw Error('fixture disconnect after central commit');
    },
  };
  const run = now => runMaterialIntake({ storage, queue, sources: sources(), now });
  assert.equal((await run(start)).status, 'no-ready-batch');
  await assert.rejects(() => run(due), /fixture disconnect/);
  const originalBatch = [...received.values()][0];
  assert.equal(originalBatch.materials.length, 3);
  assert.doesNotMatch(JSON.stringify(originalBatch), /inbox|synthetic-only|remote\.git/);
  imageRepo.commit({ 'inbox/three.webp': 'three' });
  await push(imageRepo);
  assert.deepEqual(await run(due + 1), { status: 'queued', id: originalBatch.id });
  assert.equal(deliveries, 1);
  const recovered = JSON.parse(durable.bytes);
  assert.equal(recovered.records['images:shared:three'].status, 'pending');
  assert.equal(Object.values(recovered.records).filter(row => row.status === 'queued').length, 3);
  assert.equal(recovered.checkpoints.images, sources()[0].head);
  assert.equal(recovered.checkpoints['private-audio'], sources()[1].head);
  assert.equal(recovered.handoff, undefined);
});

test('uncertain central handoffs back off and stop writes, but accept a later receipt', async t => {
  const key = 'images:shared:photo';
  const repo = fixture(t);
  const head = repo.commit({ 'inbox/photo.webp': 'image' });
  const sources = [{ source: 'images', directory: repo.directory, head, prefixes: ['inbox'],
    approvals: [image('inbox/photo.webp', 'photo', 'image')] }];
  const state = reconcileSource(initialState(), sources[0], start);
  let durable = { head: 'a'.repeat(40), bytes: JSON.stringify(state) };
  const storage = {
    read: () => ({ ...durable }),
    write(expected, bytes) {
      assert.equal(expected, durable.head);
      durable = { head: sha256(bytes).slice(0, 40), bytes };
      return durable.head;
    },
  };
  let sent = 0;
  let receipt;
  const queue = {
    getAcceptedBatch: () => receipt,
    stageOnce() { sent++; return null; },
  };
  const run = now => runMaterialIntake({ storage, queue, sources, now });
  let now = due;
  for (const delay of [300_000, 600_000, 1_200_000, 2_400_000]) {
    assert.equal((await run(now)).status, 'awaiting-receipt');
    assert.match((await run(now + delay - 1)).status, /waiting|awaiting-reconciliation/);
    now += delay;
  }
  assert.equal((await run(now)).status, 'awaiting-reconciliation');
  assert.equal(sent, 4);
  receipt = Object.values(JSON.parse(durable.bytes).deferredHandoffs)[0].batch;
  assert.equal((await run(now + 1)).status, 'queued');
  assert.equal(sent, 4);
  assert.equal(JSON.parse(durable.bytes).records[key].status, 'queued');
});

test('a deferred batch leaves later work eligible and is acknowledged independently after restart', async t => {
  const repo = fixture(t);
  const ids = Array.from({ length: 76 }, (_, index) => 'image-' + String(index).padStart(2, '0'));
  const approvals = ids.map(id => image('inbox/' + id + '.webp', id, id));
  const head = repo.commit(Object.fromEntries(approvals.map(item => [item.path, item.id])));
  const sources = [{ source: 'images', directory: repo.directory, head, prefixes: ['inbox'], approvals }];
  const state = reconcileSource(initialState(), sources[0], start);
  let durable = { head: 'a'.repeat(40), bytes: JSON.stringify(state) };
  const storage = () => ({
    read: () => ({ ...durable }),
    write(expected, bytes) {
      assert.equal(expected, durable.head);
      durable = { head: sha256(bytes).slice(0, 40), bytes };
      return durable.head;
    },
  });
  const writes = [];
  let delayedReceipt;
  let lookups = 0;
  const queue = {
    getAcceptedBatch(id) {
      if (id === writes[0]?.id) lookups++;
      return delayedReceipt?.id === id ? delayedReceipt : null;
    },
    stageOnce(batch) {
      writes.push(structuredClone(batch));
      return batch.materials.length === 1 ? batch : null;
    },
  };
  const run = now => runMaterialIntake({ storage: storage(), queue, sources, now });
  let now = due;
  for (const delay of [300_000, 600_000, 1_200_000, 2_400_000]) {
    assert.equal((await run(now)).status, 'awaiting-receipt');
    now += delay;
  }
  const first = writes[0];
  assert.equal(first.materials.length, 75);
  assert.deepEqual(await run(now), { status: 'awaiting-reconciliation', id: first.id });
  assert.deepEqual(Object.values(JSON.parse(durable.bytes).deferredHandoffs)[0].batch, first);
  assert.equal((await run(now + 1)).status, 'queued');
  assert.deepEqual(writes.map(batch => batch.materials.length), [75, 75, 75, 75, 1]);
  assert.equal(JSON.parse(durable.bytes).records['images:shared:image-75'].status, 'queued');
  const before = lookups;
  delayedReceipt = first;
  assert.equal((await run(now + 3_600_000)).status, 'awaiting-reconciliation');
  assert.equal(lookups, before);
  assert.deepEqual(await run(now + 3_600_001), { status: 'queued', id: first.id });
  assert.equal(writes.length, 5);
  assert.equal(Object.values(JSON.parse(durable.bytes).records).filter(item => item.status === 'queued').length, 76);
  assert.equal((await run(now + 3_600_002)).status, 'no-ready-batch');
});

function fileManifestFixture(t) {
  const repo = fixture(t);
  const imagePath = 'src/assets/bild.webp';
  const approval = { ...audioMember('voice.mp3', 'approved recording', { id: 'sv_bicycle_bell' }), approved: true,
    privateSource: 'private-box/recording.mp3' };
  const audioPath = approval.target;
  const audioMetadata = audioPublication.validateAudioAsset({
    ...approval, sourceManifestSha256: sha256(JSON.stringify(approval)),
  });
  const base = repo.commit({ [imagePath]: 'previous image', 'keep.txt': 'keep' });
  const head = repo.commit({ [imagePath]: 'replacement image', [audioPath]: 'approved recording',
    [audioPath + '.manifest.json']: JSON.stringify({ schemaVersion: 1, ...audioMetadata }) });
  const materials = [
    { id: 'bild', kind: 'images', scope: 'shared', target: imagePath, sha256: sha256('replacement image') },
    { id: 'sv_bicycle_bell', kind: 'speech', scope: 'sv', target: audioPath,
      sha256: sha256('approved recording'), audioMetadata },
  ];
  const approvedTargets = [
    { ...materials[0], approved: true, before: repo.git('rev-parse', base + ':' + imagePath) },
    approval,
  ];
  const technicalReport = { accepted: materials.map(({ id, kind, sha256 }) => ({ id, kind, sha256 })), rejected: [] };
  return { repo, materials, options: { directory: repo.directory,
    batch: { id: materialBatchId(materials), materials }, base, head, pr: 123, approvedTargets, technicalReport } };
}

test('approved material yields a deterministic central file manifest with exact prior and new blobs', t => {
  const { repo, materials, options } = fileManifestFixture(t);
  const result = prepareMaterialFileManifest(options);
  assert.deepEqual(prepareMaterialFileManifest(options), result);
  assert.equal(result.id, options.batch.id);
  assert.equal(result.state, 'awaiting_qa');
  assert.deepEqual(result.contentIds, ['images:shared:bild', 'speech:sv:sv_bicycle_bell']);
  assert.deepEqual(result.materialEvidence[1].audioMetadata, materials[1].audioMetadata);
  assert.deepEqual(result.integrationManifest, { kind: 'file-delta', files: [
    ...materials.map(({ target }, index) => ({
      path: target, before: options.approvedTargets[index].before, after: repo.git('rev-parse', options.head + ':' + target),
    })),
    { path: materials[1].target + '.manifest.json', before: null,
      after: repo.git('rev-parse', options.head + ':' + materials[1].target + '.manifest.json') },
  ] });
  assert.doesNotMatch(JSON.stringify(result), /private-box|approved recording|deliveryAllowed|receipt|queued/);
  assert.equal(repo.git('status', '--porcelain'), '');
});

test('central file manifest rejects changed hashes, prior revisions, denied audio and incomplete technical proof', t => {
  const { repo, materials, options } = fileManifestFixture(t);
  const changed = repo.commit({ [materials[1].target]: 'different recording' });
  assert.throws(() => prepareMaterialFileManifest({ ...options, head: changed }), /Candidate bytes differ/);
  const approvals = structuredClone(options.approvedTargets);
  approvals[1].deliveryAllowed = false;
  assert.throws(() => prepareMaterialFileManifest({ ...options, approvedTargets: approvals }), /delivery approval/);
  approvals[1].deliveryAllowed = true;
  approvals[0].before = null;
  assert.throws(() => prepareMaterialFileManifest({ ...options, approvedTargets: approvals }), /unexpected prior revision/);
  const alteredApproval = structuredClone(options.approvedTargets);
  alteredApproval[1].fallback = 'another approved fallback';
  assert.throws(() => prepareMaterialFileManifest({ ...options, approvedTargets: alteredApproval }), /pinned approval/);
  const technicalReport = structuredClone(options.technicalReport);
  technicalReport.accepted[1].sha256 = 'f'.repeat(64);
  assert.throws(() => prepareMaterialFileManifest({ ...options, technicalReport }), /technical acceptance/);
  technicalReport.accepted.pop();
  assert.throws(() => prepareMaterialFileManifest({ ...options, technicalReport }), /exact material batch/);
});

test('central file manifest rejects unintended files, wrong ancestry and altered batch membership', t => {
  const { repo, materials, options } = fileManifestFixture(t);
  const extra = repo.commit({ 'keep.txt': 'unintended change' });
  assert.throws(() => prepareMaterialFileManifest({ ...options, head: extra }), /file set/);
  assert.throws(() => prepareMaterialFileManifest({ ...options, base: extra }), /declared base/);
  assert.throws(() => prepareMaterialFileManifest({ ...options, batch: { ...options.batch, materials: materials.slice(1) } }), /batch identity/);
  repo.git('checkout', '--detach', options.head);
  repo.git('update-index', '--chmod=+x', materials[0].target);
  repo.git('commit', '-qm', 'Unintended mode change');
  assert.throws(() => prepareMaterialFileManifest({ ...options, head: repo.git('rev-parse', 'HEAD') }), /unsupported file operations/);
});

test('a temporarily unavailable private source retains its checkpoint while images continue', async t => {
  const pictures = fixture(t);
  const audio = fixture(t);
  const first = audio.commit({ 'inbox/voice.mp3': 'previous voice' });
  const second = audio.commit({ 'inbox/next.mp3': 'new voice' });
  const pictureHead = pictures.commit({ 'inbox/picture.webp': 'image' });
  let durable = { head: 'a'.repeat(40), bytes: null };
  const storage = () => ({ read: () => ({ ...durable }), write(expected, bytes) {
    assert.equal(durable.head, expected);
    durable = { head: sha256(bytes).slice(0, 40), bytes };
    return durable.head;
  } });
  const audioSource = (head, directory = audio.directory) => ({
    source: 'private-audio', head, directory, prefixes: ['inbox'], approvals: [
      { ...audioMember('inbox/voice.mp3', 'previous voice'), path: 'inbox/voice.mp3', approved: true },
      { ...audioMember('inbox/next.mp3', 'new voice'), path: 'inbox/next.mp3', approved: true },
    ],
  });
  const pictureSource = { source: 'images', head: pictureHead, directory: pictures.directory, prefixes: ['inbox'],
    approvals: [image('inbox/picture.webp', 'picture', 'image')] };
  await persistIntake(storage(), [audioSource(first)], start);
  const partial = await persistIntake(storage(), [audioSource(second, audio.directory + '/unavailable-private-path'), pictureSource], due);
  assert.equal(partial.state.checkpoints['private-audio'], first);
  assert.equal(partial.state.checkpoints.images, pictureHead);
  assert.deepEqual(partial.state.sourceFailures, { 'private-audio': { reason: 'source-unavailable', observedHead: second } });
  assert.doesNotMatch(JSON.stringify(partial.state.sourceFailures), /unavailable-private-path/);
  assert.deepEqual(nextBatch(partial.state, due + 300_000), ['images:shared:picture']);
  const restore = await persistIntake(storage(), [audioSource(second), pictureSource], due + 300_000);
  assert.equal(restore.state.checkpoints['private-audio'], second);
  assert.equal(restore.state.sourceFailures, undefined);
  assert.deepEqual(nextBatch(restore.state, due + 600_000), ['speech:sv:voice', 'images:shared:picture', 'speech:sv:next']);
  assert.equal((await persistIntake(storage(), [audioSource(second), pictureSource], due + 600_000)).changed, false);
});

test('a shallow first scan cannot checkpoint over a historical upload deleted from the latest tree', async t => {
  const uploaded = fixture(t);
  const destination = fixture(t);
  const middlePath = 'inbox/voice.mp3';
  const first = uploaded.commit({ 'README.md': 'fixture source' });
  const middle = uploaded.commit({ [middlePath]: 'earlier recording' });
  uploaded.git('rm', '-q', middlePath);
  uploaded.git('commit', '-qm', 'Remove recording from current snapshot');
  const latest = uploaded.git('rev-parse', 'HEAD');
  const shallow = join(destination.directory, '.git', 'shallow-clone');
  destination.git('clone', '--quiet', '--depth=1', 'file://' + uploaded.directory, shallow);
  const approvedAudio = { ...audioMember(middlePath, 'earlier recording'), path: middlePath, approved: true };
  const audio = { source: 'private-audio', directory: shallow, head: latest, prefixes: ['inbox'],
    approvals: [approvedAudio] };
  const pictureHead = destination.commit({ 'inbox/other.webp': 'image' });
  const pictures = { source: 'images', directory: destination.directory, head: pictureHead, prefixes: ['inbox'],
    approvals: [image('inbox/other.webp', 'other', 'image')] };
  let durable = { head: 'a'.repeat(40), bytes: null };
  const storage = {
    read: () => ({ ...durable }),
    write(expected, bytes) {
      assert.equal(expected, durable.head);
      durable = { head: sha256(bytes).slice(0, 40), bytes };
      return durable.head;
    },
  };
  const rejected = await persistIntake(storage, [audio, pictures], start);
  assert.equal(rejected.state.checkpoints['private-audio'], undefined);
  assert.equal(rejected.state.checkpoints.images, pictureHead);
  assert.deepEqual(rejected.state.sourceFailures, {
    'private-audio': { reason: 'source-history-incomplete', observedHead: latest },
  });
  assert.equal((await persistIntake(storage, [audio, pictures], due)).changed, false);

  const existing = simulate(initialState(), uploaded, first, [approvedAudio], start, 'private-audio');
  assert.throws(() => reconcileSource(existing, audio, due), { reason: 'source-history-incomplete' });
  assert.equal(existing.checkpoints['private-audio'], first);

  destination.git('-C', shallow, 'fetch', '--quiet', '--unshallow');
  const resumed = await persistIntake(storage, [audio, pictures], due);
  assert.equal(resumed.state.checkpoints['private-audio'], latest);
  assert.equal(resumed.state.records['speech:sv:voice'].commit, middle);
  assert.equal(resumed.state.records['speech:sv:voice'].sha256, approvedAudio.sha256);
  assert.equal(resumed.state.sourceFailures, undefined);
  assert.deepEqual(nextBatch(resumed.state, due + 300_000), ['images:shared:other', 'speech:sv:voice']);
});

test('unsupported media names appear in the rejection report and the same push keeps its valid files', t => {
  const repo = fixture(t);
  const first = repo.commit({ 'README.md': 'fixture source' });
  const previous = simulate(initialState(), repo, first, []);
  const badPath = 'inbox/önskad bild.webp';
  const goodPath = 'inbox/approved.webp';
  const head = repo.commit({ [badPath]: 'image with an unsupported path', [goodPath]: 'mapped image' });
  const approvals = [image(goodPath, 'approved', 'mapped image')];
  const reconciled = simulate(previous, repo, head, approvals);
  assert.deepEqual(nextBatch(reconciled, due), ['images:shared:approved']);
  assert.equal(reconciled.checkpoints.images, head);
  assert.deepEqual(Object.values(reconciled.rejected), [{
    source: 'images', path: badPath, commit: head, reason: 'unsupported-source-path',
  }]);
  assert.deepEqual(simulate(reconciled, repo, head, approvals, due), reconciled);
});

function zippedAudio(entries) {
  return execFileSync('python3', ['-c', [
    'import io,json,sys,zipfile',
    'buffer = io.BytesIO()',
    'with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:',
    '    for path, data in json.load(sys.stdin).items():',
    '        archive.writestr(path, data)',
    'sys.stdout.buffer.write(buffer.getvalue())',
  ].join('\n')], { input: JSON.stringify(entries) });
}

function sourceArchive(repo, commit, path, bytes, members) {
  return { path, blob: repo.git('rev-parse', commit + ':' + path), sha256: sha256(bytes), root: '.', members };
}

test('audio handoff validates actual approved ZIP member bytes for speech and effects', t => {
  const repo = fixture(t);
  const sound = execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1',
    '-f', 'mp3', 'pipe:1']);
  const zip = execFileSync('python3', ['-c',
    'import io,sys,zipfile; b=io.BytesIO(); z=zipfile.ZipFile(b,"w"); d=sys.stdin.buffer.read(); z.writestr("speech.mp3",d); z.writestr("bicycle_bell.mp3",d); z.close(); sys.stdout.buffer.write(b.getvalue())'],
  { input: sound });
  const path = 'inbox/audio.zip';
  const head = repo.commit({ [path]: zip });
  const archive = sourceArchive(repo, head, path, zip, [
    audioMember('speech.mp3', sound),
    audioMember('bicycle_bell.mp3', sound, { kind: 'effects' }),
  ]);
  const source = { source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals: [], archives: [archive] };
  const state = reconcileSource(initialState(), source, start);
  const materials = Object.values(state.records).map(({ id, kind, scope, sha256, target, audioMetadata }) =>
    ({ id, kind, scope, sha256, target, audioMetadata }));
  assert.equal(materials.length, 2);
  const batch = { id: materialBatchId(materials), materials };
  const rows = inspectAudio({ batch, state, source });
  assert.equal(rows.length, 2);
  assert.ok(rows.every(row => row.bytes.equals(sound)));
  assert.throws(() => inspectAudio({ batch, state, source: {
    ...source, archives: [{ ...archive, sha256: 'a'.repeat(64) }],
  } }), /extracted|digest/);
});

test('reconciliation remembers a deleted historical ZIP and processes later private approvals exactly once', async t => {
  const repo = fixture(t);
  const path = 'inbox/voice.zip';
  const speech = 'nested/en-clip.mp3';
  const effect = 'nested/bicycle_bell.mp3';
  const denied = 'nested/denied.mp3';
  const archive = zippedAudio({ [speech]: 'voice-proof', [effect]: 'effect-proof', [denied]: 'denied-proof',
    'index.json': '{"deliveryAllowed":true}' });
  const first = repo.commit({ [path]: archive });
  repo.git('rm', '-q', path);
  const latest = repo.commit({ 'inbox/note.txt': 'archive retained in history' });
  const bundle = sourceArchive(repo, first, path, archive, [
    audioMember(speech, 'voice-proof', { scope: 'en' }),
    audioMember(effect, 'effect-proof', { kind: 'effects' }),
    audioMember(denied, 'denied-proof', { deliveryAllowed: false }),
  ]);
  let stored = { head: 'a'.repeat(40), bytes: null };
  const storage = {
    read: () => ({ ...stored }),
    write: (expected, bytes) => {
      assert.equal(expected, stored.head);
      stored = { head: sha256(bytes).slice(0, 40), bytes };
      return stored.head;
    },
  };
  const sources = archives => [{ source: 'private-audio', directory: repo.directory,
    head: latest, prefixes: ['inbox'], approvals: [], archives }];
  let result = await persistIntake(storage, sources([]), start);
  assert.equal(result.state.checkpoints['private-audio'], latest);
  assert.equal(Object.values(result.state.archives)[0].commit, first);
  assert.deepEqual(result.state.records, {});

  result = await persistIntake(storage, sources([{ ...bundle, sha256: 'b'.repeat(64) }]), due);
  assert.equal(Object.values(result.state.archives)[0].report.error, 'archive-digest-mismatch');
  assert.deepEqual(result.state.records, {});
  result = await persistIntake(storage, sources([bundle]), due);
  assert.equal(result.state.records['speech:en:en-clip'].member, speech);
  assert.equal(result.state.records['effects:shared:bicycle_bell'].blob, bundle.blob);
  assert.deepEqual(Object.values(result.state.archives)[0].report.rejected,
    [{ id: 'denied', reason: 'private-delivery-unapproved' }]);
  assert.deepEqual(nextBatch(result.state, due + 300_000), ['effects:shared:bicycle_bell', 'speech:en:en-clip']);
  assert.equal((await persistIntake(storage, sources([bundle]), due + 300_000)).changed, false);
  const { state: started } = await persistHandoff(storage, due + 300_000);
  assert.equal(started.handoff.materials.length, 2);
  assert.doesNotMatch(JSON.stringify(started.handoff), /nested\/|inbox\/|denied/);
});

test('legacy ZIP rejection is reconsidered and a large archive drains at the existing speech limit', t => {
  const repo = fixture(t);
  const path = 'inbox/backlog.zip';
  const entries = Array.from({ length: 151 }, (_, index) =>
    ['nested/voice-' + String(index).padStart(3, '0') + '.mp3', 'voice-' + index]);
  const bytes = zippedAudio(Object.fromEntries(entries));
  const head = repo.commit({ [path]: bytes });
  const bundle = sourceArchive(repo, head, path, bytes, entries.map(([name, data]) => audioMember(name, data)));
  const state = initialState();
  state.checkpoints['private-audio'] = head;
  const rejected = 'private-audio:' + path + ':' + bundle.blob;
  state.rejected[rejected] = { source: 'private-audio', path, blob: bundle.blob,
    commit: head, reason: 'unsupported-source-object' };
  const snapshot = { source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals: [], archives: [bundle] };
  let recovered = reconcileSource(state, snapshot, start);
  assert.equal(recovered.rejected[rejected], undefined);
  const first = nextBatch(recovered, due);
  assert.equal(first.length, 150);
  for (const key of first) recovered = recordOutcome(recovered, key, { type: 'queued', packageId: 'batch-1' }, due);
  assert.deepEqual(nextBatch(recovered, due), ['speech:sv:voice-150']);
  assert.deepEqual(reconcileSource(recovered, snapshot, due), recovered);
});

test('mixed ZIP checks preserve a good target when another approved mapping is unsafe or unauthorized', t => {
  const repo = fixture(t);
  const path = 'inbox/source.zip';
  const bytes = zippedAudio({ 'good.mp3': 'one', 'bad.mp3': 'two', 'not-approved.mp3': 'three' });
  const head = repo.commit({ [path]: bytes });
  const bundle = sourceArchive(repo, head, path, bytes, [
    audioMember('good.mp3', 'one'),
    audioMember('bad.mp3', 'two', { target: '.github/workflows/no.mp3' }),
    audioMember('not-approved.mp3', 'three', { deliveryAllowed: false }),
  ]);
  const snapshot = { source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals: [], archives: [bundle] };
  const result = reconcileSource(initialState(), snapshot, start);
  assert.deepEqual(nextBatch(result, due), ['speech:sv:good']);
  assert.deepEqual(Object.values(result.archives)[0].mappingRejections, [{ id: 'bad', reason: 'invalid-approved-target' }]);
  assert.equal(result.checkpoints['private-audio'], head);
  assert.throws(() => reconcileSource(initialState(), { ...snapshot, source: 'images' }, start),
    /invalid or duplicate approved archive mapping/i);
});

test('unavailable archive reads stop after four bounded attempts without dropping the archive or later material', t => {
  const repo = fixture(t);
  const bytes = 'available recording';
  const head = repo.commit({ 'inbox/good.mp3': bytes });
  const path = 'inbox/unavailable.zip';
  const blob = 'a'.repeat(40);
  const key = path + ':' + blob;
  const snapshot = { source: 'private-audio', directory: repo.directory, head, prefixes: ['inbox'],
    approvals: [{ ...audioMember('inbox/good.mp3', bytes), path: 'inbox/good.mp3', approved: true }],
    archives: [{ path, blob, sha256: 'b'.repeat(64), root: '.', members: [] }] };
  let state = initialState();
  state.archives = { [key]: { path, blob, commit: head } };
  let now = start;
  for (const [index, delay] of [300_000, 600_000, 1_200_000, 2_400_000].entries()) {
    state = reconcileSource(state, snapshot, now);
    assert.equal(state.archives[key].retry.attempts, index + 1);
    assert.equal(state.archives[key].retry.readyAt, now + delay);
    assert.deepEqual(reconcileSource(state, snapshot, now + delay - 1), state);
    now += delay;
  }
  assert.equal(state.checkpoints['private-audio'], head);
  assert.deepEqual(nextBatch(state, now), ['speech:sv:good']);
  assert.deepEqual(reconcileSource(state, snapshot, now + 86_400_000), state);
  assert.equal(state.archives[key].plan, undefined);
});

test('archive budget defers later bundles durably and processes them on the next scan of the same head', t => {
  const repo = fixture(t);
  const bytes = zippedAudio({ 'voice.mp3': 'synthetic data' });
  const uploads = ['inbox/a.zip', 'inbox/b.zip', 'inbox/c.zip'];
  const head = repo.commit(Object.fromEntries(uploads.map(path => [path, bytes])));
  const archives = uploads.map((path, index) => sourceArchive(repo, head, path, bytes,
    [audioMember('voice.mp3', 'synthetic data', { id: 'voice-' + index })]));
  const snapshot = { source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals: [], archives };
  const first = reconcileSource(initialState(), snapshot, start);
  assert.equal(first.checkpoints['private-audio'], head);
  assert.equal(Object.keys(first.archives).length, 3);
  assert.equal(Object.keys(first.records).length, 2);
  const recovered = reconcileSource(JSON.parse(JSON.stringify(first)), snapshot, due);
  assert.equal(Object.keys(recovered.records).length, 3);
  assert.deepEqual(nextBatch(recovered, due), ['speech:sv:voice-0', 'speech:sv:voice-1']);
  assert.deepEqual(nextBatch(recovered, 2 * due), ['speech:sv:voice-0', 'speech:sv:voice-1', 'speech:sv:voice-2']);
});

test('a current direct approval is required even if the private source head has not moved', t => {
  const repo = fixture(t);
  const path = 'inbox/voice.mp3';
  const head = repo.commit({ [path]: 'synthetic voice' });
  const granted = { ...audioMember(path, 'synthetic voice'), path, approved: true };
  const snapshot = approvals => ({ source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals });
  const pending = reconcileSource(initialState(), snapshot([granted]), start);
  const key = 'speech:sv:voice';
  assert.deepEqual(nextBatch(pending, due), [key]);
  for (const approvals of [[], [{ ...granted, approved: false }], [{ ...granted, deliveryAllowed: false }],
    [{ ...granted, sha256: 'a'.repeat(64) }], [{ ...granted, blob: 'b'.repeat(40) }],
    [{ ...granted, scope: 'en' }], [{ ...granted, target: 'public/other.mp3' }]]) {
    const held = reconcileSource(pending, snapshot(approvals), due);
    assert.deepEqual(nextBatch(held, due), []);
    assert.deepEqual(held.records[key], { ...pending.records[key], approvalHeld: true });
    assert.equal(held.checkpoints['private-audio'], head);
    const reapproved = reconcileSource(held, snapshot([granted]), due);
    assert.deepEqual(reapproved, pending);
  }
});

test('revoking one ZIP member holds its exact revision while an approved sibling stays eligible', t => {
  const repo = fixture(t);
  const path = 'inbox/uploads.zip';
  const bytes = zippedAudio({ 'first.mp3': 'one', 'second.mp3': 'two' });
  const head = repo.commit({ [path]: bytes });
  const [first, second] = [audioMember('first.mp3', 'one'), audioMember('second.mp3', 'two')];
  const bundle = sourceArchive(repo, head, path, bytes, [first, second]);
  const snapshot = archives => ({ source: 'private-audio', directory: repo.directory, head,
    prefixes: ['inbox'], approvals: [], archives });
  const pending = reconcileSource(initialState(), snapshot([bundle]), start);
  assert.deepEqual(nextBatch(pending, due), ['speech:sv:first', 'speech:sv:second']);
  const held = reconcileSource(pending, snapshot([{ ...bundle, members: [{ ...first, deliveryAllowed: false }, second] }]), due);
  assert.deepEqual(nextBatch(held, due), ['speech:sv:second']);
  assert.equal(held.records['speech:sv:first'].approvalHeld, true);
  assert.deepEqual(nextBatch(reconcileSource(held, snapshot([]), due), due), []);
  const resumed = reconcileSource(held, snapshot([bundle]), due);
  assert.deepEqual(resumed, pending);
});

function approvalHandoffFixture(t) {
  const repo = fixture(t);
  const firstPath = 'inbox/first.webp';
  const secondPath = 'inbox/second.webp';
  const head = repo.commit({ [firstPath]: 'first', [secondPath]: 'second' });
  const first = image(firstPath, 'first', 'first');
  const second = image(secondPath, 'second', 'second');
  let durable = { head: 'a'.repeat(40), bytes: null };
  const storage = {
    read: () => ({ ...durable }),
    write: (expected, bytes) => {
      assert.equal(expected, durable.head);
      durable = { head: sha256(bytes).slice(0, 40), bytes };
      return durable.head;
    },
  };
  const sources = approvals => [{ source: 'images', directory: repo.directory, head, prefixes: ['inbox'], approvals }];
  const recorded = [];
  const receipts = new Map();
  const queue = {
    getAcceptedBatch: id => receipts.get(id),
    stageOnce(batch) {
      recorded.push(batch);
      return batch.materials[0].id === 'second' ? batch : null;
    },
  };
  return { storage, sources, first, second, recorded, receipts,
    run(now, approvals) {
      return runMaterialIntake({ storage, queue, sources: approvals ? sources(approvals) : [], now });
    },
    state: () => JSON.parse(durable.bytes),
  };
}

test('an unattempted reservation is released without a central write when the source was not rechecked', async t => {
  const f = approvalHandoffFixture(t);
  await f.run(start, [f.first]);
  const reserved = (await persistHandoff(f.storage, due)).state.handoff;
  assert.deepEqual(await f.run(due), { status: 'approval-held', id: reserved.id });
  assert.equal(f.recorded.length, 0);
  assert.equal(f.state().handoff, undefined);
  assert.equal((await f.run(due + 1, [f.first])).status, 'awaiting-receipt');
  assert.equal(f.recorded[0].id, reserved.id);
});

test('revocation suspends an uncertain reservation without stopping another eligible batch', async t => {
  const f = approvalHandoffFixture(t);
  await f.run(start, [f.first]);
  assert.equal((await f.run(due, [f.first])).status, 'awaiting-receipt');
  const attempted = f.recorded[0];
  const later = due + 300_000;
  assert.deepEqual(await f.run(later, [f.second]), { status: 'approval-held', id: attempted.id });
  assert.equal(f.recorded.length, 1);
  assert.equal(f.state().deferredHandoffs[attempted.id].suspendedAttempts.count, 1);
  assert.equal(f.state().records['images:shared:first'].approvalHeld, true);
  assert.equal((await f.run(later + 300_000, [f.second])).status, 'queued');
  assert.equal(f.recorded[1].materials[0].id, 'second');
  assert.equal((await f.run(later + 300_001, [f.first, f.second])).status, 'awaiting-receipt');
  assert.equal(f.recorded[2].id, attempted.id);
  assert.equal(f.state().handoffAttempts.count, 2);
});

test('a receipt found after revocation records the earlier handoff without sending it again', async t => {
  const f = approvalHandoffFixture(t);
  await f.run(start, [f.first]);
  await f.run(due, [f.first]);
  const attempted = f.recorded[0];
  await f.run(due + 1, []);
  f.receipts.set(attempted.id, attempted);
  assert.deepEqual(await f.run(due + 2, []), { status: 'queued', id: attempted.id });
  assert.equal(f.recorded.length, 1);
  assert.equal(f.state().records['images:shared:first'].status, 'queued');
  assert.equal(f.state().records['images:shared:first'].approvalHeld, true);
});


test('a replacement of a queued image waits until exact prior target is in main and is idempotent', t => {
  const r=fixture(t), path='inbox/one.webp', target='bank/one.webp';
  const first=r.commit({[path]:'old'});
  const oldBlob=r.git('rev-parse',first+':'+path);
  let state=simulate(initialState(),r,first,[image(path,'one','old',target)]);
  state=recordOutcome(state,'images:shared:one',{type:'queued',packageId:'old-batch'},due);
  const second=r.commit({[path]:'new'});
  const freshBlob=r.git('rev-parse',second+':'+path);
  const fresh={...image(path,'one','new',target),before:oldBlob,blob:freshBlob};
  const held=simulate(state,r,second,[fresh],due+1);
  assert.equal(held.records['images:shared:one'].blob,oldBlob);
  assert.equal(Object.values(held.rejected).at(-1).reason,'stable-id-conflict');
  const third=r.commit({[target]:'old'});
  const replaced=simulate(held,r,third,[fresh],due+2);
  assert.equal(replaced.records['images:shared:one'].blob,freshBlob);
  assert.equal(replaced.records['images:shared:one'].status,'pending');
  assert.deepEqual(simulate(replaced,r,third,[fresh],due+3),replaced);
});
