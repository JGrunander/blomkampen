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
  // Build deduplication may store an explicit translation that previously
  // resolved through a peer (or remove one). Prove identical live meaning
  // on both sides and exact relationship; do not ignore dormant changes.
  const stored=[];
  const related=(e,t,lang)=>t.id===e.entryId||t.conceptId===e.conceptId||
    e.translationEntryIds?.[lang]===t.id||e.supportCluesFromEntryId===t.id;
  const isEffective=(pair,live,e,lang)=>{
    if(!pair)return true; // absent: verified by runtime resolution
    const instruction=e.answerFormInstructions?.[lang];
    const expected=instruction?{hint:pair.hint+'\n'+instruction,vagueHint:pair.vagueHint+'\n'+instruction}:pair;
    return equal(expected,live);
  };
  for(const [id,e]of oldMap){
    const n=newMap.get(id);
    if((e.hint!==n.hint||e.vagueHint!==n.vagueHint)&&!plan.entries.some(t=>t.id===id))
      return fallback('unexpected stored native clue delta: '+id);
    if(e.hint===n.hint&&e.vagueHint===n.vagueHint&&equal(e.hintTranslations,n.hintTranslations))continue;
    for(const lang of new Set([...Object.keys(e.hintTranslations||{}),...Object.keys(n.hintTranslations||{})])){
      const a=e.hintTranslations?.[lang],b=n.hintTranslations?.[lang];
      if(equal(a,b))continue;
      if(!(byLang.get(lang)||[]).some(t=>related(e,t,lang)))return fallback('unrelated stored clue delta: '+id+'/'+lang);
      const oldLive=exerciseHint(oldBank,e,lang),newLive=exerciseHint(newBank,n,lang);
      if(!isEffective(a,oldLive,e,lang)||!isEffective(b,newLive,n,lang))
        return fallback('stored clue delta not equivalent to actual runtime: '+id+'/'+lang);
      if(!equal(oldLive,newLive)&&!affected.some(x=>x.id===id&&x.language===lang))
        return fallback('unverified effective stored clue: '+id+'/'+lang);
      stored.push({id,language:lang,representationOnly:equal(oldLive,newLive)});
    }
  }
  return {...plan,scope:'native-clues',reason:'exact effective bank comparison; all changed clue pairs mapped to source IDs',shards:[1],
    coverage:['content:build','word-bank-qa','unit:catalog/sharedGame/runtimeHints','effective:all entries and supported languages','browser:exact changed native entries'],affected,stored};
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
