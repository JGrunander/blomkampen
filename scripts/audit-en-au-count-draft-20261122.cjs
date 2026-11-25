#!/usr/bin/env node
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-au-sentence-count-20261122-draft.json'),'utf8'));
const older=JSON.parse(fs.readFileSync(path.join(root,'src/content/englishListeningPath.json'),'utf8')).sentences.map(x=>String(x[0]).toLowerCase());
const expansion=fs.readFileSync(path.join(root,'src/content/englishListeningExpansion20261112.ts'),'utf8')
 .split('export const additionalEnglishSyllables')[0].split('export const additionalEnglishSentences')[1];
assert(expansion,'English reference expansion not found');
const extras=[...expansion.matchAll(/\[\s*"([^"\n]+)"\s*,\s*\d+\s*,\s*\[/g)].map(m=>m[1].toLowerCase());
const existing=new Set([...older,...extras]),ids=new Set(),distribution={2:0,3:0,4:0,5:0,6:0};
assert.equal(older.length,72);assert.equal(extras.length,60);assert.equal(data.tasks.length,60);
assert.equal(data.activatedTasks,0);
let assertions=4;
for(const row of data.tasks){
 assert.equal(row.locale,'en-AU');assert.equal(row.stage,'sentence');assert.equal(row.sourceOnly,true);
 assert.equal(row.playable,false);assert.equal(row.answerCount,row.spokenWords.length);
 assert.equal(row.text,row.spokenWords.join(' '));
 assert(row.spokenWords.every(w=>/^[A-Za-z]+$/.test(w)));
 assert(!existing.has(row.text.toLowerCase()),'duplicate existing: '+row.text);
 assert(!ids.has(row.id),'duplicate id: '+row.id);
 assert([2,3,4,5,6].includes(row.answerCount));
 assert.equal(row.ttsVerified,false);assert.equal(row.nativePronunciationVerified,false);
 assert.equal(row.physicalDeviceVerified,false);
 assertions+=12;existing.add(row.text.toLowerCase());ids.add(row.id);distribution[row.answerCount]++;
}
for(const n of [2,3,4,5,6]){assert.equal(distribution[n],12);assertions++;}
console.log(JSON.stringify({status:'source-structure-only',assertions,errors:0,newDrafts:data.tasks.length,distribution,referenceCount:older.length+extras.length,playable:0}));
