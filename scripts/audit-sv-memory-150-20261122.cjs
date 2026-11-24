#!/usr/bin/env node
"use strict";
// Audits 150 authored Swedish memory-source candidates; this does NOT approve TTS or runtime.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const dir=path.resolve(__dirname,"../src/content/soundPlay");
const names=["sv-memory-next50-draft.json","sv-memory-next50b-20261122-draft.json","sv-memory-next50c-20261122-draft.json"];
const docs=names.map(name=>JSON.parse(fs.readFileSync(path.join(dir,name),"utf8")));
const entries=docs.flatMap(doc=>doc.entries),seen=new Set(),ids=new Set(),pictures=new Map(),byDifficulty={easy:0,medium:0,hard:0};
assert.deepEqual(docs.map(doc=>doc.entries.length),[50,50,50]);
for(const e of docs[0].entries)for(const p of e.pictureChoices){
 if(pictures.has(p.word))assert.equal(pictures.get(p.word),p.picture);
 pictures.set(p.word,p.picture);
}
for(const e of entries){
 const key=[...e.spokenSequence].sort((a,b)=>a.localeCompare(b,"sv")).join("\u241F");
 assert(!seen.has(key),"Repeated content set: "+e.id);seen.add(key);
 assert(!ids.has(e.id),"Duplicate source ID");ids.add(e.id);
 assert([2,3].includes(e.spokenSequence.length));
 assert.equal(new Set(e.spokenSequence).size,e.spokenSequence.length);
 assert.equal(e.spokenSequence[e.correctPosition],e.correctAnswer);
 assert.equal(e.choices.length,3);assert.equal(new Set(e.choices).size,3);
 assert.equal(e.choices.filter(w=>w===e.correctAnswer).length,1);
 assert.deepEqual(e.choices,e.pictureChoices.map(p=>p.word));
 assert.equal(new Set(e.pictureChoices.map(p=>p.picture)).size,3);
 for(const p of e.pictureChoices)assert.equal(p.picture,pictures.get(p.word),"Picture mismatch "+e.id);
 assert(!e.visibleQuestion.includes(e.correctAnswer));
 assert.equal(e.spokenPrompt,e.visibleQuestion+" "+e.spokenSequence.join(". ")+".");
 assert.equal(e.distractorReview.length,2);
 assert.equal(e.playable,false);assert.equal(e.audiblePronunciationAccepted,false);assert.equal(e.childPictureAccepted,false);
 if(e.id.startsWith("sv-memory-20261122-")&&Number(e.id.split("-").at(-1))>=101){
  byDifficulty[e.difficulty]++;
  assert.equal(e.spokenSequence.length,e.difficulty==="easy"?2:3);
  assert(e.editorialFocus&&e.editorialFocus.length>6);
 }
}
assert.equal(seen.size,150);assert.deepEqual(byDifficulty,{easy:20,medium:20,hard:10});
assert.equal(docs[2].meta.importedIntoRuntime,false);
assert.equal(docs[2].meta.playableTasksAdded,0);
console.log("150 unique Swedish memory source sets structurally checked, 0 new active exercises.");
