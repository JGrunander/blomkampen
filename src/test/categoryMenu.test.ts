import {describe,it,expect} from 'vitest';
import {buildCategoryMenu,categoryMenuText,menuGroupOrder} from '@/content/categoryMenu';
import {languageOptions} from '@/content/languages';
import {publishedCatalog,publishedWords} from '@/content/runtime';
import {wordMatchesFilter} from '@/utils/wordSelection';

const menus = new Map<string, ReturnType<typeof buildCategoryMenu>>();
const menuFor = (language: Parameters<typeof buildCategoryMenu>[0]) => {
 if (!menus.has(language)) menus.set(language, buildCategoryMenu(language));
 return menus.get(language)!;
};

describe('shared category menu',()=>{
 it('returns isolated runtime arrays when the catalog cache is reused',()=>{
  const first=publishedWords('sv');
  const expectedLength=first.length;
  first.pop();
  expect(publishedWords('sv')).toHaveLength(expectedLength);
 });
 for(const {code} of languageOptions)it(`${code}: retains every available category and only offers playable choices`,()=>{
  const groups=menuFor(code),words=publishedWords(code);
  const options=menuGroupOrder.flatMap(group=>groups[group]);
  expect(new Set(options.map(o=>o.id)).size).toBe(options.length);
  for(const option of options)expect(words.some(w=>wordMatchesFilter(w,option.filter)),option.id).toBe(true);
  const categoryIds=publishedCatalog.categories.filter(c=>words.some(w=>w.categoryIds?.includes(c.id))).map(c=>c.id);
  // The Swedish sj-sound exercise is a curated filter, not a catalog category.
  if(code==='sv')categoryIds.push('swedish-sj-sound');
  if(words.some(w=>wordMatchesFilter(w,{type:'category',categoryKey:'person-names'})))categoryIds.push('person-names');
  expect(options.filter(o=>o.filter.type==='category').map(o=>o.id).sort()).toEqual(categoryIds.sort());
  expect(groups.classes.every(o=>o.filter.type==='wordclass'&&!['tempus','särskrivning'].includes(o.filter.wordClass))).toBe(true);
  expect(Object.values(categoryMenuText(code)).every(Boolean)).toBe(true);
 },15000);
 it('selects exactly the 22 cardinal words in every language',()=>{
  for(const {code} of languageOptions){
   const option=menuFor(code).themes.find(o=>o.id==='math-cardinals');
   if(!option){expect(code).toBe('da');expect(publishedWords(code).some(w=>w.categoryIds?.includes('math-cardinals'))).toBe(false);continue;}
   const selected=publishedWords(code).filter(w=>wordMatchesFilter(w,option.filter));
   expect(selected).toHaveLength(22);
   expect(selected.every(w=>publishedCatalog.entries.find(e=>e.entryId===w.entryId)?.conceptId.startsWith('math.cardinal.'))).toBe(true);
  }
 });
 it('keeps language-specific grammar and special game mode keys',()=>{
  expect(menuFor('fr').grammar.find(o=>o.id==='practice-particles')?.label).toBe('Négation');
  expect(menuFor('zh-Hans').grammar.some(o=>o.id==='practice-classifiers')).toBe(true);
  expect(menuFor('sr').grammar.some(o=>o.id==='practice-determination')).toBe(false);
  for(const language of ['ja','ko'] as const)expect(menuFor(language).grammar.some(o=>o.id==='practice-particles')).toBe(true);
  for(const language of ['sv','en','sr'] as const){
   expect(menuFor(language).signs).toHaveLength(2);
   expect(menuFor(language).signs.every(o=>o.filter.type==='category'&&o.filter.categoryKey.startsWith('Teckenspråk'))).toBe(true);
  }
 },15000);
});
