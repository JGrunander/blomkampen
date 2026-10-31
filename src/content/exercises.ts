import type {ContentEntry,ContentLanguage,ContentPackage} from './validation';
const vocabularyTypes=new Set(['vocabulary','character-vocabulary','kana-reading','hangul-vocabulary','country-map','character-image']);
export function sameExercise(a:ContentEntry,b:ContentEntry){
 if(a.conceptId!==b.conceptId)return false;
 if(a.exerciseKey||b.exerciseKey)return !!a.exerciseKey&&a.exerciseKey===b.exerciseKey;
 return vocabularyTypes.has(a.exerciseType)&&vocabularyTypes.has(b.exerciseType);
}
export function equivalentEntry(bank:ContentPackage,source:ContentEntry,language:ContentLanguage){
 if(source.language===language&&source.reviewStatus==='published')return source;
 const targetId=source.translationEntryIds?.[language];
 if(targetId&&source.exerciseType==='vocabulary'&&!source.exerciseKey){
  const target=bank.entries.find(e=>e.entryId===targetId&&e.language===language&&e.reviewStatus==='published'&&e.exerciseType==='vocabulary'&&!e.exerciseKey);
  if(target)return target;
 }

 const candidates=bank.entries.filter(e=>e.language===language&&e.reviewStatus==='published'&&sameExercise(source,e));
 const sameLevel=candidates.filter(e=>e.difficulty===source.difficulty);
 return sameLevel.length===1?sameLevel[0]:candidates.length===1?candidates[0]:null;
}
export function exerciseHint(bank:ContentPackage,entry:ContentEntry,language:ContentLanguage){
 if(entry.language===language)return {hint:entry.hint,vagueHint:entry.vagueHint};
 const explicit=entry.hintTranslations?.[language];
 if(explicit)return explicit;
 const target=equivalentEntry(bank,entry,language);
 return target?{hint:target.hint,vagueHint:target.vagueHint}:null;
}
