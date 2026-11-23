#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),d=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-au-onset-151-200-20261123-draft.json'),'utf8'));
const pictures=JSON.parse(fs.readFileSync(path.join(root,'src/content/englishSoundPlayPictures.json'),'utf8'));
const prior=new Set(d.sourceComparison.priorCueSnapshot);assert.equal(d.entries.length,50);
const seen=new Set(),count={},positions=[0,0,0];
for(const x of d.entries){
 assert.ok(!prior.has(x.spokenCue.toLowerCase()),x.spokenCue);assert.ok(!seen.has(x.spokenCue.toLowerCase()));seen.add(x.spokenCue.toLowerCase());
 assert.equal(x.options.length,3);assert.equal(new Set(x.options.map(o=>o.word)).size,3);
 assert.equal(x.options[x.correctIndex].word,x.answer);assert.equal(x.options[x.correctIndex].firstPhoneme,x.firstPhoneme);
 assert.equal(x.options.filter(o=>o.firstPhoneme===x.firstPhoneme).length,1);
 assert.ok(x.options.every(o=>pictures[o.pictureKey]===o.emoji));
 assert.equal(x.distractorReview.length,2);assert.ok(x.distractorReview.every(o=>o.initialPhoneme!==x.firstPhoneme));
 assert.ok(x.spokenPrompt.includes(x.spokenCue));assert.ok(!x.visibleQuestion.includes(x.spokenCue));
 assert.ok(x.individualPhonologyNote.length>15);assert.equal(x.playable,false);assert.equal(x.nativeSpeechApproved,false);
 assert.equal(x.actualTtsVerified,false);assert.equal(x.childPictureApproved,false);
 positions[x.correctIndex]++;count[x.firstPhoneme]=(count[x.firstPhoneme]||0)+1;
}
assert.equal(Object.keys(count).length,10);assert.ok(Object.values(count).every(n=>n===5));assert.deepEqual(positions,[17,17,16]);
console.log('PASS: 50 en-AU first-sound source records, 10 initial phonemes. No activation.');
console.log('OPEN: en-AU TTS/native, child-picture QA, real runtime/browser and devices.');
