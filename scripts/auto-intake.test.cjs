'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { finishedOrders, hasTransparency, orderedPictures, prepare, reviewPictures, soundPlan, wantedSounds } = require('./auto-intake.cjs');
const { reviewProblem } = require('./content-publication.cjs');
const { readableClue } = require('./voice-intake.cjs');

const list = ['| Nr | Filnamn | Motiv | Status |', '|---:|---|---|---|',
  '| 58 | spraklekar-surfboard | surfboard (engelska, till Sätt ihop ord) | BESTÄLLD 26/12 |',
  '| 80 | spraklekar-dish-rack | dish rack (engelska, till Sätt ihop ord) | BESTÄLLD 26/12 |',
  '| 198 | spraklekar-ship-horn | Ett stort fartyg med ljudstreck vid skorstenen | BESTÄLLD 27/12 **FÖRST**: till ljud i L02 |',
  '| 57 | spraklekar-door-open | Dörr som står på glänt | UTGÅR. Behövs inte |'].join('\n');
const real = fs.readFileSync(path.join(__dirname, '../src/assets/bornholmslek/bildbank/spraklekar-wolf.webp'));

test('reads what is ordered, and which word each picture belongs to', () => {
  assert.deepEqual([...orderedPictures(list)], [['surfboard', { en: 'surfboard' }], ['dish-rack', { en: 'dish rack' }], ['ship-horn', {}]]);
  const both = '| 240 | spraklekar-key | nyckel (svenska), key (engelska): En ensam nyckel | BESTÄLLD 27/12 ny stil |';
  assert.deepEqual([...orderedPictures(both)], [['key', { sv: 'nyckel', en: 'key' }]]);
});
test('every picture in the game is transparent, and a picture without it is stopped', () => {
  assert.equal(hasTransparency(real), true);
  const opaque = Buffer.from(real);
  if (opaque.toString('latin1', 12, 16) === 'VP8L') opaque.writeUInt32LE((opaque.readUInt32LE(21) & ~(1 << 28)) >>> 0, 21); else opaque[20] &= ~0x10;
  assert.equal(hasTransparency(opaque), false);
  const found = [{ id: 'surfboard', bytes: real }, { id: 'ship-horn', bytes: real }, { id: 'something', bytes: real }, { id: 'dish-rack', bytes: opaque }];
  const input = { found, ordered: orderedPictures(list), links: { sv: {}, en: {} }, bankWords: { sv: new Set(), en: new Set() } };
  assert.deepEqual(reviewPictures(input), { words: { 1: { en: 'surfboard' }, 2: {} }, refused: { 3: 'står inte på bildlistan', 4: 'saknar genomskinlig bakgrund' } });
  assert.equal(reviewPictures({ ...input, bankWords: { sv: new Set(), en: new Set(['surfboard']) } }).refused[1], 'ordet har redan en bild');
});
test('waits while another package is open, and touches nothing', async () => {
  const pull = { number: 7, draft: false, head: { ref: 'innehall-klart/x', repo: { full_name: 'JGrunander/blomkampen' } }, base: { ref: 'main' } };
  const never = () => { throw Error('should not be used'); };
  assert.deepEqual(await prepare({ read: async () => [pull], write: never, push: never }, never), { state: 'a-package-is-already-waiting', pr: 7 });
});
test('fetches recordings only when the last clip of an order exists', async () => {
  const order = (id, voice) => ({ orderId: id, clips: [{ id: id + '-1', voice }, { id: id + '-2', voice }] }), asked = [];
  const io = { archiveHas: async file => { asked.push(file); return file.includes('sv-SE'); } };
  assert.deepEqual(await finishedOrders(io, [order('a', 'sofie'), order('b', 'sonia')]), ['a']);
  assert.deepEqual(asked, ['azure/sv-SE/a-2.json', 'azure/en-GB/b-2.json']);
});
test('the automatic reviewer is never enough for language', () => {
  const problem = kind => reviewProblem({ packages: [] }, { version: 1, packages: [{ package: 'x', kind, reviewer: 'automatisk', reviewedAt: '2026-12-27' }] });
  assert.deepEqual(['pictures', 'voice', 'voice-order'].map(problem), [null, null, null]);
  for (const kind of [undefined, 'effects', 'words', 'exercises']) assert.equal(problem(kind), 'incomplete-review');
});
test('a voice is ordered only for Latin letters', () => {
  assert.equal(readableClue('Det här ordet är “tre” på 100 %.'), true);
  for (const text of ['слово', '这个词', 'Ordet は här', '한국어']) assert.equal(readableClue(text), false);
});
test('a sound gets the same level as the others, or waits', () => {
  assert.deepEqual(soundPlan({ seconds: 3, lufs: -20.1, peak: -9 }), { gain: 0 });
  assert.deepEqual(soundPlan({ seconds: 3, lufs: -26, peak: -15 }), { gain: 6 });
  assert.deepEqual(soundPlan({ seconds: 3, lufs: -20, peak: -3 }), { gain: -1.5 });
  assert.match(soundPlan({ seconds: 3, lufs: -30, peak: -5 }).problem, /ojämn/);
  assert.match(soundPlan({ seconds: 0.8, lufs: -20, peak: -9 }).problem, /längd/);
  assert.match(soundPlan({ seconds: 3, lufs: NaN, peak: -9 }).problem, /mäta/);
});
test('only sounds with the yes of the owner and a picture are fetched', () => {
  const audio = { sources: [{ files: [{ effect: 'dog' }, { text: 'hej' }] }] }, approved = [{ clip: 'dog', approved: 'x' }, { clip: 'harp', approved: 'x' }, { clip: 'bear' }, { clip: 'seal', approved: 'x' }];
  assert.deepEqual(wantedSounds({ approved, audio, hasPicture: clip => clip !== 'seal' }), ['harp']);
});
test('only the clock starts it, and the keys are the ones that already exist', () => {
  const workflow = fs.readFileSync(path.join(__dirname, '../.github/workflows/central-publication-live.yml'), 'utf8');
  const job = workflow.slice(workflow.indexOf('  prepare-package:'), workflow.indexOf('  verify-production:'));
  assert.match(job, /github\.event_name != 'workflow_run'/);
  assert(!/permissions:/.test(job));
  assert.deepEqual([...job.matchAll(/secrets\.(\w+)/g)].map(match => match[1]), ['BLOMKAMPEN_PUBLICATION_TOKEN', 'BLOMKAMPEN_AUDIO_TOKEN', 'BLOMKAMPEN_CHECKPOINT_TOKEN']);
});
