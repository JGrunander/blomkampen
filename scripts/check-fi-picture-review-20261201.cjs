// Source-only check, not an actual Finnish pronunciation or device test.
const {readFileSync}=require("node:fs");
function auditFi(banks,raw,extra,challenge){
 const assert=(cond,msg)=>{if(!cond)throw Error(msg)};
 const pics={...raw,...extra,naula:"/sound-play/nail.svg",matto:"/sound-play/matto.svg",uuni:"/sound-play/uuni.svg"};
 const baseOdd=JSON.parse(challenge.match(/const onsetRows=(\[\[.*?\]\]) as const/)[1]);
 const baseRemove=JSON.parse(challenge.match(/const removalRows=(\[\[.*?\]\]) as const/)[1]);
 const key=x=>JSON.stringify([...x].sort());
 const [odd,remove]=banks.map(b=>b.tasks),all=[...odd,...remove];
 assert(banks.every((b,i)=>b.schemaVersion===1&&b.status==="pending-review"&&b.language==="fi"&&b.mode===["oddOnset","removePart"][i]&&b.tasks.length===[33,42][i]),"Wrong bank");
 assert(new Set(all.map(t=>t.id)).size===75,"Duplicate IDs");
 assert(new Set(odd.map(t=>key(t.options))).size===33,"Duplicate onset triads");
 assert(new Set(remove.map(t=>JSON.stringify([t.compoundWord,t.removedPart,t.answer]))).size===42,"Duplicate removal task");
 for(const t of all){assert(t.options.length===3&&new Set(t.options).size===3&&t.options.filter(w=>w===t.answer).length===1,t.id+" options");assert(t.options.every(w=>pics[w])&&new Set(t.options.map(w=>pics[w].replace(/\uFE0F/g,""))).size===3,t.id+" distinct pictures");}
 for(const t of odd){const others=t.options.filter(w=>w!==t.answer);assert(others[0][0]===others[1][0]&&t.answer[0]!==others[0][0]&&t.answerExplanation.includes("/"+others[0][0]+"/")&&t.answerExplanation.includes("/"+t.answer[0]+"/"),t.id+" initial phoneme");assert(!baseOdd.some(o=>key(o.slice(0,3))===key(t.options)),t.id+" main overlap");}
 for(const t of remove){assert([t.removedPart+t.answer,t.answer+t.removedPart].includes(t.compoundWord)&&t.answerExplanation===`Kun sanasta ${t.compoundWord} poistetaan ${t.removedPart}, jäljelle jää ${t.answer}.`,t.id+" boundary");assert(!baseRemove.some(o=>o[0]===t.compoundWord&&o[1]===t.removedPart&&o[2]===t.answer),t.id+" main overlap");}
 return {odd:33,removePart:42,uniqueIds:75,pictureWords:new Set(all.flatMap(t=>t.options)).size,baseOdd:baseOdd.length,baseRemove:baseRemove.length,overlap:0,approval:false};
}
const read=p=>readFileSync(p,"utf8");
console.log(JSON.stringify(auditFi(["src/content/soundPlay/pending-review/fi-oddOnset-registry-prep-20261126.json","src/content/soundPlay/pending-review/fi-removePart-registry-prep-20261126.json"].map(p=>JSON.parse(read(p))),JSON.parse(read("src/content/soundPlay/fi.json")),JSON.parse(read("src/content/finnishListeningPath.json")).extraPictures,read("src/content/finnishOralChallenges.ts")),null,2));
