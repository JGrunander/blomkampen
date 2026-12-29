import type {ContentEntry,ContentLanguage,ContentPackage} from './validation';
const vocabularyTypes=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map','character-image','building-image']);
type ExerciseLookup={
 entries:ContentEntry[];
 byEntryId:Map<string,ContentEntry>;
 byLanguageConcept:Map<string,ContentEntry[]>;
 byLanguageMedia:Map<string,ContentEntry[]>;
};
const exerciseLookupCache=new WeakMap<ContentPackage,ExerciseLookup>();
const lookupKey=(language:ContentLanguage,value:string)=>language+'\u0000'+value;
const appendLookup=(index:Map<string,ContentEntry[]>,key:string,entry:ContentEntry)=>{
 const entries=index.get(key);
 if(entries)entries.push(entry);else index.set(key,[entry]);
};
function exerciseLookup(bank:ContentPackage):ExerciseLookup{
 const cached=exerciseLookupCache.get(bank);
 if(cached?.entries===bank.entries)return cached;
 const byEntryId=new Map<string,ContentEntry>();
 const byLanguageConcept=new Map<string,ContentEntry[]>();
 const byLanguageMedia=new Map<string,ContentEntry[]>();
 for(const entry of bank.entries){
  if(entry.reviewStatus!=='published')continue;
  byEntryId.set(entry.entryId,entry);
  appendLookup(byLanguageConcept,lookupKey(entry.language,entry.conceptId),entry);
  if(entry.exerciseType==='vocabulary'&&!entry.exerciseKey&&entry.requiredMediaId){
   appendLookup(byLanguageMedia,lookupKey(entry.language,entry.requiredMediaId),entry);
  }
 }
 const lookup={entries:bank.entries,byEntryId,byLanguageConcept,byLanguageMedia};
 exerciseLookupCache.set(bank,lookup);
 return lookup;
}
export function sameExercise(a:ContentEntry,b:ContentEntry){
 if(a.conceptId!==b.conceptId)return false;
 if(a.exerciseKey||b.exerciseKey)return !!a.exerciseKey&&a.exerciseKey===b.exerciseKey;
 return vocabularyTypes.has(a.exerciseType)&&vocabularyTypes.has(b.exerciseType);
}
export function equivalentEntry(bank:ContentPackage,source:ContentEntry,language:ContentLanguage){
 if(source.language===language&&source.reviewStatus==='published')return source;
 const lookup=exerciseLookup(bank);
 const targetId=source.translationEntryIds?.[language];
 if(targetId&&['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary'].includes(source.exerciseType)&&!source.exerciseKey){
  const target=lookup.byEntryId.get(targetId);
  if(target?.language===language&&target.exerciseType==='vocabulary'&&!target.exerciseKey)return target;
 }

 const candidates=(lookup.byLanguageConcept.get(lookupKey(language,source.conceptId))??[]).filter(e=>sameExercise(source,e));
 // A reviewed picture can share one playable answer with a vocabulary round.
 if(candidates.length===0 && source.exerciseType==='character-image' && source.requiredMediaId?.startsWith('pop.character.') && !source.exerciseKey){
  const illustratedWords=lookup.byLanguageMedia.get(lookupKey(language,source.requiredMediaId))??[];
  if(illustratedWords.length===1)return illustratedWords[0];
 }
 const sameLevel=candidates.filter(e=>e.difficulty===source.difficulty);
 return sameLevel.length===1?sameLevel[0]:candidates.length===1?candidates[0]:null;
}
function meaningHint(bank:ContentPackage,entry:ContentEntry,language:ContentLanguage){
 // In the word's own language the clue of the word itself is used, because it may have been rewritten for children.
 if(entry.supportClueKey&&language!==entry.language){
  const clue=bank.clueSets?.[entry.supportClueKey]?.[language];
  if(!clue||!entry.exercisePrompt)return null;
  const append=(text:string)=>entry.exercisePrompt==='___'?(text.includes('___')?text:text+' ___'):text+'\n'+entry.exercisePrompt;
  return {hint:append(clue.hint),vagueHint:append(clue.vagueHint)};
 }
 if(entry.language===language)return {hint:entry.hint,vagueHint:entry.vagueHint};
 const explicit=entry.hintTranslations?.[language];
 if(explicit)return explicit;
 if(entry.clueTemplate==='wordclass-context'){
  // The grammar sentence stays in the answer language; only instructions change.
  const instructions:Record<ContentLanguage,string[]>={"da":["Udfyld det manglende ord.","Læs sammenhængen, og tænk over, hvilket ord der passer."],"fi":["Täydennä puuttuva sana.","Lue tilanne ja mieti, mikä sana sopii."],"nb":["Fyll inn ordet som mangler.","Les situasjonen og tenk på hvilket ord som passer."],"sv":["Fyll i det saknade ordet.","Läs situationen och fundera på vilket ord som passar."],"en":["Fill in the missing word.","Read the situation and think about which word fits."],"sr":["Допуни реч која недостаје.","Прочитај ситуацију и размисли која реч одговара."],"de":["Ergänze das fehlende Wort.","Lies die Situation und überlege, welches Wort passt."],"es":["Completa la palabra que falta.","Lee la situación y piensa qué palabra encaja."],"zh-Hans":["填入缺少的词。","读一读这个情境，想想哪个词合适。"],"ja":["空いているところに言葉を入れましょう。","場面を読んで、どんな言葉が合うか考えましょう。"],"ko":["빈칸에 알맞은 말을 넣어 보세요.","상황을 읽고 어떤 말이 어울리는지 생각해 보세요."],"fr":["Complète le mot manquant.","Lis la situation et réfléchis au mot qui convient."]};
  const context=(text:string)=>text.slice(text.indexOf('\n')+1);
  return {hint:instructions[language][0]+'\n'+context(entry.hint),vagueHint:instructions[language][1]+'\n'+context(entry.vagueHint!)};
 }
 const target=equivalentEntry(bank,entry,language);
 return target?{hint:target.hint,vagueHint:target.vagueHint}:null;
}

export function exerciseHint(bank:ContentPackage,entry:ContentEntry,language:ContentLanguage) {
  const meaning = meaningHint(bank, entry, language);
  if (!meaning || !entry.answerFormInstructions) return meaning;

  // The target supplies a clue; the word being answered supplies the required form.
  const instruction = entry.answerFormInstructions[language];
  if (!instruction) return null;
  return {
    hint: meaning.hint + '\n' + instruction,
    vagueHint: meaning.vagueHint === undefined ? undefined : meaning.vagueHint + '\n' + instruction,
  };
}
