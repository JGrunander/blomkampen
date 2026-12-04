'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function sourceBlobSha(src){return createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex');}
function rows(src,name){
 if(!['onsetRows','removalRows'].includes(name))throw Error('Unexpected array');
 const marker='const '+name+' = ',from=src.indexOf(marker);
 if(from<0)throw Error('Missing '+name);
 const to=src.indexOf(' as const;',from+marker.length);
 if(to<0)throw Error('Invalid '+name);
 return JSON.parse(src.slice(from+marker.length,to));
}

// Independently annotated written initial sounds for inherited English tasks.
// Prevents jointly corrupted source + regional ledger. Not a real accent/TTS approval.
const reviewedEnglishFirstSounds=Object.freeze({
 cat:'/k/',cow:'/k/',dog:'/d/',sun:'/s/',sock:'/s/',bear:'/b/',
 fish:'/f/',fox:'/f/',bus:'/b/',bed:'/b/',moon:'/m/',mouse:'/m/',
 house:'/h/',horse:'/h/',tiger:'/t/',train:'/t/',wolf:'/w/',
 lion:'/l/',leaf:'/l/',boat:'/b/',rabbit:'/r/',ring:'/r/',duck:'/d/',
 pen:'/p/',pig:'/p/',goat:'/g/',grapes:'/g/',shell:'/ʃ/',ship:'/ʃ/',
 chair:'/tʃ/',child:'/tʃ/',wheel:'/w/',key:'/k/',kite:'/k/'
});
function assertReviewedOnsetSounds(onset){
 let checks=0;
 const check=(v,s)=>{checks++;if(!v)throw Error('English oral onset group: '+s)};
 onset.forEach(([first,second,odd,same,different],i)=>{
  check(new Set([first,second,odd]).size===3,'three different words #'+(i+1));
  check(same!==different,'two different initial sounds #'+(i+1));
  check(reviewedEnglishFirstSounds[first]===same,'first '+first+' #'+(i+1));
  check(reviewedEnglishFirstSounds[second]===same,'second '+second+' #'+(i+1));
  check(reviewedEnglishFirstSounds[odd]===different,'odd '+odd+' #'+(i+1));
 });
 return checks;
}
function audit(ledger,source){
 let count=0;const ok=(v,s)=>{count++;if(!v)throw Error(ledger.locale+': '+s)};
 ok(ledger.englishSourcePath==='src/content/englishOralChallenges.ts'&&ledger.englishSourceSha===sourceBlobSha(source),'source blob SHA mismatch; re-review changed English source');
 const onset=rows(source,'onsetRows'),removal=rows(source,'removalRows'),locales=['en-CA','en-AU'];
 count+=assertReviewedOnsetSounds(onset);
 const pictures={...JSON.parse(read('src/content/englishSoundPlayPictures.json')),rain:'🌧️',clock:'🕰️',piano:'🎹',cup:'☕',pan:'🍳',snow:'❄️'};
 const allowedAU={
  'en-AU-remove-part-008':['sandcastle','sand','castle',['castle','key','ring'],'football','ball','foot',['foot','key','ring']],
  'en-AU-remove-part-012':['treehouse','tree','house',['house','bed','fish'],'ladybug','lady','bug',['bug','bed','fish']]
 };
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
  const icons=t.pictures.map(x=>pictures[x]);
  ok(icons.every(Boolean)&&new Set(icons).size===3,'three real distinct pictures');
  ok(t.accentReview.length>0&&t.accentReview.some(x=>x.includes('UNVERIFIED')),'risk note');
  if(i<16){
   const [a,b,c,s,d]=onset[i];
   ok(t.sourceId==='en-odd-onset-'+String(i+1).padStart(3,'0'),'source ID');
   ok(JSON.stringify(t.spokenWords)===JSON.stringify([a,b,c]),'spoken choices');
   ok(JSON.stringify(t.pictures)===JSON.stringify(t.spokenWords),'each spoken word has its matching image in source order');
   ok(t.answer===c&&t.sharedInitial===s&&t.oddInitial===d,'phoneme grouping');
  }else{
   const j=i-16,[compound,part,answer,wrong1,wrong2]=removal[j];
   ok(t.sourceId==='en-remove-part-'+String(j+1).padStart(3,'0'),'source ID');
   const au=ledger.locale==='en-AU'?allowedAU[t.id]:undefined;
   if(au){
    const [newCompound,newPart,newAnswer,newImages,oldCompound,oldPart,oldAnswer,oldImages]=au;
    ok(JSON.stringify([compound,part,answer,[answer,wrong1,wrong2]])===JSON.stringify([oldCompound,oldPart,oldAnswer,oldImages]),'unchanged original source');
    ok(t.regionalProposal?.status==='unapproved-source-alternative','unapproved region candidate only');
    ok(JSON.stringify([t.regionalProposal.englishSourceCompound,t.regionalProposal.englishSourceRemoved,t.regionalProposal.englishSourceAnswer,t.regionalProposal.englishSourcePictures])===JSON.stringify([oldCompound,oldPart,oldAnswer,oldImages]),'explicit source provenance');
    ok(JSON.stringify([t.compoundWord,t.removedPart,t.answer,t.pictures])===JSON.stringify([newCompound,newPart,newAnswer,newImages]),'exact region-specific candidate');
    ok(t.regionalProposal.reason?.length>75,'local reason');
   }else{
    ok(!t.regionalProposal,'no other region substitute');
    ok(t.compoundWord===compound&&t.removedPart===part&&t.answer===answer,'part removal');
    ok(JSON.stringify(t.pictures)===JSON.stringify([answer,wrong1,wrong2]),'picture mapping');
   }
   ok(t.compoundWord===t.removedPart+t.answer||t.compoundWord===t.answer+t.removedPart,'whole word-edge deletion; not an interior substring');
  }
 });
 ok(seen.size===34,'stable IDs');
 if(ledger.locale==='en-AU'){
  const ids=Object.keys(allowedAU).sort();
  ok(JSON.stringify(ledger.tasks.filter(t=>t.regionalProposal).map(t=>t.id).sort())===JSON.stringify(ids),'exactly two regional replacements');
  ok(ledger.unapprovedRegionalCorrections===2&&JSON.stringify(ledger.unapprovedRegionalCorrectionIds)===JSON.stringify(ids),'replacements counted only as unapproved drafts');
 }
 return {locale:ledger.locale,checks:count,sourceBaseTasks:34,accepted:0};
}
if(require.main===module){
 const src=read('src/content/englishOralChallenges.ts');
 for(const loc of ['en-ca','en-au']){
  const m=JSON.parse(read('docs/content-review/'+loc+'-oral-review-2026-11-15.json'));
  console.log(JSON.stringify(audit(m,src)));
 }
}
module.exports={audit,rows,assertReviewedOnsetSounds,sourceBlobSha};
