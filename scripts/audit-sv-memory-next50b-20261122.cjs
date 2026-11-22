#!/usr/bin/env node
"use strict";
// Source-only evidence. This script cannot approve speech or runtime gameplay.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,"..",p),"utf8"));
const first=read("src/content/soundPlay/sv-memory-next50-draft.json"),next=read("src/content/soundPlay/sv-memory-next50b-20261122-draft.json");
const pictures=new Map();
for(const e of first.entries)for(const c of e.pictureChoices) {
 if(pictures.has(c.word))assert.equal(pictures.get(c.word),c.picture);
 pictures.set(c.word,c.picture);
}
const key=a=>[...a].sort((x,y)=>x.localeCompare(y,"sv")).join("\u241f");
const sets=new Set(),ids=new Set(),levels={easy:0,medium:0,hard:0};
assert.equal(first.entries.length,50);assert.equal(next.entries.length,50);
for(const e of [...first.entries,...next.entries]){
 assert(!sets.has(key(e.spokenSequence)),"reordered duplicate "+e.id);sets.add(key(e.spokenSequence));
 assert(!ids.has(e.id));ids.add(e.id);
 assert(e.spokenSequence.length===2||e.spokenSequence.length===3);
 assert.equal(new Set(e.spokenSequence).size,e.spokenSequence.length);
 assert.equal(e.spokenSequence[e.correctPosition],e.correctAnswer);
 assert.equal(e.choices.length,3);assert.equal(new Set(e.choices).size,3);
 assert(e.choices.includes(e.correctAnswer));assert.equal(e.pictureChoices.length,3);
 assert.equal(new Set(e.pictureChoices.map(p=>p.picture)).size,3);
 for(const p of e.pictureChoices){assert(e.choices.includes(p.word));assert.equal(p.picture,pictures.get(p.word));}
 assert(!e.visibleQuestion.includes(e.correctAnswer));
 assert.equal(e.spokenPrompt,e.visibleQuestion+" "+e.spokenSequence.join(". ")+".");
 assert.equal(e.playable,false);assert.equal(e.audiblePronunciationAccepted,false);assert.equal(e.childPictureAccepted,false);
 if(e.id.startsWith("sv-memory-20261122-")){levels[e.difficulty]++;assert.equal(e.distractorReview.length,2);}
}
assert.equal(sets.size,100);assert.deepEqual(levels,{easy:20,medium:20,hard:10});
assert.equal(next.meta.importedIntoRuntime,false);assert.equal(next.meta.playableTasksAdded,0);
console.log("Swedish memory: 50 existing plus 50 new independent draft content sets, 0 activated.");
