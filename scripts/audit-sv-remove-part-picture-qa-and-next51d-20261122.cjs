#!/usr/bin/env node
"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const src=fs.readFileSync(path.join(root,"src/content/swedishSoundPlayWords.ts"),"utf8");
const start=src.indexOf("export const soundPlayWords"),end=src.indexOf("\n];",start);
assert(start>=0&&end>start,"Cannot locate Swedish soundPlayWords array");
const sourceMap=Object.fromEntries([...src.slice(start,end).matchAll(/\["([^"]+)",\s*"([^"]+)"(?:,\s*"[^"]+")?\]/g)].map(m=>[m[1],m[2]]));
const listening=JSON.parse(fs.readFileSync(path.join(root,"src/content/swedishListeningPictures.json"),"utf8"));
const picture={...sourceMap,...Object.fromEntries(listening)};
const files=[
["src/content/soundPlay/sv-remove-part-next50c-20261122-draft.json",50],
["src/content/soundPlay/sv-remove-part-next51d-20261122-1757-extra-draft.json",51]];
const compounds=new Set();let validated=0;
function inspect(data,expected){
 assert.equal(data.entries.length,expected);
 assert.equal(data.meta.importedIntoRuntime,false);
 for(const x of data.entries){
  assert(!compounds.has(x.compoundWord),"Duplicate "+x.compoundWord);compounds.add(x.compoundWord);
  assert.equal(x.language,"sv");assert.equal(x.variant,"removePart");
  assert(x.compoundWord.startsWith(x.removedPart)&&x.compoundWord.slice(x.removedPart.length)===x.correctAnswer ||
         x.compoundWord.endsWith(x.removedPart)&&x.compoundWord.slice(0,-x.removedPart.length)===x.correctAnswer);
  assert.equal(x.choices.length,3);assert.equal(new Set(x.choices).size,3);
  assert.equal(x.choices.filter(y=>y===x.correctAnswer).length,1);
  assert.deepEqual(x.pictureChoices.map(y=>y.word),x.choices);
  assert.equal(new Set(x.pictureChoices.map(y=>y.picture)).size,3);
  for(const p of x.pictureChoices){assert(picture[p.word], "Missing image "+p.word);assert.equal(p.picture,picture[p.word], "Wrong image "+p.word);}
  assert.equal(x.playable,false);assert.equal(x.nativeSpeechApproved,false);
  assert.equal(x.childPictureAccepted,false);validated++;
 }
}
for(const [file,n] of files)inspect(JSON.parse(fs.readFileSync(path.join(root,file),"utf8")),n);
console.log(validated+" source-only tasks; picture identities/answer boundaries/duplicates valid; 0 playable.");
