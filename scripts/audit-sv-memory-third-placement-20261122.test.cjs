#!/usr/bin/env node
"use strict";
// Source-only regression: does NOT certify speech, pictures, React, browser, or publication.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const root = join(__dirname, "..", "src", "content", "soundPlay");
const read = file => JSON.parse(readFileSync(join(root, file), "utf8")).entries;
const files = [
  "sv-memory-next50-draft.json",
  "sv-memory-next50b-20261122-draft.json",
  "sv-memory-next50c-20261122-draft.json"
];
const [first, second, third] = files.map(read);
const positions = rows => rows.reduce((counts, e) => {
  const i = e.choices.indexOf(e.correctAnswer);
  assert(i >= 0, "Correct answer missing: " + e.id);
  counts[i]++;
  return counts;
}, [0,0,0]);
test("Third memory bank has balanced source button positions by level", () => {
  assert.equal(third.length, 50);
  const expected = {easy:[6,6,8],medium:[6,6,8],hard:[3,4,3]};
  for (const [level, counts] of Object.entries(expected))
    assert.deepEqual(positions(third.filter(e => e.difficulty === level)), counts, level);
  assert.deepEqual(positions(third), [15,16,19]);
});
test("150 memory draft tasks retain unique spoken sets, correct images and withheld acceptance", () => {
  const all = [...first, ...second, ...third];
  assert.equal(first.length,50);
  assert.equal(second.length,50);
  assert.equal(all.length,150);
  const ids = new Set(), sets = new Set();
  for (const e of all) {
    assert(!ids.has(e.id), "Duplicate id: " + e.id); ids.add(e.id);
    const key = [...e.spokenSequence].sort((a,b)=>a.localeCompare(b,"sv")).join("|");
    assert(!sets.has(key), "Duplicate spoken set: " + e.id); sets.add(key);
    assert.equal(e.spokenSequence[e.correctPosition], e.correctAnswer, e.id);
    assert.equal(e.choices.length,3,e.id);
    assert.equal(new Set(e.choices).size,3,e.id);
    assert.equal(e.choices.filter(w=>w===e.correctAnswer).length,1,e.id);
    assert.deepEqual(e.pictureChoices.map(p=>p.word),e.choices,e.id);
    assert.equal(new Set(e.pictureChoices.map(p=>p.picture)).size,3,e.id);
    assert.deepEqual(new Set(e.distractorReview.map(d=>d.word)),new Set(e.choices.filter(w=>w!==e.correctAnswer)),e.id);
    assert.equal(e.spokenPrompt,e.visibleQuestion+" "+e.spokenSequence.join(". ")+".",e.id);
    assert.equal(e.playable,false,e.id);
    assert.equal(e.audiblePronunciationAccepted,false,e.id);
    assert.equal(e.childPictureAccepted,false,e.id);
  }
});
