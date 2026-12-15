const fs=require('node:fs');
const {isDeepStrictEqual:equal}=require('node:util');
const {writeOutputs}=require('./qa-impact-plan.cjs');
function effectiveImpact(plan,oldBank,newBank,exerciseHint,formatHintText){
  const fallback=reason=>({...plan,scope:'full',reason,entries:[],shards:[1,2,3,4],coverage:['unit:all','browser:all']});
  if(plan.scope!=='review-pending'||!plan.entries?.length)return fallback('no effective review proposal');
  const {entries:oldRows,...oldMeta}=oldBank,{entries:newRows,...newMeta}=newBank;
  if(!equal(oldMeta,newMeta)||oldRows.length!==newRows.length)return fallback('published metadata or entry count changed');
  const oldMap=new Map(oldRows.map(e=>[e.entryId,e])),newMap=new Map(newRows.map(e=>[e.entryId,e]));
  if(oldMap.size!==oldRows.length||newMap.size!==newRows.length)return fallback('duplicate published IDs');
  const strip=({hint,vagueHint,hintTranslations,...rest})=>rest;
  for(const [id,e]of oldMap){
    if(!newMap.has(id)||!equal(strip(e),strip(newMap.get(id))))return fallback('published non-clue fields changed: '+id);
  }
  const normalized=(pair,lang)=>({hint:formatHintText(pair.hint,lang),vagueHint:formatHintText(pair.vagueHint,lang)});
  for(const item of plan.entries){
    const old=oldMap.get(item.id),next=newMap.get(item.id);
    if(!old||!next||old.language!==item.language||old.conceptId!==item.conceptId||
       old.acceptedAnswers[0]!==item.answer||
       !equal({hint:old.hint,vagueHint:old.vagueHint},normalized(item.before,item.language))||
       !equal({hint:next.hint,vagueHint:next.vagueHint},normalized(item.after,item.language)))
      throw new Error('P1: intended clue not effective in built bank: '+item.id);
  }
  const byLang=new Map();
  for(const e of plan.entries){if(!byLang.has(e.language))byLang.set(e.language,[]);byLang.get(e.language).push(e);}
  const affected=[];
  for(const [id,e]of oldMap){
    const next=newMap.get(id);
    for(const lang of Object.keys(oldBank.languageVariants)){
      const before=exerciseHint(oldBank,e,lang),after=exerciseHint(newBank,next,lang);
      if(equal(before,after))continue;
      const candidates=(byLang.get(lang)||[]).filter(t=>t.id===id||t.conceptId===e.conceptId||
        e.translationEntryIds?.[lang]===t.id||e.supportCluesFromEntryId===t.id);
      const addInstruction=(pair)=>{
        const instruction=e.answerFormInstructions?.[lang];
        return instruction?{hint:pair.hint+'\n'+instruction,vagueHint:pair.vagueHint+'\n'+instruction}:pair;
      };
      const matching=candidates.filter(t=>equal(before,addInstruction(normalized(t.before,lang)))&&
        equal(after,addInstruction(normalized(t.after,lang))));
      if(matching.length!==1)return fallback('unverified dependent clue: '+id+'/'+lang);
      affected.push({id,language:lang,sourceId:matching[0].id});
    }
  }
  if(plan.entries.some(e=>!affected.some(a=>a.id===e.id&&a.language===e.language)))return fallback('no visible native change');
  // A changed but unused translation may affect a future path; keep full QA for
  // raw clue deltas that do not correspond to a verified live clue dependency.
  const affectedIDs=new Set(affected.map(a=>a.id));
  for(const [id,e]of oldMap)if(!equal(e,newMap.get(id))&&!affectedIDs.has(id))
    return fallback('unverified stored clue delta: '+id);
  return {...plan,scope:'native-clues',reason:'exact effective bank comparison; all changed clue pairs mapped to source IDs',shards:[1],
    coverage:['content:build','word-bank-qa','unit:catalog/sharedGame/runtimeHints','effective:all entries and supported languages','browser:exact changed native entries'],affected};
}
if(require.main===module){
  const [basePath,candidatePath]=process.argv.slice(2);
  const plan=JSON.parse(process.env.QA_IMPACT_PLAN||'null');
  const load=require('./load-content-module.cjs');
  const {formatCatalogHints,formatHintText}=load('src/content/hintOrthography.ts');
  const {applyCharacterClues}=load('src/content/characterClues.ts');
  const {exerciseHint}=load('src/content/exercises.ts');
  const bank=path=>formatCatalogHints(applyCharacterClues(JSON.parse(fs.readFileSync(path,'utf8'))));
  writeOutputs(effectiveImpact(plan,bank(basePath),bank(candidatePath),exerciseHint,formatHintText));
}
module.exports={effectiveImpact};
