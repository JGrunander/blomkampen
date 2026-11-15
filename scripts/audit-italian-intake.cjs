'use strict'; // It06: independent install-free audit of Italian source-only intake.
const fs=require('node:fs'),path=require('node:path');
const read=n=>JSON.parse(fs.readFileSync(path.resolve(__dirname,'../src/content/soundPlay/it-'+n+'-draft.json'),'utf8'));
const load=()=>Object.fromEntries(['source','onset','rhyme','ending','blend','compounds',
  'length-contrast','odd-onset','remove-part'].map(n=>[n,read(n)]));
function auditItalianIntake(d) {
 const groups=[['sentence',d.source.sentences,36],['syllables',d.source.syllables,58],
  ['onset',d.onset.tasks,20],['rhyme',d.rhyme.tasks,18],['ending',d.ending.tasks,24],
  ['blend',d.blend.tasks,27],['compounds',d.compounds.tasks,18],
  ['length',d['length-contrast'].pairs,10],['oddOnset',d['odd-onset'].tasks,20],
  ['removePart',d['remove-part'].tasks,14]];
 let assertions=0,pictures=0,openEvidence=0;const seen=new Set();
 const ok=(x,m)=>{assertions++;if(!x)throw Error('It06 audit '+m)};
 for(const [m,rows,n] of groups){
  ok(rows.length===n,m+' base total');
  for(const r of rows){
   ok(!seen.has(r.id),r.id+' duplicated');seen.add(r.id);
   ok(r.playable!==true,r.id+' was activated');
   if(m==='sentence'||m==='syllables'){
    ok(r.count===(m==='sentence'?r.tokens:r.segments).length,r.id+' spoken count');
    if(m==='syllables')ok(r.segments.join('')===r.word,r.id+' spoken split');
    openEvidence+=4;
   }else{
    pictures++;openEvidence+=6;
    if(['onset','rhyme','ending','blend','compounds'].includes(m))
     ok(r.distractors.length===2&&new Set([r.answer,...r.distractors]).size===3,r.id+' distractors');
    if(m==='oddOnset')ok(r.spokenWords.length===3&&r.spokenWords.every((w,i)=>r.pictures[i].word===w),
     r.id+' answer order');
    if(m==='removePart')ok(r.compoundWord.startsWith(r.removedSpokenPart)&&
     r.compoundWord.slice(r.removedSpokenPart.length)===r.remainingWord,r.id+' morphology');
    if(m==='length')ok(r.variants.length===2&&new Set(r.variants.map(x=>x.correctAnswer)).size===2,
     r.id+' length variants');
   }
  }
 }
 ok(seen.size===245&&pictures===151&&openEvidence===1282,'summary');
 return {baseDrafts:245,pictureDrafts:151,openEvidenceChecks:1282,
  acceptedEvidenceChecks:0,playable:0,assertions};
}
if(require.main===module)process.stdout.write(JSON.stringify(auditItalianIntake(load()))+'\n');
module.exports={load,auditItalianIntake};
