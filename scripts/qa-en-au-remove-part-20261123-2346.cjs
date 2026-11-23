const fs=require('node:fs'),path=require('node:path');const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
function audit(bank,pictures,oldRows,families,priorCompounds){
 const fam=new Map(families.flatMap((a,i)=>a.map(w=>[w,i])));const contrast=w=>fam.has(w)?`family:${fam.get(w)}`:pictures[w]?.replace(/\uFE0F/g,"");let n=0;const check=(v,m)=>{n++;if(!v)throw Error(m)};const seen=new Set([...oldRows.map(x=>x[0]),...priorCompounds]),ids=new Set();
 check(bank.entries.length===50,"count");check(bank.locale==="en-AU"&&bank.mode==="removePart"&&bank.acceptance.playable===false&&bank.counts.confirmedPlayableAdded===0,"scope");check(priorCompounds.length===32&&new Set(priorCompounds).size===32,"prior scope");
 for(const e of bank.entries){const id=e.id;
 check(e.locale==="en-AU"&&e.mode==="removePart"&&e.sourceOnly===true&&e.playable===false,id+" scope");
 check(!ids.has(id),id+" id");ids.add(id);check(!seen.has(e.compoundWord),id+" overlap");seen.add(e.compoundWord);
 check(e.removedPart&&e.remainingPart&&(e.compoundWord===e.removedPart+e.remainingPart||e.compoundWord===e.remainingPart+e.removedPart),id+" boundary");
 check(e.removedPosition===(e.compoundWord===e.removedPart+e.remainingPart?"first":"last"),id+" position");
 check(e.answer===e.remainingPart&&e.pictureChoices[e.correctIndex]?.word===e.answer,id+" answer");
 const words=e.pictureChoices.map(c=>c.word);check(words.length===3&&new Set(words).size===3,id+" options");check(words.every(w=>typeof pictures[w]==="string"),id+" picture");check(new Set(words.map(contrast)).size===3,id+" contrast");
 check(e.pictureChoices.every(c=>c.emoji===pictures[c.word]&&c.pictureApproved===false),id+" picture reference");check(!words.includes(e.removedPart),id+" removed option");
 check(e.incorrectOptions.length===2&&new Set(e.incorrectOptions.map(x=>x.word)).size===2&&e.incorrectOptions.every(x=>x.word!==e.answer&&words.includes(x.word)&&x.reason.length>10),id+" distractors");
 check(e.spokenPrompt===`Listen to ${e.compoundWord}. Take away ${e.removedPart}. Which word is left?`,id+" prompt");check(e.visibleQuestion==="Which word is left?",id+" hidden answer");check(e.answerExplanation===`Take ${e.removedPart} away from ${e.compoundWord}. The word left is ${e.answer}.`,id+" explanation");
 check(e.editorialNote.length>20,id+" note");check(!e.nativeSpeechApproved&&!e.ttsVerified&&!e.actualAudioVerified&&!e.physicalDeviceVerified,id+" acceptance");
 }
 check([0,1,2].map(k=>bank.entries.filter(e=>e.correctIndex===k).length).join(",")==="17,17,16","balance");check(bank.counts.distinctAnswers===new Set(bank.entries.map(e=>e.answer)).size,"answer count");return n;
}
const bank=JSON.parse(read("src/content/soundPlay/en-AU-remove-part-20261123-2346-draft.json"));const pictures=JSON.parse(read('src/content/englishSoundPlayPictures.json'));const english=read('src/content/englishSoundPlay.ts');for(const m of english.matchAll(/(?:\{|,)\s*(rain|clock|piano|cup|pan|snow):\s*"([^"]+)"/g))pictures[m[1]]=m[2];const old=JSON.parse(read('src/content/englishOralChallenges.ts').match(/const removalRows = (\[.*?\]) as const;/s)[1]);const families=JSON.parse(read('src/content/englishPictureContrast.ts').match(/englishPictureFamilies:.*?= (\[.*?\]);/s)[1]);const prior=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')).entries.map(e=>e.compoundWord):bank.sourceComparison.priorCompounds;
console.log('Assertions passed:',audit(bank,pictures,old,families,prior));
const mutations=[b=>b.entries[0].removedPart="no",b=>b.entries[0].remainingPart="cat",b=>b.entries[0].removedPosition="last",b=>b.entries[0].correctIndex=2,b=>b.entries[0].pictureChoices[0].emoji="🦄",b=>b.entries[1].id=b.entries[0].id,b=>b.entries[0].playable=true,b=>b.entries[0].visibleQuestion="bird",b=>b.entries.pop(),b=>b.entries[0].compoundWord="snowman"];let rejected=0;for(const m of mutations){const b=JSON.parse(JSON.stringify(bank));m(b);try{audit(b,pictures,old,families,prior)}catch{rejected++}}if(rejected!==mutations.length)throw Error('mutation missed');console.log('Mutations rejected:',rejected);
