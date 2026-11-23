'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/sv-rhyme-20261123-draft.json'),'utf8'));
const words=fs.readFileSync(path.join(root,'src/content/swedishSoundPlayWords.ts'),'utf8');
const source=words.slice(words.indexOf('export const soundPlayWords:'),words.indexOf('\n];',words.indexOf('export const soundPlayWords:')));
const pictures=new Map([...source.matchAll(/\["([^"]+)",\s*"([^"]+)"/g)].map(m=>[m[1],m[2]]));
const old=words.slice(words.indexOf('const rhymePrompts:'),words.indexOf('\n};',words.indexOf('const rhymePrompts:')));
const oldTargets=new Set([...old.matchAll(/(?:^|[, \n])([a-zåäö]+):/g)].map(m=>m[1]));
assert.equal(data.tasks.length,50);
assert.equal(data.runtimeAdded,0);assert.equal(data.activeInGame,false);
assert.equal(new Set(data.tasks.map(t=>t.id)).size,50);
assert.equal(new Set(data.tasks.map(t=>t.answer)).size,50);
let assertions=4;
for(const t of data.tasks){
 assert.ok(!oldTargets.has(t.answer),t.id+' already live rhyme target');
 assert.ok(t.cue!==t.answer && !t.distractors.includes(t.cue),t.id+' cue leaked');
 assert.equal(t.distractors.length,2);
 assert.equal(new Set([t.answer,...t.distractors]).size,3);
 assert.ok([t.answer,...t.distractors].every(x=>pictures.has(x)),t.id+' missing picture');
 assert.deepEqual([t.answer,...t.distractors].map(x=>pictures.get(x)),[t.answerPicture,...t.distractorPictures]);
 assert.equal(new Set([t.answerPicture,...t.distractorPictures]).size,3);
 assert.equal(t.playable,false);
 assertions+=8;
}
console.log('STRUCTURE PASS: '+data.tasks.length+' source-draft rhyme tasks, '+assertions+' assertions. NOT voice, visual, Vitest or gameplay verified.');
