import {applyCharacterClues} from './characterClues';
import {silhouetteForEntry} from './silhouettes';
import {examCategory, examCategoryAllowed} from './examCategories';
import data from './published.json';
import type { ContentEntry, ContentLanguage, ContentPackage } from './validation';
import type { WordData } from '@/data/swedishWords';
import {geographyEntityForEntry} from './geographyLinks';
import {formatCatalogHints} from './hintOrthography';
/** In a production build published.json holds Swedish and English. The rest is here where it can be chosen (scripts/split-vocabulary.ts). */
declare global{interface Window{blomkampenOtherLanguages?:{at:number[];entries:ContentEntry[]}}}
export function wholeBank(bank:ContentPackage,rest=typeof window==='undefined'?undefined:window.blomkampenOtherLanguages):ContentPackage{
 if(!rest)return bank;
 const late=new Map(rest.at.map((place,index)=>[place,rest.entries[index]]));
 let next=0;
 return {...bank,entries:Array.from({length:bank.entries.length+late.size},(_,place)=>late.get(place)??bank.entries[next++])};
}
export const publishedCatalog=formatCatalogHints(applyCharacterClues(wholeBank(data as unknown as ContentPackage)));
const publishedWordsCache = new Map<ContentLanguage, WordData[]>();
export function publishedWords(language:ContentLanguage):WordData[]{
 const cached=publishedWordsCache.get(language);
 if(cached)return [...cached];
 const words=publishedCatalog.entries.filter(e=>e.language===language&&examCategoryAllowed(e.categoryIds,language)).map(e=>({silhouetteId:silhouetteForEntry(e),exerciseType:e.exerciseType,requiredMediaId:e.requiredMediaId,lyricPrompt:e.lyricPrompt,lyricSongTitle:e.lyricSongTitle,entryId:e.entryId,inputAlphabetId:e.inputAlphabetId,geoEntityId:geographyEntityForEntry(e),categoryIds:e.categoryIds,partOfSpeech:e.partOfSpeech,learningGoals:e.learningGoals,word:e.acceptedAnswers[0].normalize('NFC').replace(/ß/g,'ẞ').toUpperCase(),hint:e.hint,vagueHint:e.vagueHint,category:(()=>{const label=examCategory(e.categoryIds[0])?.label??publishedCatalog.categories.find(c=>c.id===e.categoryIds[0])?.labels[language]??e.categoryLabel??e.categoryIds[0];return geographyEntityForEntry(e)&&!label.startsWith("🌍")?"🌍 "+label:label;})(),difficulty:e.difficulty}));
 publishedWordsCache.set(language,words);
 return [...words];
}





