import {describe,it,expect} from 'vitest';
import {examCategories,examCategoryAllowed} from '@/content/examCategories';
import {buildCategoryMenu} from '@/content/categoryMenu';
import {wordMatchesFilter} from '@/utils/wordSelection';
import {publishedWords} from '@/content/runtime';
import {languageOptions} from '@/content/languages';

describe('country-specific exam categories',()=>{
 it('keeps every exam in its own word language and outside broad filters',()=>{
  for(const [id,exam] of Object.entries(examCategories)){
   for(const {code} of languageOptions)expect(examCategoryAllowed([id],code)).toBe(code===exam.language);
   const word={word:'TEST',difficulty:'easy' as const,hint:'Clue.',category:exam.label,categoryIds:[id]};
   expect(wordMatchesFilter(word,{type:'all'})).toBe(false);
   expect(wordMatchesFilter(word,{type:'wordclass',wordClass:'substantiv'})).toBe(false);
   expect(wordMatchesFilter(word,{type:'category',categoryKey:'id:'+id})).toBe(true);
  }
 });
 it('uses the Swedish country label and keeps the Swedish exam out of other languages',()=>{
  expect(buildCategoryMenu('sv').gymnasium.find(o=>o.id==='hogskoleprovet-sv')?.label).toBe('Högskoleprovet (Sverige)');
  for(const {code} of languageOptions){
   if(code==='sv')continue;
   expect(buildCategoryMenu(code).gymnasium.some(o=>o.id==='hogskoleprovet-sv')).toBe(false);
   expect(publishedWords(code).some(w=>w.categoryIds?.includes('hogskoleprovet-sv'))).toBe(false);
  }
 });
});
