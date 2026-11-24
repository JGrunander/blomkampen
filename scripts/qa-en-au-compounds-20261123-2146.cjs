// Standalone source QA; not native pronunciation or runtime acceptance.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const load=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
function audit(bank,main,pictures){
 let checks=0;const check=(v,msg)=>{checks++;if(!v)throw Error(msg)};
 const norm=s=>s.toLowerCase().replace(/[\s-]/g,"");
 const old=new Set(main.compounds.map(x=>norm(x.answer))), seen=new Set(), ids=new Set();
 check(bank.entries.length===50,"count");check(bank.locale==="en-AU"&&bank.mode==="compounds","scope");
 check(bank.acceptance.playable===false&&bank.counts.confirmedPlayableAdded===0&&bank.counts.mediaAdded===0,"activation");
 for(const e of bank.entries){
  check(e.locale==="en-AU"&&e.mode==="compounds"&&e.sourceOnly===true&&e.playable===false,"row scope");
  check(e.parts.length===2&&e.parts.every(x=>typeof x==="string"&&x.length>0)&&norm(e.parts.join(""))===norm(e.answer),"compound parts "+e.id);
  check(!old.has(norm(e.answer))&&!seen.has(norm(e.answer)),"answer overlap "+e.id);seen.add(norm(e.answer));
  check(!ids.has(e.id),"ID overlap");ids.add(e.id);
  check(e.pictureChoices.length===3&&new Set(e.pictureChoices.map(c=>norm(c.word))).size===3,"choices");
  check(e.pictureChoices[e.correctIndex]?.word===e.answer&&e.pictureChoices.filter(c=>c.word===e.answer).length===1,"answer");
  check(e.incorrectOptions.length===2&&e.incorrectOptions.every(c=>c.word!==e.answer&&e.pictureChoices.some(p=>p.word===c.word)&&c.reason.length>10),"distractor rationale");
  check(e.visibleQuestion==="What word do you get when you put the words together?","visible prompt");
  check(e.spokenPrompt===`Put these words together: ${e.parts[0]}. ${e.parts[1]}.`,"spoken prompt");
  check(e.nativeSpeechApproved===false&&e.ttsVerified===false&&e.actualAudioVerified===false&&e.physicalDeviceVerified===false,"acceptance");
  for(const c of e.pictureChoices){
   check(c.pictureApproved===false&&c.motif.length>10,"motif");
   check(c.assetNeeded?c.emoji===null&&c.pictureKey===null:typeof pictures[c.pictureKey]==="string"&&pictures[c.pictureKey]===c.emoji,"asset evidence "+c.word);
  }
  const known=e.pictureChoices.filter(c=>c.emoji).map(c=>c.emoji.replace(/\uFE0F/g,""));
  check(new Set(known).size===known.length,"identical known pictures");
 }
 check([0,1,2].map(n=>bank.entries.filter(e=>e.correctIndex===n).length).join(",")==="17,17,16","positions");
 check(bank.counts.answerMotifsNeedingAsset===bank.entries.filter(e=>e.pictureChoices[e.correctIndex].assetNeeded).length,"asset count");
 return checks;
}
const bank=load("src/content/soundPlay/en-AU-compounds-20261123-2146-draft.json"), main=load('src/content/englishListeningPath.json'), pictures=load('src/content/englishSoundPlayPictures.json');
console.log('Source assertions passed:',audit(bank,main,pictures));
const mutations=[b=>b.entries[0].parts[0]="fake",b=>b.entries[1].id=b.entries[0].id,b=>b.entries[0].correctIndex=1,b=>b.entries[0].playable=true,b=>b.entries[0].pictureChoices[0].pictureApproved=true,b=>b.entries[0].pictureChoices[0].emoji="🦄",b=>b.entries[0].visibleQuestion="toolbox",b=>b.entries.pop()];
for(const mutate of mutations){const copy=JSON.parse(JSON.stringify(bank));mutate(copy);let rejected=false;try{audit(copy,main,pictures)}catch{rejected=true}if(!rejected)throw Error('Mutation missed');}
console.log('Rejected mutations:',mutations.length);
