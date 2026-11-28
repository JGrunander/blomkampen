import {applyCharacterClues} from './characterClues';
import {silhouetteForEntry} from './silhouettes';
import {examCategory, examCategoryAllowed} from './examCategories';
import data from './published.json';
import type { ContentEntry, ContentLanguage, ContentPackage } from './validation';
import type { WordData } from '@/data/swedishWords';
import {geographyEntityForEntry} from './geographyLinks';
import {formatCatalogHints} from './hintOrthography';
import {resolveBuiltIcelandicOrdinaryLaunch} from './icelandicOrdinaryRelease';
const {icelandicOrdinaryRelease, ...ordinaryContent} = data as unknown as ContentPackage & {icelandicOrdinaryRelease?: unknown};
export const publishedCatalog=formatCatalogHints(applyCharacterClues(ordinaryContent));
export const publishedIcelandicOrdinaryLaunch = resolveBuiltIcelandicOrdinaryLaunch(
 publishedCatalog, icelandicOrdinaryRelease,
);
export function publishedWords(language:ContentLanguage):WordData[]{
 return publishedCatalog.entries.filter(e=>e.language===language&&examCategoryAllowed(e.categoryIds,language)).map(e=>({silhouetteId:silhouetteForEntry(e),exerciseType:e.exerciseType,requiredMediaId:e.requiredMediaId,lyricPrompt:e.lyricPrompt,lyricSongTitle:e.lyricSongTitle,entryId:e.entryId,inputAlphabetId:e.inputAlphabetId,geoEntityId:geographyEntityForEntry(e),categoryIds:e.categoryIds,partOfSpeech:e.partOfSpeech,learningGoals:e.learningGoals,word:e.acceptedAnswers[0].normalize('NFC').replace(/ß/g,'ẞ').toUpperCase(),hint:e.hint,vagueHint:e.vagueHint,category:(()=>{const label=examCategory(e.categoryIds[0])?.label??publishedCatalog.categories.find(c=>c.id===e.categoryIds[0])?.labels[language]??e.categoryLabel??e.categoryIds[0];return geographyEntityForEntry(e)&&!label.startsWith("🌍")?"🌍 "+label:label;})(),difficulty:e.difficulty}));
}





