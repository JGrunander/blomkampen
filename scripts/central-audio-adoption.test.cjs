'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const test = require('node:test');
const { adoptAudioPackage } = require('./central-audio-adoption.cjs');
const { speechTarget } = require('./audio-publication-manifest.cjs');

const hash = (algorithm, bytes) => createHash(algorithm).update(bytes).digest('hex');
const blob = value => {
  const bytes = Buffer.from(value);
  return {
    sha: hash('sha1', Buffer.concat([Buffer.from('blob ' + bytes.length + '\0'), bytes])),
    content: bytes.toString('base64'), encoding: 'base64',
  };
};
const fence = value => '```json\n' + JSON.stringify(value) + '\n```';

function fixture({ badSourceHash = false, foreign = false, extraFile = false, draft = true, archive = false, rejectedSibling = false,
  approvalPatch = {},
  priorPackages = [] } = {}) {
  const base = '1'.repeat(40), head = '2'.repeat(40);
  const baseTree = '3'.repeat(40), headTree = '4'.repeat(40);
  const repo = 'JGrunander/blomkampen';
  const assetId = 'sv_bicycle_bell';
  const approvalPath = 'material-inbox/audio/' + assetId + '.mp3';
  const sourceBytes = Buffer.from('synthetic approved audio bytes');
  const audioBlob = blob(sourceBytes);
  const sha256 = hash('sha256', badSourceHash ? 'different source bytes' : sourceBytes);
  const target = speechTarget('sv', assetId);
  const approval = {
    id: assetId, kind: 'speech', scope: 'sv', locale: 'sv-SE',
    target, sha256, producer: 'Azure', voice: 'sv-SE-SofieNeural', rate: '-15%',
    text: 'ord', ssml: '<speak><voice name="sv-SE-SofieNeural"><prosody rate="-15%">ord</prosody></voice></speak>',
    exerciseId: 'beginner:sv:sv.easy.word-one:clue', deliveryAllowed: true,
    deliveryMode: 'public-game-asset', approved: true, fallback: 'browser speech',
    state: 'ready', qa: { passed: true },
    before: null, manifestBefore: null, path: approvalPath, blob: audioBlob.sha,
    ...(archive && { bankFile: 'nested/word.mp3' }),
    ...approvalPatch,
  };
  const zip = archive ? execFileSync('python3', ['-c',
    'import io,sys,zipfile; b=io.BytesIO(); z=zipfile.ZipFile(b,"w"); z.writestr("nested/word.mp3",sys.stdin.buffer.read()); z.close(); sys.stdout.buffer.write(b.getvalue())'],
  { input: sourceBytes }) : null;
  const zipBlob = archive ? blob(zip) : null;
  const archivePath = 'material-inbox/audio/word.zip';
  const archiveApproval = archive ? { path: archivePath, blob: zipBlob.sha, sha256: hash('sha256', zip),
    root: '.', members: [approval, ...(rejectedSibling
      ? [{ ...approval, id: 'denied', bankFile: 'denied.mp3', deliveryAllowed: false }] : [])] } : null;
  const sourceManifestSha256 = hash('sha256', JSON.stringify(approval));
  const audioMetadata = {
    id: approval.id, kind: approval.kind, scope: approval.scope, locale: approval.locale,
    target, sha256, producer: approval.producer, voice: approval.voice, rate: approval.rate,
    text: approval.text, ssml: approval.ssml, exerciseId: approval.exerciseId,
    sourceManifestSha256,
  };
  const material = { id: approval.id, kind: approval.kind, scope: approval.scope, sha256,
    target, audioMetadata };
  const materials = [material];
  const id = 'asset-intake-' + hash('sha256', JSON.stringify(materials)).slice(0, 32);
  const sidecar = Buffer.from(JSON.stringify({ schemaVersion: 1, ...audioMetadata }, null, 2) + '\n');
  const sidecarBlob = blob(sidecar);
  const evidence = [{
    id: material.id, kind: material.kind, scope: material.scope, sha256: material.sha256,
    target: material.target, audioMetadata,
  }];
  const files = [
    { path: target, before: null, after: audioBlob.sha },
    { path: target + '.manifest.json', before: null, after: sidecarBlob.sha },
  ];
  const sourceEvidence = [{
    id: material.id, kind: material.kind, scope: material.scope, sourceCommit: '5'.repeat(40),
    sourcePath: archive ? archivePath : approvalPath, sourceBlob: archive ? zipBlob.sha : audioBlob.sha,
    member: archive ? approval.bankFile : null,
    sourceArchiveSha256: archive ? archiveApproval.sha256 : null, sourceManifestSha256,
  }];
  const manifest = { id, owner: ':46', state: 'awaiting_qa', base, head,
    contentIds: ['speech:sv:' + assetId], dependsOn: [], integrationManifest: { kind: 'file-delta', files },
    materialEvidence: evidence, sourceEvidence };
  const pull = { state: 'open', merged: false, draft, number: 800, body: fence(manifest),
    head: { ref: 'material-intake/' + id, sha: head, repo: { full_name: foreign ? 'other/blomkampen' : repo } },
    base: { ref: 'main', sha: base, repo: { full_name: repo } } };
  const obj = (path, sha) => ({ path, sha, type: 'blob', mode: '100644' });
  const before = [];
  const after = [obj(target, audioBlob.sha), obj(target + '.manifest.json', sidecarBlob.sha)];
  if (extraFile) after.push(obj('src/unrelated.txt', sidecarBlob.sha));
  const publicData = new Map([
    ['/pulls/800', pull],
    ['/git/commits/' + base, { sha: base, tree: { sha: baseTree } }],
    ['/git/commits/' + head, { sha: head, tree: { sha: headTree }, parents: [{ sha: base }] }],
    ['/git/trees/' + baseTree + '?recursive=1', { sha: baseTree, truncated: false, tree: before }],
    ['/git/trees/' + headTree + '?recursive=1', { sha: headTree, truncated: false, tree: [...before, ...after] }],
    ['/git/blobs/' + audioBlob.sha, audioBlob],
    ['/git/blobs/' + sidecarBlob.sha, sidecarBlob],
  ]);
  const registry = blob(JSON.stringify({ version: 1, approvals: archive ? [] : [approval],
    archives: archive ? [archiveApproval] : [] }));
  const privateData = new Map([
    ['/contents/docs/content-review/material-intake-approvals.json?ref=' + sourceEvidence[0].sourceCommit,
      { type: 'file', sha: registry.sha, encoding: 'base64', content: registry.content }],
    ['/git/blobs/' + audioBlob.sha, audioBlob],
    ...(archive ? [['/git/blobs/' + zipBlob.sha, zipBlob]] : []),
  ]);
  let note = { body: 'Keep heading.\n' + fence({ schemaVersion: 1, packages: priorPackages }) + '\nKeep footer.',
    updated_at: 'before' };
  let writes = 0;
  const input = {
    repositoryName: repo,
    read: async path => path.startsWith('/pulls?') ? [pull] : publicData.get(path),
    readPrivate: async path => privateData.get(path),
    readMain: async () => base,
    readQueue: async () => note,
    writeQueue: async body => { writes++; note = { body, updated_at: 'after' }; },
    preflight: assets => {
      assert.equal(assets.length, 1);
      assert.equal(assets[0].bytes.toString(), sourceBytes.toString());
    },
  };
  return { input, id, note: () => note, writes: () => writes };
}

