import {describe,it,expect} from 'vitest';
import sourceA from '../../content/source/popculture-characters-01-2026-10-31.json';
import sourceB from '../../content/source/popculture-characters-02-2026-10-31.json';
import danishStories from '../../content/source/danish-38.json';
import danishFilm from '../../content/source/danish-39.json';
import {categoryGroup,buildCategoryMenu} from '@/content/categoryMenu';
import {publishedWords,publishedCatalog} from '@/content/runtime';
import {languageOptions} from '@/content/languages';
import type {ContentEntry} from '@/content/validation';
import {alphabetFor} from '@/utils/gameLanguageRules';
import {scriptKeys} from '@/components/CharacterInput';
import {wordMatchesFilter} from '@/utils/wordSelection';

const reviewedEntries=[...sourceA.entries,...sourceB.entries] as unknown as ContentEntry[];
const danishReviewedEntries=[...danishStories.entries,...danishFilm.entries];
const categories=[
 {id:'pop-disney-lionking',key:'DisneyLionKing',section:'film'},
 {id:'pop-pixar-toystory',key:'PixarToyStory',section:'film'},
 {id:'pop-paw-patrol',key:'PawPatrol',section:'tv'}
] as const;
describe('Pop culture character category block 01',()=>{
 it('adds three independent playable story categories, with film/TV subgroups on every supported language',()=>{
  for(const option of languageOptions){
   const menus=buildCategoryMenu(option.code).stories;
   const words=publishedWords(option.code);
   for(const c of categories){
    expect(categoryGroup(c.key)).toBe('stories');
    const item=menus.find(i=>i.id===c.id);
    expect(item,`${option.code}: ${c.key} missing from the menu`).toBeDefined();
    expect(item!.section).toBe(c.section);
    expect(item!.filter).toEqual({type:'category',categoryKey:'id:'+c.id});
    expect(item!.label.trim().length).toBeGreaterThan(4);
    const matches=words.filter(w=>wordMatchesFilter(w,item!.filter));
    if (option.code === 'da') {
     const expectedIds=danishReviewedEntries.filter(entry=>entry.categoryIds.includes(c.id)).map(entry=>entry.entryId);
     expect(expectedIds).toHaveLength(6);
     expect(matches.map(word=>word.entryId).sort()).toEqual(expectedIds.sort());
     expect(matches.every(word=>word.requiredMediaId?.startsWith('pop.character.'))).toBe(true);
     expect(new Set(matches.map(word=>word.word)).size).toBe(6);
    } else if (option.code === 'nb') {
     expect(matches.filter(word => word.requiredMediaId?.startsWith('pop.character.'))).toHaveLength(6);
     expect(matches).toHaveLength(6);
     expect(new Set(matches.map(word => word.word)).size).toBe(6);
    } else {
     expect(matches.length,`${option.code}: ${c.key} should be playable`).toBe(9);
    }
   }
  }
 },45000);
 it('retains all nine translations for six concepts, without confusing character names or versions',()=>{
  expect(reviewedEntries).toHaveLength(81);
  const ids=new Set(reviewedEntries.map(e=>e.entryId));
  expect(ids.size).toBe(81);
  for(const name of ['simba','mufasa','timon','woody','buzz','jessie','chase','skye','marshall']){
   const peers=reviewedEntries.filter(e=>e.conceptId==='pop.char.'+name);
   expect(peers).toHaveLength(9);
   expect(new Set(peers.map(e=>e.language)).size).toBe(9);
  }
 });
 it('makes every word, both clues and every input letter available in the game',()=>{
  for(const e of reviewedEntries){
   expect(e.reviewStatus).toBe('published');
   expect(e.exerciseType).toBe('vocabulary');
   expect(e.partOfSpeech).toBe('proper-noun');
   expect(['easy','hard']).toContain(e.difficulty);
   expect(e.hint.length).toBeGreaterThan(15);
   expect(e.vagueHint.length).toBeGreaterThan(15);
   expect(e.hint).not.toBe(e.vagueHint);
   expect(e.hint.toLocaleUpperCase()).not.toContain(e.displayWord.toLocaleUpperCase());
   expect(e.vagueHint.toLocaleUpperCase()).not.toContain(e.displayWord.toLocaleUpperCase());
   const existing=publishedCatalog.entries.filter(p=>p.entryId===e.entryId);
   expect(existing,`missing published ${e.entryId}`).toHaveLength(1);
   expect(existing[0].categoryIds).toEqual(e.categoryIds);
   const letters=[...e.displayWord];
   if(e.language==='zh-Hans'){
    expect(e.inputMode).toBe('hanzi-tiles');
    expect(e.reading?.trim().split(/\s+/)).toHaveLength(letters.length);
   }
   if(['zh-Hans','ja','ko'].includes(e.language)){
    const keys=scriptKeys(e.language,'alphabetical',letters);
    for(const letter of letters)expect(keys,`${e.entryId}: ${letter}`).toContain(letter);
    expect(e.answerUnits?.join('')).toBe(e.displayWord);
   } else {
    const keys=alphabetFor(e.language);
    for(const letter of letters)expect(keys,`${e.entryId}: ${letter}`).toContain(letter);
   }
  }
 });
});

