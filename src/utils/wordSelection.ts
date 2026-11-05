import { WORD_LEVELS, gameplayWordLevel, selectedWordLevels, type WordLevel, type WordLevelSelection } from './wordLevels';
import type { ContentLanguage } from '@/content/validation';
import {examCategories} from '@/content/examCategories';
import categories from '@/content/category-index.json';
const explicitOnlyIds = new Set(categories.filter(c => ['Babblarna','TemaSkola','PassarAlder1-3'].includes(c.filterKey) || c.filterKey.startsWith('Teckenspråk')).map(c => c.id));
const themeKeys = new Set(['Skandinavien','Norden','Europa','Asien','Afrika','Nordamerika','Sydamerika','Oceanien','HarryPotter','Frost','DisneyLionKing','PixarToyStory','PawPatrol','Barnvisor','famous-buildings']);
const themeIds = new Set(categories.filter(c => themeKeys.has(c.filterKey)).map(c => c.id));
const isName = (word: WordData) => !word.geoEntityId && !word.categoryIds?.some(id => themeIds.has(id) || explicitOnlyIds.has(id)) && (word.partOfSpeech === 'proper-noun' || /^(namn|egennamn|names)$/i.test(word.category.trim()));
Object.keys(examCategories).forEach(id=>explicitOnlyIds.add(id));
import type { Difficulty, WordData } from '@/data/swedishWords';
import { matchesFilter, type WordFilter, type WordClass } from './wordClassHelper';
// Individually selected Swedish spellings of the sj sound. Avoid spelling-only
// matching: combinations such as sk and ch can represent different sounds.
export const swedishSjSoundEntryIds = new Set([
 'legacy.sv.0047','legacy.sv.0107','legacy.sv.0112','legacy.sv.0133',
 'legacy.sv.0162','legacy.sv.0169','legacy.sv.0261','legacy.sv.0283',
 'legacy.sv.0346','legacy.sv.0371','legacy.sv.0467','legacy.sv.0489',
 'legacy.sv.0525','legacy.sv.0596','legacy.sv.0608','shared.expression.self-esteem.sv'
]);
export const explicitWordClass=(part?:string):WordClass|undefined=>({pronoun:'pronoun',conjunction:'conjunction',subjunction:'subjunction',numeral:'numeral',adnominal:'adnominal','na-adjective':'adjektiv',adverb:'adverb',preposition:'preposition',interjection:'interjection',particle:'particle',determiner:'determiner',classifier:'classifier',noun:'substantiv','proper-noun':'substantiv',adjective:'adjektiv',verb:'verb',tense:'tempus',compound:'särskrivning'} as Record<string,WordClass>)[part??''];
const isThemeWord = (word: WordData) => !!(word.geoEntityId || word.categoryIds?.some(id=>themeIds.has(id)) || isName(word));
export function wordMatchesFilter(word:WordData,filter:WordFilter):boolean {
 if(filter.type==='multi')return filter.selections.some(f=>wordMatchesFilter(word,f));
 if((filter.type==='all'||filter.type==='wordclass')&&(word.categoryIds?.some(id=>explicitOnlyIds.has(id)) || !matchesFilter(word.category,{type:'all'}) && word.exerciseType!=='nursery-lyric'))return false;
 if(filter.type==='category'&&filter.categoryKey==='shuffle-themes'){
  return wordMatchesFilter(word,{type:'all',includeThemes:true}) && isThemeWord(word);
 }
 if(filter.type==='all'){
  if(word.categoryIds?.includes('legacy-4261726e7669736f72'))return word.exerciseType==='nursery-lyric';
  return !!filter.includeThemes || !(word.geoEntityId || word.categoryIds?.some(id=>themeIds.has(id)) || isName(word));
 }
 if(filter.type==='category'&&filter.categoryKey==='person-names')return isName(word);
 if(filter.type==='category'&&
  (filter.categoryKey==='Barnvisor'||filter.categoryKey==='id:legacy-4261726e7669736f72'))
   return word.exerciseType==='nursery-lyric'&&word.categoryIds?.includes('legacy-4261726e7669736f72')===true;
 if(filter.type==='category'&&filter.categoryKey==='swedish-sj-sound')return !!word.entryId&&swedishSjSoundEntryIds.has(word.entryId);
 if(filter.type==='category'&&filter.categoryKey.startsWith('id:'))return word.categoryIds?.includes(filter.categoryKey.slice(3))??false;
 if(filter.type==='wordclass'){
  if(!matchesFilter(word.category,{type:'all'}))return false;
  const goal=({tempus:'tense','särskrivning':'compound','open compound':'open-compound','hyphenated compound':'hyphenated-compound','closed compound':'closed-compound'} as Record<string,string>)[filter.wordClass];
  if(goal&&word.learningGoals?.includes(goal))return true;
  if(filter.wordClass==='tempus'&&['past','present','progressive'].includes(word.exerciseType??''))return true;
  // Published content must carry its own classification; a topic is not a word class.
  if(word.entryId&&!word.partOfSpeech)return false;
 }
 if(filter.type==='wordclass'&&word.partOfSpeech){if(!matchesFilter(word.category,{type:'all'}))return false;return explicitWordClass(word.partOfSpeech)===filter.wordClass;}
 return matchesFilter(word.category,filter);
}
export function eligibleWords(words:WordData[],difficulty:Difficulty,filter:WordFilter={type:'all'}){
 return words.filter(word=>word.difficulty===difficulty&&wordMatchesFilter(word,filter));
}