test('adopts an approved ZIP member', async () => {
  const f = fixture({ archive: true });
  const result = await adoptAudioPackage(f.input);
  assert.equal(result.state, 'audio-adopted-awaiting-qa');
  assert.equal(f.writes(), 1);
});

test('does not adopt a ZIP with a rejected sibling', async () => {
  const f = fixture({ archive: true, rejectedSibling: true });
  const result = await adoptAudioPackage(f.input);
  assert.equal(result.state, 'no-audio-adoption');
  assert.equal(result.rejected[0].reason, 'private-audio-archive-rejected');
  assert.equal(f.writes(), 0);
});

test('does not adopt a source without explicit public delivery approval', async () => {
  for (const approvalPatch of [
    { approved: false }, { deliveryAllowed: false }, { deliveryMode: 'private-build-only' },
  ]) {
    const f = fixture({ approvalPatch });
    const result = await adoptAudioPackage(f.input);
    assert.equal(result.state, 'no-audio-adoption');
    assert.equal(f.writes(), 0);
  }
});

test('adopts an approved audio draft only after private-source, sidecar and exact-delta verification', async () => {
  const f = fixture();
  assert.deepEqual(await adoptAudioPackage(f.input), {
    state: 'audio-adopted-awaiting-qa', id: f.id, pr: 800, count: 1, rejected: [],
  });
  const queue = JSON.parse(f.note().body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.equal(queue.packages[0].state, 'awaiting_qa');
  assert.equal(queue.packages[0].integrationManifest.files.length, 2);
  assert.ok(f.note().body.startsWith('Keep heading.'));
  assert.ok(f.note().body.endsWith('Keep footer.'));
  assert.equal((await adoptAudioPackage(f.input)).state, 'no-audio-adoption');
  assert.equal(f.writes(), 1);
});

for (const [option, reason] of [
  ['badSourceHash', 'private-audio-source-hash-mismatch'],
  ['foreign', 'audio-pull-request-revision-mismatch'],
  ['extraFile', 'unexpected-audio-candidate-file-count'],
  ['draft', 'audio-pull-request-revision-mismatch'],
]) {
  test('does not adopt an audio package with ' + option, async () => {
    const f = fixture({ [option]: option === 'draft' ? false : true });
    const result = await adoptAudioPackage(f.input);
    assert.equal(result.state, 'no-audio-adoption');
    assert.equal(result.rejected[0].reason, reason);
    assert.equal(f.writes(), 0);
  });
}

test('does not overwrite a journal changed during audio source verification', async () => {
  const f = fixture();
  let reads = 0;
  const result = await adoptAudioPackage({ ...f.input, readQueue: async () =>
    ++reads === 1 ? f.note() : { ...f.note(), updated_at: 'changed' } });
  assert.equal(result.state, 'audio-adoption-stale');
  assert.equal(f.writes(), 0);
});

test('defers audio adoption when the canonical queue already has three active packages', async () => {
  const f = fixture({ priorPackages: ['awaiting_qa', 'queued', 'awaiting_live'].map((state, index) => ({
    state, id: 'package-' + index, owner: ':46', pr: index + 1,
    head: 'a'.repeat(40), base: 'b'.repeat(40), contentIds: ['content-' + index],
  })) });
  assert.equal((await adoptAudioPackage(f.input)).state, 'audio-adoption-wip-full');
  assert.equal(f.writes(), 0);
});
