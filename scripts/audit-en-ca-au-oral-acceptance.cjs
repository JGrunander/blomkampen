'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function rows(src,name){
 const m=src.match(new RegExp('const '+name+' = \\[([\\s\\S]*?)\\] as const;'));
 if(!m)throw Error('Source '+name+' missing');
 return [...m[1].matchAll(/\\[((?:"[^"]*"(?:,\\s*)?)+)\\]/g)]
  .map(x=>[...x[1].matchAll(/"([^"]*)"/g)].map(y=>y[1]));
}
function audit(ledger,source){
 let count=0;const ok=(v,s)=>{count++;if(!v)throw Error(ledger.locale+': '+s)};
 const onset=rows(source,'onsetRows'),removal=rows(source,'removalRows'),locales=['en-CA','en-AU'];
 ok(locales.includes(ledger.locale),'regional locale');
 ok(onset.length===16&&removal.length===18,'source lengths');
 ok(ledger.tasks.length===34&&ledger.inheritedBaseTasks===34,'candidate count');
 ok(ledger.openAcceptanceChecks===204&&ledger.acceptedChecks===0,'evidence totals');
 ok(ledger.newAuthoredBaseTasks===0&&ledger.regionPlayables===0,'no new or active rounds');
 const seen=new Set();
 ledger.tasks.forEach((t,i)=>{
  ok(!seen.has(t.id),'duplicate ID '+t.id);seen.add(t.id);
  ok(t.locale===ledger.locale&&t.id.startsWith(ledger.locale+'-'),'region ID');
  ok(t.sourceOnly===true&&t.regionOnlyDraft===true&&t.playable===false,'activation');
  ok(Object.keys(t.assessment).length===6&&Object.values(t.assessment).every(v=>v===false),'acceptance without observed evidence');
  ok(t.pictures.length===3&&new Set(t.pictures).size===3&&t.pictures.includes(t.answer),'three distinct picture words');
  ok(t.accentReview.length>0&&t.accentReview.some(x=>x.includes('UNVERIFIED')),'risk note');
  if(i<16){
   const [a,b,c,s,d]=onset[i];
   ok(t.sourceId==='en-odd-onset-'+String(i+1).padStart(3,'0'),'source ID');
   ok(JSON.stringify(t.spokenWords)===JSON.stringify([a,b,c]),'spoken choices');
   ok(t.answer===c&&t.sharedInitial===s&&t.oddInitial===d,'phoneme grouping');
  }else{
   const j=i-16,[compound,part,answer,wrong1,wrong2]=removal[j];
   ok(t.sourceId==='en-remove-part-'+String(j+1).padStart(3,'0'),'source ID');
   ok(t.compoundWord===compound&&t.removedPart===part&&t.answer===answer,'part removal');
   ok(JSON.stringify(t.pictures)===JSON.stringify([answer,wrong1,wrong2]),'picture mapping');
   ok(compound.replace(part,'')===answer,'source compound boundary');
  }
 });
 ok(seen.size===34,'stable IDs');
 return {locale:ledger.locale,checks:count,sourceBaseTasks:34,accepted:0};
}
if(require.main===module){
 const src=read('src/content/englishOralChallenges.ts');
 for(const loc of ['en-ca','en-au']){
  const m=JSON.parse(read('docs/content-review/'+loc+'-oral-review-2026-11-15.json'));
  console.log(JSON.stringify(audit(m,src)));
 }
}
module.exports={audit,rows};
