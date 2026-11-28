// Pending-only source check. Does not confer editorial or release approval.
const fs=require("node:fs");
const path=require("node:path");
function extract(s,name){const prefix="const "+name+" = ";const line=s.split("\n").find(x=>x.startsWith(prefix));if(!line)throw Error("Cannot locate "+name);return JSON.parse(line.slice(prefix.length).trim().replace(/;$/,"")).split("\n").map(row=>row.split("|"))}
function verify(d,easyText,originalText){
 let assertions=0;const failures=[];const check=(x,label)=>{assertions++;if(!x)failures.push(label)};
 const easyMatch=easyText.match(/export const beginnerSwedishWords[^=]*=\s*(\[[\s\S]*?\]);/);if(!easyMatch)throw Error("No actual Easy source");const easy=JSON.parse(easyMatch[1]),all=new Set(easy.map(r=>r.word)),ids=new Set(),hints=new Set(easy.map(r=>r.clue.toLocaleLowerCase("sv"))),alphabet=new Set("ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ"),counts={medium:0,hard:0},originalRows={};
 if(originalText){originalRows.medium=extract(originalText,"mediumSource");originalRows.hard=extract(originalText,"hardSource")}
 check(easy.length===50,"active easy count");check(all.size===50,"active easy distinct");check(d.rows.length===100,"pending row count");check(d.status==="pending-review","bank gate");
 let clueChanges=0,keyChanges=0,nearChanges=0,specific=0;
 for(const r of d.rows){const w=r.word,label=r.level+"/"+w,chars=Array.from(w);
 check(r.level==="medium"||r.level==="hard",label+" level");counts[r.level]++;
 check(!all.has(w),label+" target overlap");all.add(w);check(!ids.has(r.id),label+" ID overlap");ids.add(r.id);
 check(r.id===`sv-beginner-${r.level}-${w.toLowerCase()}`,label+" stable ID");
 check(chars.length===3&&new Set(chars).size===3,label+" exactly 3 unique letters");check(chars.every(c=>alphabet.has(c)),label+" alphabet");
 check(r.incorrectKeys.length===2&&new Set(r.incorrectKeys).size===2,label+" two distinct wrong");check(r.incorrectKeys.every(c=>alphabet.has(c)&&!w.includes(c)),label+" wrong excludes answer");check(new Set([...chars,...r.incorrectKeys]).size===5,label+" five keys");
 check(typeof r.clue==="string"&&r.clue.length>12,label+" clue length");const clue=r.clue.toLocaleLowerCase("sv");check(!hints.has(clue),label+" unique clue");hints.add(clue);check(!clue.split(/[^\p{L}]+/u).includes(w.toLocaleLowerCase("sv")),label+" exact target leak");
 check(r.playable===false&&r.nativeSpeechApproved===false,label+" no activation");check(Boolean(r.editorialNote),label+" review note");check(r.sourceRow===counts[r.level],label+" stable source row");check(["pending-specific-review","pending-native-review"].includes(r.reviewStatus),label+" pending");
 if(r.level==="hard"){check(r.incorrectKeys.includes(r.nearSoundKey),label+" near key in wrong");check(Boolean(r.nearSoundRationale),label+" near rationale");if(r.nearSoundKey!==r.sourceOriginal.nearSoundKey)nearChanges++}
 else check(!Object.hasOwn(r,"nearSoundKey"),label+" medium no designated near key");
 if(r.reviewStatus==="pending-specific-review"){specific++;check(Boolean(r.specificReview),label+" specific review recorded")}
 if(r.clue!==r.sourceOriginal.clue)clueChanges++;if(JSON.stringify(r.incorrectKeys)!==JSON.stringify(r.sourceOriginal.incorrectKeys))keyChanges++;
 if(originalText){const [ow,oc,ok,on]=originalRows[r.level][r.sourceRow-1]||[];check(ow===w&&oc===r.sourceOriginal.clue&&ok===r.sourceOriginal.incorrectKeys.join(",")&&(r.level!=="hard"||on===r.sourceOriginal.nearSoundKey),label+" exact old row provenance")}
 }
 check(counts.medium===50&&counts.hard===50,"50 per level");check(all.size===150,"150 unique targets including existing easy");check(ids.size===100,"100 stable pending IDs");check(!all.has(d.replacementProposal.word),"replacement distinct");check(d.replacementProposal.status==="proposal-only-not-counted","replacement not counted");
 if(failures.length)throw Error(failures.join("; "));return {assertions,counts,uniqueIncludingEasy:all.size,clueChanges,keyChanges,nearChanges,specific,activeNew:0};
}
const root=path.resolve(__dirname,"..");
const pending=JSON.parse(fs.readFileSync(path.join(root,"docs/content-review/sv-beginner-level-candidates-20261128.json"),"utf8")));
const easy=fs.readFileSync(path.join(root,"src/content/beginnerWords.ts"),"utf8");
const original=process.argv[2]?fs.readFileSync(process.argv[2],"utf8"):undefined;
console.log(JSON.stringify(verify(pending,easy,original),null,2));
