import {normalizeAnswer,normalizeOrthography,type ContentEntry,type LanguageDefinition} from './validation';
export function answerMatches(entry:ContentEntry,value:string,definition:LanguageDefinition):boolean {
 const normalize=(s:string)=>entry.caseSensitive?normalizeOrthography(s,entry.language).trim().replace(/\s+/g,' '):normalizeAnswer(s,entry.language,definition.locale);
 return entry.acceptedAnswers.some(a=>normalize(a)===normalize(value));
}
