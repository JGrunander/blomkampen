#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const file=path.resolve(__dirname,"../src/content/soundPlay/sv-remove-part-next50c-20261122-draft.json");
const d=JSON.parse(fs.readFileSync(file,"utf8")),seen=new Set();
assert.equal(d.entries.length,50);assert.equal(d.meta.importedIntoRuntime,false);assert.equal(d.meta.newPlayableTasks,0);
for(const row of d.entries){
 assert(!seen.has(row.compoundWord));seen.add(row.compoundWord);
 assert(row.compoundWord.startsWith(row.removedPart)&&row.compoundWord.slice(row.removedPart.length)===row.correctAnswer || row.compoundWord.endsWith(row.removedPart)&&row.compoundWord.slice(0,-row.removedPart.length)===row.correctAnswer);
 assert.equal(new Set(row.choices).size,3);
 assert.equal(row.choices.filter(x=>x===row.correctAnswer).length,1);
 assert.equal(new Set(row.pictureChoices.map(x=>x.picture)).size,3);
 assert.deepEqual(row.pictureChoices.map(x=>x.word),row.choices);
 assert.equal(row.playable,false);assert.equal(row.nativeSpeechApproved,false);assert.equal(row.childPictureAccepted,false);
 assert.equal(row.distractorReview.length,2);
 assert(!row.visibleQuestion.includes(row.correctAnswer));
}
console.log("50 source-only Swedish removal candidates: structural checks passed; 0 playable.");
