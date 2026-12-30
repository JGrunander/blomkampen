const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const examProfiles=require('../src/content/examProfiles.json');
const vocabulary=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map','character-image']);
const normal=value=>String(value||'').normalize('NFC').toLocaleLowerCase().trim();
// A theme that was added to a reviewed word later changes neither the word nor its clues.
const laterThemes=new Set(require('../content/source/everyday-themes.json').map(theme=>theme.id));
function entrySignature(e){return crypto.createHash('sha256').update(JSON.stringify([e.conceptId,e.language,e.displayWord,e.acceptedAnswers,e.categoryIds?.filter(id=>!laterThemes.has(id)),e.hint,e.vagueHint,e.difficulty,e.partOfSpeech,e.inputAlphabetId,e.reading,e.inputMode,e.answerUnits,e.exerciseType,e.exerciseKey])).digest('hex');}
function auditBank(bank,corrections=[],decisions={}){
 const languages=Object.keys(bank.languageVariants);
 const cats=new Set(bank.categories.map(c=>c.id));
 const entries=new Map(bank.entries.map(e=>[e.entryId,e]));
 const changed=new Map(corrections.map(c=>[c.entryId,c]));
 const repeated=new Map(),answers=new Map();
 for(const e of bank.entries.filter(e=>vocabulary.has(e.exerciseType)&&!e.exerciseKey)){
  const k=e.language+'|'+normal(e.vagueHint);if(!repeated.has(k))repeated.set(k,[]);repeated.get(k).push(e);
  const a=e.language+'|'+normal(e.acceptedAnswers[0]);if(!answers.has(a))answers.set(a,[]);answers.get(a).push(e);
 }
 const vocabularyEntries=bank.entries.filter(e=>vocabulary.has(e.exerciseType));
 const byConcept=new Map();for(const e of bank.entries){if(!byConcept.has(e.conceptId))byConcept.set(e.conceptId,[]);byConcept.get(e.conceptId).push(e);}
 const sameExercise=(a,b)=>a.conceptId===b.conceptId&&((a.exerciseKey||b.exerciseKey)?Boolean(a.exerciseKey)&&a.exerciseKey===b.exerciseKey:vocabulary.has(a.exerciseType)&&vocabulary.has(b.exerciseType));
 function translated(e,language){
  if(e.language===language)return e;
  if(e.hintTranslations?.[language])return e.hintTranslations[language];
  if(e.translationEntryIds?.[language])return entries.get(e.translationEntryIds[language]);
  const candidates=(byConcept.get(e.conceptId)||[]).filter(t=>t.language===language&&sameExercise(e,t));
  const level=candidates.filter(t=>t.difficulty===e.difficulty);
  return level.length===1?level[0]:candidates.length===1?candidates[0]:null;
 }
 let clueLookups=0,missingClueLookups=0;
 const ledger=bank.entries.map(e=>{
  const flags=[];const voc=vocabulary.has(e.exerciseType);
  if(!e.categoryIds.length||e.categoryIds.some(id=>!cats.has(id)))flags.push('invalid-category-reference');
  if(!e.hint?.trim())flags.push('missing-direct-clue');
  if(voc&&!e.vagueHint?.trim())flags.push('missing-indirect-clue');
  if(voc&&normal(e.hint)===normal(e.vagueHint))flags.push('identical-direct-indirect-clue');
  if(!['easy','hard'].includes(e.difficulty))flags.push('invalid-word-level');
  if(voc){
   const answer=normal(e.acceptedAnswers[0]);
   const tokens=field=>(normal(e[field]).match(/[\p{L}\p{M}]+/gu)||[]);
   for(const field of ['hint','vagueHint']){
    if([...answer].length<2&&!['zh-Hans','ja','ko'].includes(e.language))continue;
    const leak=['zh-Hans','ja','ko'].includes(e.language)?normal(e[field]).includes(answer):tokens(field).includes(answer);
    if(leak)flags.push('possible-answer-leak:'+field);
   }
   if((repeated.get(e.language+'|'+normal(e.vagueHint))||[]).length>=5)flags.push('reused-indirect-clue-needs-semantic-check');
   if(/(?:^|[^\p{L}])(ELLER|OR|ИЛИ|ODER|OU)(?=$|[^\p{L}])|或|または|또는/u.test(e.acceptedAnswers[0]))flags.push('possible-alternatives-written-as-one-answer');
   const length=(e.answerUnits||Array.from(e.acceptedAnswers[0])).length;
   if(length>24)flags.push('long-answer-needs-playability-check');
   // Registered country exams deliberately have native clues only. Ordinary vocabulary retains all nine language checks.
   const clueLanguages=e.categoryIds.length===1&&Object.hasOwn(examProfiles,e.categoryIds[0])&&examProfiles[e.categoryIds[0]].language===e.language?[e.language]:languages;
   for(const language of clueLanguages){clueLookups++;const clue=translated(e,language);if(!clue?.hint?.trim()||!clue?.vagueHint?.trim()){missingClueLookups++;flags.push('missing-clue-language:'+language);}}
  }
  const c=changed.get(e.entryId);
  const correctedFields=c?Object.keys(c).filter(k=>['hint','vagueHint','difficulty','categoryIds','replacementDisplayWord','acceptedAnswers','partOfSpeech'].includes(k)):[];
  const reviewed=decisions.reviewedEntrySignatures?.[e.entryId]===entrySignature(e);
  return {entryId:e.entryId,language:e.language,word:e.displayWord,wordLevel:e.difficulty,categoryIds:e.categoryIds,technicalCheck:'checked',semanticReview:reviewed?'reviewed':correctedFields.length?'partially-reviewed':'not-yet-complete',correctedFields,flags};
 });
 const summary={scope:'All published entries; technical inventory plus explicit editorial corrections, not a certificate of complete semantic review.',entries:bank.entries.length,vocabularyEntries:vocabularyEntries.length,languages:languages.length,clueLookups,missingClueLookups,correctionTargets:corrections.length,fullySemanticallyReviewed:ledger.filter(e=>e.semanticReview==='reviewed').length,flaggedEntries:ledger.filter(e=>e.flags.length).length,flags:{},perLanguage:{}};
 for(const row of ledger)for(const flag of row.flags)summary.flags[flag]=(summary.flags[flag]||0)+1;
 for(const language of languages){const rows=ledger.filter(e=>e.language===language);summary.perLanguage[language]={entries:rows.length,easy:rows.filter(e=>e.wordLevel==='easy').length,hard:rows.filter(e=>e.wordLevel==='hard').length,corrected:rows.filter(e=>e.correctedFields.length).length,flagged:rows.filter(e=>e.flags.length).length};}
 const levelConflicts=[...answers.values()].filter(es=>new Set(es.map(e=>e.difficulty)).size>1).map(es=>({language:es[0].language,answer:es[0].acceptedAnswers[0],entries:es.map(e=>({id:e.entryId,concept:e.conceptId,level:e.difficulty,learningGoals:e.learningGoals||[]})),status:'inspect-meaning-and-exercise-before-changing'}));
 summary.answerLevelConflictGroups=levelConflicts.length;
 for(const group of levelConflicts){const ids=group.entries.map(e=>e.id).sort();const decision=decisions.levelExceptions?.find(d=>d.language===group.language&&JSON.stringify([...d.entryIds].sort())===JSON.stringify(ids)&&ids.every(id=>d.entrySignatures?.[id]===entrySignature(entries.get(id))));if(decision){group.status='reviewed-distinct-meaning-or-exercise';group.reason=decision.reason;}}
 summary.reviewedLevelExceptions=levelConflicts.filter(g=>g.status==='reviewed-distinct-meaning-or-exercise').length;
 summary.unresolvedLevelConflicts=levelConflicts.length-summary.reviewedLevelExceptions;
 return {summary,ledger,levelConflicts};
}
if(require.main===module){
 const root=path.resolve(__dirname,'..');
 const bank=JSON.parse(fs.readFileSync(process.argv[2]||path.join(root,'src/content/published.json'),'utf8'));
 const corrections=require('./review-existing-content.cjs').readCorrections(root);
 const decisionsPath=path.join(root,'content/source/existing-review-decisions.json');
 const decisions=fs.existsSync(decisionsPath)?JSON.parse(fs.readFileSync(decisionsPath,'utf8')):{};
 const result=auditBank(bank,corrections,decisions);
 const output=process.argv[3]||path.join(root,'docs/EXISTING-CONTENT-AUDIT.json');
 fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result.summary,null,2));
}
module.exports={auditBank,entrySignature};