const separateLevelIds = new Set(categories.filter(c => c.filterKey === 'Babblarna' || c.filterKey.startsWith('Teckenspråk')).map(c => c.id));
Object.keys(examCategories).forEach(id => separateLevelIds.add(id));
export function isSeparateLevelWord(word: WordData): boolean {
 return word.categoryIds?.some(id => separateLevelIds.has(id)) ?? false;
}
export function usesSeparateWordLevels(filter: WordFilter): boolean {
 if (filter.type === 'multi') return filter.selections.length > 0 && filter.selections.every(usesSeparateWordLevels);
 if (filter.type !== 'category') return false;
 const id = filter.categoryKey.startsWith('id:') ? filter.categoryKey.slice(3) : categories.find(c => c.filterKey === filter.categoryKey)?.id;
 return !!id && separateLevelIds.has(id);
}
/** Special exercises retain their own existing level rather than being reclassified. */
export function roundWordLevel(word: WordData, language: ContentLanguage, teacherOwned = false): WordLevel {
 return teacherOwned || isSeparateLevelWord(word) ? word.difficulty : gameplayWordLevel(word, language);
}
/** Availability is calculated before the player's level selection, using the gameplay category rules. */
export function availableGameplayLevels(words: WordData[], language: ContentLanguage, filter: WordFilter = { type: 'all' }): WordLevel[] {
 const levels = new Set(words.filter(word => wordMatchesFilter(word, filter)).map(word => roundWordLevel(word, language)));
 return WORD_LEVELS.filter(level => levels.has(level));
}
export function playableLevelSelection(selection: WordLevelSelection, available: readonly WordLevel[]): WordLevelSelection {
 const selected = selectedWordLevels(selection);
 if (selected.length === WORD_LEVELS.length) return WORD_LEVELS;
 const retained = selected.filter(level => available.includes(level));
 return retained.length ? (retained.length === 1 ? retained[0] : retained) : available[0] ?? 'easy';
}
export function playableGameSelection(words: WordData[], language: ContentLanguage, selection: WordLevelSelection, filter: WordFilter) {
 const nextFilter: WordFilter = words.some(word => wordMatchesFilter(word, filter)) ? filter : { type: 'all' };
 return { filter: nextFilter, difficulty: playableLevelSelection(selection, availableGameplayLevels(words, language, nextFilter)) };
}
export function eligibleGameplayWords(words: WordData[], selection: WordLevelSelection, language: ContentLanguage, filter: WordFilter = { type: 'all' }): WordData[] {
 const selected = selectedWordLevels(selection);
 if (!selected.length) return [];
 return words.filter(word => wordMatchesFilter(word, filter) && (isSeparateLevelWord(word) || selected.includes(gameplayWordLevel(word, language))));
}

