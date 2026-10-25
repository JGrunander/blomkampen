import {availableMediaIds} from "./media";
import { kanaInputUnits, normalizeAnswer, validatePackage, type ContentEntry, type ContentLanguage, type ContentPackage } from './validation';
export const SUPPORTED_LANGUAGES: ContentLanguage[] = ['sv','en','sr','de','es','zh-Hans','ja','ko','fr'];
export function editedEntry(entry:ContentEntry, patch:Partial<ContentEntry>, bank:ContentPackage):ContentEntry {
 const next={...entry,...patch,reviewStatus:'draft' as const};
 if(Object.prototype.hasOwnProperty.call(patch,'partOfSpeech'))next.partOfSpeechReviewed=false;
 if(patch.acceptedAnswers) {
  const definition=bank.languageVariants[next.inputAlphabetId];
  next.acceptedAnswers=patch.acceptedAnswers.map(s=>next.caseSensitive?s.normalize('NFC').trim():normalizeAnswer(s,next.language,definition.locale));
  if(['zh-Hans','ja','ko'].includes(next.language))next.answerUnits=next.language==='ja'?kanaInputUnits(next.acceptedAnswers[0]):[...next.acceptedAnswers[0]];
  if(next.composition)delete next.composition;
 }
 if(patch.categoryIds)delete next.categoryLabel;
 return next;
}
export function publicationIssues(bank:ContentPackage,entry:ContentEntry) {
 const issues=validatePackage({...bank,entries:[{...entry,reviewStatus:'reviewed'}]}, {forPublication:true, enabledLanguages:SUPPORTED_LANGUAGES, availableInputModes:['alphabet','hanzi-tiles','pinyin','kana','hangul'],availableMediaIds}).issues;
 if(['sv','en','sr'].includes(entry.language)&&!['sv','en','sr'].includes(entry.inputAlphabetId))issues.push({entryId:entry.entryId,field:'inputAlphabetId',message:'Det befintliga bokstavsspelet stöder svenska, engelska och serbiska tangentbord.'});
 if(entry.exerciseType==='swedish-sign'&&!availableMediaIds.includes(entry.requiredMediaId??''))issues.push({entryId:entry.entryId,field:'requiredMediaId',message:'Teckenspråksbilder behöver sakkunnig granskning innan publicering.'});
 return issues;
}
export function mergePackage(input:unknown,base:ContentPackage) {
 const result=validatePackage(input);
 if(!result.valid)return {...result,merged:undefined};
 const pkg=input as ContentPackage;
 if(pkg.entries.length>20000)return {valid:false,issues:[{field:'entries',message:'Högst 20 000 poster per import.'}],merged:undefined};
 const newEntries=new Map(pkg.entries.map(e=>[e.entryId,e]));
 const categories=new Map([...base.categories,...pkg.categories].map(c=>[c.id,c]));
 const merged:ContentPackage={...base,revision:(base.revision??1)+1,categories:[...categories.values()],entries:[...base.entries.map(e=>newEntries.get(e.entryId)??e),...pkg.entries.filter(e=>!base.entries.some(b=>b.entryId===e.entryId))]};
 const check=validatePackage(merged);
 return {...check,merged:check.valid?merged:undefined};
}
