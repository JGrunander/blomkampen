#!/usr/bin/env node
'use strict';
/** Advisory source-QA for 500+500 INACTIVE Swedish oral candidates.
 * The review flags below do not certify pronunciation, TTS or device QA.
 * Run: node scripts/audit-sv-oral-review-20261121.cjs
 */
const fs=require('node:fs'),path=require('node:path');
const files=[
 'sv-oral-20261119-111-draft.json',
 'sv-oral-sentences-next40-20261119-draft.json',
 'sv-oral-syllables-next49-20261119-draft.json',
 ...['','b','c','d','e','f'].map(s=>'sv-oral-next100'+s+'-20261120-draft.json'),
];
const normalize=s=>s.normalize('NFC').toLocaleLowerCase('sv').trim().replace(/\s+/gu,' ');
const number=row=>row.id.split('.').at(-1);
function audit(documents){
 const sentences=documents.flatMap(doc=>doc.sentence??[]);
 const syllables=documents.flatMap(doc=>doc.syllables??[]);
 const errors=[],allIds=new Set();
 const check=(rows,variant,glue)=>{
  const targets=new Set();
  for(const row of rows){
   if(allIds.has(row.id))errors.push('Duplicate ID: '+row.id);
   allIds.add(row.id);
   if(row.language!=='sv'||row.variant!==variant)errors.push('Wrong locale/variant: '+row.id);
   if(row.playable!==false||row.nativeSpeechApproved!==false)
    errors.push('Unapproved candidate exposed: '+row.id);
   if(!Array.isArray(row.spokenUnits)||row.correctCount!==row.spokenUnits.length||
      row.spokenUnits.some(unit=>!unit||!unit.trim())||
      row.spokenUnits.join(glue)!==row.spokenText)
    errors.push('Count/boundary mismatch: '+row.id);
   const key=normalize(row.spokenText);
   if(targets.has(key))errors.push('Duplicate '+variant+' target: '+row.id);
   targets.add(key);
  }
  return targets.size;
 };
 const uniqueSentences=check(sentences,'sentence',' ');
 const uniqueSyllables=check(syllables,'syllables','');
 if(sentences.length!==500||syllables.length!==500)
  errors.push('Expected 500 + 500, found '+sentences.length+' + '+syllables.length);
 const nearPairs=[];
 for(let i=0;i<sentences.length;i++){
  const left=normalize(sentences[i].spokenText).split(' ');
  // Include two-word sentences: near-identical pairs are advisory only,
  // and a different subject may be pedagogically legitimate.
  // Exclude one-word targets, where any different word would trigger a flag.
  if(left.length<2)continue;
  for(let j=i+1;j<sentences.length;j++){
   const right=normalize(sentences[j].spokenText).split(' ');
   if(left.length!==right.length)continue;
   let differences=0;
   for(let k=0;k<left.length&&differences<2;k++)if(left[k]!==right[k])differences++;
   if(differences===1)nearPairs.push({
    ids:[number(sentences[i]),number(sentences[j])],
    phrases:[sentences[i].spokenText,sentences[j].spokenText],
   });
  }
 }
 const singleParts=syllables.filter(row=>row.spokenUnits.length>1&&
  row.spokenUnits.some(unit=>Array.from(unit.normalize('NFC')).length===1))
  .map(row=>({id:number(row),word:row.spokenText,parts:row.spokenUnits.join('|')}));

 // Advisory only: do not infer phonology from a spelling pattern. A visual
 // color boundary inside ck/ng/sj/tj may mislead a beginning reader. Some
 // borrowed words pronounce a pair as two sounds, so inspect each individual
 // word with the selected Swedish TTS before correcting or releasing it.
 const graphemeBoundaryReviews=syllables.flatMap(row=>
  row.spokenUnits.slice(0,-1).flatMap((part,index)=>{
   const pair=(part.slice(-1)+row.spokenUnits[index+1].slice(0,1))
    .toLocaleLowerCase('sv');
   if(!['ck','ng','sj','tj'].includes(pair))return [];
   return [{id:number(row),word:row.spokenText,
    parts:row.spokenUnits.join('|'),letterPair:pair}];
  }));

 // Editorial diversity advisory: inflected versions of the same written
 // stem may still be distinct spoken targets, but should not be mistaken for
 // broad lexical coverage just because their exact strings differ.
 // Intentionally avoid compounds (e.g. sommar/sommarhus) in this heuristic.
 const inflectionSuffixes=new Set(['en','et','ar','er','or','na','arna','erna','orna']);
 const inflectionFamilyReviews=[];
 for(let i=0;i<syllables.length;i++){
  const a=normalize(syllables[i].spokenText);
  for(let j=i+1;j<syllables.length;j++){
   const b=normalize(syllables[j].spokenText);
   const [short,long,first,second]=a.length<=b.length
    ?[a,b,syllables[i],syllables[j]]:[b,a,syllables[j],syllables[i]];
   if(long.startsWith(short)&&inflectionSuffixes.has(long.slice(short.length)))
    inflectionFamilyReviews.push({
     ids:[number(first),number(second)],
     targets:[first.spokenText,second.spokenText],
     note:'Liknande böjningsformer – individuell oral/lexikal granskning krävs',
    });
  }
 }

 return {
  files:files.length,candidates:{sentences:sentences.length,syllables:syllables.length},
  uniqueTargets:{sentences:uniqueSentences,syllables:uniqueSyllables},
  newlyVerifiedPlayable:0,errors,
  advisory:{nearIdenticalOneWordSubstitutionPairs:nearPairs,singleCharacterParts:singleParts,graphemeBoundaryReviews,inflectionFamilyReviews},
  caveat:'Source check only: review flagged items orally; do not activate candidates or count them as playable.',
 };
}
function main(root=path.resolve(__dirname,'..')){
 const docs=files.map(f=>JSON.parse(fs.readFileSync(path.join(root,'src/content/soundPlay',f),'utf8')));
 const result=audit(docs);
 console.log(JSON.stringify(result,null,2));
 if(result.errors.length)process.exitCode=1;
 return result;
}
if(require.main===module)main();
module.exports={audit,main,files};
