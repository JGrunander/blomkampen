// Pending editorial alternatives; no bank registration or file writes.
// Run from repository root after verifying the candidate ref.
const fs=require("node:fs");
const crypto=require("node:crypto");
const paths={
  "rhyme": "src/content/soundPlay/pending-review/sv-rhyme-registry-prep-20261126.json",
  "ending": "src/content/soundPlay/pending-review/sv-ending-registry-prep-20261126.json",
  "oddOnset": "src/content/soundPlay/pending-review/sv-oddOnset-registry-prep-20261126.json",
  "words": "src/content/swedishSoundPlayWords.ts",
  "pictures": "src/content/swedishListeningPictures.json",
  "oral": "src/content/swedishOralChallenges.ts",
  "listening": "src/content/swedishListeningPath.ts",
  "overrides": "src/content/swedishPictureOverrides.ts",
  "registry": "src/content/soundPlayBankRegistry.ts"
};
const manifest=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-picture-label-proposals-20261127.json","utf8"));
const src=Object.fromEntries(Object.entries(paths).map(([key,path])=>{const raw=fs.readFileSync(path);const sha=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");if(sha!==manifest.sourceBlobs[path])throw Error("Source changed: "+path);return [key,raw.toString("utf8")];}));
function picturesFrom(words,pictures){const section=words.split("export const soundPlayWords:")[1].split("];")[0];return Object.fromEntries([...section.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"/gu)].map(m=>[m[1],m[2]]).concat(JSON.parse(pictures)))}
function verify(manifest,src){
 let checks=0; const assert=(v,msg)=>{if(!v)throw Error(msg);checks++};
 const normalize=w=>w.normalize("NFC").trim().toLowerCase();
 const banks=Object.fromEntries(["rhyme","ending","oddOnset"].map(k=>[k,JSON.parse(src[k])]));
 const all=Object.values(banks).flatMap(b=>b.tasks);
 assert(all.length===236&&new Set(all.map(t=>t.id)).size===236,"236 IDs");
 for(const [mode,b] of Object.entries(banks)){assert(b.status==="pending-review"&&b.language==="sv"&&b.mode===mode,"pending "+mode);assert(b.tasks.length===({rhyme:41,ending:98,oddOnset:97})[mode],"bank size")}
 const pic=picturesFrom(src.words,src.pictures);
 const family={får:"sheep-family",lamm:"sheep-family",hjort:"deer-family",ren:"deer-family",korg:"basket-family",svampkorg:"basket-family"};
 const image=w=>pic[w]?.replace(/\uFE0F/gu,"");
 const contrast=w=>family[w]??image(w);
 const baseOdd=JSON.parse(src.oral.match(/const oddRows = (\[.*?\]) as const;/s)[1]);
 const baseEnd=JSON.parse(src.listening.match(/  ending: (\[[\s\S]*?\n  \]),/)[1].replace(/,\s*\]/g,"]"));
 assert(baseOdd.length===16,"base odd");assert(baseEnd.length===24,"base ending");
 const key=(mode,t)=>JSON.stringify([mode,mode==="oddOnset"?"":normalize(t.spokenPrompt),normalize(t.answer),mode==="oddOnset"?t.options.map(normalize).sort():null]);
 const base=new Set([...baseOdd.map(([a,b,answer])=>key("oddOnset",{answer,options:[a,b,answer]})),...baseEnd.map(([prompt,answer])=>key("ending",{spokenPrompt:prompt.replace(/^Vilket ord slutar med samma ljud som /,"").replace(/\?$/,""),answer}))]);
 const replacement=new Map(manifest.proposals.map(p=>[p.id,p]));
 assert(replacement.size===manifest.proposals.length,"unique proposals");
 const seen=new Set();
 for(const [mode,b] of Object.entries(banks))for(const old of b.tasks){
   const p=replacement.get(old.id),t=p?.replacement??old;
   assert(t.id===old.id,"same ID "+old.id);
   assert(t.options.length===3&&new Set(t.options).size===3&&t.options.includes(t.answer),"three options "+t.id);
   assert(t.options.every(w=>!!image(w))&&new Set(t.options.map(image)).size===3&&new Set(t.options.map(contrast)).size===3,"picture key "+t.id);
   const k=key(mode,t);assert(!seen.has(k),"pending dup "+t.id);seen.add(k);
   if(!p)continue;
   assert(JSON.stringify(old)===JSON.stringify(p.original)&&p.mode===mode,"exact old "+t.id);
   assert(!base.has(k),"base duplicate "+t.id);
   const others=t.options.filter(w=>w!==t.answer),m=p.phonemes;
   if(mode==="oddOnset"){
     assert(old.answer===t.answer&&t.spokenPrompt===t.options.join(" … "),"preserve odd answer/cue "+t.id);
     assert(t.options.every(w=>typeof m[w]==="string")&&m[others[0]]===m[others[1]]&&m[t.answer]!==m[others[0]],"editorial onset "+t.id);
   } else{
     assert(old.spokenPrompt===t.spokenPrompt,"same prompt "+t.id);
     assert(!!m[t.spokenPrompt]&&m[t.spokenPrompt]===m[t.answer]&&others.every(w=>m[w]&&m[w]!==m[t.answer]),"editorial ending "+t.id);
   }
   assert(t.answerExplanation.toLocaleLowerCase("sv").includes(t.answer)&&t.answerExplanation.length>10,"explanation "+t.id);
 }
 assert(seen.size===236,"preserved count");for(const h of manifest.additionalHolds)assert(all.some(t=>t.id===h.id),"hold exists "+h.id);
 return {checks,ids:all.length,proposals:replacement.size,odd:manifest.proposals.filter(p=>p.mode==="oddOnset").length,ending:manifest.proposals.filter(p=>p.mode==="ending").length,hold:manifest.additionalHolds.length,baseOdd:baseOdd.length,baseEnding:baseEnd.length};
}
console.log(JSON.stringify(verify(manifest,src),null,2));
