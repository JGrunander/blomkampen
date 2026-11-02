import type { ContentLanguage } from './validation';

// Country-specific exam identities. Registration alone does not create a menu
// option: the catalog must also contain playable words in the exam's language.
export const examCategories: Record<string, {language: ContentLanguage; label: string}> = {
 'hogskoleprovet-sv': {language:'sv', label:'Högskoleprovet (Sverige)'},
 'sat-en': {language:'en', label:'SAT (United States)'},
 'pau-es': {language:'es', label:'PAU (España)'},
 'bac-francais-fr': {language:'fr', label:'Bac de français (France)'},
 'abitur-de': {language:'de', label:'Abitur (Deutschland)'},
 'prijemni-sr': {language:'sr', label:'Пријемни испит (Србија)'},
 'gaokao-zh-Hans': {language:'zh-Hans', label:'高考（中国）'},
 'common-test-ja': {language:'ja', label:'大学入学共通テスト（日本）'},
 'suneung-ko': {language:'ko', label:'수능 (대한민국)'},
};
export const examCategory = (id: string) => examCategories[id];
export const examCategoryAllowed = (ids: string[], language: ContentLanguage) =>
 ids.every(id => !examCategory(id) || examCategory(id).language === language);
