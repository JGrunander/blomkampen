'use strict';
// It04 – source-only Italian compounds and consonant length pairs, never public gameplay.
const fs=require('node:fs'),path=require('node:path');
const read=(f)=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/'+f+'.json'),'utf8'));
const load=()=>({compounds:read('it-compounds-draft'),contrasts:read('it-length-contrast-draft')});
function auditItalianIt04({compounds,contrasts}){
 let assertions=0;const ok=(v,m)=>{assertions++;if(!v)throw Error("Italian It04 QA: "+m)};
 for(const s of [compounds,contrasts]){ok(s.language==="it"&&s.locale==="it-IT"&&s.status==="source-draft-not-playable"&&s.activeInGame===false,"unapproved source status");}
 ok(compounds.tasks.length===18&&contrasts.pairs.length===10,"reviewed base draft totals");
 ok(compounds.playableBaseTasks===0,"compounds must not be playable");
 const compoundWordSet=new Set(compounds.tasks.map(x=>x.answer));
 const ids=new Set(),semanticDescriptions=new Set();
 ok(compoundWordSet.size===18,"duplicate compound answer");
 for(let i=0;i<compounds.tasks.length;i++){
  const t=compounds.tasks[i];
  ok(t.id==="it-compound-"+String(i+1).padStart(3,"0")&&!ids.has(t.id),"compound ID");ids.add(t.id);
  ok(Array.isArray(t.spokenParts)&&t.spokenParts.length===2&&t.spokenParts.every(x=>x.length>=3)&&t.spokenParts.join("")===t.answer,"authored Italian compound constituent mismatch "+t.answer);
  ok(!semanticDescriptions.has(t.pictureDescription)&&t.pictureDescription.length>=25,"duplicate or vague picture description "+t.answer);semanticDescriptions.add(t.pictureDescription);
  ok(t.distractors.length===2&&new Set([t.answer,...t.distractors]).size===3&&t.distractors.every(w=>compoundWordSet.has(w)),"compound distractor not separate authored concept "+t.answer);
  ok(t.voiceApproved===false&&t.picturesApproved===false&&t.pictureRightsApproved===false&&t.playable===false,"compound accidentally activated");
  ok(typeof t.distractorReason==="string"&&t.distractorReason.length>40,"missing compound rationale");
 }
 const seenContrast=new Set(),endpoints=new Set();let variants=0;
 for(let i=0;i<contrasts.pairs.length;i++){
  const p=contrasts.pairs[i];
  ok(p.id==="it-length-"+String(i+1).padStart(3,"0")&&!ids.has(p.id),"contrast ID");ids.add(p.id);
  ok(p.short!==p.long&&p.short.length>2&&p.long.length>2,"invalid contrast endpoints");
  ok(!seenContrast.has([p.short,p.long].sort().join("|")),"duplicate contrast pair");seenContrast.add([p.short,p.long].sort().join("|"));
  ok(!endpoints.has(p.short)&&!endpoints.has(p.long),"contrast endpoint reused");endpoints.add(p.short);endpoints.add(p.long);
  ok(typeof p.acousticHypothesis==="string"&&p.acousticHypothesis.includes("jämfört med"),"acoustic contrast hypothesis missing");
  ok(p.shortPictureDescription.length>=16&&p.longPictureDescription.length>=16&&p.shortPictureDescription!==p.longPictureDescription,"ambiguous contrast meanings");
  ok(p.variants.length===2,"two directions per contrast");
  ok(p.variants[0].heardWord===p.short&&p.variants[0].correctAnswer===p.short&&p.variants[0].wrongAnswer===p.long,"short contrast direction");
  ok(p.variants[1].heardWord===p.long&&p.variants[1].correctAnswer===p.long&&p.variants[1].wrongAnswer===p.short,"long contrast direction");
  ok(p.nativeAccepted===false&&p.ttsActuallyListened===false&&p.picturesApproved===false&&p.rightsApproved===false&&p.playable===false,"contrast accidentally activated");
  variants+=p.variants.length;
 }
 ok(ids.size===28&&variants===20,"task/variant classification");
 return {assertions,compoundDraftBaseTasks:18,lengthContrastPairs:10,lengthDirectionVariants:20,newDraftBaseTasks:28,totalItalianDraftBaseTasks:211,playableBaseTasks:0,errors:0};
}
module.exports={load,auditItalianIt04};
if(require.main===module){try{process.stdout.write(JSON.stringify(auditItalianIt04(load()))+'\n')}catch(e){process.stderr.write(String(e)+'\n');process.exitCode=1;}}
