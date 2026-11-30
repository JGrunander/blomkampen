import type {ContentEntry,ContentLanguage} from './validation';
import type {ICELANDIC_ORDINARY_ACTIVATION} from './icelandicOrdinaryActivation';
type ClueLanguage=ContentLanguage|typeof ICELANDIC_ORDINARY_ACTIVATION.code;
type CluePair={hint:string;vagueHint?:string};
export type ExerciseEntry=Omit<ContentEntry,'language'|'inputAlphabetId'|'hintTranslations'|'translationEntryIds'>&{
 language:ClueLanguage;
 inputAlphabetId:ClueLanguage;
 hintTranslations?:Partial<Record<ClueLanguage,CluePair>>;
 translationEntryIds?:Partial<Record<ClueLanguage,string>>;
};
type ExerciseCatalogue<Entry extends ExerciseEntry>={
 entries:readonly Entry[];
 clueSets?:Record<string,Partial<Record<ClueLanguage,CluePair>>>;
};
const vocabularyTypes=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map','character-image','building-image']);
export function sameExercise(a:ExerciseEntry,b:ExerciseEntry){
 if(a.conceptId!==b.conceptId)return false;
 if(a.exerciseKey||b.exerciseKey)return !!a.exerciseKey&&a.exerciseKey===b.exerciseKey;
 return vocabularyTypes.has(a.exerciseType)&&vocabularyTypes.has(b.exerciseType);
}
export function equivalentEntry<Entry extends ExerciseEntry>(bank:ExerciseCatalogue<Entry>,source:ExerciseEntry,language:ClueLanguage){
 if(source.language===language&&source.reviewStatus==='published')return source;
 const targetId=source.translationEntryIds?.[language];
 if(targetId&&['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary'].includes(source.exerciseType)&&!source.exerciseKey){
  const target=bank.entries.find(e=>e.entryId===targetId&&e.language===language&&e.reviewStatus==='published'&&e.exerciseType==='vocabulary'&&!e.exerciseKey);
  if(target)return target;
 }

 const candidates=bank.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&sameExercise(source,e));
 // A reviewed picture can share one playable answer with a vocabulary round.
 if(candidates.length===0 && source.exerciseType==='character-image' && source.requiredMediaId?.startsWith('pop.character.') && !source.exerciseKey){
  const illustratedWords=bank.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&e.exerciseType==='vocabulary'&&!e.exerciseKey&&e.requiredMediaId===source.requiredMediaId);
  if(illustratedWords.length===1)return illustratedWords[0];
 }
 const sameLevel=candidates.filter(e=>e.difficulty===source.difficulty);
 return sameLevel.length===1?sameLevel[0]:candidates.length===1?candidates[0]:null;
}
export function exerciseHint(bank:ExerciseCatalogue<ExerciseEntry>,entry:ExerciseEntry,language:ClueLanguage){
 if(entry.supportClueKey){
  const clue=bank.clueSets?.[entry.supportClueKey]?.[language];
  if(!clue||!entry.exercisePrompt)return null;
  const append=(text:string)=>entry.exercisePrompt==='___'?(text.includes('___')?text:text+' ___'):text+'\n'+entry.exercisePrompt;
  return {hint:append(clue.hint),vagueHint:append(clue.vagueHint)};
 }
 if(entry.language===language)return {hint:entry.hint,vagueHint:entry.vagueHint};
 const explicit=entry.hintTranslations?.[language];
 if(explicit)return explicit;
 if(entry.clueTemplate==='wordclass-context'){
  if(language==='is')return null;
  // The grammar sentence stays in the answer language; only instructions change.
  const instructions:Record<ContentLanguage,string[]>={"da":["Udfyld det manglende ord.","Læs sammenhængen, og tænk over, hvilket ord der passer."],"fi":["Täydennä puuttuva sana.","Lue tilanne ja mieti, mikä sana sopii."],"nb":["Fyll inn ordet som mangler.","Les situasjonen og tenk på hvilket ord som passer."],"sv":["Fyll i det saknade ordet.","Läs situationen och fundera på vilket ord som passar."],"en":["Fill in the missing word.","Read the situation and think about which word fits."],"sr":["Допуни реч која недостаје.","Прочитај ситуацију и размисли која реч одговара."],"de":["Ergänze das fehlende Wort.","Lies die Situation und überlege, welches Wort passt."],"es":["Completa la palabra que falta.","Lee la situación y piensa qué palabra encaja."],"zh-Hans":["填入缺少的词。","读一读这个情境，想想哪个词合适。"],"ja":["空いているところに言葉を入れましょう。","場面を読んで、どんな言葉が合うか考えましょう。"],"ko":["빈칸에 알맞은 말을 넣어 보세요.","상황을 읽고 어떤 말이 어울리는지 생각해 보세요."],"fr":["Complète le mot manquant.","Lis la situation et réfléchis au mot qui convient."]};
  const context=(text:string)=>text.slice(text.indexOf('\n')+1);
  return {hint:instructions[language][0]+'\n'+context(entry.hint),vagueHint:instructions[language][1]+'\n'+context(entry.vagueHint!)};
 }
 const target=equivalentEntry(bank,entry,language);
 return target?{hint:target.hint,vagueHint:target.vagueHint}:null;
}

