// Source-only audit. Does not replace real speech or visual acceptance.
'use strict';
const fs=require('node:fs');
const b=JSON.parse(fs.readFileSync('src/content/soundPlay/en-au-odd-onset-251-300-20261124-draft.json','utf8'));
const pics=JSON.parse(fs.readFileSync('src/content/englishSoundPlayPictures.json','utf8'));
const families=JSON.parse(fs.readFileSync('src/content/englishPictureContrast.ts','utf8').match(/=\s*(\[[\s\S]*?\]);/)[1]);
function audit(b,pics,families){
 let n=0;const ck=(v,m)=>{if(!v)throw Error(m);n++},norm=a=>a.map(w=>w.toLowerCase().trim()).sort().join("|"),fam=new Map(families.flatMap((a,i)=>a.map(w=>[w,"family:"+i]))),contrast=w=>fam.get(w)??pics[w]?.replace(/\uFE0F/g,"")??w;
 const priorT=new Set(b.sourceComparison.priorNormalizedTriples),priorP=new Set(b.sourceComparison.priorNormalizedSharedPairs),ids=new Set(),pairs=new Set(),trios=new Set(),positions=[0,0,0],words=new Set();
 ck(b.locale==="en-AU"&&b.mode==="oddOnset","bank mode");ck(b.entries.length===50,"count");ck(b.sourceStatus==="isolated-unactivated-editorial-draft","draft status");ck(b.counts.confirmedPlayableAdded===0&&b.counts.mediaAdded===0,"no activation/media");ck(b.acceptance.playable===false&&b.acceptance.nativeEnAUSpeaker===false&&b.acceptance.actualEnAUTTS===false&&b.acceptance.visualPictureAssetReview===false,"acceptance flags");ck(priorT.size===250&&priorP.size===245,"baseline");
 for(const [i,e] of b.entries.entries()){
  const o=e.spokenOrder,t=norm(o),p=norm(o.filter(w=>w!==e.answer)),s=e.pictureChoices.map(x=>x.initialIPA);
  ck(e.id.endsWith("."+String(251+i))&&!ids.has(e.id),"stable id");ids.add(e.id);
  ck(e.locale==="en-AU"&&e.mode==="oddOnset"&&e.sourceOnly===true&&e.playable===false,"row scope");
  ck(o.length===3&&new Set(o).size===3,"distinct choices");
  ck(e.correctIndex===i%3&&o[e.correctIndex]===e.answer,"correct index");positions[e.correctIndex]++;
  ck(!priorT.has(t)&&!trios.has(t),"duplicate trio");trios.add(t);
  ck(!priorP.has(p)&&!pairs.has(p),"duplicate shared pair");pairs.add(p);
  ck(e.pictureChoices.length===3&&e.pictureChoices.every((x,j)=>x.word===o[j]),"picture order");
  ck(e.pictureChoices.every(x=>Object.hasOwn(pics,x.word)&&pics[x.word]===x.emoji&&x.pictureApproved===false),"image mapping");
  ck(new Set(o.map(contrast)).size===3,"contrast families");
  ck(s.every(x=>/^\/[^/]+\/$/.test(x))&&new Set(s).size===2,"two initial phonemes");
  ck(s.filter(x=>x===s[e.correctIndex]).length===1&&s.filter((x,j)=>j!==e.correctIndex).every(x=>x!==s[e.correctIndex]),"exactly one different");
  ck(e.spokenPrompt===`${o.join(". ")}. Which word begins with a different sound?`,"spoken prompt");
  ck(e.visibleQuestion==="Which word begins with a different sound?","visible prompt hides answer");
  ck(e.answerExplanation.includes(e.answer)&&e.answerExplanation.includes(s[e.correctIndex]),"explanation");
  ck(e.phonologyEditorialNote.length>=25,"editorial note");
  ck(!e.nativeSpeechApproved&&!e.ttsVerified&&!e.actualAudioVerified&&!e.physicalDeviceVerified,"open acceptance");
  o.forEach(w=>words.add(w));
 }
 ck(positions.join(",")==="17,17,16","position balance");ck(words.size===b.counts.distinctWords,"distinct word count");ck(trios.size===50&&pairs.size===50,"new scope");return n;
}
const muts=[["repeated id",b=>{b.entries[1].id=b.entries[0].id}],
["wrong index",b=>{b.entries[0].correctIndex=1}],
["all same phoneme",b=>{b.entries[0].pictureChoices[0].initialIPA=b.entries[0].pictureChoices[1].initialIPA}],
["wrong image",b=>{b.entries[0].pictureChoices[0].emoji="🌈"}],
["prior pair",b=>{let e=b.entries[0];b.sourceComparison.priorNormalizedSharedPairs[0]=e.spokenOrder.filter(w=>w!==e.answer).sort().join("|")}],
["visible answer",b=>{b.entries[0].visibleQuestion=b.entries[0].answer}],
["activated",b=>{b.entries[0].playable=true}],
["claimed audio",b=>{b.entries[0].actualAudioVerified=true}],
["repeated picture word",b=>{b.entries[0].pictureChoices[1].word=b.entries[0].pictureChoices[0].word}],
["invalid baseline",b=>{b.sourceComparison.priorNormalizedTriples.pop()}]];
function negative(b,p,f){let n=0;for(const [label,fn] of muts){const x=JSON.parse(JSON.stringify(b));fn(x);try{audit(x,p,f)}catch(e){n++;continue}throw Error("Mutation escaped: "+label)}return n}
console.log('Source assertions passed:',audit(b,pics,families));
console.log('Negative mutations rejected:',negative(b,pics,families));
