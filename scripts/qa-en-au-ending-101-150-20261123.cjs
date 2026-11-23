#!/usr/bin/env node
// Standalone Node source audit. Run from repository root after checking out this draft.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const doc = JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay/en-au-ending-101-150-20261123-draft.json'),'utf8'));
const pics = JSON.parse(fs.readFileSync(path.join(root,'src/content/englishSoundPlayPictures.json'),'utf8'));
const main = JSON.parse(fs.readFileSync(path.join(root,'src/content/englishListeningPath.json'),'utf8'));
const priorCues = new Set(["foot","plate","seat","late","night","flat","heat","map","scoop","sleep","bike","cake","clock","tuck","bag","jug","flag","log","mug","rain","can","hen","tin","team","lamb","plum","face","house","glass","kiss","ball","pale","hill","small","tall","cough","stuff","laugh","head","red","road","seed","mud","swing","long","sang","buzz","keys","fizz","bath","teeth","hat","kite","coat","boat","carrot","cup","soap","rope","shop","duck","sock","rock","book","drum","jam","comb","farm","sun","moon","spoon","train","bus","mouse","dress","leaf","roof","calf","scarf","wolf","bell","shell","wheel","owl","cash","wish","wash","push","mash","bed","bread","cloud","neck","pen","rice","home","pool","nose","wave","beach","song","robe","feet","king","gate","seal","fox","cheese","eight","frog","light","nine","peach","glove","ice","hiss","class","line","green","room","tail","heel","leg","cat","mat","cap","tent","nut","rat","ant","beak","dish","fish","smile"]);
const priorPairs = new Set(["foot|cat","plate|boat","seat|goat","late|rat","night|coat","flat|bat","heat|kite","map|soap","scoop|ship","sleep|soap","bike|duck","cake|rock","clock|book","tuck|sock","bag|dog","jug|pig","flag|frog","log|bug","mug|leg","rain|sun","can|moon","hen|pen","tin|lion","team|ram","lamb|drum","plum|worm","face|bus","house|mouse","glass|ice","kiss|dress","ball|bell","pale|seal","hill|wheel","small|wheel","tall|snail","cough|wolf","stuff|scarf","laugh|leaf","head|bed","red|cloud","road|bread","seed|wood","mud|bird","swing|wing","long|ring","sang|wing","buzz|nose","keys|rose","fizz|eyes","bath|mouth","teeth|tooth","hat|cat","kite|bat","coat|rat","boat|goat","carrot|parrot","cup|sheep","soap|ship","rope|chip","map|lamp","shop|mop","duck|clock","sock|truck","rock|shark","book|fork","cake|snake","drum|lamb","jam|ram","comb|pram","farm|broom","sun|hen","moon|lion","spoon|pen","train|can","rain|balloon","bus|horse","mouse|goose","house|ice","dress|rice","glass|dice","leaf|loaf","roof|giraffe","calf|knife","scarf|chef","wolf|elf","bell|seal","ball|snail","shell|whale","wheel|school","owl|bowl","cash|fish","wish|dish","wash|brush","push|splash","mash|rubbish","bed|bird","road|kid","seed|toad","bread|sled","cloud|beard","seat|cat","bag|pig","neck|duck","pen|sun","rice|mouse","home|ram","road|bed","roof|leaf","pool|bell","nose|rose","wave|dove","beach|watch","wish|fish","song|ring","bath|tooth","robe|crab","cup|ship","head|bread","feet|goat","king|wing","wash|shell","gate|boat","seal|wheel","fox|ice","cheese|nose","eight|seat","frog|dog","bike|snake","light|kite","nine|moon","peach|church","glove|dove","rice|horse","ice|bus","hiss|goose","face|fox","class|dress","rain|train","line|lion","green|lemon","spoon|balloon","nine|crayon","plum|drum","room|worm","pool|snail","tail|whale","heel|seal","log|frog","bag|bug","leg|egg","gate|coat","hat|foot","cat|rat","mat|bat","seat|ant","sock|rock","neck|sock","night|rabbit","light|carrot","boat|parrot","road|skateboard","head|keyboard","neck|notebook","log|handbag","cap|laptop","coat|teapot","tent|elephant","nut|coconut","kite|rocket","hat|basket","gate|chestnut","foot|bucket","rat|ticket","boat|robot","ant|magnet","wheel|beetle","seal|turtle","bell|pencil","wish|paintbrush","tail|candle","beak|cupcake","duck|pancake","sock|snowflake","neck|backpack","rock|bookmark","coat|flashlight","pool|football","bell|baseball","wheel|basketball","mat|raincoat","wish|toothbrush","dish|starfish","fish|jellyfish","room|mushroom","heel|pineapple","smile|crocodile"]);
const norm = s => String(s).trim().toLowerCase();
assert.equal(doc.workstream,'sound-play');assert.equal(doc.locale,'en-AU');
assert.equal(doc.sourceStatus,'isolated-unactivated-editorial-draft');
assert.equal(doc.entries.length,50);
const seen = new Set();const counts = new Map();const positions=[0,0,0];
for(const e of doc.entries) {
 assert.ok(!seen.has(e.id));seen.add(e.id);
 assert.ok(!priorCues.has(norm(e.cueWord)),e.cueWord);
 assert.ok(!priorPairs.has(norm(e.cueWord)+'|'+norm(e.answer)));
 assert.ok(!main.ending.some(x=>norm(x.cue)===norm(e.cueWord)));
 assert.equal(e.pictureChoices.length,3);
 assert.equal(new Set(e.pictureChoices.map(x=>x.word)).size,3);
 assert.equal(e.pictureChoices[e.correctIndex].word,e.answer);
 assert.equal(e.pictureChoices[e.correctIndex].finalIPA,e.cueFinalIPA);
 assert.equal(e.pictureChoices.filter(x=>x.finalIPA===e.cueFinalIPA).length,1);
 assert.ok(e.pictureChoices.every(x=>pics[x.word]&&x.emoji===pics[x.word]));
 assert.equal(e.incorrectOptions.length,2);
 assert.ok(e.incorrectOptions.every(x=>x.phoneme!==e.cueFinalIPA.slice(1,-1)));
 assert.equal(e.playable,false);assert.equal(e.nativeSpeechApproved,false);
 assert.equal(e.ttsVerified,false);assert.equal(e.actualAudioVerified,false);
 assert.equal(e.physicalDeviceVerified,false);
 assert.ok(e.spokenPrompt.includes(e.cueWord));
 assert.ok(!e.visibleQuestion.includes(e.cueWord));
 positions[e.correctIndex]++;counts.set(e.cueFinalIPA,(counts.get(e.cueFinalIPA)||0)+1);
}
assert.equal(counts.size,10);assert.ok([...counts.values()].every(x=>x===5));
assert.deepEqual(positions,[17,17,16]);
console.log('PASS: 50 inactive en-AU ending candidates, 10 final sounds, unique cues, all choices keyed, no baseline overlaps.');
console.log('LIMIT: this does not test audio/native pronunciation, browser gameplay, actual assets or production.');
