'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateAudioAsset, validateAudioBatch, speechTarget } = require('./audio-publication-manifest.cjs');

const hash = 'a'.repeat(64);
const effect = {
  id: 'bee', kind: 'effects', scope: 'shared', target: 'src/assets/bornholmslek/ljud/bee.mp3',
  sha256: hash, sourceManifestSha256: 'b'.repeat(64), producer: 'ElevenLabs',
  exerciseId: 'sound-play:object:bee', deliveryAllowed: true,
  deliveryMode: 'public-game-asset', state: 'ready', qa: { passed: true },
};
const speech = {
  id: 'sv-instruction-001', kind: 'speech', scope: 'sv', locale: 'sv-SE',
  target: speechTarget('sv', 'sv-instruction-001'), sha256: hash,
  sourceManifestSha256: 'c'.repeat(64), producer: 'Azure', voice: 'sv-SE-SofieNeural',
  rate: '-15%', text: 'Vad hör du?', exerciseId: 'sound-play:sv:listen:instruction',
  ssml: '<speak><voice name="sv-SE-SofieNeural"><prosody rate="-15%">Vad hör du?</prosody></voice></speak>',
  deliveryAllowed: true, deliveryMode: 'public-game-asset', state: 'ready', qa: { passed: true },
};

test('accepts a source-approved ElevenLabs effect bound to its runtime exercise', () => {
  assert.equal(validateAudioAsset(effect).exerciseId, 'sound-play:object:bee');
  assert.equal(validateAudioAsset({
    ...effect, id: 'bicycle_bell',
    target: 'src/assets/bornholmslek/ljud/bicycle_bell.mp3',
    exerciseId: 'sound-play:object:bicycle_bell',
  }).id, 'bicycle_bell');
});

test('accepts Swedish Azure metadata and English only at Sonia -35%', () => {
  assert.equal(validateAudioAsset(speech).locale, 'sv-SE');
  const english = {
    ...speech, id: 'en-instruction-001', scope: 'en', locale: 'en-GB',
    target: speechTarget('en', 'en-instruction-001'), voice: 'en-GB-SoniaNeural',
    rate: '-35%', exerciseId: 'sound-play:en:listen:instruction',
    ssml: '<speak><voice name="en-GB-SoniaNeural"><prosody rate="-35%">What can you hear?</prosody></voice></speak>',
  };
  assert.equal(validateAudioAsset(english).rate, '-35%');
  assert.throws(() => validateAudioAsset({
    ...english, rate: '-25%',
    ssml: '<speak><voice name="en-GB-SoniaNeural"><prosody rate="-25%">What can you hear?</prosody></voice></speak>',
  }), /Sonia -35%/);
});

test('rejects unapproved assets, mismatched exercise targets, and ambiguous package IDs', () => {
  assert.throws(() => validateAudioAsset({ ...effect, deliveryMode: 'private-build-only' }), /not explicitly approved/);
  assert.throws(() => validateAudioAsset({ ...effect, exerciseId: 'sound-play:object:cat' }), /supported game exercise/);
  assert.throws(() => validateAudioAsset({ ...speech, locale: 'en-GB' }), /language and locale/);
  assert.throws(() => validateAudioBatch([effect, effect]), /duplicate identities/);
});
