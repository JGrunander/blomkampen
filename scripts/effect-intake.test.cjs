'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { add, serializeAudio } = require('./effect-intake.cjs');
const hash = text => createHash('sha256').update(text).digest('hex');
const row = { clip: 'harp', symbol: '🎼', sv: 'Harpa', en: 'Harp', distractors: ['dog', 'train'], alike: ['piano'], approved: '2026-12-26' };
const files = { 'spel/effekter/dog.mp3': 'dog', 'spel/effekter/harp.mp3': 'harp' };
const base = { approved: [row], game: [], audio: { sources: [{ commit: 'a'.repeat(40), files: [{ effect: 'dog', path: 'spel/effekter/dog.mp3', sha256: hash('dog') }] }] },
  recording: file => files[file] ? Buffer.from(files[file]) : null, hasPicture: () => true, commit: 'b'.repeat(40) };

test('a sound needs a yes, a recording and a picture', () => {
  const done = add(base);
  assert.deepEqual([done.added, done.audio.sources[0].commit, done.audio.sources[0].files.length, done.game[0].sv], [['harp'], 'b'.repeat(40), 2, 'Harpa']);
  const waits = add({ ...base, hasPicture: () => false });
  assert.deepEqual([waits.added, waits.waiting, waits.audio], [[], ['harp saknar bild'], base.audio]);
  assert.throws(() => add({ ...base, approved: [{ ...row, approved: undefined }] }), /Incomplete/);
});
test('sounds already in the game are left alone, and must not have changed', () => {
  assert.deepEqual(add({ ...base, approved: [{ ...row, clip: 'dog' }] }).added, []);
  assert.throws(() => add({ ...base, recording: () => Buffer.from('other') }), /has changed/);
});
test('keeps the layout of the list', () => {
  const text = fs.readFileSync(path.join(__dirname, '../content/audio/private-audio.json'), 'utf8');
  assert.equal(serializeAudio(JSON.parse(text)), text);
});
