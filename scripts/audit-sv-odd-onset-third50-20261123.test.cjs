const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const bank = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/content/soundPlay/sv-odd-onset-third50-20261123-draft.json'), 'utf8'));
const initial = word => Array.from(word.toLocaleLowerCase('sv'))[0];

const soundSource = fs.readFileSync(path.join(__dirname, '../src/content/swedishSoundPlayWords.ts'), 'utf8');
const sourceWords = soundSource.slice(soundSource.indexOf('export const soundPlayWords'), soundSource.indexOf('export const soundPlayPictures'));
const pictures = new Map();
for (const match of sourceWords.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"/g)) pictures.set(match[1], match[2]);
for (const [word, picture] of JSON.parse(fs.readFileSync(path.join(__dirname, '../src/content/swedishListeningPictures.json'), 'utf8'))) pictures.set(word, picture);

test('50 isolated source rows retain all release gates', () => {
  assert.equal(bank.entries.length, 50);
  assert.equal(bank.meta.playableTasksAdded, 0);
  assert.equal(new Set(bank.entries.map(e => e.id)).size, 50);
  for (const e of bank.entries) {
    assert.equal(e.playable, false);
    assert.equal(e.nativePhonologyAccepted, false);
    assert.equal(e.audiblePronunciationAccepted, false);
    assert.equal(e.childPictureAccepted, false);
    assert.equal(e.pictureRightsAccepted, false);
  }
});

test('shared onset word pairs and unordered trios are unique in the block', () => {
  const pair = e => [...e.sharedWords].sort().join('|');
  const trio = e => [...e.spokenSequence].sort().join('|');
  assert.equal(new Set(bank.entries.map(pair)).size, 50);
  assert.equal(new Set(bank.entries.map(trio)).size, 50);
});

test('two words begin with one sound and the third has an explicit contrasting sound', () => {
  for (const e of bank.entries) {
    assert.equal(e.sharedWords.length, 2);
    assert.equal(e.spokenSequence.length, 3);
    assert.equal(new Set(e.spokenSequence).size, 3);
    const same = e.sharedInitialSoundIPA.slice(1, -1);
    const odd = e.oddInitialSoundIPA.slice(1, -1);
    assert.notEqual(same, odd);
    assert(e.sharedWords.every(w => initial(w) === same));
    assert.equal(initial(e.correctAnswer), odd);
    assert(e.spokenSequence.includes(e.correctAnswer));
  }
});

test('all three answer pictures are from the existing bank and visually distinguishable by icon', () => {
  for (const e of bank.entries) {
    assert.equal(e.choices.length, 3);
    assert.equal(new Set(e.choices).size, 3);
    assert.equal(e.pictureChoices.length, 3);
    assert.equal(new Set(e.pictureChoices.map(x => x.picture.replace(/\uFE0F/g, ''))).size, 3);
    assert(e.pictureChoices.every(x => x.picture === pictures.get(x.word)));
    assert.equal(e.choices.filter(x => x === e.correctAnswer).length, 1);
  }
});

test('odd word rotates across the three spoken positions', () => {
  const counts = [0, 0, 0];
  for (const e of bank.entries) counts[e.spokenSequence.indexOf(e.correctAnswer)]++;
  assert(counts.every(n => n >= 15));
});
