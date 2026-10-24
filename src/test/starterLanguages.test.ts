import {describe,it,expect} from 'vitest';
import {catalog,checkAnswer} from '@/content/catalog';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const concepts=['core.cat','core.dog','core.apple','core.sun','core.moon'];
describe('eight-language starter coverage',()=>{
 it('has one usable answer and a clue for every direction in the five starter concepts',()=>{
  for(const concept of concepts)for(const source of languageOptions){
   const entry=catalog.entries.find(e=>e.conceptId===concept&&e.language===source.code&&e.reviewStatus==='published')!;
   expect(entry,concept+' '+source.code).toBeDefined();
   expect(checkAnswer(entry,entry.acceptedAnswers[0])).toBe(true);
   for(const target of languageOptions){
    expect(exerciseHint(catalog,entry,target.code)?.hint.length).toBeGreaterThan(5);
    expect(equivalentEntry(catalog,entry,target.code)?.conceptId).toBe(concept);
   }
  }
 });
 it('activates just five starter entries in each new language',()=>{
  for(const language of ['de','es','zh-Hans','ja','ko'])expect(catalog.entries.filter(e=>e.language===language&&e.reviewStatus==='published')).toHaveLength(5);
 });
 it('does not disclose the Chinese apple answer in its clue',()=>{
  const entry=catalog.entries.find(e=>e.entryId==='core.apple.zh-Hans')!;
  expect(entry.hint).not.toContain(entry.acceptedAnswers[0]);
 });
});
