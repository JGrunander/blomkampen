'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, 'src/content/soundPlay', name), 'utf8'));
const count = read('en-AU-sentence-count-20261122-draft.json');
const rhyme = read('en-AU-rhyme-20261122-draft.json');

test('isolated Australian English draft counts, not runtime tasks', () => {
  assert.equal(count.items.length, 100);
  assert.equal(rhyme.items.length, 30);
  assert.equal(new Set(count.items.map(x => x.id)).size, 100);
  assert.equal(new Set(count.items.map(x => x.audioText.toLowerCase())).size, 100);
  assert.equal(new Set(rhyme.items.map(x => x.id)).size, 30);
  assert.equal(new Set(rhyme.items.map(x => x.promptAudio)).size, 30);
  for (const n of [3, 4, 5, 6, 7]) {
    assert.equal(count.items.filter(x => x.expectedCount === n).length, 20);
  }
});

test('each count row has unambiguous written segmentation (not TTS acceptance)', () => {
  for (const x of count.items) {
    assert.equal(x.locale, 'en-AU');
    assert.equal(x.mode, 'sentence');
    assert.equal(x.expectedCount, x.spokenWords.length);
    assert.equal(x.audioText, x.spokenWords.join(' '));
    assert.doesNotMatch(x.audioText, /[-'’0-9]/);
    assert.equal(x.published, false);
    assert.equal(x.audioVerified, false);
    assert.ok(x.id.includes('-' + x.expectedCount + '-'));
    assert.ok(x.spokenWords.every(w => /^[A-Za-z]+$/.test(w)));
  }
});

test('each rhyme row has one candidate answer and two nonidentical distractors', () => {
  for (const x of rhyme.items) {
    assert.equal(x.locale, 'en-AU');
    assert.equal(x.mode, 'rhyme');
    assert.equal(x.promptAudio, x.rhymePair[0]);
    assert.equal(x.answer, x.rhymePair[1]);
    assert.equal(x.distractors.length, 2);
    assert.equal(new Set([x.promptAudio, x.answer, ...x.distractors]).size, 4);
    assert.equal(x.audioVerified, false);
    assert.equal(x.pictureVerified, false);
    assert.equal(x.published, false);
    assert.ok([x.promptAudio, x.answer, ...x.distractors].every(w => /^[a-z]+$/.test(w)));
  }
});
