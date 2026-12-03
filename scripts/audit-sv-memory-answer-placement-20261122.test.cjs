#!/usr/bin/env node
"use strict";
// Isolated source-only regression. This does not approve TTS, images, Vitest,
// integration into playableSoundRounds, mobile layouts or deployment.
const assert = require("node:assert/strict");
const {readFileSync} = require("node:fs");
const {join} = require("node:path");
const root = join(__dirname, "..");
const load = name => JSON.parse(readFileSync(join(root,"src/content/soundPlay",name),"utf8")).entries;
const first = load("sv-memory-next50-draft.json");
const second = load("sv-memory-next50b-20261122-draft.json");
const group = (entries, level) => entries.filter(e => e.difficulty === level);
const positions = entries => entries.reduce((a,e) => { a[e.choices.indexOf(e.correctAnswer)]++; return a; }, [0,0,0]);
assert.equal(first.length,50);
assert.equal(second.length,50);
// The static source should not teach a predictable answer button when later
// activated through any path; runtime deck shuffling provides another safeguard.
assert.deepEqual(positions(group(first,"hard")),[4,3,3]);
assert.deepEqual(positions(group(second,"medium")),[7,7,6]);
assert.deepEqual(positions(group(second,"hard")),[4,3,3]);
const all = [...first,...second];
const placement = positions(all);
assert(placement.every(n => n >= 30 && n <= 36), "All answer buttons must remain reasonably balanced");
const seenIds = new Set(), seenSpokenSets = new Set();
for (const e of all) {
  assert(!seenIds.has(e.id), "Duplicate id: "+e.id); seenIds.add(e.id);
  const key = [...e.spokenSequence].sort((a,b)=>a.localeCompare(b,"sv")).join("|");
  assert(!seenSpokenSets.has(key), "Duplicate task: "+e.id); seenSpokenSets.add(key);
  assert.equal(e.spokenSequence[e.correctPosition], e.correctAnswer);
  assert.equal(e.choices.length,3);
  assert.equal(new Set(e.choices).size,3);
  assert.equal(e.choices.filter(w=>w===e.correctAnswer).length,1);
  assert.deepEqual(e.pictureChoices.map(p=>p.word), e.choices, "Picture/choice order: "+e.id);
  assert.equal(new Set(e.pictureChoices.map(p=>p.picture)).size,3);
  assert.deepEqual(new Set(e.distractorReview.map(d=>d.word)),
    new Set(e.choices.filter(w=>w!==e.correctAnswer)), "Reviewed wrong choices: "+e.id);
  assert.equal(e.spokenPrompt, e.visibleQuestion+" "+e.spokenSequence.join(". ")+".");
  assert.equal(e.playable,false);
  assert.equal(e.audiblePronunciationAccepted,false);
  assert.equal(e.childPictureAccepted,false);
}
assert.equal(seenSpokenSets.size,100);
console.log("100 distinct Swedish memory source tasks: 100/100 QA; all choices, pictures and distractors aligned; 0 activated. Answer positions:", placement.join("/"));
