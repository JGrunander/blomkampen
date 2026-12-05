// Source-only audit. Verifies *effective* picture mapping, not audio, IPA correctness or gameplay.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const candidates = JSON.parse(fs.readFileSync(path.join(root, "src/content/soundPlay/sv-phoneme-50-candidates-20261118.json"), "utf8"));
const listening = fs.readFileSync(path.join(root, "src/content/swedishListeningPath.ts"), "utf8");
const words = fs.readFileSync(path.join(root, "src/content/swedishSoundPlayWords.ts"), "utf8");
const extraPictures = JSON.parse(fs.readFileSync(path.join(root, "src/content/swedishListeningPictures.json"), "utf8"));

// The complete soundPlayWords file also contains rounds and rhyme pairs. Do not
// match those unrelated arrays as [word,picture] pairs. The runtime uses:
// Object.fromEntries([...soundPlayWords.map(([word,picture])=>[word,picture]), ...listeningPictures])
const wordBank = words.split("export const soundPlayWords:")[1]?.split("\n];")[0];
assert.ok(wordBank, "Missing soundPlayWords bank");
const sourcePictures = [...wordBank.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"(?:\s*,\s*"[^"]*")?\s*\]/g)]
  .map(match => [match[1], match[2]]);
assert.ok(sourcePictures.length >= 300, "Incomplete source picture extraction");
assert.ok(Array.isArray(extraPictures), "Expected listening picture pairs");
const pictureMap = new Map([...sourcePictures, ...extraPictures]);
const phonemeBlock = listening.split("  phonemes: [")[1]?.split("\n  ],\n  compounds:")[0];
assert.ok(phonemeBlock, "Missing active phoneme bank");
const recorded = [...phonemeBlock.matchAll(/\["Vilket ord bildar ljuden\?",\s*"([^"]+)"/g)].map(match => match[1]);

let assertions = 5;
assert.equal(recorded.length, candidates.existingRecordedTargets.length);
assert.equal(candidates.tasks.length, candidates.newUnrecordedSourceCandidates);
const targets = new Set(recorded), ids = new Set();
for (const task of candidates.tasks) {
  assert.ok(!ids.has(task.id), "Duplicate source ID: " + task.id); ids.add(task.id); assertions++;
  assert.ok(!targets.has(task.targetWord), "Duplicate sound target: " + task.targetWord); targets.add(task.targetWord); assertions++;
  assert.ok(task.phonemeSequenceIPA.length >= 2, "Missing proposed segments: " + task.id); assertions++;
  assert.equal(task.distractors.length, 2, "Exactly two distractors required"); assertions++;
  const names = [task.targetWord, ...task.distractors];
  assert.equal(new Set(names).size, 3, "Duplicate answer names: " + task.id); assertions++;
  const icons = names.map(name => pictureMap.get(name));
  assert.ok(icons.every(Boolean), "Unknown picture: " + task.id); assertions++;
  assert.equal(new Set(icons).size, 3, "Two choices share one picture: " + task.id); assertions++;
  assert.ok(icons.every(icon => /\p{Extended_Pictographic}/u.test(icon)), "Not a picture glyph: " + task.id); assertions++;
  assert.equal(task.recordingClip, null, "Unverified clip may not be enabled"); assertions++;
  assert.equal(task.recordingVerified, false); assertions++;
  assert.equal(task.localPronunciationVerified, false); assertions++;
  assert.equal(task.childPictureVerified, false); assertions++;
  assert.equal(task.editableSourceOnly, true); assertions++;
}
assert.equal(targets.size, candidates.existingRecordedTargets.length + candidates.tasks.length); assertions++;
console.log(JSON.stringify({
  assertions, existingRecordedTargets: recorded.length, sourceCandidates: candidates.tasks.length,
  sourcePictureWords: sourcePictures.length, extraPictureWords: extraPictures.length,
  uniqueProposedAnswerPictures: new Set(candidates.tasks.map(task => pictureMap.get(task.targetWord))).size,
  playingAdded: 0, pendingRecordings: candidates.tasks.length,
  warning: "Source pictographs verified for uniqueness, but not independently accepted by children; IPA, native audio and in-device gameplay unverified"
}));
