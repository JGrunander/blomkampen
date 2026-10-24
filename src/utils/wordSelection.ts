import type { Difficulty, WordData } from '@/data/swedishWords';
import { matchesFilter, type WordFilter, type WordClass } from './wordClassHelper';
export const explicitWordClass=(part?:string):WordClass|undefined=>({noun:'substantiv','proper-noun':'substantiv',adjective:'adjektiv',verb:'verb',tense:'tempus',compound:'särskrivning'} as Record<string,WordClass>)[part??''];
export function wordMatchesFilter(word:WordData,filter:WordFilter):boolean {
 if(filter.type==='multi')return filter.selections.some(f=>wordMatchesFilter(word,f));
 if(filter.type==='category'&&filter.categoryKey.startsWith('id:'))return word.categoryIds?.includes(filter.categoryKey.slice(3))??false;
 if(filter.type==='wordclass'&&filter.wordClass==='tempus'&&['past','present','progressive'].includes(word.exerciseType??''))return true;
 if(filter.type==='wordclass'&&word.partOfSpeech){if(!matchesFilter(word.category,{type:'all'}))return false;return explicitWordClass(word.partOfSpeech)===filter.wordClass;}
 return matchesFilter(word.category,filter);
}
export function eligibleWords(words:WordData[],difficulty:Difficulty,filter:WordFilter={type:'all'}){
 return words.filter(word=>word.difficulty===difficulty&&wordMatchesFilter(word,filter));
}
