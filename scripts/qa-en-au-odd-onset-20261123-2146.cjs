const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function audit(bank,pictures,old,families){
 const family=new Map(families.flatMap((a,i)=>a.map(w=>[w,i])));
 const contrast=w=>family.has(w)?`family:${family.get(w)}`:pictures[w]?.replace(/\uFE0F/g,"");
 const signature=(words,answer)=>JSON.stringify([[...words].sort(),answer]);
 const seen=new Set(old.map(x=>signature(x.slice(0,3),x[2]))),ids=new Set();
 let n=0;const check=(v,m)=>{n++;if(!v)throw Error(m)};
 check(bank.entries.length===34,"count");check(bank.locale==="en-AU"&&bank.mode==="oddOnset"&&bank.acceptance.playable===false&&bank.counts.confirmedPlayableAdded===0,"scope");
 for(const e of bank.entries){
  check(e.locale==="en-AU"&&e.mode==="oddOnset"&&e.sourceOnly===true&&e.playable===false,"scope row");
  check(!ids.has(e.id),"id");ids.add(e.id);
  const w=e.spokenOrder;
  check(w.length===3&&new Set(w).size===3,"word count");
  check(e.pictureChoices.length===3&&e.pictureChoices.map(c=>c.word).join("|")===w.join("|"),"alignment");
  check(w[e.correctIndex]===e.answer,"correct index");
  const sig=signature(w,e.answer);check(!seen.has(sig),"duplicate");seen.add(sig);
  check(w.every(x=>typeof pictures[x]==="string"),"missing picture");
  check(new Set(w.map(contrast)).size===3,"contrast");
  check(e.pictureChoices.every(c=>pictures[c.word]===c.emoji&&c.pictureApproved===false),"actual keys");
  const phones=e.pictureChoices.map(c=>c.initialIPA), answerPhone=phones[e.correctIndex], rest=phones.filter((_,i)=>i!==e.correctIndex);
  check(rest[0]===rest[1]&&rest[0]!==answerPhone,"unique phoneme");
  check(phones.every(x=>/^\/[^/]+\/$/.test(x)),"IPA format");
  check(e.answerExplanation.includes(`/${rest[0].slice(1,-1)}/`)&&e.answerExplanation.includes(answerPhone)&&w.every(x=>e.answerExplanation.includes(x)),"explanation");
  check(e.phonologyEditorialNote.length>30,"individual note");
  check(e.visibleQuestion==="Which word begins with a different sound?","visible prompt");
  check(e.spokenPrompt===`${w.join(". ")}. Which word begins with a different sound?`,"spoken order");
  check(!e.nativeSpeechApproved&&!e.ttsVerified&&!e.actualAudioVerified&&!e.physicalDeviceVerified,"acceptance");
 }
 check([0,1,2].map(k=>bank.entries.filter(e=>e.correctIndex===k).length).join(",")==="12,11,11","balanced");
 return n;
}
const bank=JSON.parse(read("src/content/soundPlay/en-AU-odd-onset-20261123-2146-draft.json")),pictures=JSON.parse(read('src/content/englishSoundPlayPictures.json')),old=JSON.parse(read('src/content/englishOralChallenges.ts').match(/const onsetRows = (\[.*?\]) as const;/s)[1]),families=JSON.parse(read('src/content/englishPictureContrast.ts').match(/englishPictureFamilies:.*?= (\[.*?\]);/s)[1]);
console.log('Assertions passed:',audit(bank,pictures,old,families));
const mutations=[b=>b.entries[0].pictureChoices[0].initialIPA=b.entries[0].pictureChoices[1].initialIPA,b=>b.entries[0].correctIndex=2,b=>b.entries[0].pictureChoices[0].emoji="🦄",b=>b.entries[0].spokenOrder.reverse(),b=>b.entries[1].id=b.entries[0].id,b=>b.entries[0].playable=true,b=>b.entries[0].visibleQuestion="lemon",b=>b.entries.pop()];for(const m of mutations){const copy=JSON.parse(JSON.stringify(bank));m(copy);let rejected=false;try{audit(copy,pictures,old,families)}catch{rejected=true}if(!rejected)throw Error('mutation missed');}console.log('Mutations rejected:',mutations.length);
