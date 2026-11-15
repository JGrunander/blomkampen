'use strict';
// en-US review ledger: prevents accidental acceptance or counting inherited tasks as new.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function parseRows(src,name){
 const m=src.match(new RegExp('const '+name+' = \\[([\\s\\S]*?)\\] as const;'));
 if(!m)throw Error('Missing source list '+name);
 return [...m[1].matchAll(/\[((?:"[^"]*"(?:,\s*)?)+)\]/g)]
   .map(x=>[...x[1].matchAll(/"([^"]*)"/g)].map(y=>y[1]));
}
function auditEnUS(m,src){
 const a=parseRows(src,'onsetRows'),b=parseRows(src,'removalRows');let checks=0;
 const ok=(v,s)=>{checks++;if(!v)throw Error('en-US '+s)};
 ok(a.length===16&&b.length===18&&m.tasks.length===34,'source task totals');
 ok(m.locale==='en-US'&&m.newAuthoredBaseTasks===0&&m.regionPlayables===0,'regional counts');
 ok(m.openAcceptanceChecks===204&&m.acceptedChecks===0,'acceptance totals');
 const seen=new Set();
 m.tasks.forEach((t,i)=>{
  ok(!seen.has(t.id),t.id+' duplicate');seen.add(t.id);
  ok(t.sourceOnly&&t.playable===false,t.id+' activation');
  ok(Object.keys(t.assessment).length===6&&Object.values(t.assessment).every(x=>x===false),t.id+' acceptance');
  ok(t.pictures.length===3&&new Set(t.pictures).size===3&&t.pictures.includes(t.answer),t.id+' image choices');
  ok(t.accentReview.length>0,t.id+' review missing');
  if(i<16){
   const [first,second,odd,same,diff]=a[i];
   ok(t.sourceId==='en-odd-onset-'+String(i+1).padStart(3,'0'),t.id+' source ID');
   ok(JSON.stringify(t.spokenWords)===JSON.stringify([first,second,odd]),t.id+' spoken words');
   ok(t.answer===odd&&t.sharedInitial===same&&t.oddInitial===diff,t.id+' sound contrasts');
  }else{
   const j=i-16,[compound,removed,answer,w1,w2]=b[j];
   ok(t.sourceId==='en-remove-part-'+String(j+1).padStart(3,'0'),t.id+' source ID');
   ok(t.compoundWord===compound&&t.removedPart===removed&&t.answer===answer,t.id+' compound');
   ok(JSON.stringify(t.pictures)===JSON.stringify([answer,w1,w2]),t.id+' wrong pictures');
   ok(compound.replace(removed,'')===answer,t.id+' removal on either side');
  }
 });
 return {inheritedSourceTasks:34,newBaseTasks:0,openAcceptanceChecks:204,checks,errors:0};
}
if(require.main===module)console.log(JSON.stringify(auditEnUS(JSON.parse(read('docs/content-review/en-us-oral-review-2026-11-15.json')),read('src/content/englishOralChallenges.ts'))));
module.exports={auditEnUS,parseRows};
