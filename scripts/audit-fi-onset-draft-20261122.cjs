// Run from repository root: node scripts/audit-fi-onset-draft-20261122.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const data=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi-odd-onset-draft-20261122.json"),"utf8"));
const pictures=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi.json"),"utf8"));
const existing=fs.readFileSync(path.join(root,"src/content/finnishOralChallenges.ts"),"utf8");
let checks=0;const check=(v,msg)=>{checks++;assert.ok(v,msg)};
check(data.tasks.length===34,"34 tasks"); const targets=new Set();
for(const t of data.tasks){
 const [a,b,odd]=t.spokenWords;
 check(t.visibleInstruction==="Mikä alkaa eri äänteellä?","consistent instruction "+t.id);
 check(t.answer===odd&&t.correctGroup.join("|")===a+"|"+b,"answer "+t.id);
 check(new Set(t.spokenWords).size===3,"unique labels "+t.id);
 check(a[0]===b[0]&&a[0]!==odd[0],"tentative initial contrast "+t.id);
 check(t.spokenWords.every(x=>Object.hasOwn(pictures,x)),"available images "+t.id);
 check(new Set(t.spokenWords.map(x=>pictures[x])).size===3,"distinguishable image symbols "+t.id);
 check(!targets.has(odd),"repeated target "+t.id);targets.add(odd);
 check(!existing.includes('["'+a+'","'+b+'","'+odd+'"'),"already included "+t.id);
 check(t.playable===false&&!t.nativeReviewed&&!t.imageApproved&&!t.voiceVerified,"not accepted "+t.id);
}
console.log(JSON.stringify({status:"SOURCE_ONLY",newCandidates:data.tasks.length,checks,productionPlayableNew:0,nativeVoiceTested:false}));
