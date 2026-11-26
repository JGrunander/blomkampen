"use strict";
const fs=require("node:fs"),crypto=require("node:crypto"),assert=require("node:assert/strict");
const m=JSON.parse(fs.readFileSync("docs/content-review/sv-picture-registry-prep-20261126.json","utf8"));
// Re-review on combined registry candidate: #375 adds round metadata to this exact blob; preserve historical manifest pins.
const candidatePins={...m.sourceBlobs,"src/content/swedishSoundPlayWords.ts":"b31216361b01a14dbbacf4963c31972b38cca8d4"};
const paths=Object.keys(candidatePins);
const input=Object.fromEntries(paths.map(p=>{const b=fs.readFileSync(p);assert.equal(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),candidatePins[p],p);return [p,b.toString("utf8")]}));
function prepare(input,paths){
 const src=paths.map(p=>input[p]);const docs=src.slice(0,5).map(JSON.parse);
 const jsonStrings=s=>[...s.matchAll(/"(?:[^"\\]|\\.)*"/g)].map(m=>JSON.parse(m[0]));
 const grab=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw Error("missing "+a);const j=s.indexOf(b,i+a.length);if(j<0)throw Error("missing "+b);return s.slice(i+a.length,j)};
 const literal=(s,a,b)=>grab(s,a,b);
 const wordRows=[...literal(src[5],"export const soundPlayWords:", "export type SoundPlayRound").matchAll(/\[\s*"[^"\n]+"\s*,\s*"[^"\n]+"(?:\s*,\s*"[^"\n]+")?\s*\]/g)].map(m=>JSON.parse(m[0]));
 const pictureMap=Object.fromEntries([...wordRows.map(([w,p])=>[w,p]),...JSON.parse(src[6])]);
 const related={får:"sheep-family",lamm:"sheep-family",hjort:"deer-family",ren:"deer-family",korg:"basket-family",svampkorg:"basket-family"};
 const contrast=w=>{if(related[w])return related[w];const p=pictureMap[w]?.replace(/\uFE0F/g,"");const n=p?.replace(/\u200d[♂♀]/g,"");return ["💁","🤵","🧎","🧟","🦹","🧛"].includes(n)?n:p};
 const norm=s=>s.normalize("NFC").trim().toLocaleLowerCase("sv").replace(/[.!?]+$/u,"");
 const rhymeMap=Object.fromEntries([...literal(src[5],"const rhymePrompts:", "// One new round").matchAll(/([\p{L}]+):\s*"([^"]+)"/gu)].map(m=>[m[1],m[2]]));
 const existingRhyme=new Set(Object.values(rhymeMap).map(norm));
 for(const m of literal(src[5],"const originalRounds:", "const rhymePrompts:").matchAll(/"Vad rimmar på ([^"?]+)\?"/g))existingRhyme.add(norm(m[1]));
 const existingEnding=new Set([...src[7].matchAll(/"Vilket ord slutar med samma ljud som ([^"?]+)\?"/g)].map(m=>norm(m[1])));
 if(existingRhyme.size<20||existingEnding.size<10||wordRows.length<100)throw Error("source parser coverage");
 const trio=options=>options.map(norm).sort().join("|");
 const existingOdd=new Set([...literal(src[8],"const oddRows =","const removalRows =").matchAll(/\[\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*,\s*"[^"]+"\s*\]/g)].map(m=>trio(JSON.parse(m[0]).slice(0,3))));
 if(existingOdd.size<10)throw Error("odd parse");
 const heldRhyme={"011":"compound stress: igelkott","017":"compound stress: sköldpadda","022":"secondary stress: papegoja","037":"variable stress: ananas","039":"compound stress: kokosnöt","041":"compound stress: vitlök","043":"possible silent final d in glad","046":"compound stress: tekopp","048":"compound stress: isbit"};
 const heldEnding={"154":"retroflex rn is not plain n","164":"retroflex rn is not plain n"};
 const banks={rhyme:[],ending:[],oddOnset:[]},held=[],seenIds=new Set(),seen={rhyme:new Set(existingRhyme),ending:new Set(existingEnding),oddOnset:new Set(existingOdd)};
 let checks=0;const check=(v,msg)=>{checks++;if(!v)throw Error(msg)};
 const add=(mode,t,reason)=>{check(!seenIds.has(t.id),"duplicate source id "+t.id);seenIds.add(t.id);check(typeof t.spokenPrompt==="string"&&t.spokenPrompt.length>0,"cue");check(t.options.length===3&&new Set(t.options).size===3&&t.options.includes(t.answer),"options "+t.id);const key=mode==="oddOnset"?trio(t.options):norm(t.spokenPrompt);if(!reason&&seen[mode].has(key))reason="existing or repeated spoken cue/trio (not new ground task)";
 if(!reason&&t.options.some(w=>!pictureMap[w]))reason="missing picture key: "+t.options.filter(w=>!pictureMap[w]).join(", ");
 if(!reason&&new Set(t.options.map(contrast)).size!==3)reason="ambiguous picture contrast";
 if(reason){held.push({mode,id:t.id,reason});return}
 seen[mode].add(key);banks[mode].push(t);check(new Set(t.options.map(w=>pictureMap[w].replace(/\uFE0F/g,""))).size===3,"registry picture contrast")};
 for(const x of docs[0].tasks){const s=x.id.split("-").at(-1);add("rhyme",{id:x.id,spokenPrompt:x.cue,answer:x.answer,options:[x.answer,...x.distractors],answerExplanation:`${x.answer} rimmar på ${x.cue}.`},heldRhyme[s]);}
 for(const doc of docs.slice(1,3))for(const x of doc.entries){const s=x.id.split("-").at(-1);check(x.cueFinalPhoneme===x.answerFinalPhoneme,"ending facit "+x.id);check(x.distractorReview.length===2&&x.distractorReview.every(d=>d.finalPhoneme!==x.cueFinalPhoneme&&x.choices.includes(d.word)),"ending distractors "+x.id);add("ending",{id:x.id,spokenPrompt:x.cueWord,answer:x.answer,options:x.choices,answerExplanation:`${x.cueWord} och ${x.answer} slutar med samma ljud.`},heldEnding[s]);}
 for(const x of docs[3].rows){check(x.sharedInitialSound!==x.oddInitialSound,"odd sounds "+x.id);add("oddOnset",{id:x.id,spokenPrompt:x.spokenWords.join(" … "),answer:x.answer,options:x.options,answerExplanation:x.explanation});}
 for(const x of docs[4].entries){check(x.sharedInitialSoundIPA!==x.oddInitialSoundIPA&&x.sharedWords.length===2&&x.sharedWords.every(w=>x.choices.includes(w)&&w!==x.correctAnswer),"odd sounds "+x.id);add("oddOnset",{id:x.id,spokenPrompt:x.choices.join(" … "),answer:x.correctAnswer,options:x.choices,answerExplanation:x.answerExplanation});}
 const results=Object.fromEntries(Object.entries(banks).map(([mode,tasks])=>[mode,{schemaVersion:1,status:"pending-review",id:`sv-${mode}-source-20261122-23`,language:"sv",mode,tasks}]));
 check(seenIds.size===247,"source count");check(Object.values(banks).reduce((n,b)=>n+b.length,0)+held.length===247,"accounting");
 return {results,held,checks,existing:{rhyme:existingRhyme.size,ending:existingEnding.size,oddOnset:existingOdd.size},pictureKeys:Object.keys(pictureMap).length};
}
const actual=prepare(input,paths);for(const p of m.banks){const bank=JSON.parse(fs.readFileSync(p,"utf8"));assert.deepEqual(bank,actual.results[bank.mode]);assert.equal(bank.status,"pending-review");}
assert.deepEqual(actual.held,m.excluded);assert.equal(actual.checks,m.checks);console.log(JSON.stringify({counts:m.counts,held:actual.held.length,checks:actual.checks,verified:"source only"}));
