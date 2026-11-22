#!/usr/bin/env node
"use strict";
// Editorial source-only regression. Success does not certify playability, TTS or native pronunciation.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const source=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/en-AU-final-sounds-20261122-1603-draft.json"),"utf8"));
const pictures=JSON.parse(fs.readFileSync(path.join(root,"src/content/englishSoundPlayPictures.json"),"utf8"));
const english=JSON.parse(fs.readFileSync(path.join(root,"src/content/englishListeningPath.json"),"utf8"));
const existing=new Set(english.ending.map(e=>e.cue.toLowerCase()+"|"+e.answer.toLowerCase()));
function validate(bank){
 const problems=[],seenIds=new Set(),seenPairs=new Set();
 for(const e of bank.entries){
  const pair=e.spokenCue.toLowerCase()+"|"+e.answer.toLowerCase();
  if(seenIds.has(e.id)||seenPairs.has(pair)||existing.has(pair))problems.push("duplicate "+e.id);
  seenIds.add(e.id);seenPairs.add(pair);
  if(e.language!=="en-AU"||e.variant!=="ending"||!e.spokenCue||e.spokenCue===e.answer||!e.spokenPrompt.includes(e.spokenCue))problems.push("cue "+e.id);
  if(e.options.length!==3||new Set(e.options).size!==3||e.options[e.correctIndex]!==e.answer)problems.push("answer "+e.id);
  if(e.pictureKeys.join("|")!==e.options.join("|")||e.options.some(w=>!pictures[w])||new Set(e.options.map(w=>pictures[w])).size!==3)problems.push("images "+e.id);
  const phones=e.options.map(w=>bank.reviewedPictureWordFinalSounds[w]);
  if(!phones.every(Boolean)||e.optionFinalSounds.join("|")!==phones.join("|")||phones[e.correctIndex]!==e.finalSound||phones.some((p,i)=>i!==e.correctIndex&&p===e.finalSound))problems.push("phoneme "+e.id);
  if(e.playable!==false||e.nativeSpeechApproved!==false||e.actualAudioVerified!==false||e.deviceBrowserVerified!==false)problems.push("unsafe activation "+e.id);
 }
 if(bank.entries.length!==bank.counts.newCandidates)problems.push("wrong count");
 return problems;
}
test("51 unique, image-backed, inactive ending-sound candidates",()=>{
 assert.equal(source.entries.length,51);
 assert.equal(source.counts.newPlayable,0);
 assert.equal(source.counts.newMedia,0);
 assert.equal(Object.values(source.counts.finalSoundGroups).reduce((a,b)=>a+b,0),51);
 assert.deepEqual(validate(source),[]);
});
test("incorrect answer index, nonexistent picture, and wrong phoneme are rejected",()=>{
 for(const defect of ["answer","image","phoneme"]){
  const b=structuredClone(source);
  if(defect==="answer")b.entries[0].correctIndex=(b.entries[0].correctIndex+1)%3;
  if(defect==="image")b.entries[0].pictureKeys[0]="unknown";
  if(defect==="phoneme")b.entries[0].optionFinalSounds[b.entries[0].correctIndex]="z";
  assert.notEqual(validate(b).length,0,defect);
 }
});
test("duplicate spoken target and accidental playability are rejected",()=>{
 const duplicate=structuredClone(source);duplicate.entries[1].spokenCue=duplicate.entries[0].spokenCue;duplicate.entries[1].answer=duplicate.entries[0].answer;assert.notEqual(validate(duplicate).length,0);
 const activated=structuredClone(source);activated.entries[0].playable=true;assert.notEqual(validate(activated).length,0);
});
module.exports={validate};
