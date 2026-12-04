import {describe,it,expect} from 'vitest';
import {catalog,checkAnswer} from '@/content/catalog';
import {equivalentEntry,exerciseHint} from '@/content/exercises';
import {languageOptions} from '@/content/languages';
const concepts=['core.cat','core.dog','core.apple','core.sun','core.moon'];
const sharedStarterLanguageCodes=['sv','fi','en','es','fr','de','sr','zh-Hans','ko','ja'] as const;
const sharedStarterLanguages=languageOptions.filter(option=>sharedStarterLanguageCodes.some(code=>code===option.code));
describe('shared starter-language coverage',()=>{
 it('has one usable answer and a clue for every direction in the five starter concepts',()=>{
  const missing:string[]=[];
  expect(sharedStarterLanguages.map(option=>option.code)).toEqual(sharedStarterLanguageCodes);
  for(const concept of concepts)for(const source of sharedStarterLanguages){
   const entry=catalog.entries.find(e=>e.conceptId===concept&&e.language===source.code&&e.reviewStatus==='published');
   if(!entry){missing.push(`entry ${concept} ${source.code}`);continue;}
   expect(checkAnswer(entry,entry.acceptedAnswers[0])).toBe(true);
   for(const target of sharedStarterLanguages){
    if(!exerciseHint(catalog,entry,target.code)?.hint)missing.push(`hint ${concept} ${source.code}->${target.code}`);
    if(equivalentEntry(catalog,entry,target.code)?.conceptId!==concept)missing.push(`equivalent ${concept} ${source.code}->${target.code}`);
   }
  }
  expect(missing).toEqual([]);
 });
 it('provides easy and hard content in each shared starter language',()=>{
  const missing:string[]=[];
  for(const {code} of sharedStarterLanguages)for(const difficulty of ['easy','hard'])if(!catalog.entries.some(e=>e.language===code&&e.reviewStatus==='published'&&e.difficulty===difficulty))missing.push(`${code} ${difficulty}`);
  expect(missing).toEqual([]);
 });
 it('does not disclose the Chinese apple answer in its clue',()=>{
  const entry=catalog.entries.find(e=>e.entryId==='core.apple.zh-Hans')!;
  expect(entry.hint).not.toContain(entry.acceptedAnswers[0]);
 });
});
