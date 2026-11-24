// Swedish Bornholmslek -- source-only 101-150 validation. Not a TTS/child/device approval.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const bank = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../src/content/soundPlay/sv-ending-101-150-20261122-draft.json"), "utf8"));
const priorCues = new Set(["pil","vas","vit","sol","hus","hatt","tak","ram","natt","slut","buss","ljus","smal","hjul","skal","lek","sak","fin","ben","vän","kniv","brev","jacka","mössa","bil","stol","skål","cykel","gris","ris","mus","fot","ost","katt","fisk","mask","bok","duva","päron","citron","melon","lejon","räv","löv","groda","myra","panda","sko","svan","banan","raket","tomat","morot","paket","elefant","trumpet","potatis","ros","sax","sjukhus","kaktus","kamel","krokodil","fiol","spegel","nyckel","gaffel","stövel","spindel","kanin","delfin","pingvin","telefon","glasögon","vulkan","flygplan","flaska","skola","lampa","paprika","anka","kaka","tårta","strumpa","nyckelpiga","tiger","gitarr","helikopter","byxor","skidor","hand","tand","bröd","ring","ballong","säng","skunk","tallrik","fabrik","halsduk"]);
let checks=0;
const ok=(condition,message)=>{checks++;assert.ok(condition,message);};
ok(bank.meta.status==="isolated-unplayable-draft","status");
ok(bank.meta.newPlayableBaseTasks===0,"no playable count");
ok(bank.entries.length===50,"50 new cue candidates");
ok(priorCues.size===100,"100 preceding source cues");
const ids=new Set(), cues=new Set(), validLevels=new Set(["easy","medium","hard"]);
for (const e of bank.entries) {
 ok(!ids.has(e.id),"duplicate ID "+e.id); ids.add(e.id);
 ok(!cues.has(e.cueWord),"duplicate cue "+e.cueWord); cues.add(e.cueWord);
 ok(!priorCues.has(e.cueWord),"cue overlaps prior 100: "+e.cueWord);
 ok(e.language==="sv"&&e.mode==="ending","scope "+e.id);
 ok(validLevels.has(e.difficulty),"difficulty "+e.id);
 ok(e.cueFinalPhoneme===e.answerFinalPhoneme,"sound mismatch "+e.id);
 ok(e.visibleQuestion==="Vilket ord slutar med samma ljud?","no full cue in visual prompt "+e.id);
 ok(e.spokenPrompt.includes(e.cueWord),"spoken cue "+e.id);
 ok(e.choices.length===3&&new Set(e.choices).size===3,"three distinct answers "+e.id);
 ok(e.choices[e.correctPosition]===e.answer,"position and answer "+e.id);
 ok(e.pictureChoices.length===3&&e.pictureChoices.every((x,i)=>x.word===e.choices[i]&&!!x.picture),"picture answer order "+e.id);
 ok(e.distractorReview.length===2&&e.distractorReview.every(x=>e.choices.includes(x.word)&&x.word!==e.answer&&x.finalPhoneme!==e.answerFinalPhoneme),"distractor contrasts "+e.id);
 ok(e.playable===false&&e.nativeSpeechApproved===false&&e.childPictureApproved===false&&e.audioClip===null,"release guard "+e.id);
 ok(typeof e.editorialFocus==="string"&&e.editorialFocus.length>12,"individual editorial focus "+e.id);
}
console.log(JSON.stringify({sourceCandidates:bank.entries.length,distinctCues:cues.size,distinctAnswers:new Set(bank.entries.map(e=>e.answer)).size,checks,errors:0,stage:"source-only-not-playable"}));
