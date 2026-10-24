import {normalizeAnswer,type ContentEntry,type LanguageDefinition} from './validation';
export function answerMatches(entry:ContentEntry,value:string,definition:LanguageDefinition):boolean {
 const normalize=(s:string)=>entry.caseSensitive?s.normalize('NFC').trim().replace(/\s+/g,' '):normalizeAnswer(s,entry.language,definition.locale);
 return entry.acceptedAnswers.some(a=>normalize(a)===normalize(value));
}
