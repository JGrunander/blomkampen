#!/usr/bin/env node
// Standalone source review; does not certify audio or browser playability.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const v=JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-au-rhyme-151-200-20261123-draft.json'),'utf8'));
const pics=JSON.parse(fs.readFileSync(path.join(root,'src/content/englishSoundPlayPictures.json'),'utf8'));
const prior=new Set(v.sourceComparison.priorCueSnapshot);
assert.equal(v.workstream,'sound-play');assert.equal(v.locale,'en-AU');
assert.equal(v.entries.length,50);assert.equal(v.counts.confirmedPlayableAdded,0);
const cues=new Set(),ids=new Set(),byClass=new Map(),positions=[0,0,0];
for(const e of v.entries){
 assert.ok(!ids.has(e.id));ids.add(e.id);
 assert.ok(!cues.has(e.spokenCue.toLowerCase()));cues.add(e.spokenCue.toLowerCase());
 assert.ok(!prior.has(e.spokenCue.toLowerCase()),e.spokenCue);
 assert.equal(e.options.length,3);assert.equal(new Set(e.options.map(x=>x.word)).size,3);
 assert.equal(e.options[e.correctIndex].word,e.answer);
 assert.equal(e.options[e.correctIndex].rimeClass,e.rhymeFamily);
 assert.equal(e.options.filter(x=>x.rimeClass===e.rhymeFamily).length,1);
 assert.ok(e.options.every(x=>pics[x.pictureKey]===x.emoji));
 assert.equal(e.distractorReview.length,2);
 assert.ok(e.distractorReview.every(x=>x.rimeFamily!==e.rhymeFamily));
 assert.ok(!e.visibleQuestion.includes(e.spokenCue));
 assert.ok(e.spokenPrompt.includes(e.spokenCue));
 assert.equal(e.playable,false);assert.equal(e.nativeSpeechApproved,false);
 assert.equal(e.actualTtsVerified,false);assert.equal(e.childPictureApproved,false);
 assert.equal(e.deviceBrowserVerified,false);
 positions[e.correctIndex]++;
 byClass.set(e.rhymeFamily,(byClass.get(e.rhymeFamily)||0)+1);
}
assert.deepEqual(positions,[17,17,16]);assert.equal(byClass.size,17);
console.log('PASS: 50 en-AU rhyme source records, unique cues, picture keys and rhyme-class contrast.');
console.log('NOT CERTIFIED: native en-AU phonology, real audio, picture semantics, runtime, mobile/iPad.');
