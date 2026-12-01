// Source-only audit, not a loader, language, image, audio or production approval.
// Run from a checkout of this draft: node scripts/check-sv-memory-review-20261201.cjs
const {readFileSync}=require("node:fs");
function audit(banks,words,atlas,playable) {
 const assert=(cond,msg)=>{if(!cond)throw Error(msg)};
 const key=a=>JSON.stringify([...a].sort());
 const entries=[...words.split("export const soundPlayWords")[1].split("export type SoundPlayRound")[0].matchAll(/\["([^"]+)",\s*"([^"]+)"/g)].map(m=>[m[1],m[2]]);
 const pics=Object.fromEntries([...entries,...atlas]),names=Object.keys(pics);
 // Source reconstruction is intentionally limited to the exact current generator contract.
 for(const s of ["index + 137","index + 579","index * 17 + offset","middleRounds.slice(-3)"])assert(words.includes(s),"Changed source generator: "+s);
 for(const s of ["const extraCount = 1000","i * 137 % words.length","target + 73 + offset","target + 389 + offset","banks[1].flatMap"])assert(playable.includes(s),"Changed runtime generator: "+s);
 const contrast=w=>{let family={får:'sheep-family',lamm:'sheep-family',hjort:'deer-family',ren:'deer-family',korg:'basket-family',svampkorg:'basket-family'};if(family[w])return family[w];const p=pics[w]?.replace(/\uFE0F/g,"")??w;const n=p.replace(/\u200d[♂♀]/g,"");return ["💁","🤵","🧎","🧟","🦹","🧛"].includes(n)?n:p};
 const textFmt=t=>t.replace(/\bdvd\b/giu,"DVD").replace(/(^|[.!?]\s+)(\p{Ll})/gu,(_,p,l)=>p+l.toLocaleUpperCase("sv"));
 const base=[[],[],[]];
 const lr=atlas.map(([answer],i)=>{let used=new Set([contrast(answer)]);const select=start=>{for(let n=0;n<atlas.length;n++){let name=atlas[(start+n)%atlas.length][0],k=contrast(name);if(!used.has(k)){used.add(k);return name}}throw Error("no picture")};let other=select(i+137),third=select(i+579),first=i%2===0,sequence=first?[answer,other,third]:[other,third,answer];let p=first?0:2;let question=textFmt(`Vilken bild nämns ${first?"först":"sist"}? ${sequence.join(". ")}.`);let v={answer,sequence,question};base[p].push(v);return v;});
 const orig=[...["stol","fisk","banan","hatt","sol","raket","mus","bil","apa"],...entries.map(x=>x[0])];const existing=orig.flatMap((answer,i)=>{if(i<2)return[answer];let count=orig.length-2,from=Math.floor((i-2)*lr.length/count),to=Math.floor((i-1)*lr.length/count);return[answer,...lr.slice(from,to).map(r=>r.answer)]});
 existing.forEach((answer,i)=>{let others=[];for(let off=0;others.length<2;off++){let n=names[(i*17+off)%names.length];if(n!==answer&&contrast(n)!==contrast(answer)&&others.every(o=>contrast(o)!==contrast(n)))others.push(n)}let sequence=[others[0],answer,others[1]];base[1].push({answer,sequence,question:textFmt(`Vilken bild nämns i mitten? ${sequence.join(". ")}.`)})});
 const raw=base.map((b,p)=>{let prompt=b[0].question.match(/^.*?[?？]/u)[0],seen=new Set(b.map(r=>r.question)),added=[];for(let i=0;added.length<1000;i++){let target=i*137%names.length,answer=names[target],offset=Math.floor(i/names.length),others=[names[(target+73+offset)%names.length],names[(target+389+offset)%names.length]];if(new Set([answer,...others].map(contrast)).size!==3)continue;let sequence=[...others];sequence.splice(p,0,answer);let question=textFmt(prompt+" "+sequence.join(" … "));if(seen.has(question))continue;seen.add(question);added.push({answer,sequence,question})}return [...b,...added]});
 const baseline=new Set(raw.flat().map(t=>key(t.sequence)));
 assert(raw.flat().length===5309&&baseline.size===3309,"Generator changed: re-inventory, do not assume baseline");
 const all=banks.flatMap(b=>b.tasks);assert(banks.length===2&&banks.every((b,i)=>b.schemaVersion===1&&b.status==="pending-review"&&b.language==="sv"&&b.mode==="memory"&&b.tasks.length===[100,150][i]),"Wrong pending banks");
 assert(new Set(all.map(t=>t.id)).size===250,"Duplicate IDs");
 assert(new Set(all.map(t=>key(t.sequence))).size===250,"Duplicate heard sets");
 let positions={first:0,middle:0,last:0},pictureWords=new Set();
 for(const [i,b] of banks.entries())for(const t of b.tasks){
  assert(t.sequence.length===i+2&&new Set(t.sequence).size===t.sequence.length&&Number.isInteger(t.position)&&t.position>=0&&t.position<t.sequence.length,t.id+" sequence");
  assert(t.sequence[t.position]===t.answer&&t.spokenPrompt===t.sequence.join(" … "),t.id+" spoken answer");
  assert(t.options.length===3&&new Set(t.options).size===3&&t.options.filter(o=>o===t.answer).length===1&&t.sequence.every(w=>t.options.includes(w)),t.id+" choices");
  assert(t.options.every(w=>pics[w])&&new Set(t.options.map(contrast)).size===3,t.id+" pictures");
  assert(!(t.options.includes("gran")&&t.options.includes("träd")),t.id+" ambiguous generic/specific tree");
  assert(!baseline.has(key(t.sequence))&&!baseline.has(key(t.options)),t.id+" main source overlap");
  for(const w of t.options)pictureWords.add(w);
  positions[t.position===0?"first":t.position===t.sequence.length-1?"last":"middle"]++;
 }
 const groups=new Map();for(const t of all){const k=key(t.options);groups.set(k,[...(groups.get(k)??[]),t.id])}
 const sharedChoiceSets=[...groups].filter(([,v])=>v.length>1).map(([choices,ids])=>({choices:JSON.parse(choices),ids}));
 return {pendingIds:all.length,positions,distinctHeardSets:new Set(all.map(t=>key(t.sequence))).size,pictureWords:pictureWords.size,mainRaw:raw.map(r=>r.length),mainUnorderedSets:baseline.size,overlap:0,sharedChoiceSets,approval:false};
}
const read=p=>readFileSync(p,"utf8");
const paths=["docs/content-review/sound-play-pending/sv-memory-two-word-registry-prep-20261126.json","docs/content-review/sound-play-pending/sv-memory-three-word-registry-prep-20261126.json"];
console.log(JSON.stringify(audit(paths.map(p=>JSON.parse(read(p))),read("src/content/swedishSoundPlayWords.ts"),JSON.parse(read("src/content/swedishListeningPictures.json")),read("src/content/playableSoundRounds.ts")),null,2));
