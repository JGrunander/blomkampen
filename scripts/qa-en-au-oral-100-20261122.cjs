#!/usr/bin/env node
"use strict";
// Source-only validation. This does NOT certify Australian pronunciation,
// React gameplay, TTS, images, Vitest or Cloudflare deployment.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");
const data = JSON.parse(read("src/content/soundPlay/en-AU-oral-100-20261122-draft.json"));
const source = JSON.parse(read("src/content/englishListeningPath.json"));
const expansion = read("src/content/englishListeningExpansion20261112.ts");
assert.equal(data.locale,"en-AU");
assert.equal(data.entries.length,100);
assert.equal(data.counts.newPlayable,0);
assert.equal(data.counts.newMedia,0);
const oldSentence = new Set(source.sentences.map(([s]) => s.toLowerCase()));
const oldSyllable = new Set(source.syllables.map(([s]) => s.toLowerCase()));
for(const match of expansion.matchAll(/^\s*"([^"]+)",\s*$/gm)) {
  oldSentence.add(match[1].toLowerCase());
  oldSyllable.add(match[1].toLowerCase());
}
const seenIds = new Set(), seenSentence = new Set(), seenSyllable = new Set();
const distSentence = {}, distSyllables = {};
for(const e of data.entries) {
  assert.equal(typeof e.id,"string");
  assert(!seenIds.has(e.id),"Duplicate ID "+e.id);
  seenIds.add(e.id);
  assert.equal(e.playable,false);
  assert.equal(e.nativeSpeechApproved,false);
  assert(Number.isInteger(e.answerCount)&&e.answerCount>=1);
  if(e.mode==="sentence") {
    assert.equal(e.spokenWords.join(" "),e.text);
    assert.equal(e.spokenWords.length,e.answerCount);
    assert(!seenSentence.has(e.text.toLowerCase()),"Duplicate sentence "+e.text);
    assert(!oldSentence.has(e.text.toLowerCase()),"Active sentence conflict "+e.text);
    seenSentence.add(e.text.toLowerCase());
    distSentence[e.answerCount]=(distSentence[e.answerCount]||0)+1;
  } else {
    assert.equal(e.mode,"syllables");
    assert.equal(e.spokenSyllables.join(""),e.text);
    assert.equal(e.spokenSyllables.length,e.answerCount);
    assert(!seenSyllable.has(e.text.toLowerCase()),"Duplicate syllable word "+e.text);
    assert(!oldSyllable.has(e.text.toLowerCase()),"Active syllable conflict "+e.text);
    seenSyllable.add(e.text.toLowerCase());
    distSyllables[e.answerCount]=(distSyllables[e.answerCount]||0)+1;
  }
}
assert.equal(seenSentence.size,50);
assert.equal(seenSyllable.size,50);
assert.deepEqual(distSentence,{"2":10,"3":10,"4":10,"5":10,"6":10});
assert.deepEqual(distSyllables,{"1":10,"2":20,"3":15,"4":5});
console.log("PASS: 100 unactivated en-AU oral source candidates; 50 sentences and 50 clap words; no exact collisions with English main sources. Actual voice/pedagogical/device acceptance remains OPEN.");
