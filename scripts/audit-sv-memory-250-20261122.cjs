#!/usr/bin/env node
"use strict";
// Källstrukturtest. Varken sv-SE-röst, fonologi, barnbilder eller runtime godkänns.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const base=path.resolve(__dirname,"../src/content/soundPlay");
const names=["sv-memory-next50-draft.json","sv-memory-next50b-20261122-draft.json","sv-memory-next50c-20261122-draft.json","sv-memory-next50d-20261122-draft.json","sv-memory-next50e-20261122-draft.json"];
const docs=names.map(name=>JSON.parse(fs.readFileSync(path.join(base,name),"utf8")));
assert.deepEqual(docs.map(d=>d.entries.length),[50,50,50,50,50]);
const all=docs.flatMap(d=>d.entries),ids=new Set(),sets=new Set(),pictures=new Map(),levels={easy:0,medium:0,hard:0};
for(const e of docs[0].entries)for(const p of e.pictureChoices){
 if(pictures.has(p.word))assert.equal(pictures.get(p.word),p.picture);pictures.set(p.word,p.picture);
}
assert.equal(pictures.size,59);
for(const e of all){
 const key=[...e.spokenSequence].sort((a,b)=>a.localeCompare(b,"sv")).join("\u241f");
 assert(!ids.has(e.id),"Duplicerat ID "+e.id);ids.add(e.id);
 assert(!sets.has(key),"Omkastning av befintligt innehåll "+e.id);sets.add(key);
 assert([2,3].includes(e.spokenSequence.length));
 assert.equal(new Set(e.spokenSequence).size,e.spokenSequence.length);
 assert.equal(e.spokenSequence[e.correctPosition],e.correctAnswer);
 assert.equal(e.choices.length,3);assert.equal(new Set(e.choices).size,3);
 assert(e.choices.includes(e.correctAnswer));
 assert.deepEqual(e.choices,e.pictureChoices.map(p=>p.word));
 assert.equal(new Set(e.pictureChoices.map(p=>p.picture)).size,3);
 for(const p of e.pictureChoices)assert.equal(p.picture,pictures.get(p.word),"Bildmatchning "+e.id);
 assert.equal(e.distractorReview.length,2);
 for(const p of e.distractorReview)assert(e.choices.includes(p.word)&&p.word!==e.correctAnswer);
 const last=e.spokenSequence.length-1,expected=e.correctPosition===0?"Vilket ord hörde du först?":e.correctPosition===last?"Vilket ord hörde du sist?":"Vilket ord hörde du i mitten?";
 assert.equal(e.visibleQuestion,expected);assert(!e.visibleQuestion.includes(e.correctAnswer));
 assert.equal(e.spokenPrompt,expected+" "+e.spokenSequence.join(". ")+".");
 assert.equal(e.playable,false);assert.equal(e.audiblePronunciationAccepted,false);assert.equal(e.childPictureAccepted,false);
}
for(const e of docs[4].entries){levels[e.difficulty]++;assert(e.editorialFocus?.length>5);}
assert.deepEqual(levels,{easy:20,medium:20,hard:10});
assert.equal(ids.size,250);assert.equal(sets.size,250);
assert.equal(docs[4].meta.importedIntoRuntime,false);assert.equal(docs[4].meta.playableTasksAdded,0);
console.log("250 olika svenska lyssningsminneskällor; sista 50=20 lätt/20 medel/10 svår; 0 nya verifierat spelbara.");
