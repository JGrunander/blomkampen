'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { audioEvidence, playbackSamples, validAudioReceipt, origin, routesForAudio } =
  require('./central-audio-production.cjs');

const sha = value => value.repeat(40);
const digest = value => value.repeat(64);

function packageFixture() {
  const assets = [
    { id: 'sv-word-a', kind: 'speech', scope: 'sv', target: 'src/assets/a.mp3',
      sha256: digest('a'), exerciseId: 'word:sv:ett' },
    { id: 'sv-word-b', kind: 'speech', scope: 'sv', target: 'src/assets/b.mp3',
      sha256: digest('b'), exerciseId: 'hint:sv:två' },
    { id: 'sv-practice', kind: 'speech', scope: 'sv', target: 'src/assets/d.mp3',
      sha256: digest('d'), exerciseId: 'word-practice:legacy.sv.0001:clue:sv' },
    { id: 'bird-call', kind: 'effects', scope: 'shared', target: 'src/assets/c.mp3',
      sha256: digest('c'), exerciseId: 'sound-play:object:bird-call' },
  ];
  const files = [];
  const materialEvidence = assets.map((asset, index) => {
    const sidecarSha = sha(String(index + 4));
    files.push({ path: asset.target, before: null, after: sha(String(index + 1)) });
    files.push({ path: asset.target + '.manifest.json', before: null, after: sidecarSha });
    const audioMetadata = {
      ...asset, sourceManifestSha256: digest(String((index + 7) % 9 + 1)),
    };
    return { ...asset, audioMetadata };
  });
  const item = {
    pr: 900, head: sha('8'), contentIds: assets.map(row =>
      [row.kind, row.scope, row.id].join(':')),
    integrationManifest: { kind: 'file-delta', files }, materialEvidence,
  };
  const audio = audioEvidence(item);
  item.production = {
    kind: 'audio-game-production', pr: item.pr, head: item.head, merge: sha('9'),
    servedBefore: sha('9'), servedAfter: sha('9'), contentIds: item.contentIds,
    audio, runId: 123,
    probes: audio.flatMap(row => routesForAudio(row).map(route => ({
      id: row.id, route, commit: sha('9'), exerciseId: row.exerciseId,
      sha256: row.sha256, servedSha256: row.sha256, played: true,
      src: origin + '/' + row.id + '.mp3',
    }))),
  };
  return item;
}

test('production playback covers every clip on every route that supports its exercise', () => {
  const item = packageFixture();
  assert.equal(playbackSamples(audioEvidence(item)).length, 4);
  assert.equal(item.production.probes.length, 5);
  assert.equal(validAudioReceipt(item), true);
});

test('production receipt is invalid when any package clip lacks a real-playback probe', () => {
  const item = packageFixture();
  item.production.probes.pop();
  assert.equal(validAudioReceipt(item), false);
});

test('production receipt rejects playback for a different exercise or served bytes', () => {
  const item = packageFixture();
  item.production.probes[0].exerciseId = 'hint:sv:annan';
  assert.equal(validAudioReceipt(item), false);
  const other = packageFixture();
  other.production.probes[0].servedSha256 = digest('f');
  assert.equal(validAudioReceipt(other), false);
});
