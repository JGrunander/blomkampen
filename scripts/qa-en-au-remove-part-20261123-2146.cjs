const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function audit(bank,pictures,old,families){
 const family=new Map(families.flatMap((a,i)=>a.map(w=>[w,i])));
 const contrast=w=>family.has(w)?`family:${family.get(w)}`:pictures[w]?.replace(/\uFE0F/g,"");
 let n=0;const check=(v,m)=>{n++;if(!v)throw Error(m)};
 const seen=new Set(old.map(x=>x[0])),ids=new Set();
 check(bank.entries.length===32,"count");check(bank.locale==="en-AU"&&bank.mode==="removePart"&&bank.acceptance.playable===false&&bank.counts.confirmedPlayableAdded===0,"scope");
 for(const e of bank.entries){
  check(e.locale==="en-AU"&&e.mode==="removePart"&&e.sourceOnly===true&&e.playable===false,"row scope");
  check(!ids.has(e.id),"id");ids.add(e.id);check(!seen.has(e.compoundWord),"overlap");seen.add(e.compoundWord);
  check(e.removedPart&&e.remainingPart&&(e.compoundWord===e.removedPart+e.remainingPart||e.compoundWord===e.remainingPart+e.removedPart),"exact boundary");
  check(e.removedPosition===(e.compoundWord===e.removedPart+e.remainingPart?"first":"last"),"position");
  check(e.answer===e.remainingPart&&e.pictureChoices[e.correctIndex]?.word===e.answer,"answer");
  const words=e.pictureChoices.map(c=>c.word);
  check(words.length===3&&new Set(words).size===3,"options");
  check(words.every(w=>typeof pictures[w]==="string"),"picture key");
  check(new Set(words.map(contrast)).size===3,"picture contrast");
  check(e.pictureChoices.every(c=>c.emoji===pictures[c.word]&&c.pictureApproved===false),"actual picture reference");
  check(e.incorrectOptions.length===2&&e.incorrectOptions.every(x=>x.word!==e.answer&&words.includes(x.word)&&x.reason.length>10),"distractors");
  check(e.spokenPrompt===`Listen to ${e.compoundWord}. Take away ${e.removedPart}. Which word is left?`,"spoken prompt");
  check(e.visibleQuestion==="Which word is left?","hidden answer");
  check(e.answerExplanation===`Take ${e.removedPart} away from ${e.compoundWord}. The word left is ${e.answer}.`,"explanation");
  check(e.editorialNote.length>30,"individual note");
  check(!e.nativeSpeechApproved&&!e.ttsVerified&&!e.actualAudioVerified&&!e.physicalDeviceVerified,"acceptance");
 }
 check([0,1,2].map(k=>bank.entries.filter(e=>e.correctIndex===k).length).join(",")==="11,11,10","balanced");
 return n;
}
const bank=JSON.parse(read("src/content/soundPlay/en-AU-remove-part-20261123-2146-draft.json")),pictures=JSON.parse(read('src/content/englishSoundPlayPictures.json')),old=JSON.parse(read('src/content/englishOralChallenges.ts').match(/const removalRows = (\[.*?\]) as const;/s)[1]),families=JSON.parse(read('src/content/englishPictureContrast.ts').match(/englishPictureFamilies:.*?= (\[.*?\]);/s)[1]);
console.log('Assertions passed:',audit(bank,pictures,old,families));
const mutations=[b=>b.entries[0].removedPart="no",b=>b.entries[0].remainingPart="cat",b=>b.entries[0].removedPosition="last",b=>b.entries[0].correctIndex=2,b=>b.entries[0].pictureChoices[0].emoji="🦄",b=>b.entries[1].id=b.entries[0].id,b=>b.entries[0].playable=true,b=>b.entries[0].visibleQuestion="man",b=>b.entries.pop()];for(const m of mutations){const copy=JSON.parse(JSON.stringify(bank));m(copy);let rejected=false;try{audit(copy,pictures,old,families)}catch{rejected=true}if(!rejected)throw Error('mutation missed');}console.log('Mutations rejected:',mutations.length);
