function verifyFinalR(m,read){
let checks=0;const assert=(x,msg)=>{if(!x)throw Error(msg);checks++};
const prior=JSON.parse(read(m.priorPath,m.sourceBlobs[m.priorPath]));
const oldCode=read(m.priorScript,m.sourceBlobs[m.priorScript]);
const oldVerify=Function(oldCode.slice(oldCode.indexOf("function verify("),oldCode.indexOf("\nfunction read(p,sha)"))+"\nreturn verify;")();
const oldResult=oldVerify(prior,read);
assert(oldResult.alternatives===32&&oldResult.remainingHolds===11,"prior QA and holds");
const rows=prior.bankPaths.flatMap(p=>{const b=JSON.parse(read(p,m.sourceBlobs[p]));assert(b.status==="pending-review"&&b.language==="sv","pending source");return b.tasks.map(task=>({mode:b.mode,task}));});
const words=read(prior.wordsPath,m.sourceBlobs[prior.wordsPath]);const pics=JSON.parse(read(prior.picsPath,m.sourceBlobs[prior.picsPath]));
const map=Object.fromEntries([...words.split("export const soundPlayWords:")[1].split("];")[0].matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"/gu)].map(x=>[x[1],x[2]]).concat(pics));
const contrastCode=words.slice(words.indexOf("const related:"),words.indexOf("// Conservative groups")).replace(/: Record<string,string>/g,"").replace(/export function/g,"function").replace(/word: string\): string/,"word)");
const contrast=Function("soundPlayPictures",contrastCode+"\nreturn soundPictureContrastKey")(map);
const registry=read(prior.regPath,m.sourceBlobs[prior.regPath]);
const norm=registry.slice(registry.indexOf("function normalizeSoundPlayText"),registry.indexOf("function soundPlayCountMatches")).replace(/: string/g,"");
const kc=registry.slice(registry.indexOf("export function soundPlayBankKey"),registry.indexOf("export function soundPlayBankRounds")).replace("export function","function").replace(/: SoundPlayRound/g,"").replace(/fallbackStage\?: string/g,"fallbackStage");
const key=Function(norm+kc+"\nreturn soundPlayBankKey")();
const rowKey=(mode,t)=>key([t.spokenPrompt,t.answer,t.options,{stage:mode,oralPrompt:mode==="oddOnset"?undefined:t.spokenPrompt}]);
const listen=read(prior.listenPath,m.sourceBlobs[prior.listenPath]);const base=JSON.parse(listen.match(/  ending: (\[[\s\S]*?\n  \]),/)[1].replace(/,\s*\]/g,"]"));
const basePrompt=base.map(x=>x[0].replace(/^Vilket ord slutar med samma ljud som /,"").replace(/\?$/,""));
const oldRepl=new Map(prior.proposals.map(p=>[p.id,p.replacement]));
const oldRows=rows.map(({mode,task})=>({mode,task:oldRepl.get(task.id)??task}));
const known=new Set(oldRows.filter(x=>x.mode==="ending").map(x=>x.task.spokenPrompt).concat(basePrompt));
const originals=new Map(rows.map(x=>[x.task.id,x]));
const held=new Set(prior.additionalHolds.map(x=>x.id));const next=new Map();
assert(m.status==="pending-review"&&m.language==="sv"&&m.proposals.length===11,"pending 11");
assert(m.acceptance.independentLanguage===false&&m.acceptance.actualVoice===false&&m.acceptance.actualRenderedImages===false&&m.acceptance.runtime===false&&m.acceptance.production===false,"no false acceptance");
for(const p of m.proposals){const t=p.replacement,o=originals.get(p.id);
assert(held.has(p.id)&&!next.has(p.id)&&!oldRepl.has(p.id)&&o?.mode==="ending"&&p.mode==="ending","hold/ownership "+p.id);
assert(JSON.stringify(p.original)===JSON.stringify(o.task)&&t.id===p.id&&p.review==="pending-review","original "+p.id);
assert(t.options.length===3&&new Set(t.options).size===3&&t.options.includes(t.answer)&&!t.options.includes(t.spokenPrompt),"options "+p.id);
assert(!known.has(t.spokenPrompt)&&!/[rR]$/.test(t.spokenPrompt)&&!/[rR]$/.test(t.answer),"new non-r cue "+p.id);
known.add(t.spokenPrompt);
assert(t.options.every(w=>!!map[w])&&new Set(t.options.map(w=>map[w].replace(/\uFE0F/gu,""))).size===3&&new Set(t.options.map(contrast)).size===3,"image "+p.id);
const sound=p.phonemes[t.spokenPrompt];assert(!!sound&&sound===p.phonemes[t.answer]&&t.options.filter(w=>w!==t.answer).every(w=>p.phonemes[w]&&p.phonemes[w]!==sound),"phonemes "+p.id);
assert(t.answerExplanation.toLocaleLowerCase("sv").includes(t.answer)&&t.answerExplanation.toLocaleLowerCase("sv").includes(t.spokenPrompt),"explanation "+p.id);
next.set(p.id,t);
}
assert(next.size===held.size,"all held covered");
const overlay=oldRows.map(({mode,task})=>({mode,task:next.get(task.id)??task}));
assert(new Set(overlay.map(x=>x.task.id)).size===rows.length,"ID preservation");
const keys=overlay.map(x=>rowKey(x.mode,x.task));assert(new Set(keys).size===keys.length,"registry keys");
const ends=overlay.filter(x=>x.mode==="ending");const pair=(p,a)=>JSON.stringify([p,a].map(x=>x.normalize("NFC").toLowerCase()).sort());
const basePairs=new Set(base.map((x,i)=>pair(basePrompt[i],x[1])));
for(const x of ends.filter(x=>next.has(x.task.id))){let p=pair(x.task.spokenPrompt,x.task.answer);assert(!basePairs.has(p)&&ends.filter(y=>pair(y.task.spokenPrompt,y.task.answer)===p).length===1,"pair "+x.task.id);}
return {newChecks:checks,priorChecks:oldResult.checks,rows:rows.length,ending:ends.length,alternatives:oldRepl.size+next.size,holdsWithAlternative:next.size,approved:0};
}
const fs=require("node:fs"),crypto=require("node:crypto");
const m=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-ending-final-r-alternatives-20261128.json","utf8"));
function read(p,sha){const raw=fs.readFileSync(p);const actual=crypto.createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");if(actual!==sha)throw Error("Source changed: "+p);return raw.toString("utf8");}
console.log(JSON.stringify(verifyFinalR(m,read),null,2));
