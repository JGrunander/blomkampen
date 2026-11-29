#!/usr/bin/env node
// Isolated en-AU ending source QA; does not make a task playable.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const load=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const doc=load('src/content/soundPlay/en-au-ending-151-200-20261123-draft.json');
const pictures=load('src/content/englishSoundPlayPictures.json');
const main=load('src/content/englishListeningPath.json');
const norm=s=>String(s).trim().toLowerCase();
const prior=new Set(["ant","bag","ball","basket","bath","beach","beak","beard","bed","bell","big","bike","biscuit","boat","book","bottom","bread","brick","broom","bus","buzz","cake","calf","camel","can","cap","carrot","cash","cat","chalk","cheese","class","cliff","clip","clock","cloud","coat","comb","compass","cough","cream","cup","dish","dream","dress","drum","duck","eight","face","farm","feet","fish","fizz","flag","flat","foam","foot","fox","frog","garden","gate","giraffe","glass","glove","golf","green","hat","head","heat","heel","helmet","hen","hill","hiss","home","hop","house","hug","ice","jam","jug","jump","keys","kid","king","kiss","kite","lamb","lamp","late","laugh","leaf","leg","lemon","lettuce","light","line","log","long","map","mash","mat","moon","mouse","mud","mug","music","neck","necklace","night","nine","nose","nut","oven","owl","palace","pale","peach","pen","pencil","picnic","plate","playground","plug","plum","pocket","pool","promise","puff","push","rain","rat","red","ribbon","rice","road","robe","robot","rock","roof","room","rope","rug","safe","sang","scarf","scoop","seal","seat","seed","seven","shark","shell","shop","sleep","slide","small","smile","soap","sock","song","spoon","stuff","sun","swing","sword","tail","tall","tap","team","teeth","tent","tin","towel","train","travel","tuck","tunnel","wash","wave","wheel","wig","wish","wolf"]);
const seenIds=new Set(),seenCues=new Set(),groups=new Map(),positions=[0,0,0];
assert.equal(doc.locale,'en-AU');assert.equal(doc.mode,'ending');assert.equal(doc.workstream,'sound-play');
assert.equal(doc.entries.length,50);assert.equal(doc.counts.confirmedPlayableAdded,0);
for(const e of doc.entries){
 assert.ok(!seenIds.has(e.id),e.id);seenIds.add(e.id);
 assert.ok(!seenCues.has(norm(e.cueWord)),e.cueWord);seenCues.add(norm(e.cueWord));
 assert.ok(!prior.has(norm(e.cueWord)),'PR/main duplicate '+e.cueWord);
 assert.ok(!main.ending.some(x=>norm(x.cue)===norm(e.cueWord)),'main cue overlap');
 assert.equal(e.pictureChoices.length,3);assert.equal(new Set(e.pictureChoices.map(c=>c.word)).size,3);
 assert.ok(e.pictureChoices.every(c=>c.emoji&&c.emoji===pictures[c.word]&&!c.pictureApproved));
 assert.equal(e.pictureChoices[e.correctIndex].word,e.answer);
 assert.equal(e.pictureChoices[e.correctIndex].finalIPA,e.cueFinalIPA);
 assert.equal(e.pictureChoices.filter(c=>c.finalIPA===e.cueFinalIPA).length,1);
 assert.equal(e.incorrectOptions.length,2);
 assert.ok(e.incorrectOptions.every(c=>c.finalIPA!==e.cueFinalIPA));
 assert.ok(e.spokenPrompt.includes(e.cueWord)&&!e.visibleQuestion.includes(e.cueWord));
 assert.ok(e.phonologyEditorialNote.length>32);
 assert.equal(e.playable,false);assert.equal(e.nativeSpeechApproved,false);
 assert.equal(e.actualAudioVerified,false);assert.equal(e.ttsVerified,false);
 assert.equal(e.physicalDeviceVerified,false);
 positions[e.correctIndex]++;groups.set(e.cueFinalIPA,(groups.get(e.cueFinalIPA)||0)+1);
}
assert.equal(groups.size,10);assert.ok([...groups.values()].every(n=>n===5));
assert.deepEqual(positions,[17,17,16]);
console.log('PASS: 50 source cues 151–200; ten distinct final consonants; no known cue overlap; choices and negative gates valid.');
console.log('NOT TESTED: native en-AU or actual TTS, visual assets, React, TS, build, browser/mobile/iPad or published gameplay.');
