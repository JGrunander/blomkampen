import {applyCharacterClues} from './characterClues';
import {silhouetteForEntry} from './silhouettes';
import {examCategory, examCategoryAllowed} from './examCategories';
import data from './published.json';
import type { ContentEntry, ContentLanguage, ContentPackage } from './validation';
import type { WordData } from '@/data/swedishWords';
import {geographyEntityForEntry} from './geographyLinks';
import {formatCatalogHints} from './hintOrthography';
const prepare=(bank:ContentPackage)=>formatCatalogHints(applyCharacterClues(bank));
export const publishedCatalog=prepare(data as unknown as ContentPackage);
const publishedWordsCache = new Map<ContentLanguage, WordData[]>();
/** Puts the languages that were fetched afterwards on their own places in the bank (see wholeBank.ts). */
export function addEntries(at:readonly number[],entries:ContentEntry[]){
 if(!entries.length||publishedCatalog.entries.some(entry=>entry.entryId===entries[0].entryId))return;
 const late=new Map(prepare({...(data as unknown as ContentPackage),entries}).entries.map((entry,index)=>[at[index],entry]));
 const early=[...publishedCatalog.entries];
 let next=0;
 publishedCatalog.entries.splice(0,early.length,...Array.from({length:early.length+late.size},(_,index)=>late.get(index)??early[next++]));
 publishedWordsCache.clear();
}
export function publishedWords(language:ContentLanguage):WordData[]{
 const cached=publishedWordsCache.get(language);
 if(cached)return [...cached];
 const words=publishedCatalog.entries.filter(e=>e.language===language&&examCategoryAllowed(e.categoryIds,language)).map(e=>({silhouetteId:silhouetteForEntry(e),exerciseType:e.exerciseType,requiredMediaId:e.requiredMediaId,lyricPrompt:e.lyricPrompt,lyricSongTitle:e.lyricSongTitle,entryId:e.entryId,inputAlphabetId:e.inputAlphabetId,geoEntityId:geographyEntityForEntry(e),categoryIds:e.categoryIds,partOfSpeech:e.partOfSpeech,learningGoals:e.learningGoals,word:e.acceptedAnswers[0].normalize('NFC').replace(/ß/g,'ẞ').toUpperCase(),hint:e.hint,vagueHint:e.vagueHint,category:(()=>{const label=examCategory(e.categoryIds[0])?.label??publishedCatalog.categories.find(c=>c.id===e.categoryIds[0])?.labels[language]??e.categoryLabel??e.categoryIds[0];return geographyEntityForEntry(e)&&!label.startsWith("🌍")?"🌍 "+label:label;})(),difficulty:e.difficulty}));
 publishedWordsCache.set(language,words);
 return [...words];
}





