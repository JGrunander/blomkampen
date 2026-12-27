#!/usr/bin/env node
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const bankPath = path.join(root, 'src/content/soundPlay/en-AU-rhyme-101-150-20261123-draft.json');
const imagePath = process.env.SOUND_PLAY_IMAGE_FILE || path.join(root, 'src/content/englishSoundPlayPictures.json');
const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
const images = JSON.parse(fs.readFileSync(imagePath, 'utf8'));

const knownPairs = [
  'hat|cat','tree|bee','goat|boat','car|star','chair|bear','fog|frog','cake|snake','stair|pear','light|kite','clock|sock','dish|fish','spoon|moon','rose|nose','coat|goat','wig|pig','fox|box','king|ring','truck|duck','tail|whale','door|four','seal|wheel','lock|rock','feet|seat','hook|book',
  'mat|cat','pat|bat','flat|rat','big|pig','zip|ship','log|dog','clog|frog','hen|pen','boat|coat','bell|shell','pail|snail','tale|whale','zoom|broom','look|book','cook|hook','sigh|pie','fly|eye','roar|door','luck|duck','far|star','free|bee','sea|key','float|boat','thief|leaf','mouse|house','house|mouse','sing|ring','king|wing','box|fox','floor|four','june|moon','south|mouth','loud|cloud','wild|child','pool|school',
  'cat|hat','dog|frog','sun|bun','boat|goat','fish|dish','cake|snake','bee|tree','sock|clock','ball|wall','rain|train','mouse|house','chair|bear','kite|light','moon|spoon','duck|truck','hen|pen','map|cap','coat|boat','sheep|jeep','gate|plate','king|ring','toes|rose','star|car','nose|rose','bell|shell','nest|vest','sand|hand','frog|log','plane|train','peach|beach',
];

const pairKey = row => `${row.spokenCue.toLowerCase()}|${row.answer.toLowerCase()}`;
const unorderedKey = row => [row.spokenCue.toLowerCase(), row.answer.toLowerCase()].sort().join('|');
const knownDirectional = new Set(knownPairs);
const knownUnordered = new Set(knownPairs.map(value => value.split('|').sort().join('|')));

function validate(source) {
  const errors = [];
  const ids = new Set();
  const cues = new Set();
  const answers = new Set();
  const pairs = new Set();
  const positions = [0, 0, 0];
  for (const row of source.items || []) {
    if (ids.has(row.id)) errors.push(`duplicate id ${row.id}`);
    ids.add(row.id);
    const cue = row.spokenCue?.toLowerCase();
    const answer = row.answer?.toLowerCase();
    if (cues.has(cue)) errors.push(`duplicate cue ${row.id}`);
    cues.add(cue);
    if (answers.has(answer)) errors.push(`duplicate answer ${row.id}`);
    answers.add(answer);
    if (pairs.has(pairKey(row))) errors.push(`duplicate pair ${row.id}`);
    pairs.add(pairKey(row));
    if (knownDirectional.has(pairKey(row)) || knownUnordered.has(unorderedKey(row))) errors.push(`known pair collision ${row.id}`);
    if (row.language !== 'en-AU' || row.variant !== 'rhyme') errors.push(`bad locale or mode ${row.id}`);
    if (row.spokenPrompt !== `What rhymes with ${row.spokenCue}?`) errors.push(`bad prompt ${row.id}`);
    if (!row.phoneticFocus || !row.editorialAssessment?.includes(' ')) errors.push(`missing assessment ${row.id}`);
    if (!row.answerExplanation?.includes(row.spokenCue) || !row.answerExplanation?.includes(row.answer)) errors.push(`generic explanation ${row.id}`);
    if (!row.distractorReason?.includes(row.phoneticFocus)) errors.push(`missing distractor reason ${row.id}`);
    if (!Array.isArray(row.options) || row.options.length !== 3 || new Set(row.options).size !== 3 || row.options[row.correctIndex] !== row.answer) errors.push(`wrong options ${row.id}`);
    if (![0, 1, 2].includes(row.correctIndex)) errors.push(`bad correctIndex ${row.id}`); else positions[row.correctIndex] += 1;
    if (row.pictureKeys?.join('|') !== row.options?.join('|') || row.options.some(word => !images[word]) || new Set(row.options.map(word => images[word])).size !== 3) errors.push(`missing or duplicated picture ${row.id}`);
    if (row.playable !== false || row.nativeSpeechApproved !== false || row.actualTtsVerified !== false || row.childPictureApproved !== false || row.deviceBrowserVerified !== false) errors.push(`unverified exercise activated ${row.id}`);
  }
  if (source.items?.length !== 50) errors.push('expected 50 items');
  if (positions.join('|') !== '17|17|16') errors.push(`unbalanced positions ${positions.join('|')}`);
  return errors;
}

test('50 source candidates are unique, structurally complete and still inactive', () => {
  assert.deepEqual(validate(bank), []);
  assert.deepEqual(bank.items.map(row => Number(row.id.slice(-3))), Array.from({ length: 50 }, (_, index) => index + 101));
});

test('all picture keys exist in the pinned English bank and use three distinct symbols', () => {
  for (const row of bank.items) {
    assert.ok(row.options.every(word => images[word]), row.id);
    assert.equal(new Set(row.options.map(word => images[word])).size, 3, row.id);
  }
});

test('known main, PR 88 and PR 99 pairs are excluded in either direction', () => {
  for (const row of bank.items) {
    assert.equal(knownDirectional.has(pairKey(row)), false, row.id);
    assert.equal(knownUnordered.has(unorderedKey(row)), false, row.id);
  }
});

test('answer positions are balanced 17/17/16', () => {
  assert.deepEqual([0, 1, 2].map(position => bank.items.filter(row => row.correctIndex === position).length), [17, 17, 16]);
});

test('unsafe mutations are rejected', () => {
  const wrong = structuredClone(bank);
  wrong.items[0].correctIndex = 2;
  assert.ok(validate(wrong).some(error => error.startsWith('wrong options')));
  const duplicateId = structuredClone(bank);
  duplicateId.items[1].id = duplicateId.items[0].id;
  assert.ok(validate(duplicateId).some(error => error.startsWith('duplicate id')));
  const missingImage = structuredClone(bank);
  missingImage.items[2].pictureKeys[0] = 'not-a-picture';
  assert.ok(validate(missingImage).some(error => error.startsWith('missing or duplicated picture')));
  const activated = structuredClone(bank);
  activated.items[3].playable = true;
  assert.ok(validate(activated).some(error => error.startsWith('unverified exercise activated')));
  const known = structuredClone(bank);
  known.items[4].spokenCue = 'hat';
  known.items[4].answer = 'cat';
  assert.ok(validate(known).some(error => error.startsWith('known pair collision')));
  const generic = structuredClone(bank);
  generic.items[5].editorialAssessment = '';
  assert.ok(validate(generic).some(error => error.startsWith('missing assessment')));
});

module.exports = { validate };
