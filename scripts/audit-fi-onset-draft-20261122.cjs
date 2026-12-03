// Run from repository root: node scripts/audit-fi-onset-draft-20261122.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const data=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi-odd-onset-draft-20261122.json"),"utf8"));
const pictures=JSON.parse(fs.readFileSync(path.join(root,"src/content/soundPlay/fi.json"),"utf8"));
const existing=fs.readFileSync(path.join(root,"src/content/finnishOralChallenges.ts"),"utf8");
let checks=0;const check=(v,msg)=>{checks++;assert.ok(v,msg)};
check(data.tasks.length===33,"33 reconciled tasks"); const targets=new Set();
const signature=words=>[...words].sort().join("|");
const mainRows=existing.match(/const onsetRows=\[(.*?)\] as const;/s);
check(Boolean(mainRows),"main onset rows");
const mainTrios=new Set([...mainRows[1].matchAll(/\["([^"]+)","([^"]+)","([^"]+)","[^"]+","[^"]+"\]/g)].map(m=>signature(m.slice(1,4))));
check(mainTrios.size===16,"16 main trios");
const seenTrios=new Set(),positions=[0,0,0];
for(const t of data.tasks){
 const [a,b]=t.correctGroup,odd=t.answer;
 const sig=signature(t.spokenWords);
 check(!seenTrios.has(sig)&&!mainTrios.has(sig),"unordered trio duplicate "+t.id);seenTrios.add(sig);
 check(sig===signature([a,b,odd]),"spoken word membership "+t.id);
 positions[t.spokenWords.indexOf(odd)]++;
 check(t.visibleInstruction==="Mikä alkaa eri äänteellä?","consistent instruction "+t.id);
 check(t.answer===odd&&t.correctGroup.join("|")===a+"|"+b,"answer "+t.id);
 check(new Set(t.spokenWords).size===3,"unique labels "+t.id);
 check(a[0]===b[0]&&a[0]!==odd[0],"tentative initial contrast "+t.id);
 check(t.spokenWords.every(x=>Object.hasOwn(pictures,x)),"available images "+t.id);
 check(new Set(t.spokenWords.map(x=>pictures[x])).size===3,"distinguishable image symbols "+t.id);
 check(!targets.has(odd),"repeated target "+t.id);targets.add(odd);
 check(t.displayImages.every((v,i)=>v===pictures[t.spokenWords[i]]),"picture order "+t.id);
 check(t.playable===false&&!t.nativeReviewed&&!t.imageApproved&&!t.voiceVerified,"not accepted "+t.id);
}
check(positions.join("/") === "11/11/11","balanced answer positions");
console.log(JSON.stringify({status:"SOURCE_ONLY",newCandidates:data.tasks.length,checks,productionPlayableNew:0,nativeVoiceTested:false}));
