// Inventory only: missing lookups never count as reviewed content or completion.
const fs=require('node:fs');
const {loadTS}=require('./content-tools.cjs');
const {exerciseHint,equivalentEntry}=loadTS('src/content/exercises.ts');
const bank=JSON.parse(fs.readFileSync('src/content/published.json'));
const exams=new Set(Object.keys(require('../src/content/examProfiles.json')));
const ordinaryTypes=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map','character-image','building-image']);
const entries=bank.entries.filter(e=>!e.categoryIds.some(c=>exams.has(c)));
const missingClues=[],missingMeanings=[],nativeMissing=[];
let clueLookups=0,meaningLookups=0;
for(const e of entries){
 const clue=exerciseHint(bank,e,'nb');clueLookups++;
 if(!clue?.hint?.trim()||!clue?.vagueHint?.trim())missingClues.push({entryId:e.entryId,language:e.language,answer:e.acceptedAnswers[0],exerciseType:e.exerciseType,categoryIds:e.categoryIds});
 if(e.language==='nb'){
  for(const language of Object.keys(bank.languageVariants)){
   const pair=exerciseHint(bank,e,language);
   if(!pair?.hint?.trim()||!pair?.vagueHint?.trim())nativeMissing.push({entryId:e.entryId,clueLanguage:language});
  }
 }else if(ordinaryTypes.has(e.exerciseType)&&!e.exerciseKey){
  meaningLookups++;
  if(!equivalentEntry(bank,e,'nb'))missingMeanings.push({entryId:e.entryId,language:e.language,answer:e.acceptedAnswers[0],conceptId:e.conceptId,exerciseType:e.exerciseType,categoryIds:e.categoryIds});
 }
}
const by=(rows,key)=>rows.reduce((a,r)=>{a[r[key]]=(a[r[key]]??0)+1;return a},{});
const reviewedScope=require('./norwegian-bokmal-59.cjs').reviewScope(bank);
const result={reviewedScope,date:'2026-11-07',baseCommit:'cfbd411527370dd4452bdfd7c400ba822fb61795',scope:'Every non-exam published entry. Includes older nonplayable nursery vocabulary and native grammar, which require individual scope/meaning review; counts are not automatic translation instructions.',publishedBokmalEntries:bank.entries.filter(e=>e.language==='nb').length,clueLookups,missingBokmalClues:missingClues.length,missingCluesByType:by(missingClues,'exerciseType'),missingCluesBySourceLanguage:by(missingClues,'language'),meaningLookups,missingBokmalMeaningLinks:missingMeanings.length,missingMeaningLinksBySourceLanguage:by(missingMeanings,'language'),missingOwnClueLanguages:nativeMissing.length,complete:false,missingClues,missingMeanings,nativeMissing};
fs.writeFileSync('docs/content-review/norwegian-coverage-2026-11-07.json',JSON.stringify(result,null,2)+'\n');
const {missingClues:mc,missingMeanings:mm,nativeMissing:nm,...summary}=result;console.log(summary);console.log({nextClues:mc.slice(0,5),nextMeanings:mm.slice(0,5)});
