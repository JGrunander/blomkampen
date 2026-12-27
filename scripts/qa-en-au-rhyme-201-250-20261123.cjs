#!/usr/bin/env node
// Standalone source audit in a full repo checkout. Source-only; no playability approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const load=f=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'));
const d=load("src/content/soundPlay/en-au-rhyme-201-250-20261123-draft.json"),pics=load('src/content/englishSoundPlayPictures.json');
const previous=new Set(["bake","ball","bar","bed","bee","bell","bent","berry","big","block","blue","boat","bog","boot","box","brain","bun","cake","car","cat","chain","chair","chat","cheer","clock","clog","coat","cook","course","cry","dairy","dig","dish","dock","dog","done","door","duck","egg","far","fed","feel","feet","fig","fish","flat","float","floor","fly","fog","fox","free","frog","fun","fuss","gain","gate","glove","goat","good","ham","handy","hat","head","hear","hen","high","hill","hog","hook","hot","house","jam","jar","jig","jog","join","june","kick","kid","king","kite","lab","lake","light","lock","log","look","loud","luck","mammal","map","mat","mice","moon","mouse","near","nest","nook","nose","note","now","nut","pail","pan","pat","pea","peach","phone","pink","plain","plane","pool","potter","press","puck","rain","red","roar","rope","rose","run","said","sand","sat","sea","seal","see","shake","sharp","shed","sheep","shook","shy","sigh","sing","sky","smell","sock","south","spoon","spring","squish","stair","star","stock","stuck","sun","swing","swish","table","tail","take","tale","tango","tell","term","thief","thing","three","tie","time","toes","took","town","tree","trick","truck","tuck","tyre","well","wig","wild","wish","wrote","yell","zip","zoom"]);
const seen=new Set(),ids=new Set(),families=new Map(),positions=[0,0,0];
assert.equal(d.workstream,'sound-play');assert.equal(d.locale,'en-AU');assert.equal(d.entries.length,50);
for(const e of d.entries){
 assert.ok(!seen.has(e.spokenCue)&&!previous.has(e.spokenCue.toLowerCase()),e.spokenCue);seen.add(e.spokenCue);
 assert.ok(!ids.has(e.id));ids.add(e.id);
 assert.equal(e.options.length,3);assert.equal(new Set(e.options.map(x=>x.word)).size,3);
 assert.ok(e.options.every(x=>pics[x.pictureKey]===x.emoji&&!x.pictureApproved));
 assert.equal(e.options[e.correctIndex].word,e.answer);assert.notEqual(e.answer,e.spokenCue);
 assert.equal(e.options.filter(x=>x.rimeClass===e.rhymeFamily).length,1);
 assert.equal(e.distractorReview.length,2);assert.ok(e.distractorReview.every(x=>x.rimeFamily!==e.rhymeFamily));
 assert.ok(e.spokenPrompt.includes(e.spokenCue)&&!e.visibleQuestion.toLowerCase().split(/[^a-z]+/).includes(e.spokenCue.toLowerCase()));
 assert.ok(e.phonologyEditorialNote.length>25);
 assert.equal(e.playable,false);assert.equal(e.nativeSpeechApproved,false);
 assert.equal(e.actualTtsVerified,false);assert.equal(e.childPictureApproved,false);assert.equal(e.deviceBrowserVerified,false);
 positions[e.correctIndex]++;families.set(e.rhymeFamily,(families.get(e.rhymeFamily)||0)+1);
}
assert.equal(families.size,10);assert.ok([...families.values()].every(n=>n===5));assert.deepEqual(positions,[17,17,16]);
console.log('PASS: 50 inactive en-AU rhymes 201-250, 10 families, no overlaps with 178 prior source cue words.');
console.log('OPEN: native en-AU/TTS, visual pictures, React/TypeScript/build, browser/mobile/iPad.');
