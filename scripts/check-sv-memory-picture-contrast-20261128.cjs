// Read-only historical preflight. Run with Node from a repository containing the pinned refs.
// No bank approval or tracked file changes. The simulated overlay is only in memory.
const fs=require("node:fs"),crypto=require("node:crypto"),{execFileSync}=require("node:child_process");
const m=JSON.parse(fs.readFileSync("docs/content-review/sound-play-pending/sv-memory-picture-contrast-20261128.json","utf8"));
function read(ref,path,expected){const b=execFileSync("git",["show",ref+":"+path],{maxBuffer:20*1024*1024});const actual=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");if(actual!==expected)throw Error("Blob changed: "+path+" "+actual);return b.toString("utf8");}
const previous=read(m.refinedSourceRef,"scripts/check-spraklekar-sv-base-net-20261128.cjs","1087b2768ca62481715de992f687081d054474c4");
const pins=JSON.parse(previous.slice(previous.indexOf("const pins=")+11,previous.indexOf(";\nfunction verify")));
const code=previous.slice(previous.indexOf("function verify"),previous.indexOf("function read(path,sha)"));
const verify=Function(code+"\nreturn verify")();
const data=Object.fromEntries(Object.entries(pins).map(([p,h])=>[p,read(p.includes("memory-three")?m.refinedSourceRef:m.sourceRef,p,h)]));
const threePath=Object.keys(pins).find(p=>p.includes("memory-three")),twoPath=Object.keys(pins).find(p=>p.includes("memory-two"));
const three=JSON.parse(data[threePath]),two=JSON.parse(data[twoPath]),newer=JSON.parse(JSON.stringify(three));
let checks=0;const assert=(x,msg)=>{if(!x)throw Error(msg);checks++};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const baseline=verify(p=>data[p],pins);
for(const p of m.proposals){
 const t=newer.tasks.find(t=>t.id===p.id);
 assert(t&&eq(t.sequence,p.original)&&eq(t.options,p.originalOptions)&&t.answer===p.answer&&t.position===p.position,p.id+" original mismatch");
 t.sequence=p.replacement;t.options=p.replacementOptions;t.spokenPrompt=t.sequence.join(" … ");
 assert(t.sequence[t.position]===t.answer,p.id+" wrong position");
 assert(t.answer===p.answer&&t.position===p.position,p.id+" changed answer");
 assert(new Set(t.sequence).size===3&&new Set(t.options).size===3&&eq([...t.sequence].sort(),[...t.options].sort()),p.id+" choices");
}
assert(m.proposals.length===3&&new Set(m.proposals.map(p=>p.id)).size===3,"three proposed replacements");
const all=[...two.tasks,...newer.tasks];
assert(all.length===250,"count");assert(new Set(all.map(t=>t.id)).size===250,"ID uniqueness");
assert(new Set(all.map(t=>JSON.stringify([...t.sequence].sort()))).size===250,"unordered uniqueness");
assert(m.status==="pending-review"&&newer.status==="pending-review"&&two.status==="pending-review","closed gate");
const overlay=verify(p=>p===threePath?JSON.stringify(newer):data[p],pins);
assert(eq(baseline.counts,overlay.counts),"same runtime counts");
console.log(JSON.stringify({checks,baseline:baseline.checks,overlay:overlay.checks,counts:overlay.counts.memory},null,2));
