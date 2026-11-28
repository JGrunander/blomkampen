// Scoped source comparison only, not project QA or approval.
const fs=require("node:fs"),crypto=require("node:crypto");
const m=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-picture-held-alternatives-20261128.json","utf8"));
function verify(m,read){
 let checks=0;const assert=(x,msg)=>{if(!x)throw Error(msg);checks++};
 const banks=m.bankPaths.map(path=>JSON.parse(read(path,m.sourceBlobs[path])));
 const rows=banks.flatMap(b=>b.tasks.map(task=>({mode:b.mode,task})));
 const prior=JSON.parse(read(m.oldPath,m.sourceBlobs[m.oldPath]));
 const sources=read(m.wordsPath,m.sourceBlobs[m.wordsPath]),pics=JSON.parse(read(m.picsPath,m.sourceBlobs[m.picsPath]));
 const section=sources.split("export const soundPlayWords:")[1].split("];")[0];
 const map=Object.fromEntries([...section.matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"/gu)].map(x=>[x[1],x[2]]).concat(pics));
 const contrastCode=sources.slice(sources.indexOf("const related:"),sources.indexOf("// Conservative groups")).replace(/: Record<string,string>/g,"").replace(/export function/g,"function").replace(/word: string\): string/,"word)");
 const contrast=Function("soundPlayPictures",contrastCode+"\nreturn soundPictureContrastKey")(map);
 const registry=read(m.regPath,m.sourceBlobs[m.regPath]);
 const normCode=registry.slice(registry.indexOf("function normalizeSoundPlayText"),registry.indexOf("function soundPlayCountMatches")).replace(/: string/g,"");
 const keyCode=registry.slice(registry.indexOf("export function soundPlayBankKey"),registry.indexOf("export function soundPlayBankRounds")).replace("export function","function").replace(/: SoundPlayRound/g,"").replace(/fallbackStage\?: string/g,"fallbackStage");
 const key=Function(normCode+keyCode+"\nreturn soundPlayBankKey")();
 const rowKey=(mode,t)=>key([t.spokenPrompt,t.answer,t.options,{stage:mode,oralPrompt:mode==="oddOnset"?undefined:t.spokenPrompt}]);
 const pair=(options,answer)=>JSON.stringify(options.filter(x=>x!==answer).map(x=>x.normalize("NFC").toLowerCase()).sort());
 const oral=read(m.oralPath,m.sourceBlobs[m.oralPath]),listen=read(m.listenPath,m.sourceBlobs[m.listenPath]);
 const baseOdd=JSON.parse(oral.match(/const oddRows = (\[.*?\]) as const;/s)[1]);
 const baseEnd=JSON.parse(listen.match(/  ending: (\[[\s\S]*?\n  \]),/)[1].replace(/,\s*\]/g,"]"));
 assert(baseOdd.length===16&&baseEnd.length===24,"base counts");
 assert(banks.every(b=>b.status==="pending-review"&&b.language==="sv"),"all pending");
 assert(new Set(rows.map(x=>x.task.id)).size===rows.length,"unique IDs");
 const originalMap=new Map(rows.map(x=>[x.task.id,x]));
 const repl=new Map(m.proposals.map(p=>[p.id,p]));
 assert(repl.size===32,"32 alternatives");
 for(const p of m.proposals){const old=originalMap.get(p.id),t=p.replacement,others=t.options.filter(w=>w!==t.answer);
   assert(old&&old.mode===p.mode&&JSON.stringify(old.task)===JSON.stringify(p.original),"original "+p.id);
   assert(t.id===p.id&&t.options.length===3&&new Set(t.options).size===3&&t.options.includes(t.answer),"shape");
   assert(t.options.every(w=>!!map[w])&&new Set(t.options.map(w=>map[w].replace(/\uFE0F/gu,""))).size===3&&new Set(t.options.map(contrast)).size===3,"image "+p.id);
   assert(t.answerExplanation.toLocaleLowerCase("sv").includes(t.answer),"explanation");
   if(p.mode==="oddOnset"){assert((t.answer===old.task.answer||m.heldAlternatives.includes(p.id))&&t.spokenPrompt===t.options.join(" … "),"cue");
     assert(t.options.every(w=>p.phonemes[w])&&p.phonemes[others[0]]===p.phonemes[others[1]]&&p.phonemes[t.answer]!==p.phonemes[others[0]],"onset");
   }else if(p.mode==="rhyme"){assert(m.heldAlternatives.includes(p.id)&&p.phonemes[t.spokenPrompt]===p.phonemes[t.answer]&&others.every(w=>p.phonemes[w]&&p.phonemes[w]!==p.phonemes[t.answer]),"rhyme"); const rp=sources.slice(sources.indexOf("const rhymePrompts:"),sources.indexOf("// One new round"));assert(![...rp.matchAll(/([\p{L}]+):\s*"([^"]+)"/gu)].some(x=>x[1]===t.answer&&x[2]===t.spokenPrompt),"base rhyme");
   }else{assert(t.spokenPrompt===old.task.spokenPrompt&&p.phonemes[t.spokenPrompt]===p.phonemes[t.answer]&&others.every(w=>p.phonemes[w]&&p.phonemes[w]!==p.phonemes[t.answer]),"ending");}
 }
 const overlay=rows.map(({mode,task})=>({mode,task:repl.get(task.id)?.replacement??task}));
 const keys=overlay.map(x=>rowKey(x.mode,x.task));assert(new Set(keys).size===keys.length,"registry keys");
 const baseKeys=new Set([...baseOdd.map(([a,b,answer])=>rowKey("oddOnset",{answer,options:[a,b,answer],spokenPrompt:""})),...baseEnd.map(([prompt,answer])=>rowKey("ending",{spokenPrompt:prompt.replace(/^Vilket ord slutar med samma ljud som /,"").replace(/\?$/,""),answer,options:[]}))]);
 for(const x of overlay.filter(x=>repl.has(x.task.id)))assert(!baseKeys.has(rowKey(x.mode,x.task)),"base hit "+x.task.id);
 const pairRows=[...baseOdd.map(([a,b,answer],i)=>({id:"base-"+i,key:pair([a,b,answer],answer)})),...overlay.filter(x=>x.mode==="oddOnset").map(x=>({id:x.task.id,key:pair(x.task.options,x.task.answer)}))];
 for(const p of m.proposals.filter(p=>p.mode==="oddOnset"))assert(pairRows.filter(x=>x.key===pair(p.replacement.options,p.replacement.answer)).length===1,"pair collision "+p.id);
 const grouped=new Map();for(const x of pairRows){if(!grouped.has(x.key))grouped.set(x.key,[]);grouped.get(x.key).push(x.id);}
 const remainingPairVariants=[...grouped].filter(x=>x[1].length>1);
 assert(prior.proposals.every(p=>JSON.stringify(repl.get(p.id))===JSON.stringify(p)),"old alternatives preserved verbatim");
 assert(remainingPairVariants.length===0,"all scoped pair groups resolved in simulation");
 assert(m.heldAlternatives.length===5&&m.heldAlternatives.every(id=>repl.has(id))&&m.additionalHolds.length===11,"held accounting");
 assert(m.variantLedger.length===5&&m.variantLedger.every(x=>x.countBeforeAcceptance===0&&x.status==="pending-review"),"no premature counting");
 return {checks,rows:rows.length,counts:Object.fromEntries(["rhyme","ending","oddOnset"].map(mode=>[mode,rows.filter(x=>x.mode===mode).length])),alternatives:repl.size,remainingHolds:m.additionalHolds.length,baseOdd:baseOdd.length,baseEnd:baseEnd.length,remainingPairVariants};
}
function read(p,sha){const raw=fs.readFileSync(p);const actual=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");if(actual!==sha)throw Error("Source changed: "+p);return raw.toString("utf8");}
console.log(JSON.stringify(verify(m,read),null,2));
